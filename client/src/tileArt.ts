// The university art: what color every pixel of every map tile is.
// Each tile is 16 x 16 pixels, drawn 4 times bigger on screen. All art here
// is original and made from simple rules (no image files).
//
// A little 3D ("2.5D"): we look down at the world at an angle, so things
// have a top and a front. The light comes from the top-left, so every
// shadow falls down and to the right.
//
//   wall     seen from above (a stone top) or, where you can see its front,
//            a stone top plus a brick face; outside walls have windows
//   grass    three greens, little tufts and a few flowers
//   path     packed dirt with pebbles and a soft, uneven edge
//   floor    wooden planks (classrooms, library, cafeteria, dormitory)
//   hall     big cream stone tiles (hallway and Entrance Hall)
//   wall     stone blocks with a lit top and a dark base
//   board    a green chalkboard hanging on the wall, with chalk writing
//   desk     a small school desk with a sheet of paper
//   shelf    the floor under a tall bookshelf (the shelf is a sprite, see shelfPixel)
//   table    a cafeteria table with a plate or a cup
//   bed      a bed with a pillow and a blue blanket
//   water    the garden pond, with ripples and a stone rim
//   flowers  a raised flower bed with a wooden border
//   fence    wooden posts and rails that join their neighbors
//   tree     grass with a shadow (the tree itself is a sprite, see tileData.ts)
//   jukebox  the floor under the old disco machine (the machine is a sprite, see jukeboxPixel)
// Pure functions only, so tests can check them without a browser.

import { darken, lighten } from "./spriteData";

export { lighten };

export const TILE_PIXELS = 16;

// Tile numbers, the same as on the server (server/src/map.ts).
export const GRASS = 0;
export const WALL = 1;
export const FLOOR = 2;
export const PATH = 3;
export const FENCE = 5;
export const TREE = 6;
export const HALL = 7;
export const DESK = 8;
export const SHELF = 9;
export const TABLE = 10;
export const BED = 11;
export const WATER = 12;
export const BOARD = 13;
export const FLOWERS = 14;
export const LESSON_BOARD = 15; // the easel where students open their lesson trail
export const JUKEBOX = 16; // the old disco machine in the Listening Room

// The tiles people can stand on, the same as on the server. The client only
// uses this for looks (where a pet may walk); the server decides for players.
const OPEN_TILES: readonly number[] = [GRASS, FLOOR, PATH, HALL, BED];
export function isOpenTileKind(kind: number | undefined): boolean {
  return kind !== undefined && OPEN_TILES.includes(kind);
}

// A warm, cozy palette.
export const ART = {
  grass: "#7cc45c",
  grassDark: "#64ad4b",
  grassLight: "#94d468",
  tuft: "#4f9a3f",
  flowerCenter: "#f6cf4f",
  flowerPetals: ["#fbf6e9", "#ef9cbc", "#8fb4ea"],
  dirt: "#dcb57f",
  dirtDark: "#c79c65",
  dirtLight: "#e9c995",
  pebble: "#a98258",
  pebbleLight: "#f2dcb4",
  plank: "#c68b55",
  plankLight: "#d49b63",
  plankSeam: "#9a663a",
  hallTile: "#e9dfca",
  hallTileDark: "#dacdb2",
  hallGrout: "#bfae90",
  stone: "#9a9aa6",
  stoneLight: "#b5b5bf",
  stoneDark: "#7b7b88",
  mortar: "#61616e",
  wallCap: "#cfcfd6",
  wallBase: "#5e4434",
  wallTop: "#dccaa8",
  wallTopLight: "#efe2c6",
  wallTopEdge: "#8a6a4a",
  wallTopJoint: "#cbb68f",
  brick: "#c08a6a",
  brickLight: "#d49e7c",
  brickDark: "#9e6c52",
  curtain: "#c8665a",
  curtainDark: "#a14d45",
  frameGold: "#c9963f",
  frameGoldDark: "#9a6c25",
  sky: "#9fd0ee",
  sunset: "#f2b38a",
  hill: "#7cc45c",
  sun: "#f6cf4f",
  clockFace: "#fbf6e9",
  lampShade: "#ffd77a",
  lampShadeLight: "#fff0c2",
  libraryPlank: "#a06a42",
  libraryPlankLight: "#b27a4c",
  libraryPlankSeam: "#7a4c2c",
  cafeTile: "#efe2c4",
  cafeTileDark: "#e2b28c",
  cafeGrout: "#c9b48f",
  carpet: "#c99a9a",
  carpetLight: "#d8abab",
  carpetDark: "#b28585",
  rug: "#9b3d3a",
  rugLight: "#b85450",
  rugBorder: "#d9a441",
  rugEdge: "#6e2a28",
  mat: "#b5654a",
  matLight: "#d08a5e",
  matEdge: "#8a4a36",
  lilyPad: "#5fa84a",
  lilyPadDark: "#4a8a3a",
  lilyFlower: "#ef9cbc",
  glass: "#9fd0ee",
  glassLight: "#e4f4fc",
  windowFrame: "#7d532d",
  windowSill: "#d39a5e",
  shelfTop: "#a8743f",
  shelfTopLight: "#c48a52",
  bedHead: "#6b4426",
  chalkboard: "#2f5d46",
  chalkboardDark: "#264c3a",
  chalk: "#e8efe9",
  deskTop: "#b07846",
  deskTopLight: "#c98f58",
  deskFront: "#7d532d",
  deskLeg: "#5e3d20",
  paper: "#f7f1e1",
  shelfWood: "#6b4426",
  shelfBoard: "#8a5a33",
  shelfBack: "#3e2614",
  books: ["#c0504d", "#4f81bd", "#9bbb59", "#f2c94c", "#8064a2", "#e07b39"],
  tableTop: "#e0c9a0",
  tableEdge: "#b8986a",
  tableFront: "#9a7a50",
  plate: "#ffffff",
  plateRim: "#c9ccd6",
  cup: "#e45b4f",
  bedFrame: "#8a5a33",
  pillow: "#fbf6e9",
  blanket: "#6f8fd6",
  blanketLight: "#8fb0ea",
  blanketDark: "#5672b8",
  water: "#4f9fd8",
  waterDeep: "#3f88c4",
  waterLight: "#9fd3f2",
  waterRim: "#cbbf9f",
  soil: "#8a5a3a",
  soilDark: "#6e4529",
  leaf: "#4f9a3f",
  wood: "#b67c45",
  woodLight: "#d39a5e",
  woodDark: "#7d532d",
};

