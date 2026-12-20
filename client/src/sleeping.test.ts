import { describe, expect, it } from "vitest";
import {
  FULL_SLEEP_MS,
  clockText,
  energyWhileSleeping,
  fullInTerm,
  isBedAt,
  isNextTo,
  mistakeCostTerm,
} from "./sleeping";
import { TERMS } from "./terms";

describe("mistakes", () => {
  it("say how many sleep points they cost, in English and Portuguese", () => {
    expect(mistakeCostTerm(1)).toEqual({ en: "−10 sleep points", pt: "−10 pontos de sono" });
    expect(mistakeCostTerm(3)).toEqual({ en: "−30 sleep points", pt: "−30 pontos de sono" });
  });
});

describe("beds", () => {
  const map = [
    [1, 1, 1],
    [1, 11, 2],
  ];

  it("finds a bed tile", () => {
    expect(isBedAt(map, { x: 1, y: 1 })).toBe(true);
    expect(isBedAt(map, { x: 2, y: 1 })).toBe(false);
    expect(isBedAt(map, { x: 9, y: 9 })).toBe(false); // off the map
  });

  it("lets you sleep on a bed or next to it, diagonals too", () => {
    expect(isNextTo({ x: 1, y: 1 }, { x: 1, y: 1 })).toBe(true);
    expect(isNextTo({ x: 2, y: 2 }, { x: 1, y: 1 })).toBe(true);
    expect(isNextTo({ x: 3, y: 1 }, { x: 1, y: 1 })).toBe(false);
  });
});

describe("the sleeping screen", () => {
  it("fills the sleep points up like the server: full after 30 minutes", () => {
    expect(energyWhileSleeping(20, FULL_SLEEP_MS)).toBe(20);
    expect(energyWhileSleeping(20, FULL_SLEEP_MS / 2)).toBe(60);
    expect(energyWhileSleeping(20, 0)).toBe(100);
    expect(energyWhileSleeping(20, -5000)).toBe(100);
  });

  it("shows the time left as minutes and seconds", () => {
    expect(clockText(FULL_SLEEP_MS)).toBe("30:00");
    expect(clockText(65_000)).toBe("1:05");
    expect(clockText(500)).toBe("0:01");
    expect(clockText(-1)).toBe("0:00");
  });

  it("says when you will be full, in English and Portuguese", () => {
    expect(fullInTerm(65_000)).toEqual({ en: "Full in 1:05", pt: "Cheio em 1:05" });
    expect(fullInTerm(0)).toBeNull();
  });

  it("has every sleep text in English and Portuguese", () => {
    for (const term of [TERMS.wantToSleep, TERMS.sleepHelp, TERMS.sleep, TERMS.notNow, TERMS.sleeping, TERMS.wakeUp, TERMS.rested]) {
      expect(term.en).not.toBe("");
      expect(term.pt).not.toBe("");
    }
  });
});
