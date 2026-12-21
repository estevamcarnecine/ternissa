// Gentle motion that makes the world feel alive: characters breathe and
// blink, NPCs look around, trees sway, butterflies flutter over the garden,
// the pond ripples when someone walks by, and a little dust puffs up when
// someone starts walking. Only for looks: the server never hears of it.
// Plain functions of the time, so tests can check them; main.ts draws.

import { isSliding, type Motion } from "./motion";
import type { Facing } from "./spriteData";
import { hash } from "./tileArt";

// A number from 0 to 1 that stays the same for one name or id, so everyone
// breathes, blinks and looks around at their own moments.
export function seedOf(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

// ---------- Breathing and blinking ----------

export const BREATH_MS = 3200; // one slow breath

// Standing still, the chest and head rise one pixel while breathing in.
export function breathLift(now: number, seed: number): 0 | 1 {
  const t = (now / BREATH_MS + seed) % 1;
  return t < 0.45 ? 1 : 0;
}

export const BLINK_MS = 140;

// A short blink every 4 to 6 seconds (some people blink twice).
export function isBlinking(now: number, seed: number): boolean {
  const every = 4200 + seed * 1800;
  const t = (now + seed * 10000) % every;
  if (t < BLINK_MS) return true;
  return seed > 0.6 && t > 260 && t < 260 + BLINK_MS; // a double blink
}

// ---------- NPCs look around ----------

const SIDES: Record<Facing, [Facing, Facing]> = {
  down: ["left", "right"],
  up: ["left", "right"],
  left: ["down", "up"],
  right: ["down", "up"],
};
export const LOOK_MS = 9000;

// Now and then an NPC glances to one side, then the other, then back.
export function lookAround(facing: Facing, now: number, seed: number): Facing {
  const t = (now / LOOK_MS + seed) % 1;
  if (t >= 0.6 && t < 0.72) return SIDES[facing][0];
  if (t >= 0.78 && t < 0.88) return SIDES[facing][1];
  return facing;
}

// ---------- Trees in the wind ----------

// How far a treetop leans in the wind right now: -1, 0 or 1 picture pixels.
// Each tree has its own timing, so they do not move all together.
export function treeSway(now: number, x: number, y: number): -1 | 0 | 1 {
  const lean = Math.round(Math.sin(now / 1700 + x * 0.9 + y * 1.7) * 1.3);
  return Math.max(-1, Math.min(1, lean)) as -1 | 0 | 1;
}

// ---------- Butterflies ----------

export interface Butterfly {
  x: number; // in tiles
  y: number;
  open: boolean; // wings open or closed (they flap)
  color: string;
}

export const BUTTERFLY_COLORS = ["#fbf6e9", "#f6cf4f", "#8fb4ea", "#ef9cbc"];

// Butterflies fluttering in loops over an area (the garden).
export function butterflies(area: { minX: number; minY: number; maxX: number; maxY: number }, count: number, now: number): Butterfly[] {
  const width = area.maxX - area.minX + 1;
  const height = area.maxY - area.minY + 1;
  return Array.from({ length: count }, (_, i) => {
    const homeX = area.minX + 1 + hash(i, 0, 110) * (width - 2);
    const homeY = area.minY + 1 + hash(i, 0, 111) * (height - 2);
    const x = homeX + Math.sin(now / 1900 + i * 2.3) * 1.6;
    const y = homeY + Math.sin(now / 1300 + i * 1.1) * 0.8 + Math.sin(now / 260 + i) * 0.06; // a little up and down
    return {
      x: Math.min(area.maxX + 0.9, Math.max(area.minX, x)),
      y: Math.min(area.maxY + 0.9, Math.max(area.minY, y)),
      open: Math.floor(now / 110 + i * 3) % 2 === 0,
      color: BUTTERFLY_COLORS[i % BUTTERFLY_COLORS.length],
    };
  });
}

// ---------- Pond ripples ----------

export const RIPPLE_MS = 1400;

// The water tile right next to someone (up, down, left or right), if any.
export function waterNextTo(
  pos: { x: number; y: number },
  isWater: (x: number, y: number) => boolean,
): { x: number; y: number } | null {
  for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
    if (isWater(pos.x + dx, pos.y + dy)) return { x: pos.x + dx, y: pos.y + dy };
  }
  return null;
}

// A ripple `age` ms after it started: a ring growing and fading. Null when gone.
export function rippleAt(age: number): { radius: number; alpha: number } | null {
  if (age < 0 || age >= RIPPLE_MS) return null;
  const t = age / RIPPLE_MS;
  return { radius: 0.15 + 0.55 * t, alpha: 0.6 * (1 - t) };
}

// ---------- Dust puffs ----------

export const PUFF_MS = 420;

// Someone starts walking (they were standing still before this step).
export function startsWalking(before: Motion | undefined, now: number): boolean {
  return before !== undefined && !isSliding(before, now);
}

export interface PuffBit {
  dx: number; // from the feet, in tiles
  dy: number;
  size: number; // in tiles
  alpha: number;
}

// The little dust cloud `age` ms after the first step: three bits that
// spread out, rise a little and fade. Empty when it is gone.
export function puffAt(age: number): PuffBit[] {
  if (age < 0 || age >= PUFF_MS) return [];
  const t = age / PUFF_MS;
  const alpha = 0.5 * (1 - t);
  const size = 0.08 + 0.06 * t;
  return [
    { dx: -(0.12 + 0.22 * t), dy: -0.05 * t, size, alpha },
    { dx: 0.12 + 0.22 * t, dy: -0.05 * t, size, alpha },
    { dx: 0, dy: -0.04 - 0.1 * t, size: size * 0.8, alpha: alpha * 0.8 },
  ];
}
