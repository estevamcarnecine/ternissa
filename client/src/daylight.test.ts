import { describe, expect, it } from "vitest";
import {
  DAY_KEYS,
  DAY_PART_TERMS,
  INDOOR_DARK,
  WALL_DARK,
  JUKEBOX_COLOR,
  LAMP_COLOR,
  WINDOW_COLOR,
  darknessOf,
  daylightAt,
  dayPartAt,
  fireflies,
  hourNow,
  lightsOf,
  pondStars,
} from "./daylight";
import { FLOOR, GRASS, HALL, JUKEBOX, WALL, WATER, type MapView } from "./tileArt";

describe("daylightAt", () => {
  it("has no darkness and no lamps in the middle of the day", () => {
    for (const hour of [9, 12, 15]) {
      expect(daylightAt(hour).dark).toBe(0);
      expect(daylightAt(hour).lamps).toBe(0);
    }
  });

  it("is dark with all lamps on in the night", () => {
    for (const hour of [22, 23.5, 0, 3]) {
      expect(daylightAt(hour).dark).toBeGreaterThan(0.5);
      expect(daylightAt(hour).lamps).toBe(1);
    }
  });

  it("gets darker through the evening", () => {
    expect(daylightAt(17).dark).toBeLessThan(daylightAt(19).dark);
    expect(daylightAt(19).dark).toBeLessThan(daylightAt(21).dark);
  });

  it("matches each key hour exactly", () => {
    for (const key of DAY_KEYS.slice(0, -1)) {
      expect(daylightAt(key.hour).dark).toBeCloseTo(key.dark);
      expect(daylightAt(key.hour).tint[3]).toBeCloseTo(key.tint[3]);
    }
  });

  it("changes slowly: no jump between two minutes", () => {
    for (let minute = 0; minute < 24 * 60; minute++) {
      const a = daylightAt(minute / 60);
      const b = daylightAt((minute + 1) / 60);
      expect(Math.abs(a.dark - b.dark)).toBeLessThan(0.01);
      expect(Math.abs(a.lamps - b.lamps)).toBeLessThan(0.01);
    }
  });

  it("wraps around midnight", () => {
    expect(daylightAt(24)).toEqual(daylightAt(0));
    expect(daylightAt(-1)).toEqual(daylightAt(23));
  });

  it("keeps the tint a real color", () => {
    for (let hour = 0; hour < 24; hour += 0.25) {
      const [r, g, b, a] = daylightAt(hour).tint;
      for (const c of [r, g, b]) expect(c >= 0 && c <= 255).toBe(true);
      expect(a >= 0 && a <= 1).toBe(true);
    }
  });
});

describe("dayPartAt", () => {
  it("names each part of the day", () => {
    expect(dayPartAt(6)).toBe("dawn");
    expect(dayPartAt(9)).toBe("morning");
    expect(dayPartAt(14)).toBe("afternoon");
    expect(dayPartAt(18)).toBe("evening");
    expect(dayPartAt(22)).toBe("night");
    expect(dayPartAt(2)).toBe("night");
  });

  it("has English with Portuguese for every part", () => {
    for (const term of Object.values(DAY_PART_TERMS)) {
      expect(term.en).not.toBe("");
      expect(term.pt).not.toBe("");
    }
    expect(DAY_PART_TERMS.night).toEqual({ en: "Night", pt: "Noite" });
  });
});

describe("hourNow", () => {
  const date = new Date(2026, 0, 1, 14, 30);

  it("uses the clock: hours and minutes", () => {
    expect(hourNow(date)).toBe(14.5);
  });

  it("uses ?hour= from the page address when it is a real hour", () => {
    expect(hourNow(date, "?hour=22")).toBe(22);
    expect(hourNow(date, "?hour=6.5")).toBe(6.5);
  });

  it("ignores a wrong ?hour=", () => {
    for (const search of ["?hour=", "?hour=abc", "?hour=25", "?hour=-1"]) expect(hourNow(date, search)).toBe(14.5);
  });
});