// The same tile and pixel always get the same "random" number between 0 and 1,
// so tufts, pebbles and flowers stay in place instead of flickering.
export function hash(x: number, y: number, salt = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// A soft value from 0 to 1 that changes slowly over the map: `cell` pixels
// from one "random" point to the next, blended smoothly in between. Used
// for big, gentle patches of light and shade on the ground.
export function smoothNoise(x: number, y: number, cell: number, salt = 0): number {
  const gx = Math.floor(x / cell);
  const gy = Math.floor(y / cell);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const fx = smooth(x / cell - gx);
  const fy = smooth(y / cell - gy);
  const top = hash(gx, gy, salt) * (1 - fx) + hash(gx + 1, gy, salt) * fx;
  const bottom = hash(gx, gy + 1, salt) * (1 - fx) + hash(gx + 1, gy + 1, salt) * fx;
  return top * (1 - fy) + bottom * fy;
}

// How bright the ground outside is at this art pixel: a little darker or
// lighter in big soft patches, like clouds passing over (from 0.92 to 1.06).
export function groundLight(x: number, y: number): number {
  return 0.92 + 0.14 * smoothNoise(x, y, 40, 51);
}

// Darker below 1, brighter above 1.
export function shade(color: string, amount: number): string {
  if (amount === 1) return color;
  return amount < 1 ? darken(color, amount) : lighten(color, amount);
}

// What the art needs to know about the map around a tile.
export interface MapView {
  tileAt(x: number, y: number): number | undefined; // undefined: off the map
  // Which room a tile is in (the places the server sends), if any. Rooms
  // get their own floor: honey wood in classrooms, dark wood and a rug in the
  // library, checkered tiles in the cafeteria, a soft carpet in the dormitory,
  // a dance floor in the Listening Room.
  roomAt?(x: number, y: number): Room | undefined;
}

export interface Room {
  kind: string; // "classroom", "library", "listening", "cafeteria", "hall", "dormitory" or "garden"
  area: { minX: number; minY: number; maxX: number; maxY: number };
}

// ---------- One function per kind of tile ----------

function grassColor(tx: number, ty: number, px: number, py: number): string {
  // Little tufts: three blades, on about half of the tiles.
  const tuft = hash(tx, ty, 1);
  if (tuft < 0.55) {
    const ux = 2 + Math.floor(hash(tx, ty, 2) * 9);
    const uy = 4 + Math.floor(hash(tx, ty, 3) * 9);
    const blades = [
      [ux, uy],
      [ux, uy + 1],
      [ux + 2, uy - 1],
      [ux + 2, uy],
      [ux + 2, uy + 1],
      [ux + 4, uy],
      [ux + 4, uy + 1],
    ];
    const tips = [
      [ux, uy - 1],
      [ux + 2, uy - 2],
      [ux + 4, uy - 1],
    ];
    if (blades.some(([bx, by]) => bx === px && by === py)) return ART.tuft;
    if (tuft < 0.25 && tips.some(([bx, by]) => bx === px && by === py)) return ART.grassLight; // taller grass
  }
  // A small flower on some tiles.
  const flower = hash(tx, ty, 4);
  if (flower > 0.78) {
    const fx = 3 + Math.floor(hash(tx, ty, 5) * 10);
    const fy = 3 + Math.floor(hash(tx, ty, 6) * 10);
    if (px === fx && py === fy) return ART.flowerCenter;
    if (Math.abs(px - fx) + Math.abs(py - fy) === 1) {
      return ART.flowerPetals[Math.floor(hash(tx, ty, 7) * ART.flowerPetals.length)];
    }
  }
  // Speckles of lighter and darker green.
  const speckle = hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 8);
  if (speckle < 0.07) return ART.grassDark;
  if (speckle < 0.13) return ART.grassLight;
  return ART.grass;
}

function pathColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  // A soft, uneven edge where the path meets something else.
  const open = (dx: number, dy: number) => {
    const next = view.tileAt(tx + dx, ty + dy);
    return next !== undefined && next !== PATH;
  };
  const ragged = hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 9) < 0.5;
  const edge =
    (px === 0 && open(-1, 0)) ||
    (px === 15 && open(1, 0)) ||
    (py === 0 && open(0, -1)) ||
    (py === 15 && open(0, 1));
  if (edge) return ragged ? grassColor(tx, ty, px, py) : ART.dirtDark;
  // The path is a little lower than the grass: the grass casts a shadow on
  // its top and left edges, and its bottom and right edges catch the light.
  const shadowEdge = (px === 1 && open(-1, 0)) || (py === 1 && open(0, -1)) || (py === 2 && open(0, -1));
  if (shadowEdge) return darken(ART.dirtDark, 0.9);
  const litEdge = (px === 14 && open(1, 0)) || (py === 14 && open(0, 1));
  if (litEdge) return ART.dirtLight;

  // One or two pebbles, with a light top.
  for (let i = 0; i < 2; i++) {
    if (hash(tx, ty, 10 + i) < 0.5) continue;
    const sx = 3 + Math.floor(hash(tx, ty, 12 + i) * 9);
    const sy = 3 + Math.floor(hash(tx, ty, 14 + i) * 9);
    if (py === sy && (px === sx || px === sx + 1)) return ART.pebbleLight;
    if (py === sy + 1 && (px === sx || px === sx + 1)) return ART.pebble;
  }
  const speckle = hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 16);
  if (speckle < 0.1) return ART.dirtDark;
  if (speckle < 0.18) return ART.dirtLight;
  return ART.dirt;
}

