// The world map and the named places in it.
//
// The map is written as text, one string per row, so you can edit the
// village by changing letters. parseMap turns the letters into tile numbers.

import type { Position } from "./movement";

// ---------- Tiles ----------

export const GRASS = 0;
export const WALL = 1;
export const FLOOR = 2; // inside buildings
export const ROAD = 3;
export const ROOF = 4; // little houses (solid, you cannot go in)
export const FENCE = 5;
export const TREE = 6;

export type Tile =
  | typeof GRASS
  | typeof WALL
  | typeof FLOOR
  | typeof ROAD
  | typeof ROOF
  | typeof FENCE
  | typeof TREE;

// A map is a list of rows. map[y][x] is the tile at column x, row y.
export type TileMap = Tile[][];

// Which letter in the text means which tile.
export const LEGEND: Record<string, Tile> = {
  ".": GRASS,
  "#": WALL,
  _: FLOOR,
  "=": ROAD,
  R: ROOF,
  f: FENCE,
  T: TREE,
};

// Only these tiles can be walked on. Everything else blocks the way.
const WALKABLE_TILES: readonly Tile[] = [GRASS, FLOOR, ROAD];

export function isWalkableTile(tile: Tile): boolean {
  return WALKABLE_TILES.includes(tile);
}

// Turn rows of letters into a map of tiles.
// Throws an error for an unknown letter or rows of different lengths,
// so a typo in the map is found right away instead of causing odd bugs.
export function parseMap(rows: readonly string[]): TileMap {
  const width = rows[0]?.length ?? 0;
  return rows.map((row, y) => {
    if (row.length !== width) {
      throw new Error(`map row ${y} is ${row.length} long, expected ${width}`);
    }
    return [...row].map((letter, x) => {
      const tile = LEGEND[letter];
      if (tile === undefined) throw new Error(`unknown map letter "${letter}" at (${x},${y})`);
      return tile;
    });
  });
}

// ---------- The world ----------

//   #  wall      .  grass     =  road      _  floor (inside buildings)
//   R  house roof (solid)     f  fence     T  tree (solid)
const WORLD_ROWS = [
  "##############################",
  "########..######..f..........#",
  "##_____#..#____#..f..T.......#",
  "##_____#..#____#..f......T...#",
  "##_____#..#____#..f..........#",
  "##_____#..##_###..f...T......#",
  "####_###..........f.........T#",
  "#==================..........#",
  "#.......=.........f..........#",
  "#RRR.RRR=.##_###..f..........#",
  "#RRR.RRR=.#____#..f....T.....#",
  "#.......=.#____#..f..........#",
  "#.......=.#____#..f.....T....#",
  "#RRR.RRR=.######..f..........#",
  "#RRR.RRR=.........f..T.......#",
  "#.......=.........f.......T..#",
  "#.......=.RRR.RRR.f..........#",
  "#.......=.RRR.RRR.f....T.....#",
  "#.......=.........f..........#",
  "##############################",
];

export const worldMap: TileMap = parseMap(WORLD_ROWS);
export const MAP_WIDTH = worldMap[0].length; // 30
export const MAP_HEIGHT = worldMap.length; // 20

// ---------- Areas and places ----------

// A rectangle of tiles, from (minX, minY) to (maxX, maxY), edges included.
export interface Area {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function isInArea(area: Area, pos: { x: number; y: number }): boolean {
  return pos.x >= area.minX && pos.x <= area.maxX && pos.y >= area.minY && pos.y <= area.maxY;
}

// Every name in the game is a pair: English, and Portuguese shown right below it.
export interface Term {
  en: string;
  pt: string;
}

export type PlaceKind = "depot" | "bank" | "postOffice" | "house" | "huntingZone";

export interface Place {
  id: string;
  kind: PlaceKind;
  name: Term;
  area: Area; // the inside of a building, the roof of a house, or the open hunting area
  sign: Position; // where the name is drawn, in tiles (halves allowed, to center it)
}

const HOUSE: Term = { en: "House", pt: "Casa" };

export const PLACES: readonly Place[] = [
  {
    id: "depot",
    kind: "depot",
    name: { en: "Depot", pt: "Depósito" },
    area: { minX: 2, minY: 2, maxX: 6, maxY: 5 },
    sign: { x: 4.5, y: 1.5 },
  },
  {
    id: "bank",
    kind: "bank",
    name: { en: "Bank", pt: "Banco" },
    area: { minX: 11, minY: 2, maxX: 14, maxY: 4 },
    sign: { x: 13, y: 1.5 },
  },
  {
    id: "post-office",
    kind: "postOffice",
    name: { en: "Post Office", pt: "Correios" },
    area: { minX: 11, minY: 10, maxX: 14, maxY: 12 },
    sign: { x: 13, y: 13.5 },
  },
  { id: "house-1", kind: "house", name: HOUSE, area: { minX: 1, minY: 9, maxX: 3, maxY: 10 }, sign: { x: 2.5, y: 10 } },
  { id: "house-2", kind: "house", name: HOUSE, area: { minX: 5, minY: 9, maxX: 7, maxY: 10 }, sign: { x: 6.5, y: 10 } },
  { id: "house-3", kind: "house", name: HOUSE, area: { minX: 1, minY: 13, maxX: 3, maxY: 14 }, sign: { x: 2.5, y: 14 } },
  { id: "house-4", kind: "house", name: HOUSE, area: { minX: 5, minY: 13, maxX: 7, maxY: 14 }, sign: { x: 6.5, y: 14 } },
  { id: "house-5", kind: "house", name: HOUSE, area: { minX: 10, minY: 16, maxX: 12, maxY: 17 }, sign: { x: 11.5, y: 17 } },
  { id: "house-6", kind: "house", name: HOUSE, area: { minX: 14, minY: 16, maxX: 16, maxY: 17 }, sign: { x: 15.5, y: 17 } },
  {
    id: "hunting-zone",
    kind: "huntingZone",
    name: { en: "Hunting Zone", pt: "Zona de Caça" },
    area: { minX: 19, minY: 1, maxX: 28, maxY: 18 },
    sign: { x: 24, y: 1.5 },
  },
];

function placeArea(kind: PlaceKind): Area {
  const place = PLACES.find((p) => p.kind === kind);
  if (!place) throw new Error(`no place of kind ${kind}`);
  return place.area;
}

// The protection zone is the inside of the depot.
export const PROTECTION_ZONE: Area = placeArea("depot");
// Creatures live here and never leave it.
export const HUNTING_ZONE: Area = placeArea("huntingZone");

// Where new characters appear (inside the depot), and where the creature appears.
export const START_POSITION: Position = { x: 4, y: 3 };
export const MONSTER_SPAWN: Position = { x: 24, y: 10 };
