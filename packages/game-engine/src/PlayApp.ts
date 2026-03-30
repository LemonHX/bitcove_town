import { App } from "./App";
import { Player } from "./Player/Player";
import { Point, RealmData, SpriteMap, TilePoint, Direction, AnimationState } from "./types";
import type { GameEvent, ChatEvent } from "@bitcove/shared";
import * as PIXI from "pixi.js";
import { defaultSkin } from "./Player/skins";
import signal from "./signal";
import { gsap } from "gsap";
import { RtmClient } from "./rtm";
import type { PresenceEventType } from "./rtm";
import type { RTMEvents } from "agora-rtm";

export interface PlayAppOptions {
  appId: string;
  token: string;
}

/** State for a remote player (may not have a Pixi entity if in another room). */
interface RemotePlayerData {
  uid: string;
  username: string;
  skin: string;
  x: number;
  y: number;
  room: number;
}

const TICK_INTERVAL_MS = 50; // 20 ticks / second
const PROXIMITY_DISTANCE = 3; // tiles

export class PlayApp extends App {
  private scale: number = 1.5;
  public player: Player;
  public blocked: Set<TilePoint> = new Set();
  public keysDown: string[] = [];
  private teleportLocation: Point | null = null;
  private fadeOverlay: PIXI.Graphics = new PIXI.Graphics();
  private fadeDuration: number = 0.5;
  public uid: string = "";
  public realmId: string = "";

  // Pixi player entities for the current room only
  public players: { [uid: string]: Player } = {};
  // All remote player state regardless of room
  private remotePlayerData: Map<string, RemotePlayerData> = new Map();

  // RTM
  private rtm: RtmClient | null = null;
  private appId: string = "";
  private token: string = "";
  private eventsChannel: string = "";
  private chatChannel: string = "";
  private tickInterval: ReturnType<typeof setInterval> | null = null;
  private lastTick: {
    x: number;
    y: number;
    room: number;
    direction: string;
    state: string;
  } | null = null;

  private disableInput: boolean = false;
  private kicked: boolean = false;

  private fadeTiles: SpriteMap = {};
  private fadeTileContainer: PIXI.Container = new PIXI.Container();
  private fadeAnimation: gsap.core.Tween | null = null;
  private currentPrivateAreaTiles: TilePoint[] = [];
  public proximityId: string | null = null;
  private spawningPlayers: Set<string> = new Set();

  constructor(
    uid: string,
    realmId: string,
    realmData: RealmData,
    username: string,
    skin: string = defaultSkin,
    options?: PlayAppOptions,
  ) {
    super(realmData);
    this.uid = uid;
    this.realmId = realmId;
    if (options) {
      this.appId = options.appId;
      this.token = options.token;
    }
    this.player = new Player(skin, this, username, true);
  }

  // --- Room loading ---

  override async loadRoom(index: number) {
    for (const p of Object.values(this.players)) {
      p.destroy();
      this.layers.object.removeChild(p.parent);
    }
    this.players = {};

    await super.loadRoom(index);
    this.setUpBlockedTiles();
    this.setUpFadeTiles();
    await this.spawnLocalPlayer();
    this.spawnRemotePlayersInCurrentRoom();
    this.displayInitialChatMessage();

    if (this.rtm) {
      await this.updatePresenceState();
    }
  }

  private spawnRemotePlayersInCurrentRoom() {
    for (const [uid, data] of this.remotePlayerData) {
      if (data.room === this.currentRoomIndex) {
        void this.spawnRemotePlayer(uid, data.skin, data.username, data.x, data.y);
      }
    }
  }

  // --- Fade tiles ---

  private setUpFadeTiles = () => {
    this.fadeTiles = {};
    this.fadeTileContainer.removeChildren();

    for (const key of Object.keys(this.realmData.rooms[this.currentRoomIndex].tilemap)) {
      const [x, y] = key.split(",").map(Number);
      const screenCoordinates = this.convertTileToScreenCoordinates(x, y);
      const tile: PIXI.Sprite = new PIXI.Sprite(PIXI.Assets.get("/sprites/faded-tile.png"));
      tile.x = screenCoordinates.x;
      tile.y = screenCoordinates.y;
      this.fadeTileContainer.addChild(tile);
      this.fadeTiles[key as TilePoint] = tile;
    }
  };

