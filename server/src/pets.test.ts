import { describe, expect, it } from "vitest";
import { DEFAULT_PET, PETS, PET_IDS, isPetChoice } from "./pets";

describe("pets", () => {
  it("has five pets: Cat, Dog, Bunny, Fox and Owl, in English with the Portuguese", () => {
    expect(PETS.map((p) => p.id)).toEqual([...PET_IDS]);
    expect(PETS.map((p) => p.name)).toEqual([
      { en: "Cat", pt: "Gato" },
      { en: "Dog", pt: "Cachorro" },
      { en: "Bunny", pt: "Coelho" },
      { en: "Fox", pt: "Raposa" },
      { en: "Owl", pt: "Coruja" },
    ]);
  });

  it("starts everyone with a cat", () => {
    expect(DEFAULT_PET).toBe("cat");
  });
});

describe("isPetChoice", () => {
  it("accepts every pet, and 'none' for no pet", () => {
    for (const id of PET_IDS) expect(isPetChoice(id)).toBe(true);
    expect(isPetChoice("none")).toBe(true);
  });

  it("rejects anything else the client might send", () => {
    for (const bad of ["dragon", "Cat", "", "__proto__", 1, null, undefined, {}, ["cat"]]) {
      expect(isPetChoice(bad)).toBe(false);
    }
  });
});
