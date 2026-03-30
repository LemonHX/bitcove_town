import { Sprite } from "pixi.js";

// Re-export shared types for convenience within game-engine
export type {
  RealmData,
  Room,
  TilePoint,
  Layer,
  Direction,
  AnimationState,
  Point,
  Player,
  TileProximityHook,
} from "@bitcove/shared";

// Game-engine-only types
export type Tool = "None" | "Hand" | "ZoomIn" | "ZoomOut" | "Tile" | "Eraser";
export type SpecialTile = "None" | "Impassable" | "Teleport" | "Spawn" | "Private Area";
export type TileMode = "Single" | "Rectangle";
export type Coordinate = [number, number];

export interface ColliderMap {
  [key: string]: boolean;
}

export interface SpriteMap {
  [key: string]: Sprite;
}

export interface TilemapSprites {
  [key: string]: {
    floor?: Sprite;
    above_floor?: Sprite;
    object?: Sprite;
  };
}

export interface TileChange {
  layer: Layer;
  palette: string;
  tile: string;
}

import type { Layer } from "@bitcove/shared";
