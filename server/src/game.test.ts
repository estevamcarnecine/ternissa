import { describe, expect, it } from "vitest";
import { Game, START_POSITION, isDirection } from "./game";
import type { TileMap } from "./map";

// A small test map. The player starts at (1,1).
// There is a wall right of the start, at (2,1).
// prettier-ignore
const testMap: TileMap = [
  [1,1,1,1],
  [1,0,1,1],
  [1,0,0,1],
  [1,1,1,1],
];

describe("Game", () => {
  it("puts a new player at the start position", () => {
    const game = new Game(testMap);
    expect(game.addPlayer("a")).toEqual(START_POSITION);
    expect(game.getPosition("a")).toEqual({ x: 1, y: 1 });
  });

  it("moves a player when the tile is free", () => {
    const game = new Game(testMap);
    game.addPlayer("a");
    expect(game.handleMove("a", "down")).toEqual({ x: 1, y: 2 });
    expect(game.getPosition("a")).toEqual({ x: 1, y: 2 });
  });

  it("keeps the player in place when a wall is in the way", () => {
    const game = new Game(testMap);
    game.addPlayer("a");
    expect(game.handleMove("a", "right")).toEqual({ x: 1, y: 1 });
    expect(game.getPosition("a")).toEqual({ x: 1, y: 1 });
  });

  it("ignores bad input from the client", () => {
    const game = new Game(testMap);
    game.addPlayer("a");
    for (const bad of ["jump", "", 42, null, undefined, { x: 5 }, ["down"]]) {
      expect(game.handleMove("a", bad)).toBeUndefined();
    }
    expect(game.getPosition("a")).toEqual({ x: 1, y: 1 });
  });

  it("ignores moves from unknown players", () => {
    const game = new Game(testMap);
    expect(game.handleMove("nobody", "down")).toBeUndefined();
  });

  it("forgets a player who is removed", () => {
    const game = new Game(testMap);
    game.addPlayer("a");
    game.removePlayer("a");
    expect(game.getPosition("a")).toBeUndefined();
    expect(game.handleMove("a", "down")).toBeUndefined();
  });

  it("keeps each player's position separate", () => {
    const game = new Game(testMap);
    game.addPlayer("a");
    game.addPlayer("b");
    game.handleMove("a", "down");
    expect(game.getPosition("a")).toEqual({ x: 1, y: 2 });
    expect(game.getPosition("b")).toEqual({ x: 1, y: 1 });
  });

  it("gives each new player their own copy of the start position", () => {
    const game = new Game(testMap);
    const pos = game.addPlayer("a");
    pos.x = 99; // changing the returned object must not change the game
    expect(START_POSITION).toEqual({ x: 1, y: 1 });
    expect(game.addPlayer("b")).toEqual({ x: 1, y: 1 });
  });
});

describe("isDirection", () => {
  it("accepts the four directions", () => {
    for (const dir of ["up", "down", "left", "right"]) {
      expect(isDirection(dir)).toBe(true);
    }
  });

  it("rejects anything else", () => {
    for (const bad of ["UP", "north", "", 1, null, undefined, {}]) {
      expect(isDirection(bad)).toBe(false);
    }
  });
});
