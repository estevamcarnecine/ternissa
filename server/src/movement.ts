// The movement rule: where does a player end up after trying to take one step?
// This file knows nothing about the canvas or the keyboard. It only does the
// rule, so it is easy to test and can later move to the server unchanged.

import { isWalkableTile, type TileMap } from "./map";

export type Direction = "up" | "down" | "left" | "right";

// Walking speed: holding an arrow key, the browser asks for one step every
// STEP_MS (4 tiles a second). The server refuses steps that come much faster;
// the small leeway is for internet delays that bunch two requests together.
export const STEP_MS = 250;
export const MIN_STEP_GAP_MS = 200;

export interface Position {
  x: number;
  y: number;
}

// How x and y change for each direction. y grows downwards, like on the screen.
export const STEPS: Record<Direction, Position> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

// Can someone stand on this tile? Not if it is off the map, or a tile that
// blocks the way (wall, roof, fence, tree).
export function isWalkable(map: TileMap, pos: Position): boolean {
  const row = map[pos.y];
  if (row === undefined) return false;
  const tile = row[pos.x];
  if (tile === undefined) return false;
  return isWalkableTile(tile);
}

// Try to move one tile. Returns the new position, or the old one if blocked.
export function tryMove(map: TileMap, from: Position, direction: Direction): Position {
  const step = STEPS[direction];
  const target = { x: from.x + step.x, y: from.y + step.y };
  return isWalkable(map, target) ? target : from;
}
