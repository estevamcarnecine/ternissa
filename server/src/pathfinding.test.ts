import { describe, expect, it } from "vitest";
import { findNextStep } from "./pathfinding";
import type { TileMap } from "./map";
import type { Position } from "./movement";

// An open 5x3 room (inside the walls).
// prettier-ignore
const room: TileMap = [
  [1,1,1,1,1,1,1],
  [1,0,0,0,0,0,1],
  [1,0,0,0,0,0,1],
  [1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1],
];

// A room split by a wall at x = 3, with a gap only at the top (3,1).
// prettier-ignore
const walled: TileMap = [
  [1,1,1,1,1,1,1],
  [1,0,0,0,0,0,1],
  [1,0,0,1,0,0,1],
  [1,0,0,1,0,0,1],
  [1,1,1,1,1,1,1],
];

const at = (target: Position) => (tile: Position) => tile.x === target.x && tile.y === target.y;
const nothingBlocked = () => false;

describe("findNextStep", () => {
  it("steps straight toward a goal in open ground", () => {
    expect(findNextStep(room, { x: 1, y: 1 }, at({ x: 4, y: 1 }), nothingBlocked)).toBe("right");
    expect(findNextStep(room, { x: 1, y: 1 }, at({ x: 1, y: 3 }), nothingBlocked)).toBe("down");
    expect(findNextStep(room, { x: 5, y: 2 }, at({ x: 2, y: 2 }), nothingBlocked)).toBe("left");
    expect(findNextStep(room, { x: 2, y: 3 }, at({ x: 2, y: 1 }), nothingBlocked)).toBe("up");
  });

  it("goes around a wall instead of into it", () => {
    // From (4,3) to (2,3): straight left is a wall, the way round is up through the gap.
    expect(findNextStep(walled, { x: 4, y: 3 }, at({ x: 2, y: 3 }), nothingBlocked)).toBe("up");
  });

  it("never goes through blocked tiles", () => {
    // Block the tile right of the start: the only way is round, via down.
    const blocked = at({ x: 2, y: 1 });
    expect(findNextStep(room, { x: 1, y: 1 }, at({ x: 3, y: 1 }), blocked)).toBe("down");
  });

  it("returns null when the goal cannot be reached", () => {
    // Block the gap in the wall: the right side is cut off from the left.
    const gapBlocked = at({ x: 3, y: 1 });
    expect(findNextStep(walled, { x: 4, y: 3 }, at({ x: 2, y: 3 }), gapBlocked)).toBeNull();
  });

  it("returns null when it is already at a goal", () => {
    expect(findNextStep(room, { x: 2, y: 2 }, at({ x: 2, y: 2 }), nothingBlocked)).toBeNull();
  });

  it("reaches the nearest of several goal tiles", () => {
    // Goals: any tile next to (3,2). From (5,2), the nearest is (4,2), one step left.
    const nextTo = (tile: Position) => Math.abs(tile.x - 3) + Math.abs(tile.y - 2) === 1;
    expect(findNextStep(room, { x: 5, y: 2 }, nextTo, nothingBlocked)).toBe("left");
  });
});
