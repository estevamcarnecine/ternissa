import { describe, expect, it } from "vitest";
import { SHOP_ITEMS, buy, canUse, checkGold, checkOwned, findItem } from "./shop";

describe("the shop", () => {
  it("sells 2 outfits, 2 pets and 4 add-ons, named in English and Portuguese, at the agreed prices", () => {
    expect(SHOP_ITEMS.map((i) => [i.id, i.kind, i.price])).toEqual([
      ["artist", "outfit", 40],
      ["graduate", "outfit", 80],
      ["fox", "pet", 50],
      ["owl", "pet", 70],
      ["glasses", "addon", 20],
      ["scarf", "addon", 25],
      ["backpack", "addon", 35],
      ["crown", "addon", 45],
    ]);
    expect(findItem("owl")?.name).toEqual({ en: "Owl", pt: "Coruja" });
    expect(findItem("crown")?.name).toEqual({ en: "Flower crown", pt: "Coroa de flores" });
  });

  it("finds items by id, and nothing for anything else", () => {
    for (const bad of ["cat", "dragon", "", 3, null, undefined, {}]) expect(findItem(bad)).toBeUndefined();
  });

  it("lets everyone use free things, and shop things only after buying them", () => {
    for (const free of ["traveler", "guard", "student", "cat", "dog", "bunny", "none"]) expect(canUse(free, [])).toBe(true);
    for (const sold of ["artist", "fox", "glasses"]) expect(canUse(sold, [])).toBe(false);
    expect(canUse("fox", ["fox"])).toBe(true);
  });
});

describe("buying", () => {
  it("takes the price and gives the item", () => {
    expect(buy(100, ["glasses"], "owl")).toEqual({ item: findItem("owl"), gold: 30, owned: ["glasses", "owl"] });
    expect(buy(20, [], "glasses")?.gold).toBe(0); // exactly enough
  });

  it("refuses without enough gold, twice the same item, or an item that is not sold", () => {
    expect(buy(19, [], "glasses")).toBeUndefined();
    expect(buy(500, ["glasses"], "glasses")).toBeUndefined();
    for (const bad of ["cat", "dragon", 1, null, undefined]) expect(buy(500, [], bad)).toBeUndefined();
  });

  it("does not change the list it was given", () => {
    const owned = ["fox"];
    buy(100, owned, "scarf");
    expect(owned).toEqual(["fox"]);
  });
});

describe("checking saved shopping", () => {
  it("keeps only items the shop sells, once each, in the order they were bought", () => {
    expect(checkOwned(["scarf", "dragon", "fox", "cat", "scarf", 3])).toEqual(["scarf", "fox"]);
    for (const bad of [undefined, null, "fox", { fox: true }]) expect(checkOwned(bad)).toEqual([]);
  });

  it("keeps gold that is a whole number from 0 up, and 0 otherwise", () => {
    expect(checkGold(45)).toBe(45);
    for (const bad of [-5, 1.5, "45", null, undefined, Infinity, 2e9]) expect(checkGold(bad)).toBe(0);
  });
});
