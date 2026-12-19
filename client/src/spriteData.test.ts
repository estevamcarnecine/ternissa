import { describe, expect, it } from "vitest";
import {
  MOSSLING_PALETTE,
  MOSSLING_ROWS,
  PET_PALETTES,
  SPRITE_SIZE,
  characterPalette,
  characterRows,
  darken,
  petRows,
  type Facing,
  type Frame,
} from "./spriteData";

const OUTFITS = ["traveler", "guard", "student"];
const PETS = ["cat", "dog", "bunny"];
const FACINGS: Facing[] = ["up", "down", "left", "right"];
const FRAMES: Frame[] = ["stand", "walkA", "walkB"];
const SOME_COLORS = { head: "#3f9a63", body: "#ee8a3c", legs: "#3d67b8", boots: "#7a4a2a" };

// Every letter in the drawing must have a color (or be "." for see-through).
function usesOnly(rows: string[], palette: Record<string, string>): boolean {
  return rows.every((row) => [...row].every((pixel) => pixel === "." || pixel in palette));
}

function isSquare(rows: string[]): boolean {
  return rows.length === SPRITE_SIZE && rows.every((row) => row.length === SPRITE_SIZE);
}

describe("character sprites", () => {
  it("are all 16 x 16 pixels, for every outfit, direction and walking step", () => {
    for (const outfit of OUTFITS) {
      for (const facing of FACINGS) {
        for (const frame of FRAMES) expect(isSquare(characterRows(outfit, facing, frame))).toBe(true);
      }
    }
  });

  it("only use letters that have a color", () => {
    const palette = characterPalette(SOME_COLORS);
    for (const outfit of OUTFITS) {
      for (const facing of FACINGS) {
        for (const frame of FRAMES) expect(usesOnly(characterRows(outfit, facing, frame), palette)).toBe(true);
      }
    }
  });

  it("give each outfit its own head shape", () => {
    const heads = OUTFITS.map((outfit) => characterRows(outfit, "down", "stand").slice(0, 9).join());
    expect(new Set(heads).size).toBe(3);
  });

  it("look right as the mirror of looking left", () => {
    const left = characterRows("guard", "left", "stand");
    const right = characterRows("guard", "right", "stand");
    expect(right).toEqual(left.map((row) => [...row].reverse().join("")));
  });

  it("have a different picture when walking", () => {
    expect(characterRows("traveler", "down", "walkA")).not.toEqual(characterRows("traveler", "down", "stand"));
    expect(characterRows("traveler", "down", "walkA")).not.toEqual(characterRows("traveler", "down", "walkB"));
  });

  it("fall back to the Traveler for an unknown outfit", () => {
    expect(characterRows("mystery", "down", "stand")).toEqual(characterRows("traveler", "down", "stand"));
  });
});

describe("character colors", () => {
  it("paint the head, body, legs and boots in the player's colors", () => {
    const palette = characterPalette(SOME_COLORS);
    expect(palette).toMatchObject({ a: "#3f9a63", c: "#ee8a3c", p: "#3d67b8", b: "#7a4a2a" });
  });

  it("use a darker body color for the body shadow", () => {
    expect(characterPalette(SOME_COLORS).d).toBe(darken("#ee8a3c"));
    expect(darken("#ffffff", 0.5)).toBe("#808080");
    expect(darken("#000000")).toBe("#000000");
  });
});

describe("pet sprites", () => {
  it("are 16 x 16 pixels in every direction, and only use their own colors", () => {
    for (const pet of PETS) {
      for (const facing of FACINGS) {
        const rows = petRows(pet, facing);
        expect(isSquare(rows)).toBe(true);
        expect(usesOnly(rows, PET_PALETTES[pet])).toBe(true);
      }
    }
  });

  it("look different from each other", () => {
    const fronts = PETS.map((pet) => petRows(pet, "down").join());
    expect(new Set(fronts).size).toBe(3);
  });

  it("look right as the mirror of looking left", () => {
    const left = petRows("dog", "left");
    expect(petRows("dog", "right")).toEqual(left.map((row) => [...row].reverse().join("")));
  });
});

describe("the creature sprite", () => {
  it("is 16 x 16 pixels and only uses its own colors", () => {
    expect(isSquare(MOSSLING_ROWS)).toBe(true);
    expect(usesOnly(MOSSLING_ROWS, MOSSLING_PALETTE)).toBe(true);
  });
});
