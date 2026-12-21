// Names: random names for new players, and the rule for names players choose.
// All syllables are invented for this game.
//
// The functions take a "random" function (like Math.random) as input instead of
// calling Math.random themselves. In tests we pass a fixed one, so we always
// know which name comes out.

import type { Term } from "./map";

export type RandomFn = () => number;

export const NAME_STARTS = [
  "Tavo", "Mira", "Kel", "Bran", "Sol", "Ilo",
  "Fen", "Dra", "Velo", "Quen", "Ari", "Tor",
] as const;

export const NAME_ENDS = [
  "rin", "dal", "mek", "sa", "ven", "lio",
  "nar", "wyn", "tis", "ble", "dor", "ka",
] as const;

// Pick one item from a list. random() gives a number from 0 up to (not including) 1.
export function pick<T>(list: readonly T[], random: RandomFn): T {
  const index = Math.floor(random() * list.length);
  // Stay inside the list even if random() misbehaves and returns 1 or more.
  return list[Math.min(Math.max(index, 0), list.length - 1)];
}

export function randomName(random: RandomFn): string {
  return pick(NAME_STARTS, random) + pick(NAME_ENDS, random);
}

// ---------- Names chosen by the player ----------
//
// A new student can keep the random name or type their own, and change it
// later in Settings. Never trust the client: the server checks every name.

export const MIN_NAME_LENGTH = 2;
export const MAX_CHOSEN_NAME_LENGTH = 16;

// What we answer when a name is not allowed (English, Portuguese below).
export const NAME_ERROR: Term = {
  en: "Names have 2 to 16 letters or numbers (spaces between words are fine).",
  pt: "Nomes têm de 2 a 16 letras ou números (espaços entre as palavras podem).",
};

export type NameCheck = { ok: true; name: string } | { ok: false; error: Term };

// A name is 2 to 16 letters (accents too, like "João") or numbers, with
// single spaces between words. Spaces at the start and end are dropped,
// and several spaces in a row become one.
export function checkName(input: unknown): NameCheck {
  if (typeof input !== "string") return { ok: false, error: NAME_ERROR };
  const name = input.normalize("NFC").trim().replace(/ +/g, " ");
  const length = [...name].length;
  const allowed = /^[\p{L}\p{M}\p{N}]+( [\p{L}\p{M}\p{N}]+)*$/u.test(name);
  if (!allowed || length < MIN_NAME_LENGTH || length > MAX_CHOSEN_NAME_LENGTH) return { ok: false, error: NAME_ERROR };
  return { ok: true, name };
}
