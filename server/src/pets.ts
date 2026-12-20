// The pets a character can have. A pet only follows its owner around for
// looks: it does not fight, block anyone or change any numbers.
// The server only stores which pet a player picked; the browser draws it
// and makes it follow (client/src/petFollow.ts).

import type { Term } from "./map";

// The first three are free; the Fox and the Owl are bought in the shop (shop.ts).
export const PET_IDS = ["cat", "dog", "bunny", "fox", "owl"] as const;
export type PetId = (typeof PET_IDS)[number];

export const NO_PET = "none";
export type PetChoice = PetId | typeof NO_PET;

export interface Pet {
  id: PetId;
  name: Term;
}

export const PETS: readonly Pet[] = [
  { id: "cat", name: { en: "Cat", pt: "Gato" } },
  { id: "dog", name: { en: "Dog", pt: "Cachorro" } },
  { id: "bunny", name: { en: "Bunny", pt: "Coelho" } },
  { id: "fox", name: { en: "Fox", pt: "Raposa" } },
  { id: "owl", name: { en: "Owl", pt: "Coruja" } },
];

// Every new character starts with a cat.
export const DEFAULT_PET: PetChoice = "cat";

// Never trust the client: a pet id from our list, or "none".
export function isPetChoice(input: unknown): input is PetChoice {
  if (input === NO_PET) return true;
  return typeof input === "string" && (PET_IDS as readonly string[]).includes(input);
}