function plankColor(plank: string, light: string, seam: string, tx: number, ty: number, px: number, py: number): string {
  // Planks 4 pixels tall; each row of planks ends in a different place.
  if (py % 4 === 3) return seam;
  const row = ty * 4 + Math.floor(py / 4);
  const plankEnd = Math.floor(hash(tx, row, 17) * 16);
  if (px === plankEnd) return seam;
  if (py % 4 === 0) return light;
  return hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 18) < 0.06 ? seam : plank;
}

function cafeteriaTile(tx: number, ty: number, px: number, py: number): string {
  // Checkered tiles, 8 x 8 pixels: cream and terracotta.
  if (px % 8 === 7 || py % 8 === 7) return ART.cafeGrout;
  const dark = (tx * 2 + Math.floor(px / 8) + ty * 2 + Math.floor(py / 8)) % 2 === 1;
  const color = dark ? ART.cafeTileDark : ART.cafeTile;
  return px % 8 === 0 || py % 8 === 0 ? lighten(color, 1.05) : color; // a little shine on each tile
}

function carpetColor(tx: number, ty: number, px: number, py: number): string {
  // A soft woven carpet.
  if ((px + py) % 4 === 0) return ART.carpetDark;
  if ((px - py + 16) % 4 === 2) return ART.carpetLight;
  return hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 38) < 0.05 ? ART.carpetDark : ART.carpet;
}

// The rug in the middle of a room (2 tiles in from the walls), in pixels of the whole map.
function rugColor(room: Room, tx: number, ty: number, px: number, py: number): string | undefined {
  const left = (room.area.minX + 2) * TILE_PIXELS + 4;
  const right = (room.area.maxX - 1) * TILE_PIXELS - 5;
  const top = (room.area.minY + 2) * TILE_PIXELS + 4;
  const bottom = (room.area.maxY - 1) * TILE_PIXELS - 5;
  const gx = tx * TILE_PIXELS + px;
  const gy = ty * TILE_PIXELS + py;
  if (gx < left || gx > right || gy < top || gy > bottom) return undefined;
  const edge = Math.min(gx - left, right - gx, gy - top, bottom - gy);
  if (edge === 0) return ART.rugEdge;
  if (edge < 4) return (gx + gy) % 4 === 0 ? ART.rugEdge : ART.rugBorder; // a gold border with dots
  if (edge === 4) return ART.rugEdge;
  // Diamonds in the middle.
  const cx = Math.abs(((gx - left) % 12) - 6);
  const cy = Math.abs(((gy - top) % 12) - 6);
  return cx + cy === 5 ? ART.rugLight : ART.rug;
}

function floorColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const room = view.roomAt?.(tx, ty);
  switch (room?.kind) {
    case "cafeteria":
      return cafeteriaTile(tx, ty, px, py);
    case "dormitory":
      return carpetColor(tx, ty, px, py);
    case "listening":
      return danceFloorColor(tx, ty, px, py);
    case "library":
      return rugColor(room, tx, ty, px, py) ?? plankColor(ART.libraryPlank, ART.libraryPlankLight, ART.libraryPlankSeam, tx, ty, px, py);
    default:
      return plankColor(ART.plank, ART.plankLight, ART.plankSeam, tx, ty, px, py);
  }
}

// A welcome mat on the hall floor in the front door. It spans the whole
// doorway: its sides only show at the ends.
function matColor(view: MapView, tx: number, ty: number, px: number, py: number): string | undefined {
  const mat = (dx: number) => view.tileAt(tx + dx, ty) === HALL && view.tileAt(tx + dx, ty + 1) === PATH;
  const left = mat(-1);
  const right = mat(1);
  if (py < 5 || py > 12 || (!left && px < 2) || (!right && px > 13)) return undefined;
  if (py === 5 || py === 12 || (!left && px === 2) || (!right && px === 13)) return ART.matEdge;
  if (py === 7 || py === 10) return ART.matLight; // two stripes
  return ART.mat;
}


// Walls and chalkboards are tall: you see their top, and their front when
// nothing tall stands right below them.
function isWallKind(kind: number | undefined): boolean {
  return kind === undefined || kind === WALL || kind === BOARD;
}

// Tall things cast a shadow on the ground below them and to their right.
const TALL_TILES: readonly number[] = [WALL, BOARD, SHELF, LESSON_BOARD, JUKEBOX];
export function isTallTile(kind: number | undefined): boolean {
  return kind !== undefined && TALL_TILES.includes(kind);
}

// Does this wall show its front face? (Nothing tall right below it.)
export function showsWallFace(view: MapView, tx: number, ty: number): boolean {
  return isWallKind(view.tileAt(tx, ty)) && !isWallKind(view.tileAt(tx, ty + 1));
}

const OUTDOOR = [GRASS, PATH, FLOWERS, TREE];
// Windows: on every third tile of a wall face that looks outside (the front
// of the building), or into a room from the top edge of the map.
export function hasWindow(view: MapView, tx: number, ty: number): boolean {
  if (view.tileAt(tx, ty) !== WALL || !showsWallFace(view, tx, ty)) return false;
  const below = view.tileAt(tx, ty + 1);
  const looksOutside = below !== undefined && OUTDOOR.includes(below);
  const roomAtTheTop = ty === 0 && below === FLOOR;
  return (looksOutside || roomAtTheTop) && tx % 3 === 1;
}

