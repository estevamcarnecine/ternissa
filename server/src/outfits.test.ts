import { describe, expect, it } from "vitest";
import { DEFAULT_OUTFIT, OUTFITS, OUTFIT_IDS, isOutfitId } from "./outfits";

describe("outfits", () => {
  it("has three outfits: Traveler, Guard and Student", () => {
    expect(OUTFITS.map((o) => o.id)).toEqual(["traveler", "guard", "student"]);
    expect(OUTFITS.map((o) => o.id)).toEqual([...OUTFIT_IDS]);
  });

  it("names every outfit in English with the Portuguese translation", () => {
    expect(OUTFITS.map((o) => o.name)).toEqual([
      { en: "Traveler", pt: "Viajante" },
      { en: "Guard", pt: "Guarda" },
      { en: "Student", pt: "Estudante" },
    ]);
  });

  it("starts everyone as a Traveler", () => {
    expect(DEFAULT_OUTFIT).toBe("traveler");
  });
});

describe("isOutfitId", () => {
  it("accepts every outfit id", () => {
    for (const id of OUTFIT_IDS) expect(isOutfitId(id)).toBe(true);
  });

  it("rejects anything else the client might send", () => {
    for (const bad of ["wizard", "Traveler", "", "__proto__", 1, null, undefined, {}, ["guard"]]) {
      expect(isOutfitId(bad)).toBe(false);
    }
  });
});