// A building with a lamp-lit hall inside and the garden in front:
// row 0: wall (lamp over the hall), row 1: hall,
// row 2: wall facing the garden (windows), row 3: grass.
// prettier-ignore
const rows = [
  [WALL,  WALL,  WALL,    WALL,  WALL,  WALL ],
  [HALL,  HALL,  JUKEBOX, HALL,  HALL,  HALL ],
  [WALL,  WALL,  WALL,    WALL,  WALL,  WALL ],
  [GRASS, GRASS, GRASS,   WATER, GRASS, GRASS],
];
const view: MapView = { tileAt: (x, y) => rows[y]?.[x] };

describe("darknessOf", () => {
  it("is full in the garden, strong on walls and soft inside", () => {
    expect(darknessOf(view, 0, 0)).toBe(WALL_DARK);
    expect(WALL_DARK).toBeGreaterThan(INDOOR_DARK);
    expect(darknessOf(view, 0, 3)).toBe(1);
    expect(darknessOf(view, 3, 3)).toBe(1); // the pond
    expect(darknessOf(view, 0, 1)).toBe(INDOOR_DARK);
    expect(darknessOf({ tileAt: () => FLOOR }, 0, 0)).toBe(INDOOR_DARK);
  });
});

describe("lightsOf", () => {
  const lights = lightsOf(view, 6, 4);

  it("lights the disco machine", () => {
    expect(lights.filter((l) => l.color === JUKEBOX_COLOR)).toEqual([expect.objectContaining({ x: 2.5 })]);
  });

  it("makes the windows that face the garden glow", () => {
    const windows = lights.filter((l) => l.color === WINDOW_COLOR);
    expect(windows.length).toBeGreaterThan(0);
    for (const w of windows) expect(Math.floor(w.y)).toBe(2); // on the front wall
  });

  it("puts every wall lamp's glow on the floor below it", () => {
    for (const lamp of lights.filter((l) => l.color === LAMP_COLOR)) expect(Math.floor(lamp.y)).toBe(1);
  });

  it("keeps every light's strength between 0 and 1", () => {
    for (const light of lights) expect(light.strength > 0 && light.strength <= 1).toBe(true);
  });
});

describe("fireflies", () => {
  const area = { minX: 2, minY: 3, maxX: 10, maxY: 8 };

  it("makes as many as asked, inside the area", () => {
    for (const now of [0, 5000, 123456]) {
      const flies = fireflies(area, 12, now);
      expect(flies).toHaveLength(12);
      for (const f of flies) {
        expect(f.x >= area.minX && f.x <= area.maxX + 0.9).toBe(true);
        expect(f.y >= area.minY && f.y <= area.maxY + 0.9).toBe(true);
        expect(f.alpha >= 0 && f.alpha <= 1).toBe(true);
      }
    }
  });

  it("blinks: some are dark while others glow", () => {
    const alphas = fireflies(area, 12, 4000).map((f) => f.alpha);
    expect(alphas.some((a) => a < 0.1)).toBe(true);
    expect(alphas.some((a) => a > 0.5)).toBe(true);
  });

  it("moves slowly over time", () => {
    const [a] = fireflies(area, 1, 1000);
    const [b] = fireflies(area, 1, 1100);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.2);
  });
});

describe("pondStars", () => {
  const pond = Array.from({ length: 30 }, (_, i) => ({ x: i % 6, y: Math.floor(i / 6) }));

  it("puts stars on some water tiles, inside their tile", () => {
    const stars = pondStars(pond, 1000);
    expect(stars.length).toBeGreaterThan(0);
    expect(stars.length).toBeLessThan(pond.length);
    for (const s of stars) {
      expect(pond.some((t) => t.x === Math.floor(s.x) && t.y === Math.floor(s.y))).toBe(true);
      expect(s.alpha >= 0.1 && s.alpha <= 1).toBe(true);
    }
  });

  it("keeps each star in its place over time", () => {
    const a = pondStars(pond, 0).map((s) => [s.x, s.y]);
    const b = pondStars(pond, 9999).map((s) => [s.x, s.y]);
    expect(a).toEqual(b);
  });
});
