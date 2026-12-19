// Tests for the village map and its places.

import { describe, expect, it } from "vitest";
import {
  FENCE,
  FLOOR,
  GRASS,
  HUNTING_ZONE,
  MAP_HEIGHT,
  MAP_WIDTH,
  MONSTER_SPAWN,
  PLACES,
  PROTECTION_ZONE,
  ROAD,
  ROOF,
  START_POSITION,
  TREE,
  WALL,
  isInArea,
  parseMap,
  worldMap,
  type Area,
} from "./map";
import { STEPS, isWalkable, type Position } from "./movement";

// Every tile someone could walk to from `start` (a flood fill).
function reachableFrom(start: Position): Set<string> {
  const key = (p: Position) => `${p.x},${p.y}`;
  const seen = new Set([key(start)]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    for (const step of Object.values(STEPS)) {
      const next = { x: queue[i].x + step.x, y: queue[i].y + step.y };
      if (!isWalkable(worldMap, next) || seen.has(key(next))) continue;
      seen.add(key(next));
      queue.push(next);
    }
  }
  return seen;
}

function tilesIn(area: Area): Position[] {
  const tiles: Position[] = [];
  for (let y = area.minY; y <= area.maxY; y++) {
    for (let x = area.minX; x <= area.maxX; x++) tiles.push({ x, y });
  }
  return tiles;
}

function place(id: string) {
  const found = PLACES.find((p) => p.id === id);
  if (!found) throw new Error(`no place ${id}`);
  return found;
}

describe("parseMap", () => {
  it("turns each letter into the right tile", () => {
    expect(parseMap([".#_=RfT"])).toEqual([[GRASS, WALL, FLOOR, ROAD, ROOF, FENCE, TREE]]);
  });

  it("refuses an unknown letter, so typos are caught", () => {
    expect(() => parseMap(["..X.."])).toThrow(/unknown map letter "X" at \(2,0\)/);
  });

  it("refuses rows of different lengths", () => {
    expect(() => parseMap(["...", ".."])).toThrow(/row 1/);
  });
});

describe("the world map", () => {
  it("is 30 tiles wide and 20 tiles tall", () => {
    expect(MAP_WIDTH).toBe(30);
    expect(MAP_HEIGHT).toBe(20);
    for (const row of worldMap) expect(row).toHaveLength(30);
  });

  it("is closed all around the edge", () => {
    for (let x = 0; x < MAP_WIDTH; x++) {
      expect(isWalkable(worldMap, { x, y: 0 })).toBe(false);
      expect(isWalkable(worldMap, { x, y: MAP_HEIGHT - 1 })).toBe(false);
    }
    for (let y = 0; y < MAP_HEIGHT; y++) {
      expect(isWalkable(worldMap, { x: 0, y })).toBe(false);
      expect(isWalkable(worldMap, { x: MAP_WIDTH - 1, y })).toBe(false);
    }
  });
});

describe("the village", () => {
  const reachable = reachableFrom(START_POSITION);
  const canReach = (p: Position) => reachable.has(`${p.x},${p.y}`);

  it("starts characters inside the depot, which is the protection zone", () => {
    expect(PROTECTION_ZONE).toEqual(place("depot").area);
    expect(isInArea(PROTECTION_ZONE, START_POSITION)).toBe(true);
    for (const tile of tilesIn(PROTECTION_ZONE)) expect(worldMap[tile.y][tile.x]).toBe(FLOOR);
  });

  it("lets you walk from the depot into the bank and the post office", () => {
    for (const id of ["bank", "post-office"]) {
      for (const tile of tilesIn(place(id).area)) {
        expect(worldMap[tile.y][tile.x]).toBe(FLOOR);
        expect(canReach(tile)).toBe(true);
      }
    }
  });

  it("has six solid houses", () => {
    const houses = PLACES.filter((p) => p.kind === "house");
    expect(houses).toHaveLength(6);
    for (const house of houses) {
      for (const tile of tilesIn(house.area)) expect(worldMap[tile.y][tile.x]).toBe(ROOF);
    }
  });

  it("lets you walk from the depot into the hunting zone", () => {
    const huntingTiles = tilesIn(HUNTING_ZONE).filter((t) => isWalkable(worldMap, t));
    expect(huntingTiles.length).toBeGreaterThan(0);
    for (const tile of huntingTiles) expect(canReach(tile)).toBe(true);
  });

  it("separates the hunting zone with a fence, open only at the gate on the road", () => {
    const fenceX = HUNTING_ZONE.minX - 1;
    for (let y = HUNTING_ZONE.minY; y <= HUNTING_ZONE.maxY; y++) {
      const tile = worldMap[y][fenceX];
      if (y === 7) expect(tile).toBe(ROAD); // the gate
      else expect(tile).toBe(FENCE);
    }
  });

  it("puts the creature's spawn point inside the hunting zone, on open ground", () => {
    expect(isInArea(HUNTING_ZONE, MONSTER_SPAWN)).toBe(true);
    expect(isWalkable(worldMap, MONSTER_SPAWN)).toBe(true);
  });
});

describe("place names", () => {
  it("every place has an English name and a Portuguese translation", () => {
    for (const p of PLACES) {
      expect(p.name.en.trim()).not.toBe("");
      expect(p.name.pt.trim()).not.toBe("");
    }
  });

  it("uses the agreed words", () => {
    expect(place("depot").name).toEqual({ en: "Depot", pt: "Depósito" });
    expect(place("bank").name).toEqual({ en: "Bank", pt: "Banco" });
    expect(place("post-office").name).toEqual({ en: "Post Office", pt: "Correios" });
    expect(place("house-1").name).toEqual({ en: "House", pt: "Casa" });
    expect(place("hunting-zone").name).toEqual({ en: "Hunting Zone", pt: "Zona de Caça" });
  });

  it("every place and its sign are inside the map", () => {
    for (const p of PLACES) {
      expect(p.area.minX).toBeGreaterThanOrEqual(0);
      expect(p.area.maxX).toBeLessThan(MAP_WIDTH);
      expect(p.area.minY).toBeGreaterThanOrEqual(0);
      expect(p.area.maxY).toBeLessThan(MAP_HEIGHT);
      expect(p.sign.x).toBeGreaterThanOrEqual(0);
      expect(p.sign.x).toBeLessThanOrEqual(MAP_WIDTH);
      expect(p.sign.y).toBeGreaterThanOrEqual(0);
      expect(p.sign.y).toBeLessThanOrEqual(MAP_HEIGHT);
    }
  });

  it("every place has its own id", () => {
    const ids = PLACES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