// The top of a wall seen from above: smooth stone, outlined where it ends.
function wallTopColor(view: MapView, tx: number, ty: number, px: number, py: number, rows: number): string {
  const wall = (dx: number, dy: number) => isWallKind(view.tileAt(tx + dx, ty + dy));
  if (!wall(-1, 0) && px === 0) return ART.wallTopEdge;
  if (!wall(1, 0) && px === 15) return ART.wallTopEdge;
  if (!wall(0, -1) && py === 0) return ART.wallTopLight; // the lit back edge
  if (!wall(-1, 0) && px === 1) return ART.wallTopLight; // the lit left edge
  if (py === rows - 1 && rows < 16) return ART.wallTopEdge; // where the top meets the face
  const block = (Math.floor(px / 8) + ty) % 2 === 0 && py % 8 === 7;
  const stone = block || hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 36) < 0.06 ? ART.wallTopJoint : ART.wallTop;
  // A rounded top: where the wall ends on the right, its last pixels turn
  // away from the light and get darker.
  if (!wall(1, 0) && px >= 12) return darken(stone, WALL_BEVEL[px - 12]);
  return stone;
}

const FACE_TOP = 5; // pixels of wall top above the brick face
export const WALL_BEVEL = [0.96, 0.9, 0.84]; // the right end of a wall top, darker toward the edge

function wallColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  if (!showsWallFace(view, tx, ty)) return wallTopColor(view, tx, ty, px, py, 16);
  if (py < FACE_TOP) return wallTopColor(view, tx, ty, px, py, FACE_TOP);
  if (py === 15) return ART.wallBase; // the dark foot of the wall
  if (hasWindow(view, tx, ty)) {
    const window = windowColor(px, py);
    if (window) return window;
  }
  const decor = wallDecor(view, tx, ty);
  if (decor) {
    const color = decorColor(decor, tx, ty, px, py);
    if (color) return color;
    if (decor === "lamp" && Math.hypot(px - 7.5, py - 8) < 6) return lighten(brickColor(tx, ty, px, py), 1.12); // its glow
  }
  return brickColor(tx, ty, px, py);
}

function brickColor(tx: number, ty: number, px: number, py: number): string {
  // Bricks: 8 wide, 3 tall, every other row shifted half a brick.
  // A soft shadow right under the top, so the face looks set back.
  if (py === FACE_TOP) return ART.brickDark;
  const row = Math.floor((py - FACE_TOP) / 3);
  const shift = (ty + row) % 2 === 0 ? 0 : 4;
  if ((py - FACE_TOP) % 3 === 2 || (px + shift) % 8 === 7) return ART.brickDark;
  if ((py - FACE_TOP) % 3 === 0) return ART.brickLight;
  return hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 19) < 0.1 ? ART.brickDark : ART.brick;
}

// A small window with a wooden frame, a cross in the middle and a shine.
function windowColor(px: number, py: number): string | undefined {
  // Curtains on both sides, tied back in the middle.
  if ((px === 2 || px === 3 || px === 12 || px === 13) && py >= 6 && py <= 14) {
    if (py === 10) return ART.curtainDark; // the tie
    return px === 3 || px === 12 ? ART.curtainDark : ART.curtain;
  }
  if (px < 4 || px > 11 || py < 6 || py > 14) return undefined;
  if (py === 14) return ART.windowSill;
  if (px === 4 || px === 11 || py === 6 || py === 13) return ART.windowFrame;
  if (px === 7 || px === 8 || py === 9) return ART.windowFrame; // the cross
  if (px - 5 === py - 7 || px - 9 === py - 10) return ART.glassLight; // the shine
  return ART.glass;
}

// ---------- Things on the walls ----------

export type WallDecor = "picture" | "clock" | "lamp" | "menu";

// What hangs on this wall: only on a wall front with no window, facing a
// room or the hallway. Each room has its own kind of decorations.
export function wallDecor(view: MapView, tx: number, ty: number): WallDecor | undefined {
  if (view.tileAt(tx, ty) !== WALL || !showsWallFace(view, tx, ty) || hasWindow(view, tx, ty)) return undefined;
  const below = view.tileAt(tx, ty + 1);
  if (below === undefined || OUTDOOR.includes(below)) return undefined;
  // Never two decorations side by side, so walls do not look crowded.
  if (tx % 2 === 1) return undefined;
  const roll = hash(tx, ty, 40);
  switch (view.roomAt?.(tx, ty + 1)?.kind) {
    case "classroom":
      return roll < 0.25 ? "clock" : roll < 0.5 ? "picture" : undefined;
    case "cafeteria":
      return roll < 0.3 ? "menu" : roll < 0.65 ? "lamp" : undefined;
    case "library":
      return roll < 0.5 ? "lamp" : undefined;
    case "dormitory":
      return roll < 0.35 ? "picture" : roll < 0.6 ? "lamp" : undefined;
    default: // the hallway and the Entrance Hall
      return roll < 0.3 ? "picture" : roll < 0.6 ? "lamp" : undefined;
  }
}

function decorColor(decor: WallDecor, tx: number, ty: number, px: number, py: number): string | undefined {
  switch (decor) {
    case "picture": {
      // A little landscape in a gold frame: a sky, a hill and a sun.
      if (px < 3 || px > 12 || py < 6 || py > 13) return undefined;
      if (px === 3 || px === 12 || py === 6 || py === 13) return py === 13 || px === 12 ? ART.frameGoldDark : ART.frameGold;
      if (px === 10 && py === 8) return ART.sun;
      const hillTop = 10 + (px < 7 ? 0 : 1);
      if (py >= hillTop) return px % 3 === 0 && py === hillTop ? ART.grassLight : ART.hill;
      return hash(tx, ty, 42) < 0.5 ? ART.sky : ART.sunset;
    }
    case "clock": {
      const d = Math.hypot(px - 7.5, py - 9.5);
      if (d > 4) return undefined;
      if (d > 3.1) return ART.woodDark; // the rim
      if ((px === 7 && (py === 7 || py === 8)) || (py === 9 && px >= 8 && px <= 9)) return ART.mortar; // the hands
      if (px === 7 && py === 9) return ART.mortar;
      return ART.clockFace;
    }
    case "lamp": {
      if ((px === 7 || px === 8) && py >= 10 && py <= 12) return ART.woodDark; // the bracket
      if (py === 13 && px >= 6 && px <= 9) return ART.woodDark;
      if (py >= 6 && py <= 7 && px >= 5 && px <= 10) return py === 6 ? ART.lampShadeLight : ART.lampShade;
      if (py >= 8 && py <= 9 && px >= 4 && px <= 11) return px <= 6 ? ART.lampShadeLight : ART.lampShade;
      return undefined;
    }
    case "menu": {
      if (px < 3 || px > 12 || py < 6 || py > 13) return undefined;
      if (px === 3 || px === 12 || py === 6 || py === 13) return ART.wood;
      const line = (py === 8 && px >= 5 && px <= 10) || (py === 10 && px >= 5 && px <= 8) || (py === 11 && px >= 5 && px <= 9);
      return line ? ART.chalk : ART.chalkboard;
    }
  }
}

