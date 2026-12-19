// Where a pet walks. Pets are only for looks, so the browser decides this
// by itself from the owner's moves (which come from the server).
// The rule: when the owner takes a step, the pet steps onto the tile the
// owner just left, so it always trails one tile behind.

import type { Facing } from "./spriteData";

export interface Position {
  x: number;
  y: number;
}

const STEPS: Record<Facing, Position> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE: Record<Facing, Facing> = { up: "down", down: "up", left: "right", right: "left" };
const SIDES: Record<Facing, Facing[]> = {
  up: ["left", "right"],
  down: ["left", "right"],
  left: ["up", "down"],
  right: ["up", "down"],
};

function same(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

function oneStepApart(a: Position, b: Position): boolean {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}

// Which way to look when walking from one tile to another.
// Diagonal moves look along the longer side; no move keeps `fallback`.
export function directionTo(from: Position, to: Position, fallback: Facing): Facing {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx === 0 && dy === 0) return fallback;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? "right" : "left";
  return dy > 0 ? "down" : "up";
}

// A free tile next to the owner: behind them first, then at their sides,
// then in front. If every tile around is blocked, the pet sits on the owner's tile.
export function placeBeside(
  owner: Position,
  facing: Facing,
  isWalkable: (tile: Position) => boolean,
): Position {
  const order: Facing[] = [OPPOSITE[facing], ...SIDES[facing], facing];
  for (const direction of order) {
    const step = STEPS[direction];
    const tile = { x: owner.x + step.x, y: owner.y + step.y };
    if (isWalkable(tile)) return tile;
  }
  return { ...owner };
}

// The owner's update arrived. Where should their pet be now?
//   - the owner did not change tiles (turned, got hit...): the pet stays
//   - the owner took one step: the pet takes the tile they left
//   - anything else (just joined, respawned): the pet appears beside them
export function petTileAfterOwnerUpdate(
  ownerBefore: Position | undefined,
  owner: Position,
  ownerFacing: Facing,
  pet: Position | undefined,
  isWalkable: (tile: Position) => boolean,
): Position {
  if (ownerBefore && pet && same(ownerBefore, owner)) return pet;
  if (ownerBefore && pet && oneStepApart(ownerBefore, owner)) return { ...ownerBefore };
  return placeBeside(owner, ownerFacing, isWalkable);
}
