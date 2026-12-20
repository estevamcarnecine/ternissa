import { describe, expect, it } from "vitest";
import {
  ADDON_COLORS,
  PET_PALETTES,
  bobPixels,
  isKnownAddon,
  legRowIndexes,
  pixelGroups,
  SPRITE_SIZE,
  characterPalette,
  characterRows,
  darken,
  petRows,
  topLitPixels,
  OUTLINE_SHADE,
  RIGHT_SHADE,
  lighten,
  shadedColors,
  type Facing,
  type Frame,
} from "./spriteData";

const OUTFITS = ["traveler", "guard", "student", "artist", "graduate"];
const PETS = ["cat", "dog", "bunny", "fox", "owl"];
const ADDONS = ["glasses", "scarf", "backpack", "crown"];
const FACINGS: Facing[] = ["up", "down", "left", "right"];
const FRAMES: Frame[] = ["stand", "walkA", "pass", "walkB"];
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
    expect(new Set(heads).size).toBe(OUTFITS.length);
  });

  it("look right as the mirror of looking left", () => {
    const left = characterRows("guard", "left", "stand");
    const right = characterRows("guard", "right", "stand");
    expect(right).toEqual(left.map((row) => [...row].reverse().join("")));
  });

  it("move their feet when walking, in every direction", () => {
    for (const facing of FACINGS) {
      const [stand, a, b] = (["stand", "walkA", "walkB"] as Frame[]).map((frame) => characterRows("traveler", facing, frame).join());
      expect(a, facing).not.toBe(stand);
      expect(b, facing).not.toBe(stand);
      expect(a, facing).not.toBe(b);
    }
  });

  it("only change the legs when walking: the head and body stay the same", () => {
    const stand = characterRows("guard", "left", "stand");
    expect(characterRows("guard", "left", "walkA").slice(0, 13)).toEqual(stand.slice(0, 13));
  });

  it("have the feet together when they pass each other, with the body bobbing up", () => {
    expect(characterRows("artist", "down", "pass")).toEqual(characterRows("artist", "down", "stand"));
    expect(bobPixels("pass")).toBe(1);
    for (const frame of ["stand", "walkA", "walkB"] as Frame[]) expect(bobPixels(frame)).toBe(0);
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

  it("paint the far leg in shadow: darker legs and boots", () => {
    const palette = characterPalette(SOME_COLORS);
    expect(palette.r).toBe(darken("#3d67b8"));
    expect(palette.m).toBe(darken("#7a4a2a"));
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
        for (const frame of FRAMES) {
          const rows = petRows(pet, facing, frame);
          expect(isSquare(rows)).toBe(true);
          expect(usesOnly(rows, PET_PALETTES[pet])).toBe(true);
        }
      }
    }
  });

  it("look different from each other", () => {
    const fronts = PETS.map((pet) => petRows(pet, "down").join());
    expect(new Set(fronts).size).toBe(PETS.length);
  });

  it("look right as the mirror of looking left", () => {
    const left = petRows("dog", "left");
    expect(petRows("dog", "right")).toEqual(left.map((row) => [...row].reverse().join("")));
    const walking = petRows("dog", "left", "walkA");
    expect(petRows("dog", "right", "walkA")).toEqual(walking.map((row) => [...row].reverse().join("")));
  });

  it("move their legs when walking, in every direction, and only their legs", () => {
    for (const pet of PETS) {
      for (const facing of FACINGS) {
        const stand = petRows(pet, facing);
        const a = petRows(pet, facing, "walkA");
        const b = petRows(pet, facing, "walkB");
        expect(a, `${pet} ${facing}`).not.toEqual(stand);
        expect(b, `${pet} ${facing}`).not.toEqual(stand);
        expect(a, `${pet} ${facing}`).not.toEqual(b);
        const legs = legRowIndexes(stand);
        expect(legs.length, `${pet} ${facing}`).toBeGreaterThan(0);
        const body = (rows: string[]) => rows.slice(0, legs[0]);
        expect(body(a)).toEqual(body(stand));
      }
    }
  });

  it("stand still with the feet together when their feet pass each other", () => {
    expect(petRows("cat", "down", "pass")).toEqual(petRows("cat", "down"));
  });

  it("swing their legs apart from the side", () => {
    const row = petRows("cat", "left", "walkA")[12]; // the cat's upper leg row, from the side
    expect(pixelGroups(row)).toEqual([[1, 3], [11, 13]]); // front leg forward, back leg back
  });
});