function hallColor(tx: number, ty: number, px: number, py: number): string {
  // Stone tiles, 8 x 8 pixels, in two shades like a soft checkerboard.
  if (px % 8 === 7 || py % 8 === 7) return ART.hallGrout;
  const dark = (tx * 2 + Math.floor(px / 8) + ty * 2 + Math.floor(py / 8)) % 2 === 1;
  const speckle = hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 20) < 0.05;
  if (speckle) return ART.hallGrout;
  return dark ? ART.hallTileDark : ART.hallTile;
}

function boardColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  // A chalkboard hangs on the brick face and spans several wall tiles: the
  // frame only goes around its ends.
  const board = (dx: number) => view.tileAt(tx + dx, ty) === BOARD;
  const left = board(-1);
  const right = board(1);
  const inFrame = py >= 6 && py <= 14 && (left || px >= 1) && (right || px <= 14);
  if (!inFrame) return wallColor(view, tx, ty, px, py);
  if (py === 14) return ART.woodLight; // the chalk tray
  const edge = py === 6 || py === 13 || (!left && px === 1) || (!right && px === 14);
  if (edge) return ART.wood;
  // Chalk writing: short lines at different lengths on two rows.
  for (const [row, salt] of [[8, 21], [11, 22]] as const) {
    if (py !== row) continue;
    const startAt = 2 + Math.floor(hash(tx, ty, salt) * 4);
    const length = 4 + Math.floor(hash(tx, ty, salt + 10) * 7);
    if (px >= startAt && px < startAt + length) return ART.chalk;
  }
  if (py === 7) return ART.chalkboardDark; // the frame's shadow on the board
  return hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 23) < 0.08 ? ART.chalkboardDark : ART.chalkboard;
}

// A rectangle check, used by the furniture below.
function inside(px: number, py: number, x1: number, x2: number, y1: number, y2: number): boolean {
  return px >= x1 && px <= x2 && py >= y1 && py <= y2;
}

// Furniture's shadow: the same shape, 2 pixels down and to the right, with
// a softer edge (`fringe`) around it.
function shadowed(floor: string, hit: boolean, fringe = false): string {
  if (hit) return darken(floor, 0.68);
  return fringe ? darken(floor, 0.86) : floor;
}

// How much a wall darkens the ground next to it (1: not at all). The light
// comes from the top-left, so a wall above throws a soft shadow down over
// 6 pixels, and a wall on the left over 4 pixels. Where both meet, the
// corner is darkest.
export function wallShade(view: MapView, tx: number, ty: number, px: number, py: number): number {
  const above = view.tileAt(tx, ty - 1);
  const left = view.tileAt(tx - 1, ty);
  let amount = 1;
  if ((above === WALL || above === BOARD) && py < 6) amount *= 0.64 + 0.36 * (py / 6);
  if (left !== undefined && isWallKind(left) && px < 4) amount *= 0.74 + 0.26 * (px / 4);
  return amount;
}

function deskColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  if (inside(px, py, 4, 7, 4, 6)) return ART.paper; // a sheet of paper on the desk
  if (inside(px, py, 1, 14, 3, 3)) return ART.deskTopLight; // the lit back edge
  if (inside(px, py, 1, 14, 4, 8)) return px === 14 ? ART.deskFront : ART.deskTop;
  if (inside(px, py, 1, 14, 9, 11)) return px >= 13 ? ART.deskLeg : ART.deskFront; // the front, darker on the right
  if (inside(px, py, 2, 3, 12, 14) || inside(px, py, 12, 13, 12, 14)) return ART.deskLeg;
  const floor = floorColor(view, tx, ty, px, py);
  return shadowed(floor, inside(px, py, 3, 15, 12, 14) || inside(px, py, 15, 15, 5, 11), inside(px, py, 4, 15, 15, 15));
}

// The floor under a tall bookshelf, with its shadow. The shelf itself is a
// sprite drawn in front of the characters (see shelfPixel).
function shelfGroundColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const floor = floorColor(view, tx, ty, px, py);
  return shadowed(floor, inside(px, py, 3, 15, 13, 15) || px === 15);
}

function tableColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  if (inside(px, py, 1, 14, 3, 9)) {
    // On the table: a plate on some, a red cup on others.
    if (hash(tx, ty, 26) < 0.6) {
      const d = Math.hypot(px - 7.5, py - 6);
      if (d <= 1.6) return ART.plate;
      if (d <= 2.7) return d > 2.2 && py >= 7 ? darken(ART.plateRim, 0.85) : ART.plateRim;
    } else if (inside(px, py, 6, 9, 4, 7)) {
      if (py === 4) return ART.plate;
      return px === 9 ? darken(ART.cup, 0.8) : ART.cup;
    } else if (inside(px, py, 7, 10, 8, 8)) {
      return darken(ART.tableTop, 0.8); // the cup's shadow
    }
    if (py === 3) return lighten(ART.tableTop, 1.06); // the lit back edge
    const edge = px === 1 || px === 14 || py === 9;
    return edge ? ART.tableEdge : ART.tableTop;
  }
  if (inside(px, py, 1, 14, 10, 11)) return px >= 13 ? ART.deskFront : ART.tableFront;
  if (inside(px, py, 2, 3, 12, 14) || inside(px, py, 12, 13, 12, 14)) return ART.deskLeg;
  const floor = floorColor(view, tx, ty, px, py);
  return shadowed(floor, inside(px, py, 3, 15, 12, 14) || inside(px, py, 15, 15, 4, 11), inside(px, py, 4, 15, 15, 15));
}

function bedColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  if (inside(px, py, 1, 14, 0, 2)) return py === 0 ? ART.bedFrame : ART.bedHead; // the headboard
  if (!inside(px, py, 1, 14, 3, 14)) {
    const floor = floorColor(view, tx, ty, px, py);
    return shadowed(floor, (px === 15 && py >= 2) || (py === 15 && px >= 3));
  }
  if (px === 1 || px === 14 || py === 14) return px === 14 || py === 14 ? ART.bedHead : ART.bedFrame;
  if (inside(px, py, 3, 12, 3, 5)) return py === 5 ? darken(ART.pillow, 0.88) : ART.pillow;
  if (inside(px, py, 2, 13, 7, 7)) return ART.blanketLight; // the folded top of the blanket
  if (inside(px, py, 2, 13, 8, 13)) {
    if (px === 13 || py === 13) return ART.blanketDark; // the blanket falls over the side
    return px % 4 === 1 ? ART.blanketDark : ART.blanket;
  }
  return darken(ART.pillow, 0.92); // the sheet
}

function waterColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const water = (dx: number, dy: number) => view.tileAt(tx + dx, ty + dy) === WATER;
  // A stone rim where the pond meets the ground: lit on its top, dark on its front.
  if (py === 15 && !water(0, 1)) return darken(ART.waterRim, 0.75);
  if ((px === 0 && !water(-1, 0)) || (px === 15 && !water(1, 0)) || (py === 0 && !water(0, -1)) || (py === 14 && !water(0, 1))) {
    return ART.waterRim;
  }
  // The pond is lower than the grass: the rim's shadow falls on the water
  // at the top and on the left, where the light comes from.
  const shadeTop = !water(0, -1) && py <= 3;
  const shadeLeft = !water(-1, 0) && px <= 2;
  if (shadeTop || shadeLeft) return py <= 1 || px <= 1 ? darken(ART.waterDeep, 0.85) : ART.waterDeep;
  // Lily pads on some tiles, a few with a pink flower.
  if (hash(tx, ty, 41) < 0.4) {
    const cx = 5 + Math.floor(hash(tx, ty, 43) * 6);
    const cy = 6 + Math.floor(hash(tx, ty, 44) * 5);
    const d = Math.hypot(px - cx, py - cy);
    const notch = px > cx && Math.abs(py - cy) < 0.8;
    if (d <= 2.8 && !notch) {
      if (hash(tx, ty, 45) < 0.35 && Math.abs(px - (cx - 1)) + Math.abs(py - (cy - 1)) <= 1) {
        return px === cx - 1 && py === cy - 1 ? ART.flowerCenter : ART.lilyFlower;
      }
      return d > 2 && py > cy ? ART.lilyPadDark : ART.lilyPad;
    }
    if (d <= 3.6 && py > cy) return ART.waterDeep; // its shadow on the water
  }
  // Two small ripples per tile.
  for (let i = 0; i < 2; i++) {
    const rx = 2 + Math.floor(hash(tx, ty, 27 + i) * 9);
    const ry = 4 + Math.floor(hash(tx, ty, 29 + i) * 9);
    if (py === ry && px >= rx && px < rx + 4) return ART.waterLight;
  }
  return hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 31) < 0.1 ? ART.waterDeep : ART.water;
}

function flowersColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const bed = (dx: number, dy: number) => view.tileAt(tx + dx, ty + dy) === FLOWERS;
  // A raised wooden border: its top is lit, its front is in shadow.
  if (!bed(0, 1) && py >= 14) return py === 14 ? ART.woodLight : ART.woodDark;
  if (!bed(0, -1) && py === 0) return ART.woodLight;
  if (!bed(-1, 0) && px === 0) return ART.woodLight;
  if (!bed(1, 0) && px === 15) return ART.woodDark;
  // Soil with a flower in each 4 x 4 corner of the bed.
  const cellX = Math.floor(px / 4);
  const cellY = Math.floor(py / 4);
  const fx = cellX * 4 + 1 + Math.floor(hash(tx * 4 + cellX, ty * 4 + cellY, 32) * 2);
  const fy = cellY * 4 + 1 + Math.floor(hash(tx * 4 + cellX, ty * 4 + cellY, 33) * 2);
  const petals = ART.flowerPetals.concat(["#e45b4f", "#f6cf4f"]);
  if (px === fx && py === fy) return ART.flowerCenter;
  if (Math.abs(px - fx) + Math.abs(py - fy) === 1) {
    return petals[Math.floor(hash(tx * 4 + cellX, ty * 4 + cellY, 34) * petals.length)];
  }
  if ((px === fx && py === fy + 2) || (px === fx + 1 && py === fy + 2)) return ART.leaf;
  if (!bed(0, -1) && py === 1) return ART.soilDark; // the border's shadow on the soil
  if (!bed(-1, 0) && px === 1) return ART.soilDark;
  return hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 35) < 0.15 ? ART.soilDark : ART.soil;
}

// ---------- The tall bookshelf ----------

export const SHELF_WIDTH = 16;
export const SHELF_HEIGHT = 24; // 8 pixels taller than its tile, like the trees

