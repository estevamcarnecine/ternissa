import { describe, expect, it } from "vitest";
import { directionTo, petTileAfterOwnerUpdate, placeBeside, type Position } from "./petFollow";

const everywhere = () => true;

describe("a pet following its owner", () => {
  it("steps onto the tile the owner just left", () => {
    const tile = petTileAfterOwnerUpdate({ x: 4, y: 3 }, { x: 5, y: 3 }, "right", { x: 3, y: 3 }, everywhere);
    expect(tile).toEqual({ x: 4, y: 3 });
  });

  it("stays where it is when the owner only turns or gets hit", () => {
    const tile = petTileAfterOwnerUpdate({ x: 4, y: 3 }, { x: 4, y: 3 }, "up", { x: 4, y: 4 }, everywhere);
    expect(tile).toEqual({ x: 4, y: 4 });
  });

  it("swaps places when the owner walks back onto the pet", () => {
    const tile = petTileAfterOwnerUpdate({ x: 4, y: 3 }, { x: 3, y: 3 }, "left", { x: 3, y: 3 }, everywhere);
    expect(tile).toEqual({ x: 4, y: 3 });
  });

  it("appears behind a player who just joined", () => {
    const tile = petTileAfterOwnerUpdate(undefined, { x: 4, y: 3 }, "down", undefined, everywhere);
    expect(tile).toEqual({ x: 4, y: 2 }); // looking down, so behind is up
  });

  it("appears beside the owner after a respawn (a far jump)", () => {
    const tile = petTileAfterOwnerUpdate({ x: 21, y: 8 }, { x: 4, y: 3 }, "down", { x: 21, y: 7 }, everywhere);
    expect(tile).toEqual({ x: 4, y: 2 });
  });
});

describe("placeBeside", () => {
  it("uses the tile behind the owner when it is free", () => {
    expect(placeBeside({ x: 5, y: 5 }, "right", everywhere)).toEqual({ x: 4, y: 5 });
  });

  it("tries the sides, then the front, when behind is a wall", () => {
    const owner = { x: 5, y: 5 };
    const notBehind = (t: Position) => !(t.x === 5 && t.y === 4);
    expect(placeBeside(owner, "down", notBehind)).toEqual({ x: 4, y: 5 });

    const onlyFront = (t: Position) => t.x === 5 && t.y === 6;
    expect(placeBeside(owner, "down", onlyFront)).toEqual({ x: 5, y: 6 });
  });

  it("sits on the owner's tile when every tile around is blocked", () => {
    expect(placeBeside({ x: 5, y: 5 }, "up", () => false)).toEqual({ x: 5, y: 5 });
  });
});

describe("directionTo", () => {
  it("looks the way the pet walks", () => {
    expect(directionTo({ x: 1, y: 1 }, { x: 2, y: 1 }, "down")).toBe("right");
    expect(directionTo({ x: 1, y: 1 }, { x: 0, y: 1 }, "down")).toBe("left");
    expect(directionTo({ x: 1, y: 1 }, { x: 1, y: 0 }, "down")).toBe("up");
    expect(directionTo({ x: 1, y: 1 }, { x: 1, y: 2 }, "up")).toBe("down");
  });

  it("keeps the old direction when not moving", () => {
    expect(directionTo({ x: 1, y: 1 }, { x: 1, y: 1 }, "left")).toBe("left");
  });
});
