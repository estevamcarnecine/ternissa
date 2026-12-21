import { describe, expect, it } from "vitest";
import { canvasSize, snap } from "./screen";

describe("canvasSize", () => {
  it("uses one real pixel per CSS pixel on a normal screen", () => {
    expect(canvasSize(800, 600, 1)).toEqual({ width: 800, height: 600 });
  });

  it("gets more real pixels on a sharper screen", () => {
    expect(canvasSize(800, 600, 2)).toEqual({ width: 1600, height: 1200 });
    expect(canvasSize(800, 600, 1.25)).toEqual({ width: 1000, height: 750 });
  });

  it("rounds to whole pixels", () => {
    expect(canvasSize(801, 333, 1.5)).toEqual({ width: 1202, height: 500 });
  });

  it("treats a missing or broken ratio as 1", () => {
    expect(canvasSize(100, 50, 0)).toEqual({ width: 100, height: 50 });
    expect(canvasSize(100, 50, Number.NaN)).toEqual({ width: 100, height: 50 });
  });

  it("is never smaller than one pixel", () => {
    expect(canvasSize(0, 0, 2)).toEqual({ width: 1, height: 1 });
  });
});

describe("snap", () => {
  it("rounds to whole pixels on a normal screen", () => {
    expect(snap(10.4, 1)).toBe(10);
    expect(snap(10.6, 1)).toBe(11);
  });

  it("lands exactly on a real pixel on a sharper screen", () => {
    expect(snap(10.3, 2)).toBe(10.5);
    expect(snap(10.3, 1.25) * 1.25).toBe(13);
  });

  it("treats a broken ratio as 1", () => {
    expect(snap(3.7, 0)).toBe(4);
  });
});
