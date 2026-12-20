import { describe, expect, it } from "vitest";
import { ADDONS, ADDON_IDS, DEFAULT_ADDON, isAddonChoice } from "./addons";

describe("add-ons", () => {
  it("has glasses, a scarf, a backpack and a flower crown, in English with the Portuguese", () => {
    expect(ADDONS.map((a) => a.id)).toEqual([...ADDON_IDS]);
    expect(ADDONS.map((a) => a.name)).toEqual([
      { en: "Glasses", pt: "Óculos" },
      { en: "Scarf", pt: "Cachecol" },
      { en: "Backpack", pt: "Mochila" },
      { en: "Flower crown", pt: "Coroa de flores" },
    ]);
  });

  it("starts everyone with no add-on", () => {
    expect(DEFAULT_ADDON).toBe("none");
  });

  it("accepts every add-on and 'none', and nothing else", () => {
    for (const id of [...ADDON_IDS, "none"]) expect(isAddonChoice(id)).toBe(true);
    for (const bad of ["cape", "Glasses", "", "__proto__", 1, null, undefined, {}, ["scarf"]]) {
      expect(isAddonChoice(bad)).toBe(false);
    }
  });
});
