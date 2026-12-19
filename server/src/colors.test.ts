import { describe, expect, it } from "vitest";
import { BODY_PARTS, COLORS, COLOR_IDS, DEFAULT_COLORS, isBodyPart, isColorId } from "./colors";

describe("outfit colors", () => {
  it("has 10 colors, each with a paint color and an English + Portuguese name", () => {
    expect(COLORS).toHaveLength(10);
    expect(COLORS.map((c) => c.id)).toEqual([...COLOR_IDS]);
    for (const color of COLORS) {
      expect(color.hex).toMatch(/^#[0-9a-f]{6}$/);
      expect(color.name.en).not.toBe("");
      expect(color.name.pt).not.toBe("");
    }
  });

  it("uses the agreed translations", () => {
    const names = Object.fromEntries(COLORS.map((c) => [c.name.en, c.name.pt]));
    expect(names).toMatchObject({ Red: "Vermelho", Blue: "Azul", Green: "Verde", Black: "Preto" });
  });

  it("has four parts to color: head, body, legs and boots", () => {
    expect([...BODY_PARTS]).toEqual(["head", "body", "legs", "boots"]);
  });

  it("starts everyone with a color from the list for every part", () => {
    for (const part of BODY_PARTS) expect(isColorId(DEFAULT_COLORS[part])).toBe(true);
  });
});

describe("checking what the client sends", () => {
  it("accepts only our color ids", () => {
    for (const id of COLOR_IDS) expect(isColorId(id)).toBe(true);
    for (const bad of ["Red", "#ff0000", "rainbow", "", "__proto__", 3, null, undefined, {}]) {
      expect(isColorId(bad)).toBe(false);
    }
  });

  it("accepts only our body parts", () => {
    for (const part of BODY_PARTS) expect(isBodyPart(part)).toBe(true);
    for (const bad of ["hands", "Head", "", "__proto__", "toString", 0, null]) {
      expect(isBodyPart(bad)).toBe(false);
    }
  });
});
