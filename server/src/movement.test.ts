import { describe, expect, it } from "vitest";
import { tryMove, isWalkable } from "./movement";
import { FENCE, FLOOR, ROAD, ROOF, TREE, type TileMap } from "./map";

// A tiny 3x3 test map: one grass tile in the middle, a wall on its right,
// and the rest grass. Small maps make tests easy to read.
// prettier-ignore
const testMap: TileMap = [
  [0,0,0],
  [0,0,1],
  [0,0,0],
];

describe("tryMove", () => {
  const center = { x: 1, y: 1 };

  it("moves up one tile", () => {
    expect(tryMove(testMap, center, "up")).toEqual({ x: 1, y: 0 });
  });

  it("moves down one tile", () => {
    expect(tryMove(testMap, center, "down")).toEqual({ x: 1, y: 2 });
  });

  it("moves left one tile", () => {
    expect(tryMove(testMap, center, "left")).toEqual({ x: 0, y: 1 });
  });

  it("does not walk into a wall", () => {
    expect(tryMove(testMap, center, "right")).toEqual(center);
  });

  it("moves right onto grass", () => {
    expect(tryMove(testMap, { x: 0, y: 0 }, "right")).toEqual({ x: 1, y: 0 });
  });

  it("does not walk off the top or left edge", () => {
    const corner = { x: 0, y: 0 };
    expect(tryMove(testMap, corner, "up")).toEqual(corner);
    expect(tryMove(testMap, corner, "left")).toEqual(corner);
  });

  it("does not walk off the bottom or right edge", () => {
    const corner = { x: 2, y: 2 };
    expect(tryMove(testMap, corner, "down")).toEqual(corner);
    expect(tryMove(testMap, corner, "right")).toEqual(corner);
  });

  it("moves exactly one tile per step", () => {
    let pos = { x: 0, y: 0 };
    pos = tryMove(testMap, pos, "down");
    pos = tryMove(testMap, pos, "down");
    expect(pos).toEqual({ x: 0, y: 2 });
  });

  it("does not change the starting position object", () => {
    const start = { x: 1, y: 1 };
    tryMove(testMap, start, "up");
    expect(start).toEqual({ x: 1, y: 1 });
  });
});

describe("isWalkable", () => {
  it("is true for grass and false for walls", () => {
    expect(isWalkable(testMap, { x: 0, y: 0 })).toBe(true);
    expect(isWalkable(testMap, { x: 2, y: 1 })).toBe(false);
  });

  it("is false outside the map", () => {
    expect(isWalkable(testMap, { x: -1, y: 0 })).toBe(false);
    expect(isWalkable(testMap, { x: 3, y: 0 })).toBe(false);
    expect(isWalkable(testMap, { x: 0, y: 3 })).toBe(false);
  });

  it("is true for floor and road, false for roof, fence and tree", () => {
    const tiles: TileMap = [[FLOOR, ROAD, ROOF, FENCE, TREE]];
    expect(isWalkable(tiles, { x: 0, y: 0 })).toBe(true);
    expect(isWalkable(tiles, { x: 1, y: 0 })).toBe(true);
    expect(isWalkable(tiles, { x: 2, y: 0 })).toBe(false);
    expect(isWalkable(tiles, { x: 3, y: 0 })).toBe(false);
    expect(isWalkable(tiles, { x: 4, y: 0 })).toBe(false);
  });
});