  public fadeInTiles = (privateAreaId: string) => {
    if (this.fadeAnimation) this.fadeAnimation.kill();

    this.currentPrivateAreaTiles = [];
    const tiles = Object.entries(this.realmData.rooms[this.currentRoomIndex].tilemap).filter(
      ([, value]) => value.privateAreaId === privateAreaId,
    );
    for (const [key] of tiles) {
      const tile = this.fadeTiles[key as TilePoint];
      tile.alpha = 0;
      this.currentPrivateAreaTiles.push(key as TilePoint);
    }

    this.fadeAnimation = gsap.to(this.fadeTileContainer, {
      alpha: 1,
      duration: 0.25,
      ease: "power2.out",
      onComplete: () => {
        this.fadeAnimation = null;
      },
    });
  };

  public fadeOutTiles = () => {
    if (this.fadeAnimation) this.fadeAnimation.kill();

    this.fadeAnimation = gsap.to(this.fadeTileContainer, {
      alpha: 0,
      duration: 0.25,
      ease: "power2.in",
      onComplete: () => {
        for (const key of this.currentPrivateAreaTiles) {
          const tile = this.fadeTiles[key];
          tile.alpha = 1;
        }
        this.fadeAnimation = null;
      },
    });
  };

  // --- Init ---

  private async loadAssets() {
    await Promise.all([
      PIXI.Assets.load("/fonts/silkscreen.ttf"),
      PIXI.Assets.load("/fonts/nunito.ttf"),
      PIXI.Assets.load("/sprites/faded-tile.png"),
    ]);
  }

  public async init() {
    await super.init();
    await this.loadAssets();
    await this.setUpRtm();
    await this.loadRoom(this.realmData.spawnpoint.roomIndex);
    this.app.stage.eventMode = "static";
    this.setScale(this.scale);
    this.app.renderer.on("resize", this.resizeEvent);
    this.fadeTileContainer.alpha = 0;
    this.app.stage.addChild(this.fadeTileContainer);
    this.clickEvents();
    this.setUpKeyboardEvents();
    this.setUpFadeOverlay();
    this.setUpSignalListeners();
    this.startTickLoop();
    this.fadeOut();
  }

  // --- RTM setup ---

  private async setUpRtm() {
    if (!this.appId || !this.token) return;

    this.eventsChannel = `${this.realmId}_events`;
    this.chatChannel = `${this.realmId}_chat`;

    this.rtm = new RtmClient({ appId: this.appId, uid: this.uid, token: this.token });
    this.rtm.onMessage(this.onRtmMessage);
    this.rtm.onPresence(this.onRtmPresence);

    await this.rtm.login();
    await this.rtm.subscribe(this.eventsChannel, true);
    await this.rtm.subscribe(this.chatChannel, false);
    await this.updatePresenceState();
  }

  private async updatePresenceState() {
    if (!this.rtm) return;
    const { x, y } = this.player.currentTilePosition;
    await this.rtm.setState(this.eventsChannel, {
      x: String(x),
      y: String(y),
      room: String(this.currentRoomIndex),
      skin: this.player.skin,
      username: this.player.username,
    });
  }

  // --- RTM: message handler ---

  private onRtmMessage = (publisher: string, message: string, channelName: string) => {
    if (publisher === this.uid) return;

    try {
      const data = JSON.parse(message) as GameEvent | ChatEvent;

      if (channelName === this.chatChannel) {
        if (data.type === "chat") {
          signal.emit("newMessage", { content: data.message, username: publisher });
          const player = this.players[publisher];
          if (player) player.setMessage(data.message);
        }
        return;
      }

      switch (data.type) {
        case "tick":
          this.onRemoteTick(publisher, data);
          break;
        case "teleport":
          this.onRemoteTeleport(publisher, data);
          break;
        case "skin":
          void this.onRemoteSkinChange(publisher, data.skin);
          break;
        case "typing":
          break;
        case "realm-updated":
          signal.emit("realmUpdated");
          break;
        case "realm-deleted":
          signal.emit("realmDeleted");
          break;
      }
    } catch {
      // malformed message
    }
  };

