import { describe, expect, it } from "vitest";
import { BIRD_WAIT, THROUGH_WALLS, ambientLevels, birdChirp, surfaceOf, waitBetween } from "./ambience";
import { FENCE, FLOOR, FLOWERS, GRASS, HALL, PATH, WATER } from "./tileArt";

describe("ambientLevels", () => {
  it("has birds in the day and crickets at night", () => {
    expect(ambientLevels(0, true, undefined)).toEqual({ birds: 1, crickets: 0, pages: 0 });
    expect(ambientLevels(1, true, undefined)).toEqual({ birds: 0, crickets: 1, pages: 0 });
  });

  it("mixes both at dusk", () => {
    const dusk = ambientLevels(0.5, true, undefined);
    expect(dusk.birds).toBeCloseTo(0.5);
    expect(dusk.crickets).toBeCloseTo(0.5);
  });

  it("is soft inside, through the walls", () => {
    expect(ambientLevels(0, false, "classroom").birds).toBeCloseTo(THROUGH_WALLS);
    expect(ambientLevels(1, false, "dormitory").crickets).toBeCloseTo(THROUGH_WALLS);
  });

  it("turns pages only in the library", () => {
    expect(ambientLevels(0, false, "library").pages).toBe(1);
    expect(ambientLevels(0, false, "classroom").pages).toBe(0);
  });

  it("keeps the night between 0 and 1", () => {
    expect(ambientLevels(5, true, undefined).crickets).toBe(1);
    expect(ambientLevels(-1, true, undefined).birds).toBe(1);
  });
});

describe("surfaceOf", () => {
  it("knows the garden: grass, flowers, fences and dirt paths", () => {
    expect(surfaceOf(GRASS, "garden")).toBe("grass");
    expect(surfaceOf(FLOWERS, undefined)).toBe("grass");
    expect(surfaceOf(FENCE, undefined)).toBe("grass");
    expect(surfaceOf(WATER, undefined)).toBe("grass");
    expect(surfaceOf(PATH, undefined)).toBe("dirt");
  });

  it("knows the floors inside: stone halls, wood, carpet and the dance floor", () => {
    expect(surfaceOf(HALL, undefined)).toBe("stone");
    expect(surfaceOf(FLOOR, "classroom")).toBe("wood");
    expect(surfaceOf(FLOOR, "library")).toBe("wood");
    expect(surfaceOf(FLOOR, "dormitory")).toBe("carpet");
    expect(surfaceOf(FLOOR, "listening")).toBe("dance");
    expect(surfaceOf(FLOOR, "cafeteria")).toBe("stone");
  });

  it("sounds like wood for anything unknown", () => {
    expect(surfaceOf(undefined, undefined)).toBe("wood");
  });
});

describe("waitBetween", () => {
  it("stays in the range", () => {
    expect(waitBetween(BIRD_WAIT, 0)).toBe(BIRD_WAIT[0]);
    expect(waitBetween(BIRD_WAIT, 1)).toBe(BIRD_WAIT[1]);
    expect(waitBetween(BIRD_WAIT, 0.5)).toBe((BIRD_WAIT[0] + BIRD_WAIT[1]) / 2);
    expect(waitBetween(BIRD_WAIT, 7)).toBe(BIRD_WAIT[1]);
  });
});

describe("birdChirp", () => {
  it("whistles 2 to 4 rising notes, panned left or right", () => {
    for (const r of [0, 0.3, 0.999]) {
      const chirp = birdChirp(() => r);
      expect(chirp.notes >= 2 && chirp.notes <= 4).toBe(true);
      expect(chirp.to).toBeGreaterThan(chirp.from);
      expect(Math.abs(chirp.pan)).toBeLessThanOrEqual(0.8);
    }
  });

  it("sounds different for different birds", () => {
    expect(birdChirp(() => 0.1)).not.toEqual(birdChirp(() => 0.9));
  });
});
