import { describe, expect, it } from "vitest";
import { tryMove, isWalkable } from "./movement";
import { worldMap, MAP_WIDTH, MAP_HEIGHT, type TileMap } from "./map";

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
});

describe("worldMap", () => {
  it("is 15 tiles wide and 11 tiles tall", () => {
    expect(worldMap).toHaveLength(MAP_HEIGHT);
    for (const row of worldMap) expect(row).toHaveLength(MAP_WIDTH);
  });

  it("has a wall all around the edge", () => {
    for (let x = 0; x < MAP_WIDTH; x++) {
      expect(isWalkable(worldMap, { x, y: 0 })).toBe(false);
      expect(isWalkable(worldMap, { x, y: MAP_HEIGHT - 1 })).toBe(false);
    }
    for (let y = 0; y < MAP_HEIGHT; y++) {
      expect(isWalkable(worldMap, { x: 0, y })).toBe(false);
      expect(isWalkable(worldMap, { x: MAP_WIDTH - 1, y })).toBe(false);
    }
  });
});