  // --- RTM: presence handler ---

  private onRtmPresence = (
    eventType: PresenceEventType,
    publisher: string,
    channelName: string,
    snapshot: RTMEvents.UserState[] | null,
    stateChanged: Record<string, string>,
  ) => {
    if (channelName !== this.eventsChannel) return;

    switch (eventType) {
      case "SNAPSHOT":
        if (snapshot) {
          for (const member of snapshot) {
            if (member.userId === this.uid) continue;
            this.applyRemotePresenceState(member.userId, member.states);
          }
        }
        break;

      case "REMOTE_JOIN":
      case "REMOTE_STATE_CHANGED":
        if (publisher && publisher !== this.uid && Object.keys(stateChanged).length > 0) {
          this.applyRemotePresenceState(publisher, stateChanged);
        }
        break;

      case "REMOTE_LEAVE":
      case "REMOTE_TIMEOUT":
        this.onRemotePlayerLeft(publisher);
        break;
    }
  };

  private applyRemotePresenceState(uid: string, states: Record<string, string>) {
    const existing = this.remotePlayerData.get(uid);
    const x = states.x !== undefined ? parseInt(states.x, 10) : (existing?.x ?? 0);
    const y = states.y !== undefined ? parseInt(states.y, 10) : (existing?.y ?? 0);
    const room = states.room !== undefined ? parseInt(states.room, 10) : (existing?.room ?? 0);
    const skin = states.skin ?? existing?.skin ?? defaultSkin;
    const username = states.username ?? existing?.username ?? uid;

    this.remotePlayerData.set(uid, { uid, username, skin, x, y, room });

    if (room === this.currentRoomIndex) {
      if (this.players[uid]) {
        // Update username on existing player if it changed
        if (this.players[uid].username !== username) {
          this.players[uid].setUsername(username);
        }
      } else {
        void this.spawnRemotePlayer(uid, skin, username, x, y);
      }
    }
  }

  // --- Remote player management ---

  private onRemoteTick = (uid: string, data: Extract<GameEvent, { type: "tick" }>) => {
    if (data.room !== this.currentRoomIndex) {
      const existing = this.remotePlayerData.get(uid);
      if (existing && existing.room !== data.room) {
        existing.room = data.room;
        existing.x = data.x;
        existing.y = data.y;
        if (this.players[uid]) {
          this.players[uid].destroy();
          this.layers.object.removeChild(this.players[uid].parent);
          delete this.players[uid];
        }
      }
      this.computeProximityChannel();
      return;
    }

    let pData = this.remotePlayerData.get(uid);
    if (!pData) {
      pData = { uid, username: uid, skin: defaultSkin, x: data.x, y: data.y, room: data.room };
      this.remotePlayerData.set(uid, pData);
    } else {
      pData.x = data.x;
      pData.y = data.y;
      pData.room = data.room;
    }

    if (this.players[uid]) {
      this.players[uid].setRtmTick(data.x, data.y, data.direction, data.state);
    } else {
      void this.spawnRemotePlayer(uid, pData.skin, pData.username, data.x, data.y);
    }

    this.computeProximityChannel();
  };

  private onRemoteTeleport = (uid: string, data: Extract<GameEvent, { type: "teleport" }>) => {
    const pData = this.remotePlayerData.get(uid);
    if (pData) {
      const prevRoom = pData.room;
      pData.x = data.x;
      pData.y = data.y;
      pData.room = data.room;

      if (data.room === this.currentRoomIndex) {
        if (this.players[uid]) {
          this.players[uid].setPosition(data.x, data.y);
        } else {
          void this.spawnRemotePlayer(uid, pData.skin, pData.username, data.x, data.y);
        }
      } else if (prevRoom === this.currentRoomIndex && this.players[uid]) {
        this.players[uid].destroy();
        this.layers.object.removeChild(this.players[uid].parent);
        delete this.players[uid];
      }
    }
  };

