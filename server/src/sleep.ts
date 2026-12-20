// Sleep points are the student's energy, from 0 to 100. No sockets here:
// just the rules, so they are easy to test.
//
// - Only mistakes make you tired: every wrong answer in a lesson, every wrong
//   word in a song and every "Not quite" from an NPC costs 10 points.
// - At 0 the student is too tired to study: the lesson, song or quest stops,
//   and new ones are refused until they sleep.
// - Sleeping in a Dormitory bed logs the student out. Their energy fills up
//   while they are away: completely after 30 minutes, half of what was
//   missing after 15 minutes, and so on.

import type { Term } from "./map";

export const MAX_SLEEP = 100;
export const MISTAKE_COST = 10; // points lost for one mistake
export const FULL_SLEEP_MS = 30 * 60_000; // 30 minutes of sleep fill you up

export function tire(points: number, amount: number): number {
  return Math.max(0, points - amount);
}

// The energy of a student who went to sleep with `energy` points at the time
// `sleptAt` and wakes up at `now`. Whole points, never more than the maximum.
export function energyAfterSleep(energy: number, sleptAt: number, now: number, max = MAX_SLEEP): number {
  const part = Math.min(1, Math.max(0, now - sleptAt) / FULL_SLEEP_MS);
  return Math.min(max, Math.round(energy + (max - energy) * part));
}

// When a sleeper is full again: they stop showing in their bed then.
export function fullAt(sleptAt: number): number {
  return sleptAt + FULL_SLEEP_MS;
}

// Never trust saved data: a whole number from 0 to 100, otherwise full.
export function checkSleep(input: unknown): number {
  return Number.isInteger(input) && (input as number) >= 0 && (input as number) <= MAX_SLEEP
    ? (input as number)
    : MAX_SLEEP;
}

// When they fell asleep (0: they are awake). A time in milliseconds, otherwise 0.
export function checkSleptAt(input: unknown): number {
  return Number.isInteger(input) && (input as number) > 0 ? (input as number) : 0;
}

// ---------- Too tired ----------

// What an NPC says to a student at 0 points (and then the talk is over).
export const TIRED_NPC_LINE: Term = {
  en: "You look very tired. Go and sleep in the Dormitory!",
  pt: "Você parece muito cansado. Vá dormir no dormitório!",
};

// A note from the game when a student at 0 points tries a lesson or a song.
export const TOO_TIRED: Term = {
  en: "You're too tired! Sleep in a Dormitory bed.",
  pt: "Você está cansado demais! Durma em uma cama do dormitório.",
};
