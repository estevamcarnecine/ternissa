import { describe, expect, it } from "vitest";
import {
  BREATH_MS,
  LOOK_MS,
  PUFF_MS,
  RIPPLE_MS,
  breathLift,
  butterflies,
  isBlinking,
  lookAround,
  puffAt,
  rippleAt,
  seedOf,
  startsWalking,
  treeSway,
  waterNextTo,
} from "./alive";
import { SLIDE_MS } from "./motion";

describe("seedOf", () => {
  it("is the same for the same id, between 0 and 1", () => {
    expect(seedOf("abc")).toBe(seedOf("abc"));
    for (const id of ["", "a", "librarian", "player-123"]) {
      expect(seedOf(id) >= 0 && seedOf(id) < 1).toBe(true);
    }
  });

  it("differs between ids", () => {
    expect(seedOf("librarian")).not.toBe(seedOf("cook"));
  });
});

describe("breathing", () => {
  it("rises and falls once per breath", () => {
    const lifts = Array.from({ length: 32 }, (_, i) => breathLift((i * BREATH_MS) / 32, 0));
    expect(lifts).toContain(0);
    expect(lifts).toContain(1);
    expect(breathLift(0, 0.2)).toBe(breathLift(BREATH_MS, 0.2)); // the same moment of the next breath
  });

  it("is out of step for different people", () => {
    const together = Array.from({ length: 40 }, (_, i) => breathLift(i * 100, 0) === breathLift(i * 100, 0.5));
    expect(together).toContain(false);
  });
});

describe("blinking", () => {
  it("blinks only for short moments", () => {
    let blinking = 0;
    for (let now = 0; now < 60000; now += 10) if (isBlinking(now, 0.3)) blinking++;
    expect(blinking).toBeGreaterThan(0);
    expect(blinking / 6000).toBeLessThan(0.08); // eyes open most of the time
  });

  it("blinks at least once every 6 seconds", () => {
    for (const seed of [0, 0.5, 0.99]) {
      let seen = false;
      for (let now = 0; now < 6000; now += 10) if (isBlinking(now, seed)) seen = true;
      expect(seen).toBe(true);
    }
  });
});

describe("lookAround", () => {
  it("mostly looks ahead, sometimes to each side", () => {
    const looks = Array.from({ length: 100 }, (_, i) => lookAround("down", (i * LOOK_MS) / 100, 0));
    expect(looks.filter((f) => f === "down").length).toBeGreaterThan(70);
    expect(looks).toContain("left");
    expect(looks).toContain("right");
    expect(looks).not.toContain("up"); // never turns its back
  });

  it("glances up and down when facing a side", () => {
    const looks = new Set(Array.from({ length: 100 }, (_, i) => lookAround("left", (i * LOOK_MS) / 100, 0)));
    expect(looks).toEqual(new Set(["left", "down", "up"]));
  });
});

describe("treeSway", () => {
  it("leans at most one pixel each way", () => {
    const leans = new Set<number>();
    for (let now = 0; now < 20000; now += 50) leans.add(treeSway(now, 3, 7));
    expect(leans).toEqual(new Set([-1, 0, 1]));
  });

  it("moves trees at different moments", () => {
    const apart = Array.from({ length: 50 }, (_, i) => treeSway(i * 200, 1, 1) !== treeSway(i * 200, 8, 4));
    expect(apart).toContain(true);
  });
});

describe("butterflies", () => {
  const area = { minX: 2, minY: 3, maxX: 12, maxY: 9 };

  it("stays inside the garden", () => {
    for (const now of [0, 3333, 99999]) {
      const flies = butterflies(area, 6, now);
      expect(flies).toHaveLength(6);
      for (const b of flies) {
        expect(b.x >= area.minX && b.x <= area.maxX + 0.9).toBe(true);
        expect(b.y >= area.minY && b.y <= area.maxY + 0.9).toBe(true);
      }
    }
  });

  it("flaps its wings", () => {
    const states = new Set(Array.from({ length: 10 }, (_, i) => butterflies(area, 1, i * 60)[0].open));
    expect(states).toEqual(new Set([true, false]));
  });
});

describe("pond ripples", () => {
  const isWater = (x: number, y: number) => x === 5 && y === 5;

  it("finds the water right next to someone", () => {
    expect(waterNextTo({ x: 5, y: 4 }, isWater)).toEqual({ x: 5, y: 5 });
    expect(waterNextTo({ x: 6, y: 5 }, isWater)).toEqual({ x: 5, y: 5 });
    expect(waterNextTo({ x: 6, y: 6 }, isWater)).toBeNull(); // only diagonal
    expect(waterNextTo({ x: 0, y: 0 }, isWater)).toBeNull();
  });

  it("grows and fades, then is gone", () => {
    const start = rippleAt(0)!;
    const later = rippleAt(RIPPLE_MS / 2)!;
    expect(later.radius).toBeGreaterThan(start.radius);
    expect(later.alpha).toBeLessThan(start.alpha);
    expect(rippleAt(RIPPLE_MS)).toBeNull();
    expect(rippleAt(-1)).toBeNull();
  });
});

describe("dust puffs", () => {
  const still = { fromX: 1, fromY: 1, toX: 1, toY: 1, startedAt: 0, steps: 0 };
  const walking = { fromX: 1, fromY: 1, toX: 2, toY: 1, startedAt: 1000, steps: 1 };

  it("puffs only on the first step, not while already walking", () => {
    expect(startsWalking(still, 1000)).toBe(true);
    expect(startsWalking(walking, 1000 + SLIDE_MS / 2)).toBe(false);
    expect(startsWalking(walking, 1000 + SLIDE_MS + 1)).toBe(true); // stopped, then walks again
    expect(startsWalking(undefined, 0)).toBe(false); // just arrived in the game
  });

  it("spreads out and fades, then is gone", () => {
    const start = puffAt(0);
    const later = puffAt(PUFF_MS / 2);
    expect(start).toHaveLength(3);
    expect(Math.abs(later[0].dx)).toBeGreaterThan(Math.abs(start[0].dx));
    expect(later[0].alpha).toBeLessThan(start[0].alpha);
    expect(puffAt(PUFF_MS)).toEqual([]);
  });
});
