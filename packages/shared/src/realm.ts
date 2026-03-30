import { z } from "zod";

const TeleporterSchema = z.object({
  roomIndex: z.number(),
  x: z.number(),
  y: z.number(),
});

const TileProximityHookSchema = z.object({
  type: z.string(),
  data: z.record(z.unknown()).optional(),
  radius: z.number().optional(),
  prompt: z.string().optional(),
});

const TileSchema = z.object({
  floor: z.string().optional(),
  above_floor: z.string().optional(),
  object: z.string().optional(),
  impassable: z.boolean().optional(),
  teleporter: TeleporterSchema.optional(),
  privateAreaId: z.string().optional(),
  proximityHook: TileProximityHookSchema.optional(),
});

const TileMapSchema = z.record(z.string().regex(/^(-?\d+), (-?\d+)$/), TileSchema);

export const RoomSchema = z.object({
  name: z.string(),
  tilemap: TileMapSchema,
  channelId: z.string().optional(),
});

const SpawnpointSchema = z.object({
  roomIndex: z.number(),
  x: z.number(),
  y: z.number(),
});

export const RealmDataSchema = z.object({
  spawnpoint: SpawnpointSchema,
  rooms: z.array(RoomSchema),
});

export type RealmData = z.infer<typeof RealmDataSchema>;
export type Room = z.infer<typeof RoomSchema>;
export type TileData = z.infer<typeof TileSchema>;
export type TileProximityHook = z.infer<typeof TileProximityHookSchema>;

export type TilePoint = `${number}, ${number}`;
export type Layer = "floor" | "above_floor" | "object";
export type Direction = "down" | "up" | "left" | "right";
export type AnimationState =
  | "idle_down"
  | "idle_up"
  | "idle_left"
  | "idle_right"
  | "walk_down"
  | "walk_up"
  | "walk_left"
  | "walk_right";

export type Point = { x: number; y: number };

export interface Player {
  uid: string;
  username: string;
  x: number;
  y: number;
  room: number;
  skin: string;
}
