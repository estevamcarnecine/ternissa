import { describe, expect, it } from "vitest";
import { SHOP_SECTIONS, canUse, itemState, priceTerm, usable, type ShopItem } from "./shopList";

const shop: ShopItem[] = [
  { id: "artist", kind: "outfit", name: { en: "Artist", pt: "Artista" }, price: 40 },
  { id: "fox", kind: "pet", name: { en: "Fox", pt: "Raposa" }, price: 50 },
  { id: "glasses", kind: "addon", name: { en: "Glasses", pt: "Óculos" }, price: 20 },
];

describe("the shop on screen", () => {
  it("lets everyone use what the shop does not sell, and shop things once bought", () => {
    expect(canUse("traveler", [], shop)).toBe(true);
    expect(canUse("artist", [], shop)).toBe(false);
    expect(canUse("artist", ["artist"], shop)).toBe(true);
  });

  it("lists only what you may wear in the outfit panel", () => {
    const outfits = [{ id: "traveler" }, { id: "guard" }, { id: "artist" }];
    expect(usable(outfits, [], shop).map((o) => o.id)).toEqual(["traveler", "guard"]);
    expect(usable(outfits, ["artist"], shop).map((o) => o.id)).toEqual(["traveler", "guard", "artist"]);
  });

  it("says Owned, Buy, or not enough gold yet", () => {
    expect(itemState(shop[1], 0, ["fox"])).toBe("owned");
    expect(itemState(shop[1], 50, [])).toBe("buy");
    expect(itemState(shop[1], 49, [])).toBe("short");
  });

  it("shows prices in English with the Portuguese", () => {
    expect(priceTerm(40)).toEqual({ en: "40 gold", pt: "40 de ouro" });
  });

  it("has three sections: outfits, pets and add-ons", () => {
    expect(SHOP_SECTIONS.map((s) => s.kind)).toEqual(["outfit", "pet", "addon"]);
    expect(SHOP_SECTIONS[2].title).toEqual({ en: "Add-ons", pt: "Acessórios" });
  });
});
