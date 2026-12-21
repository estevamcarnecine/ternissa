// The sounds around you (not the music): birds by day, crickets at night,
// pages turning in the library, and your footsteps, which sound different on
// wood, stone, grass, dirt, carpet and the dance floor.
// These are the rules: plain functions, so tests can check them. The sounds
// themselves are made in soundEngine.ts (no sound files: all made by code).

import { FLOOR, FLOWERS, GRASS, HALL, isOutdoorTile, PATH, TREE } from "./tileArt";

// ---------- How loud each background sound is ----------

export interface AmbientLevels {
  birds: number; // 0 (silent) to 1
  crickets: number;
  pages: number;
}

// Inside a building you still hear the garden, softly, through the walls.
export const THROUGH_WALLS = 0.2;

// `night` is how far into the night it is, 0 (day) to 1: the "lamps" of
// daylight.ts. Birds sing in the day, crickets at night.
export function ambientLevels(night: number, outdoors: boolean, roomKind: string | undefined): AmbientLevels {
  const n = Math.min(1, Math.max(0, night));
  const near = outdoors ? 1 : THROUGH_WALLS;
  return {
    birds: (1 - n) * near,
    crickets: n * near,
    pages: roomKind === "library" ? 1 : 0,
  };
}

// ---------- Footsteps ----------

export type Surface = "wood" | "stone" | "grass" | "dirt" | "carpet" | "dance";

// What the ground under your feet is made of.
export function surfaceOf(tile: number | undefined, roomKind: string | undefined): Surface {
  if (tile === PATH) return "dirt";
  if (tile === GRASS || tile === FLOWERS || tile === TREE || isOutdoorTile(tile)) return "grass";
  if (tile === HALL) return "stone";
  if (tile === FLOOR) {
    if (roomKind === "dormitory") return "carpet";
    if (roomKind === "listening") return "dance";
    if (roomKind === "cafeteria") return "stone"; // the checkered tiles
    if (roomKind === "hall") return "stone";
  }
  return "wood";
}

// ---------- When the next little sound comes ----------

// Waits are random but within a range, so the world never sounds like a
// clock. `random` is a number from 0 to 1 (Math.random in the game).
export const BIRD_WAIT: readonly [number, number] = [1400, 5000]; // ms between bird songs
export const PAGE_WAIT: readonly [number, number] = [6000, 14000]; // ms between page turns
export const CRICKET_WAIT: readonly [number, number] = [700, 1300]; // ms between cricket trills

export function waitBetween(range: readonly [number, number], random: number): number {
  const r = Math.min(1, Math.max(0, random));
  return range[0] + (range[1] - range[0]) * r;
}

// A bird song: a few quick rising whistles, each bird a little different.
export interface Chirp {
  notes: number; // how many whistles
  from: number; // start pitch, Hz
  to: number; // end pitch, Hz
  noteMs: number; // how long each whistle is
  gapMs: number; // the pause between whistles
  pan: number; // -1 (left) to 1 (right)
}

export function birdChirp(random: () => number): Chirp {
  const from = 2200 + random() * 1400;
  return {
    notes: 2 + Math.floor(random() * 3),
    from,
    to: from + 900 + random() * 1200,
    noteMs: 55 + random() * 50,
    gapMs: 40 + random() * 60,
    pan: random() * 1.6 - 0.8,
  };
}
