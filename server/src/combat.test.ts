import { describe, expect, it } from "vitest";
import {
  MONSTER_DAMAGE,
  PLAYER_DAMAGE,
  PLAYER_MAX_HEALTH,
  applyDamage,
  applyHealing,
  rollDamage,
} from "./combat";

describe("the numbers", () => {
  it("characters have 100 hitpoints", () => {
    expect(PLAYER_MAX_HEALTH).toBe(100);
  });

  it("characters hit for 1 to 30, creatures for 1 to 15", () => {
    expect(PLAYER_DAMAGE).toEqual({ min: 1, max: 30 });
    expect(MONSTER_DAMAGE).toEqual({ min: 1, max: 15 });
  });
});

describe("rollDamage", () => {
  it("gives the lowest damage when random is 0", () => {
    expect(rollDamage(PLAYER_DAMAGE, () => 0)).toBe(1);
    expect(rollDamage(MONSTER_DAMAGE, () => 0)).toBe(1);
  });

  it("gives the highest damage when random is almost 1", () => {
    expect(rollDamage(PLAYER_DAMAGE, () => 0.9999)).toBe(30);
    expect(rollDamage(MONSTER_DAMAGE, () => 0.9999)).toBe(15);
  });

  it("always gives a whole number inside the range", () => {
    for (let i = 0; i < 1000; i++) {
      const player = rollDamage(PLAYER_DAMAGE, Math.random);
      expect(Number.isInteger(player)).toBe(true);
      expect(player).toBeGreaterThanOrEqual(1);
      expect(player).toBeLessThanOrEqual(30);

      const monster = rollDamage(MONSTER_DAMAGE, Math.random);
      expect(Number.isInteger(monster)).toBe(true);
      expect(monster).toBeGreaterThanOrEqual(1);
      expect(monster).toBeLessThanOrEqual(15);
    }
  });

  it("can give every value in the range", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 30; i++) seen.add(rollDamage(PLAYER_DAMAGE, () => i / 30));
    expect(seen.size).toBe(30);
  });

  it("stays inside the range even if random gives a bad number", () => {
    expect(rollDamage(MONSTER_DAMAGE, () => 1)).toBe(15);
    expect(rollDamage(MONSTER_DAMAGE, () => -1)).toBe(1);
  });
});

describe("applyDamage", () => {
  it("takes the damage away from health", () => {
    expect(applyDamage(100, 15)).toBe(85);
  });

  it("never goes below 0", () => {
    expect(applyDamage(10, 15)).toBe(0);
    expect(applyDamage(0, 5)).toBe(0);
  });
});

describe("applyHealing", () => {
  it("adds health", () => {
    expect(applyHealing(50, 5, 100)).toBe(55);
  });

  it("never goes above the maximum", () => {
    expect(applyHealing(98, 5, 100)).toBe(100);
    expect(applyHealing(100, 5, 100)).toBe(100);
  });
});