// The color of pixel (px, py) of a bookshelf sprite, or undefined where it
// is see-through. `variant` picks which books it holds (0, 1, 2 or 3).
// The sprite's bottom row sits on the bottom of the shelf's tile.
export function shelfPixel(variant: number, px: number, py: number): string | undefined {
  if (px < 1 || px > 14 || py < 1 || py > 21) return undefined;
  if (py <= 3) return py === 1 ? ART.shelfTopLight : ART.shelfTop; // the top, seen from above
  if (px === 1) return ART.shelfBoard; // the lit left side
  if (px === 14 || px === 13) return px === 14 ? darken(ART.shelfWood, 0.8) : ART.shelfWood; // the side in shadow
  if (py >= 20) return ART.shelfWood; // the plinth at the bottom
  if (py === 4 || py === 9 || py === 14 || py === 19) return ART.shelfBoard; // the shelves
  // Books 2 pixels wide, each in its own color and height.
  const shelf = py < 9 ? 0 : py < 14 ? 1 : 2;
  const book = Math.floor((px - 2) / 2);
  const seed = hash(variant * 8 + book, shelf, 24);
  if (seed < 0.12) return ART.shelfBack; // a gap between books
  const top = shelf * 5 + 5 + Math.floor(hash(variant * 8 + book, shelf, 25) * 2);
  if (py < top) return ART.shelfBack;
  const color = ART.books[Math.floor(seed * ART.books.length)];
  return (px - 2) % 2 === 1 ? darken(color, 0.8) : color; // a darker spine edge
}

// Which books a shelf on this tile holds.
export function shelfVariant(tx: number, ty: number): number {
  return Math.floor(hash(tx, ty, 37) * 4);
}

// ---------- The lesson board ----------

export const EASEL_WIDTH = 16;
export const EASEL_HEIGHT = 24; // taller than its tile, like the bookshelves

// The color of pixel (px, py) of the lesson board: a small green chalkboard
// on a wooden easel, with a gold star and some chalk writing on it.
// Undefined where it is see-through. The bottom row sits on the tile's bottom.
export function easelPixel(px: number, py: number): string | undefined {
  // The board in its wooden frame.
  if (px >= 2 && px <= 13 && py >= 1 && py <= 12) {
    if (py === 1) return ART.woodLight; // the lit top of the frame
    if (px === 13 || py === 12) return ART.woodDark; // the frame's shadow side
    if (px === 2) return ART.wood;
    if (py === 2 || px === 3) return ART.chalkboardDark; // the frame's shadow on the board
    const star = (py === 3 && (px === 7 || px === 8)) || (py === 4 && px >= 5 && px <= 10) || (py === 5 && px >= 6 && px <= 9) || (py === 6 && (px === 6 || px === 9));
    if (star) return ART.sun;
    if (py === 8 && px >= 4 && px <= 11 && px !== 7) return ART.chalk; // two chalk words
    if (py === 10 && px >= 4 && px <= 9 && px !== 6) return ART.chalk;
    return ART.chalkboard;
  }
  // The chalk tray, with a stick of chalk on it.
  if (py === 13 && px >= 1 && px <= 14) return px >= 4 && px <= 5 ? ART.chalk : ART.woodLight;
  if (py === 14 && px >= 1 && px <= 14) return ART.woodDark;
  // Three legs: two in front, spreading out, and one behind in the middle.
  if (py >= 15 && py <= 22) {
    const spread = py >= 19 ? 1 : 0;
    if (px === 3 - spread) return ART.woodLight;
    if (px === 4 - spread) return ART.wood;
    if (px === 11 + spread) return ART.wood;
    if (px === 12 + spread) return ART.woodDark;
    if ((px === 7 || px === 8) && py <= 20) return darken(ART.woodDark, 0.75);
  }
  return undefined;
}

// The floor under the easel, with the easel's shadow (light from the top-left).
function easelGroundColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const floor = floorColor(view, tx, ty, px, py);
  return shadowed(floor, inside(px, py, 5, 15, 13, 15) || (px >= 14 && py >= 6));
}

// ---------- The Listening Room ----------

// The dance floor: big squares in two deep purples, and now and then a
// square that glows in a party color, like an old disco.
const DANCE = {
  dark: "#3d2f5c",
  light: "#4b3a70",
  seam: "#2c2145",
  glow: ["#c75a8a", "#4fb3a0", "#d9a93f", "#5b7fd1"],
};

export function danceFloorColor(tx: number, ty: number, px: number, py: number): string {
  if (px % 8 === 7 || py % 8 === 7) return DANCE.seam; // the lines between the squares
  const sx = tx * 2 + (px >= 8 ? 1 : 0); // which square, counted over the whole map
  const sy = ty * 2 + (py >= 8 ? 1 : 0);
  if (hash(sx, sy, 41) < 0.11) {
    // About one square in nine glows.
    const glow = DANCE.glow[Math.floor(hash(sx, sy, 42) * DANCE.glow.length)];
    return px % 8 === 0 || py % 8 === 0 ? lighten(glow, 1.2) : glow; // a lit edge on the top-left
  }
  return (sx + sy) % 2 === 0 ? DANCE.dark : DANCE.light;
}

export const JUKEBOX_WIDTH = 16;
export const JUKEBOX_HEIGHT = 24; // taller than its tile, like the easel

// The old disco machine: a round wooden top with a ring of colored lights,
// a glass window with a record inside, a speaker grille, and a dark base.
export const JUKEBOX_LIGHTS = ["#ff6f9c", "#ffd166", "#5ee0c1", "#6fa8ff"];
const JUKEBOX_ART = {
  glass: "#2a2440",
  glassShine: "#4a4370",
  record: "#16131f",
  label: "#e0524a",
  grille: "#5a3a22",
  grilleLight: "#e0b04a",
  base: "#3a2618",
};

