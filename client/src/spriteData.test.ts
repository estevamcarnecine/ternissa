import { describe, expect, it } from "vitest";
import { PET_PALETTES, bobPixels, darken, isKnownPet, lighten, type Frame } from "./spriteData";

describe("walking bob", () => {
  it("lifts the body only when the feet pass each other", () => {
    expect(bobPixels("pass")).toBe(1);
    for (const frame of ["stand", "walkA", "walkB"] as Frame[]) expect(bobPixels(frame)).toBe(0);
  });
});

describe("colors", () => {
  it("makes a color darker", () => {
    expect(darken("#ffffff", 0.5)).toBe("#808080");
    expect(darken("#000000")).toBe("#000000");
  });

  it("makes a color brighter, never past white", () => {
    expect(lighten("#808080", 1.5)).toBe("#c0c0c0");
    expect(lighten("#f0f0f0", 2)).toBe("#ffffff");
  });
});

describe("pets", () => {
  it("knows every pet of the game, and no others", () => {
    for (const pet of ["cat", "dog", "bunny", "fox", "owl"]) expect(isKnownPet(pet)).toBe(true);
    expect(isKnownPet("dragon")).toBe(false);
    expect(isKnownPet("none")).toBe(false);
  });

  it("gives every pet fur, eyes and a nose in real colors", () => {
    for (const palette of Object.values(PET_PALETTES)) {
      for (const letter of ["f", "e", "n"]) expect(palette[letter]).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
