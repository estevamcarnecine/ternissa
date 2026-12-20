// Add-ons: small accessories worn over the outfit, only for looks. A student
// wears one add-on at a time, or none. They are all bought in the shop
// (shop.ts). The server only stores which one a player wears; the browser
// draws it (client/src/spriteData.ts).

import type { Term } from "./map";

export const ADDON_IDS = ["glasses", "scarf", "backpack", "crown"] as const;
export type AddonId = (typeof ADDON_IDS)[number];

export const NO_ADDON = "none";
export type AddonChoice = AddonId | typeof NO_ADDON;

export interface Addon {
  id: AddonId;
  name: Term;
}

export const ADDONS: readonly Addon[] = [
  { id: "glasses", name: { en: "Glasses", pt: "Óculos" } },
  { id: "scarf", name: { en: "Scarf", pt: "Cachecol" } },
  { id: "backpack", name: { en: "Backpack", pt: "Mochila" } },
  { id: "crown", name: { en: "Flower crown", pt: "Coroa de flores" } },
];

// Everyone starts without an add-on.
export const DEFAULT_ADDON: AddonChoice = NO_ADDON;

// Never trust the client: an add-on id from our list, or "none".
export function isAddonChoice(input: unknown): input is AddonChoice {
  if (input === NO_ADDON) return true;
  return typeof input === "string" && (ADDON_IDS as readonly string[]).includes(input);
}
