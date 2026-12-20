// The Shop / Loja panel and the outfit panel: what to show for each item.
// The server says what the shop sells (in "init") and how much gold you have
// and what you bought (your player's "gold" and "owned"). This file only
// works out what to show; buying is always checked by the server.
// Pure functions only, so tests can check them without a browser.

import { TERMS, type Term } from "./terms";

export type ShopKind = "outfit" | "pet" | "addon";

// A shop item as the server sends it.
export interface ShopItem {
  id: string;
  kind: ShopKind;
  name: Term;
  price: number;
}

// The same rule as the server: things the shop does not sell are free.
export function canUse(id: string, owned: readonly string[], shop: readonly ShopItem[]): boolean {
  return !shop.some((item) => item.id === id) || owned.includes(id);
}

// Only the outfits, pets or add-ons this student may wear (for the outfit panel).
export function usable<T extends { id: string }>(list: readonly T[], owned: readonly string[], shop: readonly ShopItem[]): T[] {
  return list.filter((thing) => canUse(thing.id, owned, shop));
}

// "owned": you have it. "buy": you can buy it now. "short": not enough gold yet.
export type ItemState = "owned" | "buy" | "short";

export function itemState(item: ShopItem, gold: number, owned: readonly string[]): ItemState {
  if (owned.includes(item.id)) return "owned";
  return gold >= item.price ? "buy" : "short";
}

// The price, in English with the Portuguese below: "40 gold" / "40 de ouro".
export function priceTerm(price: number): Term {
  return { en: `${price} gold`, pt: `${price} de ouro` };
}

// The shop's three sections, in order.
export const SHOP_SECTIONS: { kind: ShopKind; title: Term }[] = [
  { kind: "outfit", title: TERMS.outfits },
  { kind: "pet", title: TERMS.pets },
  { kind: "addon", title: TERMS.addons },
];
