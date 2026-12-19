// The colors a character's outfit can have. Players pick one color for each
// part of their outfit (head, body, legs, boots) from this short list.
// Each color has an English name with the Portuguese translation, so the
// color list is also vocabulary.

import type { Term } from "./map";

export const COLOR_IDS = [
  "red", "orange", "yellow", "green", "blue",
  "purple", "pink", "brown", "gray", "black",
] as const;
export type ColorId = (typeof COLOR_IDS)[number];

export interface Color {
  id: ColorId;
  hex: string; // how the browser paints it
  name: Term;
}

export const COLORS: readonly Color[] = [
  { id: "red", hex: "#d9534f", name: { en: "Red", pt: "Vermelho" } },
  { id: "orange", hex: "#ee8a3c", name: { en: "Orange", pt: "Laranja" } },
  { id: "yellow", hex: "#f2c94c", name: { en: "Yellow", pt: "Amarelo" } },
  { id: "green", hex: "#3f9a63", name: { en: "Green", pt: "Verde" } },
  { id: "blue", hex: "#3d67b8", name: { en: "Blue", pt: "Azul" } },
  { id: "purple", hex: "#8a5cc2", name: { en: "Purple", pt: "Roxo" } },
  { id: "pink", hex: "#e48fb0", name: { en: "Pink", pt: "Rosa" } },
  { id: "brown", hex: "#7a4a2a", name: { en: "Brown", pt: "Marrom" } },
  { id: "gray", hex: "#b4bfcc", name: { en: "Gray", pt: "Cinza" } },
  { id: "black", hex: "#2f3340", name: { en: "Black", pt: "Preto" } },
];

// The parts of an outfit that can be colored.
export const BODY_PARTS = ["head", "body", "legs", "boots"] as const;
export type BodyPart = (typeof BODY_PARTS)[number];

export type OutfitColors = Record<BodyPart, ColorId>;

// Everyone starts with these colors. They stay when you change outfit.
export const DEFAULT_COLORS: OutfitColors = {
  head: "green",
  body: "orange",
  legs: "blue",
  boots: "brown",
};

// Never trust the client: check every value against our own lists.
export function isColorId(input: unknown): input is ColorId {
  return typeof input === "string" && (COLOR_IDS as readonly string[]).includes(input);
}

export function isBodyPart(input: unknown): input is BodyPart {
  return typeof input === "string" && (BODY_PARTS as readonly string[]).includes(input);
}
