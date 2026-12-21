// Day and night, from the player's own clock: soft morning light, a bright
// afternoon, a golden evening and a blue night with warm lamps, glowing
// windows, fireflies in the garden and stars on the pond.
// Only for looks. Plain functions, so tests can check them; main.ts draws.

import type { Term } from "./terms";
import { BOARD, hasWindow, hash, isOutdoorTile, JUKEBOX, WALL, wallDecor, type MapView } from "./tileArt";

// ---------- The light of the hour ----------

export type Rgba = readonly [number, number, number, number];

export interface Daylight {
  tint: Rgba; // a soft color laid over everything (soft-light)
  dark: number; // how dark the night is outside: 0 (day) to 1
  lamps: number; // how bright the lamps, windows and fireflies are: 0 (off) to 1
}

const NIGHT: Daylight = { tint: [70, 90, 180, 0.4], dark: 0.7, lamps: 1 };

// The light at some hours of the day; the hours between blend smoothly.
export const DAY_KEYS: readonly (Daylight & { hour: number })[] = [
  { hour: 0, ...NIGHT },
  { hour: 5, ...NIGHT },
  { hour: 6.5, tint: [255, 170, 190, 0.3], dark: 0.25, lamps: 0.6 }, // dawn
  { hour: 8, tint: [255, 240, 200, 0.18], dark: 0, lamps: 0 }, // morning
  { hour: 12, tint: [255, 255, 240, 0.08], dark: 0, lamps: 0 }, // noon
  { hour: 16, tint: [255, 210, 150, 0.2], dark: 0, lamps: 0 }, // afternoon
  { hour: 18, tint: [255, 168, 92, 0.34], dark: 0.05, lamps: 0.3 }, // golden hour
  { hour: 19.5, tint: [200, 120, 160, 0.32], dark: 0.38, lamps: 0.85 }, // dusk
  { hour: 21, ...NIGHT },
  { hour: 24, ...NIGHT },
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// The light at an hour of the day (0 to 24, minutes as fractions: 18.5 is 18:30).
export function daylightAt(hour: number): Daylight {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (i < DAY_KEYS.length - 2 && DAY_KEYS[i + 1].hour <= h) i++;
  const a = DAY_KEYS[i];
  const b = DAY_KEYS[i + 1];
  const t = (h - a.hour) / (b.hour - a.hour);
  const smooth = t * t * (3 - 2 * t); // eases in and out, no sudden changes
  return {
    tint: [0, 1, 2, 3].map((k) => mix(a.tint[k], b.tint[k], smooth)) as unknown as Rgba,
    dark: mix(a.dark, b.dark, smooth),
    lamps: mix(a.lamps, b.lamps, smooth),
  };
}

export type DayPart = "dawn" | "morning" | "afternoon" | "evening" | "night";

export function dayPartAt(hour: number): DayPart {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 7.5) return "dawn";
  if (h >= 7.5 && h < 12) return "morning";
  if (h >= 12 && h < 17) return "afternoon";
  if (h >= 17 && h < 20) return "evening";
  return "night";
}

// The name of each part of the day, English with the Portuguese below.
export const DAY_PART_TERMS: Record<DayPart, Term> = {
  dawn: { en: "Dawn", pt: "Amanhecer" },
  morning: { en: "Morning", pt: "Manhã" },
  afternoon: { en: "Afternoon", pt: "Tarde" },
  evening: { en: "Evening", pt: "Fim de tarde" },
  night: { en: "Night", pt: "Noite" },
};

// The hour to show: from the clock, or from "?hour=22" in the page address
// (to try the night during the day).
export function hourNow(date: Date, search = ""): number {
  const asked = new URLSearchParams(search).get("hour");
  if (asked !== null && asked.trim() !== "") {
    const hour = Number(asked);
    if (Number.isFinite(hour) && hour >= 0 && hour < 24) return hour;
  }
  return date.getHours() + date.getMinutes() / 60;
}

// ---------- Where the night is dark ----------

// How dark each tile gets at night, 0 to 1: the garden fully, the roofs
// and walls almost as much, the inside of the rooms only a little (their
// lamps are on).
export const INDOOR_DARK = 0.42;
export const WALL_DARK = 0.8;
export function darknessOf(view: MapView, x: number, y: number): number {
  const kind = view.tileAt(x, y);
  if (isOutdoorTile(kind)) return 1;
  return kind === WALL || kind === BOARD ? WALL_DARK : INDOOR_DARK;
}

// ---------- Lights ----------

export interface Light {
  x: number; // the middle of the glow, in tiles
  y: number;
  radius: number; // in tiles
  color: string;
  strength: number; // 0 to 1
}

export const LAMP_COLOR = "#ffb45a";
export const WINDOW_COLOR = "#ffcf7a";
export const JUKEBOX_COLOR = "#ff6fd0";

// Every light on the map: wall lamps, windows seen from the garden (warm
// rooms inside) and the disco machine.
export function lightsOf(view: MapView, width: number, height: number): Light[] {
  const lights: Light[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (wallDecor(view, x, y) === "lamp") lights.push({ x: x + 0.5, y: y + 1.1, radius: 2.6, color: LAMP_COLOR, strength: 0.8 });
      if (hasWindow(view, x, y) && isOutdoorTile(view.tileAt(x, y + 1))) {
        lights.push({ x: x + 0.5, y: y + 0.7, radius: 1.5, color: WINDOW_COLOR, strength: 0.9 });
      }
      if (view.tileAt(x, y) === JUKEBOX) lights.push({ x: x + 0.5, y: y + 0.3, radius: 2.4, color: JUKEBOX_COLOR, strength: 0.6 });
    }
  }
  return lights;
}

// ---------- Fireflies and pond stars ----------

export interface Glimmer {
  x: number; // in tiles
  y: number;
  alpha: number; // 0 to 1
}

// Fireflies wandering slowly over an area (the garden), blinking on and off.
export function fireflies(area: { minX: number; minY: number; maxX: number; maxY: number }, count: number, now: number): Glimmer[] {
  const width = area.maxX - area.minX + 1;
  const height = area.maxY - area.minY + 1;
  return Array.from({ length: count }, (_, i) => {
    const homeX = area.minX + 0.5 + hash(i, 0, 90) * (width - 1);
    const homeY = area.minY + 0.5 + hash(i, 0, 91) * (height - 1);
    const x = homeX + Math.sin(now / 2300 + i * 1.7) * 0.9 + Math.sin(now / 900 + i) * 0.15;
    const y = homeY + Math.cos(now / 2900 + i * 2.1) * 0.7;
    const blink = Math.max(0, Math.sin(now / 700 + hash(i, 0, 92) * 20));
    return {
      x: Math.min(area.maxX + 0.9, Math.max(area.minX, x)),
      y: Math.min(area.maxY + 0.9, Math.max(area.minY, y)),
      alpha: blink * blink,
    };
  });
}

// Stars reflected on the pond: on about a third of the water tiles, each
// twinkling slowly.
export function pondStars(tiles: readonly { x: number; y: number }[], now: number): Glimmer[] {
  const stars: Glimmer[] = [];
  for (const tile of tiles) {
    if (hash(tile.x, tile.y, 95) > 0.35) continue;
    stars.push({
      x: tile.x + 0.15 + hash(tile.x, tile.y, 96) * 0.7,
      y: tile.y + 0.15 + hash(tile.x, tile.y, 97) * 0.7,
      alpha: 0.55 + 0.45 * Math.sin(now / 900 + hash(tile.x, tile.y, 98) * 30),
    });
  }
  return stars;
}
