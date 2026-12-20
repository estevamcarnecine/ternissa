import { describe, expect, it } from "vitest";
import {
  FULL_SLEEP_MS,
  MAX_SLEEP,
  MISTAKE_COST,
  checkSleep,
  checkSleptAt,
  energyAfterSleep,
  fullAt,
  tire,
} from "./sleep";

describe("the sleep rules", () => {
  it("uses the agreed numbers", () => {
    expect(MAX_SLEEP).toBe(100);
    expect(MISTAKE_COST).toBe(10);
    expect(FULL_SLEEP_MS).toBe(30 * 60 * 1000);
  });
});

describe("tire", () => {
  it("takes points away", () => {
    expect(tire(100, 10)).toBe(90);
  });

  it("never goes below 0", () => {
    expect(tire(5, 10)).toBe(0);
    expect(tire(0, 10)).toBe(0);
  });
});

describe("energyAfterSleep", () => {
  it("gives nothing back without sleeping", () => {
    expect(energyAfterSleep(40, 1000, 1000)).toBe(40);
  });

  it("fills up completely after 30 minutes", () => {
    expect(energyAfterSleep(0, 0, FULL_SLEEP_MS)).toBe(100);
    expect(energyAfterSleep(70, 0, FULL_SLEEP_MS * 3)).toBe(100);
  });

  it("fills half of what was missing after 15 minutes", () => {
    expect(energyAfterSleep(0, 0, FULL_SLEEP_MS / 2)).toBe(50);
    expect(energyAfterSleep(60, 0, FULL_SLEEP_MS / 2)).toBe(80);
  });

  it("gives whole points", () => {
    expect(Number.isInteger(energyAfterSleep(0, 0, 12_345))).toBe(true);
  });

  it("does not take points away if the clock went back", () => {
    expect(energyAfterSleep(30, 5000, 1000)).toBe(30);
  });
});

describe("fullAt", () => {
  it("is 30 minutes after falling asleep", () => {
    expect(fullAt(1000)).toBe(1000 + FULL_SLEEP_MS);
  });
});

describe("checkSleep", () => {
  it("keeps a whole number from 0 to 100", () => {
    expect(checkSleep(0)).toBe(0);
    expect(checkSleep(57)).toBe(57);
    expect(checkSleep(100)).toBe(100);
  });

  it("gives full points for anything else", () => {
    for (const bad of [-1, 101, 4.5, "50", null, undefined, {}, NaN]) expect(checkSleep(bad)).toBe(100);
  });
});

describe("checkSleptAt", () => {
  it("keeps a time", () => {
    expect(checkSleptAt(1_700_000_000_000)).toBe(1_700_000_000_000);
  });

  it("gives 0 (awake) for anything else", () => {
    for (const bad of [0, -5, 1.5, "1", null, undefined]) expect(checkSleptAt(bad)).toBe(0);
  });
});
