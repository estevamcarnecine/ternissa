// Smooth movement, only for looks. The server says "you are on tile (5,3)";
// the client slides the drawing there over a short time instead of jumping.
// The real position is always the server's: this file only decides where
// to DRAW someone right now, and which walking picture to use.

import type { Frame } from "./spriteData";

// How long one tile of sliding takes. A little longer than one step while
// holding a key (STEP_MS in input.ts), so the steps flow into each other
// without a stop in between.
export const SLIDE_MS = 260;

export interface Motion {
  fromX: number;
  fromY: number;
  toX: number; // the tile the server says
  toY: number;
  startedAt: number;
  steps: number; // how many steps so far, to swap feet on each step
}

// Where to draw right now: part of the way from "from" to "to".
export function positionAt(motion: Motion, now: number): { x: number; y: number } {
  const t = Math.min(1, Math.max(0, (now - motion.startedAt) / SLIDE_MS));
  return {
    x: motion.fromX + (motion.toX - motion.fromX) * t,
    y: motion.fromY + (motion.toY - motion.fromY) * t,
  };
}

export function isSliding(motion: Motion, now: number): boolean {
  return now - motion.startedAt < SLIDE_MS && (motion.fromX !== motion.toX || motion.fromY !== motion.toY);
}

// A (maybe new) tile arrived. Slide there if it is close (one step, or
// `maxSlide` steps); jump there if it is further (for example after a respawn).
// Pets use maxSlide 2, so they can also slide diagonally to catch up.
export function moveTo(
  previous: Motion | undefined,
  x: number,
  y: number,
  now: number,
  maxSlide = 1,
): Motion {
  if (!previous) return { fromX: x, fromY: y, toX: x, toY: y, startedAt: now, steps: 0 };
  if (previous.toX === x && previous.toY === y) return previous; // same tile: nothing to do

  const distance = Math.abs(x - previous.toX) + Math.abs(y - previous.toY);
  if (distance > maxSlide) return { fromX: x, fromY: y, toX: x, toY: y, startedAt: now, steps: previous.steps };

  // Start from where the drawing is now, so a quick second step stays smooth.
  const here = positionAt(previous, now);
  return { fromX: here.x, fromY: here.y, toX: x, toY: y, startedAt: now, steps: previous.steps + 1 };
}

// Standing still: the standing picture. Walking: the first half of a step
// has a foot forward (the other foot on the next step), the second half the
// feet passing each other (when the body bobs up).
export function frameAt(motion: Motion, now: number): Frame {
  if (!isSliding(motion, now)) return "stand";
  if (now - motion.startedAt >= SLIDE_MS / 2) return "pass";
  return motion.steps % 2 === 0 ? "walkA" : "walkB";
}
