// The outfits a character can wear. The server only knows each outfit's id
// and its name (English + Portuguese). How an outfit looks is drawn by the
// client (client/src/sprites.ts).

import type { Term } from "./map";

// The first three are free; the Artist and the Graduate are bought in the shop (shop.ts).
export const OUTFIT_IDS = ["traveler", "guard", "student", "artist", "graduate"] as const;
export type OutfitId = (typeof OUTFIT_IDS)[number];

export interface Outfit {
  id: OutfitId;
  name: Term;
}

export const OUTFITS: readonly Outfit[] = [
  { id: "traveler", name: { en: "Traveler", pt: "Viajante" } },
  { id: "guard", name: { en: "Guard", pt: "Guarda" } },
  { id: "student", name: { en: "Student", pt: "Estudante" } },
  { id: "artist", name: { en: "Artist", pt: "Artista" } }, // a beret
  { id: "graduate", name: { en: "Graduate", pt: "Formando" } }, // a graduation cap
];

// Every new character starts as a Traveler.
export const DEFAULT_OUTFIT: OutfitId = "traveler";

// Never trust the client: check that the input really is one of our outfit ids.
export function isOutfitId(input: unknown): input is OutfitId {
  return typeof input === "string" && (OUTFIT_IDS as readonly string[]).includes(input);
}
