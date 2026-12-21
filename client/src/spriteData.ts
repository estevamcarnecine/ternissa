// Small shared things for drawing characters and pets: which way someone
// looks, the walking steps, the player's colors, the pets' colors, and two
// helpers to make a color darker or brighter.
// The characters and pets themselves are 3D models (see models.ts).
// All art is original to Ternissa. Only data and small pure functions, so
// it can be tested without a browser.

export type Facing = "up" | "down" | "left" | "right";
// One walking step has two pictures: a foot forward (walkA, or walkB on the
// next step), then the feet passing each other ("pass"), when the body bobs
// up a little. Standing still is "stand".
export type Frame = "stand" | "walkA" | "pass" | "walkB";

// How many art pixels the body goes up in this picture: the walking bob.
export function bobPixels(frame: Frame): number {
  return frame === "pass" ? 1 : 0;
}

export type Palette = Record<string, string>; // a name (one letter) -> color

// The colors a player picked, already turned into paint (hex) colors.
export interface PartColors {
  head: string;
  body: string;
  legs: string;
  boots: string;
}

// ---------- Colors ----------

// Darker by `amount` (0.78 keeps 78% of the light).
export function darken(hex: string, amount = 0.78): string {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.round(((value >> shift) & 255) * amount);
  const rgb = (channel(16) << 16) | (channel(8) << 8) | channel(0);
  return `#${rgb.toString(16).padStart(6, "0")}`;
}

// Brighter by `amount` (1.2 is 20% brighter), never past white.
export function lighten(hex: string, amount: number): string {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.min(255, Math.round(((value >> shift) & 255) * amount));
  return `#${((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, "0")}`;
}

// ---------- Pets ----------

const EYES = "#2b2333";

// The colors of each pet (used by the 3D pets in models.ts):
// f fur · l light fur (belly, muzzle) · k dark fur · i inside the ears
// e eyes · n nose · w the owl's white face · o outline
export const PET_PALETTES: Record<string, Palette> = {
  cat: { o: EYES, f: "#e8a04a", l: "#f6d7a8", e: EYES, n: "#e47f8f" },
  dog: { o: EYES, f: "#b07a4a", k: "#6b4329", l: "#ecd3ac", e: EYES, n: EYES },
  bunny: { o: "#4a4658", f: "#eceef2", l: "#ffffff", i: "#f2a7b8", e: EYES, n: "#f2a7b8" },
  fox: { o: EYES, f: "#df6f2e", k: "#3a2a26", l: "#fbf1e3", e: EYES, n: EYES },
  owl: { o: EYES, f: "#8a6a4a", l: "#e9d9b8", w: "#f6efdc", e: EYES, n: "#f2b33d" },
};

export function isKnownPet(petId: string): boolean {
  return petId in PET_PALETTES;
}
