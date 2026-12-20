// Tests for the university map and its places.

import { describe, expect, it } from "vitest";
import {
  BED,
  BOARD,
  DESK,
  FENCE,
  FLOOR,
  FLOWERS,
  GRASS,
  HALL,
  JUKEBOX,
  LESSON_BOARD,
  MAP_HEIGHT,
  MAP_WIDTH,
  PATH,
  PLACES,
  SHELF,
  START_POSITION,
  TABLE,
  TREE,
  WALL,
  WATER,
  bedsIn,
  isInArea,
  parseMap,
  tilesOf,
  worldMap,
  type Area,
} from "./map";
import { STEPS, isWalkable, type Position } from "./movement";
import { NPCS } from "./npcs";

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
    expect(parseMap([".#_=fThdstbwB*LJ"])).toEqual([
      [GRASS, WALL, FLOOR, PATH, FENCE, TREE, HALL, DESK, SHELF, TABLE, BED, WATER, BOARD, FLOWERS, LESSON_BOARD, JUKEBOX],
    ]);
  });

  it("refuses an unknown letter, so typos are caught", () => {
    expect(() => parseMap(["..X.."])).toThrow(/unknown map letter "X" at \(2,0\)/);
  });

  it("refuses rows of different lengths", () => {
    expect(() => parseMap(["...", ".."])).toThrow(/row 1/);
  });
});

describe("the world map", () => {
  it("is 48 tiles wide and 26 tiles tall", () => {
    expect(MAP_WIDTH).toBe(48);
    expect(MAP_HEIGHT).toBe(26);
    for (const row of worldMap) expect(row).toHaveLength(48);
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

describe("the university", () => {
  const reachable = reachableFrom(START_POSITION);
  const canReach = (p: Position) => reachable.has(`${p.x},${p.y}`);

  it("starts students in Classroom 2, on the floor right next to the lesson board", () => {
    expect(isInArea(place("classroom-2").area, START_POSITION)).toBe(true);
    expect(worldMap[START_POSITION.y][START_POSITION.x]).toBe(FLOOR);
    const board = tilesOf(worldMap, LESSON_BOARD)[0];
    expect(Math.max(Math.abs(board.x - START_POSITION.x), Math.abs(board.y - START_POSITION.y))).toBe(1);
  });

  it("lets you walk from the start to every open tile of every room and the garden", () => {
    for (const p of PLACES) {
      const open = tilesIn(p.area).filter((t) => isWalkable(worldMap, t));
      expect(open.length, p.id).toBeGreaterThan(0);
      for (const tile of open) expect(canReach(tile), `${p.id} ${tile.x},${tile.y}`).toBe(true);
    }
  });

  it("has two classrooms, a library, a listening room, a cafeteria, a dormitory and a garden", () => {
    expect(PLACES.map((p) => p.kind).sort()).toEqual(
      ["cafeteria", "classroom", "classroom", "dormitory", "garden", "hall", "library", "listening"],
    );
  });

  it("has desks in the classrooms, shelves in the library and tables in the cafeteria", () => {
    const has = (id: string, tile: number) => tilesIn(place(id).area).some((t) => worldMap[t.y][t.x] === tile);
    expect(has("classroom-1", DESK)).toBe(true);
    expect(has("classroom-2", DESK)).toBe(true);
    expect(has("library", SHELF)).toBe(true);
    expect(has("cafeteria", TABLE)).toBe(true);
    expect(has("garden", WATER)).toBe(true);
  });

  it("has beds only in the dormitory, and you can reach them all", () => {
    const beds = bedsIn(worldMap);
    expect(beds.length).toBeGreaterThanOrEqual(6);
    for (const bed of beds) {
      expect(isInArea(place("dormitory").area, bed)).toBe(true);
      expect(canReach(bed)).toBe(true);
    }
  });

  it("has one lesson board, in Classroom 2, that you can walk up to", () => {
    const boards = tilesOf(worldMap, LESSON_BOARD);
    expect(boards).toHaveLength(1);
    expect(isInArea(place("classroom-2").area, boards[0])).toBe(true);
    expect(isWalkable(worldMap, boards[0])).toBe(false); // you stand next to it, not on it
    const reachable = reachableFrom(START_POSITION);
    const neighbors = Object.values(STEPS).map((s) => `${boards[0].x + s.x},${boards[0].y + s.y}`);
    expect(neighbors.some((tile) => reachable.has(tile))).toBe(true);
  });

  it("has one disco machine, in the Listening Room, that you can walk up to", () => {
    const machines = tilesOf(worldMap, JUKEBOX);
    expect(machines).toHaveLength(1);
    expect(isInArea(place("listening-room").area, machines[0])).toBe(true);
    expect(isWalkable(worldMap, machines[0])).toBe(false); // you stand next to it, not on it
    const neighbors = Object.values(STEPS).map((s) => ({ x: machines[0].x + s.x, y: machines[0].y + s.y }));
    expect(neighbors.some(canReach)).toBe(true);
  });

  it("keeps the old rooms where they were, so saved places stay right", () => {
    expect(place("classroom-1").area).toEqual({ minX: 1, minY: 1, maxX: 10, maxY: 6 });
    expect(place("dormitory").area).toEqual({ minX: 23, minY: 11, maxX: 34, maxY: 14 });
    expect(tilesOf(worldMap, LESSON_BOARD)).toEqual([{ x: 12, y: 2 }]);
  });

  it("puts every NPC on an open tile you can walk up to, not on a bed", () => {
    for (const npc of NPCS) {
      expect(isWalkable(worldMap, npc.position), npc.id).toBe(true);
      expect(canReach(npc.position), npc.id).toBe(true);
      expect(worldMap[npc.position.y][npc.position.x]).not.toBe(BED);
      expect(npc.position).not.toEqual(START_POSITION);
    }
  });

  it("puts each NPC in the room their quest says", () => {
    expect(isInArea(place("classroom-1").area, NPCS.find((n) => n.id === "teacher-nilo")!.position)).toBe(true);
    expect(isInArea(place("library").area, NPCS.find((n) => n.id === "librarian-ivy")!.position)).toBe(true);
    expect(isInArea(place("cafeteria").area, NPCS.find((n) => n.id === "cook-bruno")!.position)).toBe(true);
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
    expect(place("classroom-1").name).toEqual({ en: "Classroom 1", pt: "Sala de aula 1" });
    expect(place("classroom-2").name).toEqual({ en: "Classroom 2", pt: "Sala de aula 2" });
    expect(place("library").name).toEqual({ en: "Library", pt: "Biblioteca" });
    expect(place("cafeteria").name).toEqual({ en: "Cafeteria", pt: "Refeitório" });
    expect(place("entrance-hall").name).toEqual({ en: "Entrance Hall", pt: "Hall de entrada" });
    expect(place("dormitory").name).toEqual({ en: "Dormitory", pt: "Dormitório" });
    expect(place("garden").name).toEqual({ en: "Garden", pt: "Jardim" });
    expect(place("listening-room").name).toEqual({ en: "Listening Room", pt: "Sala de escuta" });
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