describe("finding legs", () => {
  it("splits a row into pieces of colored pixels", () => {
    expect(pixelGroups("..ofo.....ofo...")).toEqual([[2, 4], [10, 12]]);
    expect(pixelGroups("................")).toEqual([]);
  });

  it("finds the leg rows at the bottom: two pieces, under a body of one piece", () => {
    expect(legRowIndexes(["..ooooo.", ".offffo.", ".o..o...", "........"])).toEqual([2]);
    expect(legRowIndexes(["..ooooo.", ".o..o...", ".o..o..."])).toEqual([1, 2]);
  });
});

describe("add-ons", () => {
  it("keep every character 16 x 16 and only use letters that have a color", () => {
    const palette = characterPalette(SOME_COLORS);
    for (const addon of ADDONS) {
      for (const outfit of OUTFITS) {
        for (const facing of FACINGS) {
          const rows = characterRows(outfit, facing, "stand", addon);
          expect(isSquare(rows)).toBe(true);
          expect(usesOnly(rows, palette)).toBe(true);
        }
      }
    }
  });

  it("show on the character, each in its own way", () => {
    const plain = characterRows("student", "down", "stand").join();
    const worn = ADDONS.map((addon) => characterRows("student", "down", "stand", addon).join());
    for (const rows of worn) expect(rows).not.toBe(plain);
    expect(new Set(worn).size).toBe(ADDONS.length);
    // A backpack is mostly seen from behind.
    expect(characterRows("student", "up", "stand", "backpack")).not.toEqual(characterRows("student", "up", "stand"));
  });

  it("change nothing for 'none' or an unknown add-on", () => {
    const plain = characterRows("guard", "left", "walkA");
    expect(characterRows("guard", "left", "walkA", "none")).toEqual(plain);
    expect(characterRows("guard", "left", "walkA", "cape")).toEqual(plain);
    expect(isKnownAddon("scarf")).toBe(true);
    expect(isKnownAddon("none")).toBe(false);
  });

  it("look right as the mirror of looking left", () => {
    const left = characterRows("artist", "left", "stand", "backpack");
    expect(characterRows("artist", "right", "stand", "backpack")).toEqual(left.map((row) => [...row].reverse().join("")));
  });

  it("have fixed colors that are real hex colors", () => {
    for (const color of Object.values(ADDON_COLORS)) expect(color).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("light on top of the sprites", () => {
  it("lights the first colored pixel under the top outline", () => {
    // prettier-ignore
    const rows = [
      "..oo..",
      ".obbo.",
      ".obbo.",
      "..oo..",
    ];
    const lit = topLitPixels(rows);
    expect(lit[1]).toEqual([false, false, true, true, false, false]);
    expect(lit[2]).toEqual([false, false, false, false, false, false]); // not deeper inside
    expect(lit[0].every((p) => !p)).toBe(true); // never the outline itself
  });

  it("lights some pixels of a real character", () => {
    const lit = topLitPixels(characterRows("traveler", "down", "stand"));
    expect(lit.flat().some(Boolean)).toBe(true);
  });
});

describe("3D shading on characters and pets", () => {
  // A tiny round thing: c in the middle, outlined.
  const rows = ["......", "..oo..", ".occo.", ".occo.", "..oo..", "......"];
  const palette = { o: "#2b2333", c: "#40a060" };

  it("leaves see-through pixels see-through", () => {
    expect(shadedColors(rows, palette)[0][0]).toBeUndefined();
  });

  it("paints the outline as a dark shade of the color next to it, not plain black", () => {
    const colors = shadedColors(rows, palette);
    expect(colors[1][2]).toBe(darken("#40a060", OUTLINE_SHADE));
    expect(colors[1][2]).not.toBe("#2b2333");
  });

  it("keeps the outline color where nothing colored is next to it", () => {
    expect(shadedColors(["o"], palette)[0][0]).toBe("#2b2333");
  });

  it("lights the top and shades the right edge", () => {
    const colors = shadedColors(rows, palette);
    expect(colors[2][2]).toBe(lighten("#40a060", 1.2)); // right under the top outline
    expect(colors[3][3]).toBe(darken("#40a060", RIGHT_SHADE)); // the outline is on its right
    expect(colors[3][2]).toBe("#40a060"); // in the middle: its own color
  });

  it("gives every character and pet pixel a real color", () => {
    const shaded = shadedColors(characterRows("traveler", "down", "walkA"), characterPalette(SOME_COLORS));
    for (const row of shaded) for (const color of row) if (color) expect(color).toMatch(/^#[0-9a-f]{6}$/);
  });
});
