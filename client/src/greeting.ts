// Clicking an NPC says "hi" for you (the server then decides who answers).
// Plain functions, so they are easy to test.

import type { Position } from "./ambient";

export const HI = "hi";
export const HI_COOLDOWN_MS = 2000; // clicking the same NPC again this soon sends nothing

export interface LastHi {
  npcId: string;
  at: number; // time in ms
}

// What to do after clicking an NPC:
// "sayHi" — close enough: send "hi" now.
// "walk"  — too far: walk there and say "hi" when close.
// "wait"  — we just said hi to this NPC: do nothing.
export type GreetAction = "sayHi" | "walk" | "wait";

// Close enough to talk: at most `range` tiles away, diagonals count as one.
export function isWithin(a: Position, b: Position, range: number): boolean {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= range;
}

export function greetAction(
  self: Position,
  npc: Position & { id: string },
  range: number,
  lastHi: LastHi | null,
  now: number,
): GreetAction {
  if (!isWithin(self, npc, range)) return "walk";
  if (lastHi && lastHi.npcId === npc.id && now - lastHi.at < HI_COOLDOWN_MS) return "wait";
  return "sayHi";
}

// The NPC standing on this tile, if any.
export function npcAt<T extends Position>(npcs: T[], tile: Position): T | undefined {
  return npcs.find((n) => n.x === tile.x && n.y === tile.y);
}
