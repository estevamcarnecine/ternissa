import { describe, expect, it } from "vitest";
import { dustMotes, litWindows, petals, sparkles, waterTiles } from "./ambient";
import { FLOOR, GRASS, WALL, WATER, type MapView } from "./tileArt";

// prettier-ignore
const rows = [
  [WALL,  WALL,  WALL,  WALL ],
  [FLOOR, FLOOR, FLOOR, FLOOR],
  [GRASS, WATER, WATER, GRASS],
];
const view: MapView = { tileAt: (x, y) => rows[y]?.[x] };

describe("ambient touches", () => {
  it("finds the windows that light a room and the water tiles", () => {
    expect(litWindows(view, 4, 3)).toEqual([{ x: 1, y: 0 }]); // every third wall on the top edge
    expect(waterTiles(view, 4, 3)).toEqual([{ x: 1, y: 2 }, { x: 2, y: 2 }]);
  });

  it("keeps the dust in the light under its window, always see-through", () => {
    for (let now = 0; now < 20000; now += 700) {
      const motes = dustMotes([{ x: 1, y: 0 }], now);
      expect(motes).toHaveLength(4);
      for (const mote of motes) {
        expect(mote.x).toBeGreaterThan(1);
        expect(mote.x).toBeLessThan(2.5);
        expect(mote.y).toBeGreaterThanOrEqual(1);
        expect(mote.y).toBeLessThanOrEqual(2.5);
        expect(mote.alpha).toBeGreaterThanOrEqual(0);
        expect(mote.alpha).toBeLessThanOrEqual(0.75);
      }
    }
  });

  it("is the same at the same time, so it never jumps", () => {
    expect(dustMotes([{ x: 1, y: 0 }], 1234)).toEqual(dustMotes([{ x: 1, y: 0 }], 1234));
    expect(petals({ minX: 0, minY: 0, maxX: 9, maxY: 4 }, 5, 999)).toEqual(petals({ minX: 0, minY: 0, maxX: 9, maxY: 4 }, 5, 999));
  });

  it("keeps the petals over their area while they drift", () => {
    const area = { minX: 2, minY: 10, maxX: 20, maxY: 15 };
    for (let now = 0; now < 60000; now += 3700) {
      for (const petal of petals(area, 12, now)) {
        expect(petal.x).toBeGreaterThanOrEqual(area.minX);
        expect(petal.x).toBeLessThan(area.maxX + 1);
        expect(petal.y).toBeGreaterThanOrEqual(area.minY);
        expect(petal.y).toBeLessThan(area.maxY + 1);
        expect(petal.color).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  it("twinkles only now and then, on the water", () => {
    const tiles = [{ x: 1, y: 2 }, { x: 2, y: 2 }];
    let seen = 0;
    for (let now = 0; now < 20000; now += 50) {
      for (const s of sparkles(tiles, now)) {
        seen++;
        expect(Math.floor(s.x)).toBeGreaterThanOrEqual(1);
        expect(s.y).toBeGreaterThanOrEqual(2);
        expect(s.y).toBeLessThan(3);
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(seen).toBeLessThan(400 * 2 * 0.2); // shown well under a fifth of the time
  });
});