  private async onRemoteSkinChange(uid: string, skin: string) {
    const pData = this.remotePlayerData.get(uid);
    if (pData) pData.skin = skin;
    if (this.players[uid]) await this.players[uid].changeSkin(skin);
    signal.emit("video-skin", { skin, uid });
  }

  private onRemotePlayerLeft(uid: string) {
    if (this.players[uid]) {
      this.players[uid].destroy();
      this.layers.object.removeChild(this.players[uid].parent);
      delete this.players[uid];
    }
    this.remotePlayerData.delete(uid);
    this.computeProximityChannel();
  }

  private async spawnRemotePlayer(
    uid: string,
    skin: string,
    username: string,
    x: number,
    y: number,
  ) {
    if (this.players[uid] || this.spawningPlayers.has(uid)) return;
    this.spawningPlayers.add(uid);
    try {
      const p = new Player(skin, this, username, false);
      await p.init();
      if (this.players[uid]) {
        p.destroy();
        return;
      }
      p.setPosition(x, y);
      this.layers.object.addChild(p.parent);
      this.players[uid] = p;
      this.sortObjectsByY();
    } finally {
      this.spawningPlayers.delete(uid);
    }
  }

  // --- Tick loop ---

  private startTickLoop() {
    if (this.tickInterval) clearInterval(this.tickInterval);
    this.tickInterval = setInterval(() => {
      void this.sendTick();
    }, TICK_INTERVAL_MS);
  }

  private async sendTick() {
    if (!this.rtm) return;

    const { x, y } = this.player.currentTilePosition;
    const room = this.currentRoomIndex;
    const direction: Direction = this.player.direction;
    const state: AnimationState = this.player.animationState;

    if (
      this.lastTick?.x === x &&
      this.lastTick?.y === y &&
      this.lastTick?.room === room &&
      this.lastTick?.direction === direction &&
      this.lastTick?.state === state
    ) {
      return;
    }

    this.lastTick = { x, y, room, direction, state };

    const event: GameEvent = { type: "tick", x, y, room, direction, state };
    try {
      await this.rtm.publish(this.eventsChannel, JSON.stringify(event));
    } catch {
      // non-critical
    }
  }

  // --- Proximity channel (connected component) ---

