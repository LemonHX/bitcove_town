import type { Direction, AnimationState } from "./realm";

// {realmId}_events channel — topic: events
export type GameEvent =
  | {
      type: "tick";
      x: number;
      y: number;
      room: number;
      direction: Direction;
      state: AnimationState;
    }
  | { type: "teleport"; x: number; y: number; room: number }
  | { type: "skin"; skin: string }
  | { type: "typing" }
  | { type: "realm-updated" }
  | { type: "realm-deleted" };

// {realmId}_chat channel — topic: events
export type ChatEvent = { type: "chat"; message: string };

export type RtmEvent = GameEvent | ChatEvent;
