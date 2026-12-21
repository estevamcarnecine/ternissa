import { describe, expect, it } from "vitest";
import { motionSettings, shouldBounce } from "./cozy";

describe("shouldBounce", () => {
  it("bounces when the number grows", () => {
    expect(shouldBounce(10, 15)).toBe(true);
  });

  it("stays still the first time, when it is the same, or when it goes down", () => {
    expect(shouldBounce(undefined, 50)).toBe(false);
    expect(shouldBounce(15, 15)).toBe(false);
    expect(shouldBounce(15, 5)).toBe(false);
  });
});

describe("motionSettings", () => {
  it("moves everything normally", () => {
    expect(motionSettings(false)).toEqual({ treeSway: true, lampFlicker: true, breathing: true, dustPuffs: true });
  });

  it("calms everything for someone who asked for less motion", () => {
    expect(Object.values(motionSettings(true)).every((on) => on === false)).toBe(true);
  });
});
