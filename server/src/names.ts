// Random names for new players.
// All syllables are invented for this game.
//
// The functions take a "random" function (like Math.random) as input instead of
// calling Math.random themselves. In tests we pass a fixed one, so we always
// know which name comes out.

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
