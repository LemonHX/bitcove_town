import AgoraRTM, { type RTMEvents, type OccupancyDetail } from "agora-rtm";

export interface RtmOptions {
  appId: string;
  uid: string;
  token: string;
}

export type PresenceEventType = RTMEvents.PresenceEvent["eventType"];

export type RtmPresenceSnapshot = OccupancyDetail;

export type MessageHandler = (publisher: string, message: string, channelName: string) => void;

export type PresenceHandler = (
  eventType: PresenceEventType,
  publisher: string,
  channelName: string,
  snapshot: RTMEvents.UserState[] | null,
  stateChanged: Record<string, string>,
) => void;

export class RtmClient {
  private client: InstanceType<typeof AgoraRTM.RTM>;
  private _token: string;
  private messageHandlers: MessageHandler[] = [];
  private presenceHandlers: PresenceHandler[] = [];

  constructor(options: RtmOptions) {
    this.client = new AgoraRTM.RTM(options.appId, options.uid);
    this._token = options.token;

    this.client.addEventListener("message", (e: RTMEvents.MessageEvent) => {
      if (typeof e.message === "string") {
        for (const h of this.messageHandlers) {
          h(e.publisher, e.message, e.channelName);
        }
      }
    });

    this.client.addEventListener("presence", (e: RTMEvents.PresenceEvent) => {
      for (const h of this.presenceHandlers) {
        h(e.eventType, e.publisher, e.channelName, e.snapshot, e.stateChanged);
      }
    });
  }

  async login() {
    await this.client.login({ token: this._token });
  }

  async logout() {
    try {
      await this.client.logout();
    } catch {
      // ignore errors on cleanup
    }
  }

  async subscribe(channelName: string, withPresence = true) {
    await this.client.subscribe(channelName, {
      withMessage: true,
      withPresence,
    });
  }

  async unsubscribe(channelName: string) {
    try {
      await this.client.unsubscribe(channelName);
    } catch {
      // ignore
    }
  }

  async publish(channelName: string, message: string) {
    await this.client.publish(channelName, message);
  }

  async setState(channelName: string, states: Record<string, string>) {
    await this.client.presence.setState(channelName, "MESSAGE", states);
  }

  async getOnlineUsers(channelName: string): Promise<RtmPresenceSnapshot[]> {
    const result = await this.client.presence.getOnlineUsers(channelName, "MESSAGE", {
      includedUserId: true,
      includedState: true,
    });
    return result.occupants;
  }

  onMessage(handler: MessageHandler) {
    this.messageHandlers.push(handler);
  }

  offMessage(handler: MessageHandler) {
    this.messageHandlers = this.messageHandlers.filter((h) => h !== handler);
  }

  onPresence(handler: PresenceHandler) {
    this.presenceHandlers.push(handler);
  }

  offPresence(handler: PresenceHandler) {
    this.presenceHandlers = this.presenceHandlers.filter((h) => h !== handler);
  }
}
