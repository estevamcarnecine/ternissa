import { describe, expect, it } from "vitest";
import type { TileMap } from "./map";
import { arrivalCheck, isNextTo, isTargetOnMap } from "./walking";

// prettier-ignore
const map: TileMap = [
  [1,1,1,1],
  [1,0,0,1],
  [1,0,1,1],
  [1,1,1,1],
];
const nobody = () => false;

describe("isNextTo", () => {
  it("is true one step up, down, left or right", () => {
    const center = { x: 2, y: 2 };
    for (const p of [{ x: 2, y: 1 }, { x: 2, y: 3 }, { x: 1, y: 2 }, { x: 3, y: 2 }]) expect(isNextTo(center, p)).toBe(true);
  });

  it("is false for the same tile, diagonals and tiles further away", () => {
    const center = { x: 2, y: 2 };
    for (const p of [center, { x: 3, y: 3 }, { x: 2, y: 4 }]) expect(isNextTo(center, p)).toBe(false);
  });
});

describe("isTargetOnMap", () => {
  it("accepts whole tiles inside the map", () => {
    expect(isTargetOnMap(map, { x: 0, y: 0 })).toBe(true);
    expect(isTargetOnMap(map, { x: 3, y: 3 })).toBe(true);
  });

  it("refuses anything else the client might send", () => {
    const bad = [{ x: 4, y: 0 }, { x: 0, y: 4 }, { x: -1, y: 0 }, { x: 0.5, y: 1 }, { x: "1", y: 1 }, { x: 1 }, null, "1,1", 5, [1, 1]];
    for (const input of bad) expect(isTargetOnMap(map, input)).toBe(false);
  });
});

describe("arrivalCheck", () => {
  it("arrives on the clicked tile when you can stand there", () => {
    const arrived = arrivalCheck(map, { x: 1, y: 2 }, nobody);
    expect(arrived({ x: 1, y: 2 })).toBe(true);
    expect(arrived({ x: 1, y: 1 })).toBe(false);
  });

  it("arrives next to a wall or furniture that was clicked", () => {
    const arrived = arrivalCheck(map, { x: 2, y: 2 }, nobody);
    expect(arrived({ x: 2, y: 1 })).toBe(true);
    expect(arrived({ x: 1, y: 2 })).toBe(true);
    expect(arrived({ x: 1, y: 1 })).toBe(false); // diagonal is not next to it
  });

  it("arrives next to someone standing on the clicked tile", () => {
    const npcAt = (t: { x: number; y: number }) => t.x === 2 && t.y === 1;
    const arrived = arrivalCheck(map, { x: 2, y: 1 }, npcAt);
    expect(arrived({ x: 1, y: 1 })).toBe(true);
    expect(arrived({ x: 2, y: 1 })).toBe(false);
  });
});