  private computeProximityChannel() {
    const { x: lx, y: ly } = this.player.currentTilePosition;

    const players: Array<{ uid: string; x: number; y: number }> = [{ uid: this.uid, x: lx, y: ly }];
    for (const [uid, data] of this.remotePlayerData) {
      if (data.room === this.currentRoomIndex) {
        players.push({ uid, x: data.x, y: data.y });
      }
    }

    if (players.length <= 1) {
      this.setProximityId(null);
      return;
    }

    const parent: Record<string, string> = {};
    for (const p of players) parent[p.uid] = p.uid;

    const find = (id: string): string => {
      if (parent[id] !== id) parent[id] = find(parent[id]);
      return parent[id];
    };
    const union = (a: string, b: string) => {
      parent[find(a)] = find(b);
    };

    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        const dx = players[i].x - players[j].x;
        const dy = players[i].y - players[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < PROXIMITY_DISTANCE) {
          union(players[i].uid, players[j].uid);
        }
      }
    }

    const localRoot = find(this.uid);
    const component = players.filter((p) => find(p.uid) === localRoot).map((p) => p.uid);

    if (component.length <= 1) {
      this.setProximityId(null);
      return;
    }

    const minUid = [...component].sort()[0];
    const channelId = `${this.realmId}_prox_${minUid}`;
    this.setProximityId(channelId);
  }

  private setProximityId(id: string | null) {
    if (this.proximityId !== id) {
      this.proximityId = id;
      signal.emit("proximityChannelChanged", { channelId: id });
      this.player.checkIfShouldJoinChannel(this.player.currentTilePosition);
    }
  }

  // --- Camera / scale ---

  private setScale = (newScale: number) => {
    this.scale = newScale;
    this.app.stage.scale.set(this.scale);
  };

  public moveCameraToPlayer = () => {
    const x = this.player.parent.x - this.app.screen.width / 2 / this.scale;
    const y = this.player.parent.y - this.app.screen.height / 2 / this.scale;
    this.app.stage.pivot.set(x, y);
    this.updateFadeOverlay(x, y);
  };

  private updateFadeOverlay = (x: number, y: number) => {
    this.fadeOverlay.clear();
    this.fadeOverlay.rect(
      0,
      0,
      this.app.screen.width * (1 / this.scale),
      this.app.screen.height * (1 / this.scale),
    );
    this.fadeOverlay.fill(0x0f0f0f);
    this.fadeOverlay.pivot.set(-x, -y);
  };

  private resizeEvent = () => {
    this.moveCameraToPlayer();
  };

  private setUpFadeOverlay = () => {
    this.fadeOverlay.rect(
      0,
      0,
      this.app.screen.width * (1 / this.scale),
      this.app.screen.height * (1 / this.scale),
    );
    this.fadeOverlay.fill(0x0f0f0f);
    this.app.stage.addChild(this.fadeOverlay);
  };

  // --- Blocked tiles ---

  private setUpBlockedTiles = () => {
    this.blocked = new Set<TilePoint>();

    for (const [key, value] of Object.entries(
      this.realmData.rooms[this.currentRoomIndex].tilemap,
    )) {
      if (value.impassable) this.blocked.add(key as TilePoint);
    }

    for (const [key, value] of Object.entries(this.collidersFromSpritesMap)) {
      if (value) this.blocked.add(key as TilePoint);
    }
  };

  // --- Input ---

  private clickEvents = () => {
    this.app.stage.on("pointerdown", (e: PIXI.FederatedPointerEvent) => {
      if (this.player.frozen || this.disableInput) return;
      const clickPos = e.getLocalPosition(this.app.stage);
      const { x, y } = this.convertScreenToTileCoordinates(clickPos.x, clickPos.y);
      this.player.moveToTile(x, y);
      this.player.setMovementMode("mouse");
    });
  };

  private setUpKeyboardEvents = () => {
    document.addEventListener("keydown", this.keydown);
    document.addEventListener("keyup", this.keyup);
  };

  private keydown = (event: KeyboardEvent) => {
    if (this.keysDown.includes(event.key) || this.disableInput) return;
    this.player.keydown(event);
    this.keysDown.push(event.key);
  };

  private keyup = (event: KeyboardEvent) => {
    this.keysDown = this.keysDown.filter((k) => k !== event.key);
  };

  // --- Teleport ---

  public teleportIfOnTeleportSquare = (x: number, y: number) => {
    const tile = `${x}, ${y}` as TilePoint;
    const teleport = this.realmData.rooms[this.currentRoomIndex].tilemap[tile]?.teleporter;
    if (teleport) {
      void this.teleport(teleport.roomIndex, teleport.x, teleport.y);
      return true;
    }
    return false;
  };

  private teleport = async (roomIndex: number, x: number, y: number) => {
    this.player.setFrozen(true);
    await this.fadeIn();

    if (this.currentRoomIndex === roomIndex) {
      this.player.setPosition(x, y);
      this.moveCameraToPlayer();
    } else {
      this.teleportLocation = { x, y };
      this.currentRoomIndex = roomIndex;
      this.player.changeAnimationState("idle_down");
      await this.loadRoom(roomIndex);
    }

    if (this.rtm) {
      const event: GameEvent = { type: "teleport", x, y, room: roomIndex };
      try {
        await this.rtm.publish(this.eventsChannel, JSON.stringify(event));
      } catch {
        // non-critical
      }
    }

    this.player.setFrozen(false);
    this.fadeOut();
  };

  public hasTeleport = (x: number, y: number) => {
    const tile = `${x}, ${y}` as TilePoint;
    return this.realmData.rooms[this.currentRoomIndex].tilemap[tile]?.teleporter;
  };

  // --- Fade in/out ---

  private fadeIn = () => {
    PIXI.Ticker.shared.remove(this.fadeOutTicker);
    this.fadeOverlay.alpha = 0;
    return new Promise<void>((resolve) => {
      const fadeTicker = ({ deltaTime }: { deltaTime: number }) => {
        this.fadeOverlay.alpha += deltaTime / 60 / this.fadeDuration;
        if (this.fadeOverlay.alpha >= 1) {
          this.fadeOverlay.alpha = 1;
          PIXI.Ticker.shared.remove(fadeTicker);
          resolve();
        }
      };
      PIXI.Ticker.shared.add(fadeTicker);
    });
  };

  private fadeOut = () => {
    PIXI.Ticker.shared.add(this.fadeOutTicker);
  };

  private fadeOutTicker = ({ deltaTime }: { deltaTime: number }) => {
    this.fadeOverlay.alpha -= deltaTime / 60 / this.fadeDuration;
    if (this.fadeOverlay.alpha <= 0) {
      this.fadeOverlay.alpha = 0;
      PIXI.Ticker.shared.remove(this.fadeOutTicker);
    }
  };

  // --- Local player spawn ---

  private spawnLocalPlayer = async () => {
    await this.player.init();

    if (this.teleportLocation) {
      this.player.setPosition(this.teleportLocation.x, this.teleportLocation.y);
      this.teleportLocation = null;
    } else {
      this.player.setPosition(this.realmData.spawnpoint.x, this.realmData.spawnpoint.y);
    }
    this.layers.object.addChild(this.player.parent);
    this.moveCameraToPlayer();
  };

  // --- Signal listeners ---

  private setUpSignalListeners = () => {
    signal.on("requestSkin", this.onRequestSkin);
    signal.on("switchSkin", this.onSwitchSkin);
    signal.on("disableInput", this.onDisableInput);
    signal.on("message", this.onLocalMessage);
    signal.on("getSkinForUid", this.getSkinForUid);
  };

  private removeSignalListeners = () => {
    signal.off("requestSkin", this.onRequestSkin);
    signal.off("switchSkin", this.onSwitchSkin);
    signal.off("disableInput", this.onDisableInput);
    signal.off("message", this.onLocalMessage);
    signal.off("getSkinForUid", this.getSkinForUid);
  };

  private onRequestSkin = () => {
    signal.emit("skin", this.player.skin);
  };

  private onSwitchSkin = async (skin: string) => {
    await this.player.changeSkin(skin);

    if (this.rtm) {
      const event: GameEvent = { type: "skin", skin };
      try {
        await this.rtm.publish(this.eventsChannel, JSON.stringify(event));
        await this.updatePresenceState();
      } catch {
        // non-critical
      }
    }
  };

  private onDisableInput = (disable: boolean) => {
    this.disableInput = disable;
    this.keysDown = [];
  };

  private onLocalMessage = async (message: string) => {
    this.player.setMessage(message);

    if (this.rtm) {
      const event: ChatEvent = { type: "chat", message };
      try {
        await this.rtm.publish(this.chatChannel, JSON.stringify(event));
      } catch {
        // non-critical
      }
    }
  };

  private getSkinForUid = (uid: string) => {
    const player = this.players[uid];
    if (!player) return;
    signal.emit("video-skin", { skin: player.skin, uid });
  };

  private displayInitialChatMessage = () => {
    signal.emit("newRoomChat", {
      name: this.realmData.rooms[this.currentRoomIndex].name,
    });
  };

  // --- Destroy ---

  private destroyPlayers = () => {
    for (const player of Object.values(this.players)) player.destroy();
    this.player.destroy();
  };

  private removeEvents = () => {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
    this.destroyPlayers();

    if (this.rtm) {
      void this.rtm.unsubscribe(this.eventsChannel);
      void this.rtm.unsubscribe(this.chatChannel);
      void this.rtm.logout();
      this.rtm = null;
    }

    PIXI.Ticker.shared.destroy();
    this.removeSignalListeners();
    document.removeEventListener("keydown", this.keydown);
    document.removeEventListener("keyup", this.keyup);
  };

  public override destroy() {
    this.removeEvents();
    super.destroy();
  }
}
