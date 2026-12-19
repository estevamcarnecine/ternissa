// Small moving touches that make the world feel alive: dust floating in the
// window light, petals drifting over the garden, and sparkles on the pond.
// Only for looks. Pure functions of the time, so tests can check them; they
// return positions in tiles, and main.ts draws them.

import type { MapView } from "./tileArt";
import { FLOOR, HALL, WATER, hasWindow, hash } from "./tileArt";

export interface Mote {
  x: number; // in tiles (fractions allowed)
  y: number;
  alpha: number; // 0 (invisible) to 1
}

export interface Petal extends Mote {
  color: string;
}

export interface Position {
  x: number;
  y: number;
}

const MOTES_PER_WINDOW = 4;
const PETAL_COLORS = ["#fbf6e9", "#ef9cbc", "#f6cf4f", "#f2b38a"];

// The windows that light up a room (with floor below them).
export function litWindows(view: MapView, width: number, height: number): Position[] {
  const windows: Position[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const below = view.tileAt(x, y + 1);
      if (hasWindow(view, x, y) && (below === FLOOR || below === HALL)) windows.push({ x, y });
    }
  }
  return windows;
}

// Every water tile, for the sparkles.
export function waterTiles(view: MapView, width: number, height: number): Position[] {
  const tiles: Position[] = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (view.tileAt(x, y) === WATER) tiles.push({ x, y });
  return tiles;
}

// Dust slowly sinking through the light under each window.
export function dustMotes(windows: readonly Position[], now: number): Mote[] {
  const motes: Mote[] = [];
  windows.forEach((w, i) => {
    for (let k = 0; k < MOTES_PER_WINDOW; k++) {
      const seed = hash(w.x, w.y, 50 + k);
      const phase = (now / 9000 + seed + k / MOTES_PER_WINDOW + i * 0.37) % 1; // 0 to 1, then again
      const sway = Math.sin(now / 1500 + seed * 6) * 0.12;
      motes.push({
        x: w.x + 0.3 + hash(w.x, w.y, 60 + k) * 0.4 + phase * 0.4 + sway,
        y: w.y + 1 + phase * 1.5,
        alpha: Math.sin(phase * Math.PI) * 0.75, // fades in and out
      });
    }
  });
  return motes;
}

// Petals drifting slowly from left to right over an area (the garden).
export function petals(area: { minX: number; minY: number; maxX: number; maxY: number }, count: number, now: number): Petal[] {
  const width = area.maxX - area.minX + 1;
  const height = area.maxY - area.minY + 1;
  return Array.from({ length: count }, (_, i) => {
    const speed = 0.25 + hash(i, 0, 70) * 0.35; // tiles per second
    const x = area.minX + ((hash(i, 0, 71) * width + (now / 1000) * speed) % width);
    const y = area.minY + hash(i, 0, 72) * (height - 1) + Math.sin(now / 1300 + i) * 0.35;
    return {
      x,
      y: Math.min(area.maxY + 0.9, Math.max(area.minY, y)),
      alpha: 0.85,
      color: PETAL_COLORS[Math.floor(hash(i, 0, 73) * PETAL_COLORS.length)],
    };
  });
}

// A short twinkle now and then on each water tile.
export function sparkles(tiles: readonly Position[], now: number): Mote[] {
  const shown: Mote[] = [];
  for (const tile of tiles) {
    const wave = Math.sin(now / 420 + hash(tile.x, tile.y, 80) * 40);
    if (wave < 0.96) continue;
    shown.push({
      x: tile.x + 0.2 + hash(tile.x, tile.y, 81) * 0.6,
      y: tile.y + 0.2 + hash(tile.x, tile.y, 82) * 0.6,
      alpha: (wave - 0.96) / 0.04,
    });
  }
  return shown;
}
