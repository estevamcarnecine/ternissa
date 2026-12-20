// Sleep points (energy) on the client: the server decides them, this file
// only works out what to show. Mistakes cost sleep points; sleeping in a
// Dormitory bed logs you out and fills them up again in 30 minutes.
// Pure functions only, so tests can check them without a browser.

import type { Term } from "./terms";

export const MISTAKE_COST = 10; // the server takes this many sleep points per mistake
export const FULL_SLEEP_MS = 30 * 60_000; // 30 minutes of sleep fill you up
export const BED_RANGE = 1; // you can sleep in a bed you stand on or next to
const BED = 11; // the bed tile (see server/src/map.ts)

export interface Position {
  x: number;
  y: number;
}

// "−10 sleep points" for one mistake, "−30 sleep points" for three.
export function mistakeCostTerm(mistakes: number): Term {
  const points = mistakes * MISTAKE_COST;
  return { en: `−${points} sleep points`, pt: `−${points} pontos de sono` };
}

export function isBedAt(map: readonly (readonly number[])[], tile: Position): boolean {
  return map[tile.y]?.[tile.x] === BED;
}

// Tiles apart, counting diagonals as 1 (like the server).
export function isNextTo(a: Position, b: Position): boolean {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= BED_RANGE;
}

// The sleep points while sleeping: what you went to bed with, filling up to
// the maximum when `msLeft` reaches 0 (the same rule as the server's).
export function energyWhileSleeping(start: number, msLeft: number, max = 100): number {
  const part = 1 - Math.min(1, Math.max(0, msLeft) / FULL_SLEEP_MS);
  return Math.min(max, Math.round(start + (max - start) * part));
}

// The time left as minutes and seconds, like "12:05".
export function clockText(msLeft: number): string {
  const seconds = Math.max(0, Math.ceil(msLeft / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

// "Full in 12:05", or nothing when already full.
export function fullInTerm(msLeft: number): Term | null {
  if (msLeft <= 0) return null;
  const time = clockText(msLeft);
  return { en: `Full in ${time}`, pt: `Cheio em ${time}` };
}