export function jukeboxPixel(px: number, py: number): string | undefined {
  if (px < 1 || px > 14 || py > 22) return undefined;
  // The round top: an arch that is narrower the higher it goes.
  if (py < 7) {
    const dx = (px - 7.5) / 6.5;
    const dy = (py - 7) / 6.5;
    const d = dx * dx + dy * dy;
    if (d > 1) return undefined;
    if (d > 0.62) return JUKEBOX_LIGHTS[Math.floor((px + py) / 3) % JUKEBOX_LIGHTS.length]; // the ring of lights
    return px < 6 ? ART.woodLight : ART.wood;
  }
  // The sides: lit on the left, in shadow on the right (light from the top-left).
  if (px === 1) return ART.woodLight;
  if (px === 14) return ART.woodDark;
  // The glass window with a record inside.
  if (py >= 7 && py <= 12 && px >= 4 && px <= 11) {
    const rx = px - 7.5;
    const ry = py - 9.5;
    if (rx * rx + ry * ry <= 1.3) return JUKEBOX_ART.label;
    if (rx * rx + ry * ry <= 6.5) return JUKEBOX_ART.record;
    if (py === 7 || px === 4) return JUKEBOX_ART.glassShine;
    return JUKEBOX_ART.glass;
  }
  // Two buttons under the window.
  if (py === 13 && (px === 5 || px === 10)) return JUKEBOX_LIGHTS[px === 5 ? 0 : 2];
  // The speaker grille.
  if (py >= 15 && py <= 19 && px >= 3 && px <= 12) return px % 2 === 0 ? JUKEBOX_ART.grilleLight : JUKEBOX_ART.grille;
  // The dark base.
  if (py >= 21) return JUKEBOX_ART.base;
  return ART.wood;
}

// The floor under the disco machine, with its shadow (light from the top-left).
function jukeboxGroundColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const floor = floorColor(view, tx, ty, px, py);
  return shadowed(floor, px >= 15 && py >= 4);
}

function fenceColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const fence = (dx: number, dy: number) => view.tileAt(tx + dx, ty + dy) === FENCE;
  const up = fence(0, -1);
  const down = fence(0, 1);
  const left = fence(-1, 0);
  const right = fence(1, 0);

  // Rails toward each fence neighbor.
  const verticalRail = (px === 7 || px === 8) && ((up && py <= 8) || (down && py >= 7));
  const horizontalRail =
    (py === 5 || py === 6 || py === 10 || py === 11) && ((left && px <= 8) || (right && px >= 7));
  // A post in the middle of every fence tile.
  const post = px >= 6 && px <= 9 && py >= 3 && py <= 13;

  if (post) {
    if (py === 3) return ART.woodLight; // the lit top of the post
    if (px === 6 || px === 9 || py === 13) return ART.woodDark;
    return ART.wood;
  }
  if (verticalRail) return px === 7 ? ART.woodLight : ART.woodDark;
  if (horizontalRail) return py === 5 || py === 10 ? ART.woodLight : ART.woodDark;
  // The post's little shadow on the grass.
  if (py === 14 && px >= 6 && px <= 10) return ART.grassDark;
  return grassColor(tx, ty, px, py);
}

function treeGroundColor(tx: number, ty: number, px: number, py: number): string {
  // A soft oval shadow where the tree stands: darkest in the middle.
  const dx = (px - 9) / 7;
  const dy = (py - 13.5) / 2.6;
  const d = dx * dx + dy * dy;
  const grass = grassColor(tx, ty, px, py);
  return d <= 1 ? darken(grass, 0.62 + 0.3 * d) : grass;
}

// How bright the light is on this pixel: outside, big soft patches of light
// and shade, like clouds passing over (see groundLight); inside, always 1.
// The map picture uses it on top of tileColor.
export function outdoorLight(view: MapView, tx: number, ty: number, px: number, py: number): number {
  const kind = view.tileAt(tx, ty);
  const outside = kind !== undefined && (OUTDOOR.includes(kind) || kind === WATER || kind === FENCE);
  return outside ? groundLight(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py) : 1;
}

// The color of pixel (px, py) inside tile (tx, ty).
export function tileColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const kind = view.tileAt(tx, ty);
  let color: string;
  switch (kind) {
    case WALL:
      color = wallColor(view, tx, ty, px, py);
      break;
    case BOARD:
      color = boardColor(view, tx, ty, px, py);
      break;
    case FLOOR:
      color = floorColor(view, tx, ty, px, py);
      break;
    case HALL:
      color = (view.tileAt(tx, ty + 1) === PATH ? matColor(view, tx, ty, px, py) : undefined) ?? hallColor(tx, ty, px, py);
      break;
    case PATH:
      color = pathColor(view, tx, ty, px, py);
      break;
    case DESK:
      color = deskColor(view, tx, ty, px, py);
      break;
    case SHELF:
      color = shelfGroundColor(view, tx, ty, px, py);
      break;
    case LESSON_BOARD:
      color = easelGroundColor(view, tx, ty, px, py);
      break;
    case JUKEBOX:
      color = jukeboxGroundColor(view, tx, ty, px, py);
      break;
    case TABLE:
      color = tableColor(view, tx, ty, px, py);
      break;
    case BED:
      color = bedColor(view, tx, ty, px, py);
      break;
    case WATER:
      color = waterColor(view, tx, ty, px, py);
      break;
    case FLOWERS:
      color = flowersColor(view, tx, ty, px, py);
      break;
    case FENCE:
      color = fenceColor(view, tx, ty, px, py);
      break;
    case TREE:
      color = treeGroundColor(tx, ty, px, py);
      break;
    case GRASS:
    default: // anything unknown is drawn as grass too
      color = grassColor(tx, ty, px, py);
  }
  if (isWallKind(kind)) return color;
  // Walls cast a soft shadow below them and to their right (the light
  // comes from the top-left).
  color = shade(color, wallShade(view, tx, ty, px, py));
  // A wall lamp's warm light on the ground right below it.
  if (wallDecor(view, tx, ty - 1) === "lamp") {
    const d = Math.hypot(px - 7.5, py + 4);
    if (d < 13) color = lighten(color, 1 + 0.16 * (1 - d / 13));
  }
  // Sunlight through the windows: a slanted bright patch on the floor below.
  if (kind === FLOOR || kind === HALL || kind === DESK) {
    for (const up of [1, 2]) {
      if (!hasWindow(view, tx, ty - up)) continue;
      const row = (up - 1) * 16 + py; // pixels below the window
      const shift = Math.floor(row / 4); // the light slants to the right
      if (px >= 4 + shift && px <= 11 + shift && row < 26) color = lighten(color, 1.1);
    }
  }
  return color;
}
