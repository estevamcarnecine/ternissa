// The shop: students spend the gold they earn in lessons on new outfits,
// pets and add-ons. Everything that is not sold here is free (the Traveler,
// Guard and Student outfits, the Cat, Dog and Bunny, and all colors).
// Only rules here, no Socket.IO, so they are easy to test.

import type { Term } from "./map";
import { OUTFITS } from "./outfits";
import { PETS } from "./pets";
import { ADDONS } from "./addons";

export type ShopKind = "outfit" | "pet" | "addon";

export interface ShopItem {
  id: string; // the outfit, pet or add-on id
  kind: ShopKind;
  name: Term;
  price: number; // in gold
}

function nameOf(list: readonly { id: string; name: Term }[], id: string): Term {
  const found = list.find((thing) => thing.id === id);
  if (!found) throw new Error(`the shop sells "${id}", which does not exist`);
  return found.name;
}

const outfit = (id: string, price: number): ShopItem => ({ id, kind: "outfit", name: nameOf(OUTFITS, id), price });
const pet = (id: string, price: number): ShopItem => ({ id, kind: "pet", name: nameOf(PETS, id), price });
const addon = (id: string, price: number): ShopItem => ({ id, kind: "addon", name: nameOf(ADDONS, id), price });

export const SHOP_ITEMS: readonly ShopItem[] = [
  outfit("artist", 40),
  outfit("graduate", 80),
  pet("fox", 50),
  pet("owl", 70),
  addon("glasses", 20),
  addon("scarf", 25),
  addon("backpack", 35),
  addon("crown", 45),
];

export function findItem(id: unknown): ShopItem | undefined {
  return typeof id === "string" ? SHOP_ITEMS.find((item) => item.id === id) : undefined;
}

// May a student with these bought items use this outfit, pet or add-on?
// Things the shop does not sell are free for everyone.
export function canUse(id: string, owned: readonly string[]): boolean {
  return !findItem(id) || owned.includes(id);
}

export interface Purchase {
  item: ShopItem;
  gold: number; // the gold left
  owned: string[]; // the bought items, with the new one
}

// Buy an item: it must be sold here, not bought yet, and you need enough
// gold. Returns undefined when the purchase is refused.
export function buy(gold: number, owned: readonly string[], input: unknown): Purchase | undefined {
  const item = findItem(input);
  if (!item || owned.includes(item.id) || gold < item.price) return undefined;
  return { item, gold: gold - item.price, owned: [...owned, item.id] };
}

// ---------- Checking saved data ----------

// Never trust saved data blindly: keep only items the shop sells, once each,
// in the order they were bought.
export function checkOwned(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const sold = (id: unknown): id is string => typeof id === "string" && findItem(id) !== undefined;
  return [...new Set(input.filter(sold))];
}

export const MAX_GOLD = 1_000_000_000;

// Gold is a whole number from 0 up; anything else starts again at 0.
export function checkGold(input: unknown): number {
  return Number.isInteger(input) && (input as number) >= 0 && (input as number) <= MAX_GOLD ? (input as number) : 0;
}
