// Click-to-walk: the student clicks a tile and the server walks them there,
// one step at a time, around walls and furniture (with pathfinding.ts).
// Only the small rules live here, so they are easy to test.

import type { TileMap } from "./map";
import { isWalkable, type Position } from "./movement";

// Next to each other: one step up, down, left or right (not diagonal).
export function isNextTo(a: Position, b: Position): boolean {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}

// Never trust the client: a click must be a whole tile inside the map.
export function isTargetOnMap(map: TileMap, input: unknown): input is Position {
  if (typeof input !== "object" || input === null) return false;
  const { x, y } = input as { x?: unknown; y?: unknown };
  return (
    Number.isInteger(x) &&
    Number.isInteger(y) &&
    (y as number) >= 0 &&
    (y as number) < map.length &&
    (x as number) >= 0 &&
    (x as number) < map[0].length
  );
}

// When are we there? On the tile itself if we can stand on it; next to it
// if it is a desk, a shelf, a wall or someone (an NPC).
export function arrivalCheck(
  map: TileMap,
  target: Position,
  isBlocked: (tile: Position) => boolean,
): (tile: Position) => boolean {
  const canStand = isWalkable(map, target) && !isBlocked(target);
  return canStand
    ? (tile) => tile.x === target.x && tile.y === target.y
    : (tile) => isNextTo(tile, target);
}
