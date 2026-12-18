// The game state: who is playing and where they stand.
// This file does not know about Socket.IO. It only holds the rules,
// so it is easy to test. index.ts connects it to the network.

import { worldMap, type TileMap } from "./map";
import { tryMove, type Direction, type Position } from "./movement";

export const START_POSITION: Position = { x: 1, y: 1 };

const DIRECTIONS: readonly Direction[] = ["up", "down", "left", "right"];

// Never trust the client: check that the input really is one of our directions.
export function isDirection(input: unknown): input is Direction {
  return typeof input === "string" && (DIRECTIONS as readonly string[]).includes(input);
}

export class Game {
  readonly map: TileMap;
  private players = new Map<string, Position>();

  constructor(map: TileMap = worldMap) {
    this.map = map;
  }

  addPlayer(id: string): Position {
    const position = { ...START_POSITION };
    this.players.set(id, position);
    return position;
  }

  removePlayer(id: string): void {
    this.players.delete(id);
  }

  getPosition(id: string): Position | undefined {
    return this.players.get(id);
  }

  // Handle a "move" request from a player.
  // Returns the player's position after the move (unchanged if blocked),
  // or undefined if the request is invalid (unknown player or bad input).
  handleMove(id: string, input: unknown): Position | undefined {
    const current = this.players.get(id);
    if (!current) return undefined;
    if (!isDirection(input)) return undefined;

    const next = tryMove(this.map, current, input);
    this.players.set(id, next);
    return next;
  }
}
