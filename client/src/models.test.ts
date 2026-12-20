import { describe, expect, it } from "vitest";
import { renderShapes } from "./model3d";
import {
  CHARACTER_VIEW,
  MODEL_OUTFITS,
  MODEL_PETS,
  PET_VIEW,
  SLEEPER_HEAD_ROWS,
  YAW,
  characterShapes,
  characterView,
  legSwing,
  petShapes,
  petView,
} from "./models";
import { PET_PALETTES, type Facing, type Frame } from "./spriteData";

const COLORS = { head: "#3f9a63", body: "#ee8a3c", legs: "#3d67b8", boots: "#7a4a2a" };
const FACINGS: Facing[] = ["down", "right", "up", "left"];
const FRAMES: Frame[] = ["stand", "walkA", "pass", "walkB"];
const HEX = /^#[0-9a-f]{6}$/;

function picture(outfit: string, facing: Facing, frame: Frame, addon = "none") {
  return renderShapes(characterShapes(outfit, COLORS, frame, addon), characterView(facing));
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

describe("character models", () => {
  it("has a model for every outfit of the game", () => {
    expect(MODEL_OUTFITS).toEqual(["traveler", "guard", "student", "artist", "graduate"]);
  });

  it("paints every outfit, direction and walking picture at the same size, in real colors", () => {
    for (const outfit of MODEL_OUTFITS) {
      for (const facing of FACINGS) {
        const rows = picture(outfit, facing, "walkA");
        expect(rows).toHaveLength(CHARACTER_VIEW.height);
        expect(rows.every((row) => row.length === CHARACTER_VIEW.width)).toBe(true);
        for (const row of rows) for (const color of row) if (color) expect(color).toMatch(HEX);
      }
    }
  });

  it("fits inside the picture: the edges stay see-through", () => {
    for (const outfit of MODEL_OUTFITS) {
      const rows = picture(outfit, "down", "stand");
      expect(rows[0].every((c) => !c), outfit).toBe(true);
      expect(rows.every((row) => !row[0] && !row[CHARACTER_VIEW.width - 1]), outfit).toBe(true);
    }
  });

  it("stands with the feet on the feet row", () => {
    const rows = picture("traveler", "down", "stand");
    const lowest = rows.map((row, y) => (row.some(Boolean) ? y : -1)).reduce((a, b) => Math.max(a, b));
    expect(Math.abs(lowest - CHARACTER_VIEW.footRow)).toBeLessThanOrEqual(2);
  });

  it("uses the player's colors for the headwear, body, legs and boots", () => {
    const colors = characterShapes("traveler", COLORS, "stand").map((s) => s.color);
    for (const color of Object.values(COLORS)) expect(colors).toContain(color);
  });

  it("looks different in each direction", () => {
    const pictures = FACINGS.map((f) => JSON.stringify(picture("traveler", f, "stand")));
    expect(new Set(pictures).size).toBe(4);
  });

  it("swings the legs and arms when walking: one way, then the other", () => {
    expect(legSwing("stand")).toBe(0);
    expect(legSwing("pass")).toBe(0);
    expect(legSwing("walkA")).toBeGreaterThan(0);
    expect(legSwing("walkB")).toBe(-legSwing("walkA"));
    const [stand, a, , b] = FRAMES.map((frame) => picture("traveler", "right", frame));
    expect(same(a, stand)).toBe(false);
    expect(same(b, stand)).toBe(false);
    expect(same(a, b)).toBe(false);
  });

  it("adds the add-ons on top, and nothing for an unknown one", () => {
    const plain = characterShapes("student", COLORS, "stand");
    for (const addon of ["glasses", "scarf", "backpack", "crown"]) {
      expect(characterShapes("student", COLORS, "stand", addon).length, addon).toBeGreaterThan(plain.length);
    }
    expect(characterShapes("student", COLORS, "stand", "cape")).toEqual(plain);
  });

  it("falls back to the Traveler for an unknown outfit", () => {
    expect(characterShapes("mystery", COLORS, "stand")).toEqual(characterShapes("traveler", COLORS, "stand"));
  });

  it("turns a quarter for each side, and half to show the back", () => {
    expect(YAW.down).toBe(0);
    expect(YAW.up).toBeCloseTo(Math.PI);
    expect(YAW.right).toBeCloseTo(-YAW.left);
  });

  it("has the whole head in the rows shown for a sleeper", () => {
    const rows = picture("traveler", "down", "stand");
    const head = rows.slice(0, SLEEPER_HEAD_ROWS);
    expect(head.some((row) => row.some(Boolean))).toBe(true);
  });
});

describe("pet models", () => {
  it("has a model for every pet of the game", () => {
    expect(MODEL_PETS).toEqual(["cat", "dog", "bunny", "fox", "owl"]);
  });

  it("paints every pet, direction and walking picture at the same size, in real colors", () => {
    for (const pet of MODEL_PETS) {
      for (const facing of FACINGS) {
        for (const frame of FRAMES) {
          const rows = renderShapes(petShapes(pet, PET_PALETTES[pet], frame), petView(facing));
          expect(rows).toHaveLength(PET_VIEW.height);
          expect(rows.some((row) => row.some(Boolean)), `${pet} ${facing}`).toBe(true);
          for (const row of rows) for (const color of row) if (color) expect(color).toMatch(HEX);
        }
      }
    }
  });

  it("moves the legs when walking", () => {
    for (const pet of MODEL_PETS) {
      const stand = renderShapes(petShapes(pet, PET_PALETTES[pet], "stand"), petView("left"));
      const walk = renderShapes(petShapes(pet, PET_PALETTES[pet], "walkA"), petView("left"));
      expect(same(walk, stand), pet).toBe(false);
    }
  });

  it("looks different from each other", () => {
    const fronts = MODEL_PETS.map((pet) => JSON.stringify(renderShapes(petShapes(pet, PET_PALETTES[pet], "stand"), petView("down"))));
    expect(new Set(fronts).size).toBe(MODEL_PETS.length);
  });

  it("uses the pet's own colors", () => {
    const colors = petShapes("fox", PET_PALETTES.fox, "stand").map((s) => s.color);
    expect(colors).toContain(PET_PALETTES.fox.f);
  });
});
