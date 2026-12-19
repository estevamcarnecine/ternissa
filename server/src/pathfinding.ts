// Pathfinding: which way should a creature step to reach its goal?
//
// We use "breadth-first search". Picture water flooding out from the
// creature's tile, one tile further each round, flowing around walls and
// blocked tiles. The first time the water touches a goal tile, it has
// travelled the shortest way there. We remember which first step each bit
// of water took, so we can return that first step.

import { STEPS, isWalkable, type Direction, type Position } from "./movement";
import type { TileMap } from "./map";

const DIRECTIONS = Object.keys(STEPS) as Direction[];

// Returns the first step of the shortest path from `from` to any tile where
// isGoal(tile) is true, or null if `from` is already a goal or no goal can
// be reached. Walls are always avoided; isBlocked(tile) adds more tiles to
// avoid (for example the protection zone and other characters).
export function findNextStep(
  map: TileMap,
  from: Position,
  isGoal: (tile: Position) => boolean,
  isBlocked: (tile: Position) => boolean,
): Direction | null {
  if (isGoal(from)) return null; // already there

  const key = (p: Position) => `${p.x},${p.y}`;
  const visited = new Set<string>([key(from)]);
  // Each entry: a tile the water reached, and the first step it took to get there.
  const queue: { tile: Position; firstStep: Direction }[] = [];

  // Round one: the tiles right next to the start.
  for (const direction of DIRECTIONS) {
    const tile = { x: from.x + STEPS[direction].x, y: from.y + STEPS[direction].y };
    if (!isWalkable(map, tile) || isBlocked(tile)) continue;
    visited.add(key(tile));
    queue.push({ tile, firstStep: direction });
  }

  // Keep flooding outwards until we touch a goal or run out of tiles.
  for (let i = 0; i < queue.length; i++) {
    const { tile, firstStep } = queue[i];
    if (isGoal(tile)) return firstStep;

    for (const direction of DIRECTIONS) {
      const next = { x: tile.x + STEPS[direction].x, y: tile.y + STEPS[direction].y };
      if (visited.has(key(next)) || !isWalkable(map, next) || isBlocked(next)) continue;
      visited.add(key(next));
      queue.push({ tile: next, firstStep });
    }
  }

  return null; // no way to reach any goal
}
