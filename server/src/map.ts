// The world map and the named places in it: Ternissa University.
//
// The map is written as text, one string per row, so you can edit the
// university by changing letters. parseMap turns the letters into tile numbers.

import type { Position } from "./movement";

// ---------- Tiles ----------

export const GRASS = 0;
export const WALL = 1;
export const FLOOR = 2; // wooden floor inside rooms
export const PATH = 3; // garden paths
export const FENCE = 5; // around the garden
export const TREE = 6;
export const HALL = 7; // stone floor of the hallways and the entrance hall
export const DESK = 8;
export const SHELF = 9; // library bookshelves
export const TABLE = 10; // cafeteria tables
export const BED = 11; // dormitory beds: right-click one to sleep in it (see sleep.ts)
export const WATER = 12; // the garden pond
export const BOARD = 13; // classroom chalkboards, on the wall
export const FLOWERS = 14; // flower beds
export const LESSON_BOARD = 15; // the easel where students open their lesson trail
export const JUKEBOX = 16; // the old disco machine in the Listening Room

export type Tile =
  | typeof GRASS
  | typeof WALL
  | typeof FLOOR
  | typeof PATH
  | typeof FENCE
  | typeof TREE
  | typeof HALL
  | typeof DESK
  | typeof SHELF
  | typeof TABLE
  | typeof BED
  | typeof WATER
  | typeof BOARD
  | typeof FLOWERS
  | typeof LESSON_BOARD
  | typeof JUKEBOX;

// A map is a list of rows. map[y][x] is the tile at column x, row y.
export type TileMap = Tile[][];

// Which letter in the text means which tile.
export const LEGEND: Record<string, Tile> = {
  ".": GRASS,
  "#": WALL,
  _: FLOOR,
  "=": PATH,
  f: FENCE,
  T: TREE,
  h: HALL,
  d: DESK,
  s: SHELF,
  t: TABLE,
  b: BED,
  w: WATER,
  B: BOARD,
  "*": FLOWERS,
  L: LESSON_BOARD,
  J: JUKEBOX,
};

// Only these tiles can be walked on. Everything else blocks the way.
const WALKABLE_TILES: readonly Tile[] = [GRASS, FLOOR, PATH, HALL, BED];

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

// ---------- The university ----------

//   #  wall        _  wooden floor     h  hallway floor
//   B  chalkboard  d  desk             s  bookshelf      t  table
//   b  bed         .  grass            =  path           f  fence
//   T  tree        w  pond             *  flower bed
//   L  lesson board (an easel: stand next to it to study)
//   J  the disco machine (stand next to it to play a song)
//
// Top row of rooms: Classroom 1, Classroom 2 (with the lesson board), Library,
// and in the east wing the Listening Room (with the disco machine).
// Then the hallway. Bottom row: Cafeteria, Entrance Hall, Dormitory, and a
// grass yard east of the dormitory.
// The front door (bottom middle) opens onto the Garden.
const WORLD_ROWS = [
  "###BBBBBB#####BBBBBB############################",
  "#__________#__________#ssssssssssss#_____J_____#",
  "#__________#L_________#____________#___________#",
  "#_dd_dd_dd_#_dd_dd_dd_#_ss__ss__ss_#___________#",
  "#__________#__________#____________#___________#",
  "#_dd_dd_dd_#_dd_dd_dd_#_ss__ss__ss_#___________#",
  "#__________#__________#____________#___________#",
  "#####hh#########hh#########hh###########hh######",
  "#hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh#",
  "#hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh#",
  "#######hh#######hhhhhh######hh##################",
  "#______________#hhhhhh#b_b_b_b_b_b_#...........f",
  "#_tt__tt__tt___#hhhhhh#____________#......T....f",
  "#______________#hhhhhh#____________#...........f",
  "#_tt__tt__tt___#hhhhhh#b_b_b_b_b_b_#..*........f",
  "##################hh################...........f",
  "f.................==..............T............f",
  "f.T..****.........==..........T...........T....f",
  "f.........T.......==...........................f",
  "f..*..............==...........*.......*.......f",
  "f..==============================..............f",
  "f..=..........T.........=.wwwwww............T..f",
  "fT.=.****...**..........=.wwwwww...............f",
  "f..=....................=.wwwwww......T........f",
  "f..======...T...........=........T.............f",
  "ffffffffffffffffffffffffffffffffffffffffffffffff",
];

export const worldMap: TileMap = parseMap(WORLD_ROWS);
export const MAP_WIDTH = worldMap[0].length; // 48
export const MAP_HEIGHT = worldMap.length; // 26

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

export type PlaceKind = "classroom" | "library" | "listening" | "cafeteria" | "hall" | "dormitory" | "garden";

export interface Place {
  id: string;
  kind: PlaceKind;
  name: Term;
  area: Area; // the inside of the room, or the open garden
  sign: Position; // where the name is drawn, in tiles (halves allowed, to center it)
}

export const PLACES: readonly Place[] = [
  {
    id: "classroom-1",
    kind: "classroom",
    name: { en: "Classroom 1", pt: "Sala de aula 1" },
    area: { minX: 1, minY: 1, maxX: 10, maxY: 6 },
    sign: { x: 2.5, y: 7.5 },
  },
  {
    id: "classroom-2",
    kind: "classroom",
    name: { en: "Classroom 2", pt: "Sala de aula 2" },
    area: { minX: 12, minY: 1, maxX: 21, maxY: 6 },
    sign: { x: 13.5, y: 7.5 },
  },
  {
    id: "library",
    kind: "library",
    name: { en: "Library", pt: "Biblioteca" },
    area: { minX: 23, minY: 1, maxX: 34, maxY: 6 },
    sign: { x: 31.5, y: 7.5 },
  },
  {
    id: "listening-room",
    kind: "listening",
    name: { en: "Listening Room", pt: "Sala de escuta" },
    area: { minX: 36, minY: 1, maxX: 46, maxY: 6 },
    sign: { x: 44, y: 7.5 },
  },
  {
    id: "cafeteria",
    kind: "cafeteria",
    name: { en: "Cafeteria", pt: "Refeitório" },
    area: { minX: 1, minY: 11, maxX: 14, maxY: 14 },
    sign: { x: 4, y: 10.5 },
  },
  {
    id: "entrance-hall",
    kind: "hall",
    name: { en: "Entrance Hall", pt: "Hall de entrada" },
    area: { minX: 16, minY: 11, maxX: 21, maxY: 14 },
    sign: { x: 15.5, y: 15.5 },
  },
  {
    id: "dormitory",
    kind: "dormitory",
    name: { en: "Dormitory", pt: "Dormitório" },
    area: { minX: 23, minY: 11, maxX: 34, maxY: 14 },
    sign: { x: 32, y: 10.5 },
  },
  {
    id: "garden",
    kind: "garden",
    name: { en: "Garden", pt: "Jardim" },
    area: { minX: 1, minY: 16, maxX: 46, maxY: 24 },
    sign: { x: 8, y: 18.5 },
  },
];

// Where new students appear: in Classroom 2, right next to the lesson board,
// so the first thing they see is their first lesson.
export const START_POSITION: Position = { x: 13, y: 2 };

// Every tile of one kind in the map, in reading order (left to right, top to bottom).
export function tilesOf(map: TileMap, kind: Tile): Position[] {
  const found: Position[] = [];
  map.forEach((row, y) => row.forEach((tile, x) => tile === kind && found.push({ x, y })));
  return found;
}

// Every bed in the map.
export function bedsIn(map: TileMap): Position[] {
  return tilesOf(map, BED);
}
