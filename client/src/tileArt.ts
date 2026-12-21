// The university art: what color every pixel of every map tile is.
// Each tile is 16 x 16 pixels, drawn 4 times bigger on screen. All art here
// is original and made from simple rules (no image files).
//
// A little 3D ("2.5D"): we look down at the world at an angle, so things
// have a top and a front. The light comes from the top-left, so every
// shadow falls down and to the right.
//
//   wall     a stone top with rounded, outlined edges; where you can see its
//            front, a lit ledge over rounded bricks; outside walls have windows
//   grass    three greens, little 3D tufts, clover bushes and a few flowers
//   path     packed dirt with rounded stones and a soft, uneven edge
//   floor    wooden planks, checkered tiles, carpet or the dance floor
//   hall     big cream stone tiles (hallway and Entrance Hall)
//   board    a green chalkboard hanging on the wall, with chalk writing
//   water    the garden pond, with ripples, lily pads and a rim of round stones
//   flowers  a raised flower bed with a wooden border
//   desk, table, bed, shelf, fence, tree, the lesson board and the disco
//            machine: only the ground under them, with a soft shadow; the
//            things themselves are 3D pictures drawn on top (see objects.ts)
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

// A small 3D flower head seen from above: the petals toward the light (up
// and left) are brighter, the others darker, and the center is gold.
// Returns undefined when (px, py) is not part of the flower.
function flowerHead(px: number, py: number, fx: number, fy: number, petal: string): string | undefined {
  if (px === fx && py === fy) return ART.flowerCenter;
  if (px === fx && py === fy - 1) return lighten(petal, 1.1); // up
  if (px === fx - 1 && py === fy) return lighten(petal, 1.05); // left
  if (px === fx + 1 && py === fy) return darken(petal, 0.88); // right
  if (px === fx && py === fy + 1) return darken(petal, 0.8); // down
  return undefined;
}

// Grass: little 3D tufts and round clover clumps, lit from the top-left
// with small shadows, meadow flowers, and speckles of lighter and darker green.
export const CLOVER = {
  lit: lighten(ART.grass, 1.14),
  middle: darken(ART.grass, 0.9),
  shade: darken(ART.grass, 0.74),
  outline: darken(ART.grass, 0.56),
  shadow: darken(ART.grass, 0.82),
};

function grassColor(tx: number, ty: number, px: number, py: number): string {
  // A round clover clump on some tiles: a little leafy mound.
  if (hash(tx, ty, 120) < 0.12) {
    const cx = 5 + Math.floor(hash(tx, ty, 121) * 6);
    const cy = 5 + Math.floor(hash(tx, ty, 122) * 6);
    const dx = (px - cx) / 3.8;
    const dy = (py - cy) / 2.8;
    const d = dx * dx + dy * dy;
    if (d <= 1) {
      if (d > 0.7) return CLOVER.outline;
      const facing = -dx * 0.6 - dy * 0.8; // how much this spot faces the light (top-left)
      if (facing > 0.3) return CLOVER.lit;
      return facing > -0.25 ? CLOVER.middle : CLOVER.shade;
    }
    // Its shadow on the grass, down and to the right.
    const sx = (px - cx - 1) / 3.9;
    const sy = (py - cy - 2) / 1.8;
    if (sx * sx + sy * sy <= 1) return CLOVER.shadow;
  }
  // Little tufts: three blades, on about half of the tiles. The left blade
  // is in the light, the right one in shadow, and they cast a tiny shadow.
  const tuft = hash(tx, ty, 1);
  if (tuft < 0.55) {
    const ux = 2 + Math.floor(hash(tx, ty, 2) * 9);
    const uy = 4 + Math.floor(hash(tx, ty, 3) * 9);
    const blade = (bx: number, top: number) => px === bx && py >= top && py <= uy + 1;
    if (blade(ux, uy - (tuft < 0.25 ? 1 : 0))) return ART.grassLight;
    if (blade(ux + 2, uy - (tuft < 0.25 ? 2 : 1))) return ART.tuft;
    if (blade(ux + 4, uy - (tuft < 0.25 ? 1 : 0))) return darken(ART.tuft, 0.8);
    if (py === uy + 2 && px >= ux + 1 && px <= ux + 5) return darken(ART.grass, 0.86); // the tuft's shadow
  }
  // A small flower on some tiles, with its tiny shadow.
  if (hash(tx, ty, 4) > 0.78) {
    const fx = 3 + Math.floor(hash(tx, ty, 5) * 10);
    const fy = 3 + Math.floor(hash(tx, ty, 6) * 10);
    const petal = ART.flowerPetals[Math.floor(hash(tx, ty, 7) * ART.flowerPetals.length)];
    const head = flowerHead(px, py, fx, fy, petal);
    if (head) return head;
    if ((px === fx + 1 && py === fy + 1) || (px === fx + 2 && py === fy)) return darken(ART.grass, 0.8);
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

  // One or two rounded stones: outlined, lit on the top-left, with a small
  // shadow down and to the right.
  for (let i = 0; i < 2; i++) {
    if (hash(tx, ty, 10 + i) < 0.5) continue;
    const stone = roundStone(px, py, 3.5 + Math.floor(hash(tx, ty, 12 + i) * 9), 3.5 + Math.floor(hash(tx, ty, 14 + i) * 9), 2.4 + hash(tx, ty, 17 + i) * 1);
    if (stone) return stone;
  }
  const speckle = hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 16);
  if (speckle < 0.1) return ART.dirtDark;
  if (speckle < 0.18) return ART.dirtLight;
  return ART.dirt;
}

// A small round stone seen from above, centered on (cx, cy), `r` pixels
// wide: a dark outline, lit on the top-left, darker on the bottom-right,
// and its shadow on the dirt. Undefined where the stone is not.
export const STONE = { lit: "#ece2cf", middle: "#d2c4aa", shade: "#ad9c80", outline: "#86735a" };

export function roundStone(px: number, py: number, cx: number, cy: number, r: number): string | undefined {
  const dx = (px - cx) / r;
  const dy = (py - cy) / (r * 0.7);
  const d = dx * dx + dy * dy;
  if (d <= 1) {
    if (d > 0.72) return STONE.outline;
    const facing = -dx * 0.6 - dy * 0.8;
    if (facing > 0.35) return STONE.lit;
    return facing > -0.3 ? STONE.middle : STONE.shade;
  }
  const sx = (px - cx - 1) / r;
  const sy = (py - cy - 1) / (r * 0.7);
  if (sx * sx + sy * sy <= 1) return darken(ART.dirt, 0.84);
  return undefined;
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

// Is this tile out in the open air (the garden), not inside a building?
export function isOutdoorTile(kind: number | undefined): boolean {
  return kind !== undefined && (OUTDOOR.includes(kind) || kind === WATER || kind === FENCE);
}

// Windows: on every third tile of a wall face that looks outside (the front
// of the building), or into a room from the top edge of the map.
export function hasWindow(view: MapView, tx: number, ty: number): boolean {
  if (view.tileAt(tx, ty) !== WALL || !showsWallFace(view, tx, ty)) return false;
  const below = view.tileAt(tx, ty + 1);
  const looksOutside = below !== undefined && OUTDOOR.includes(below);
  const roomAtTheTop = ty === 0 && below === FLOOR;
  return (looksOutside || roomAtTheTop) && tx % 3 === 1;
}

// Light on a pixel: above 1 brighter, below 1 darker (1: the color itself).
function lit(color: string, amount: number): string {
  if (amount === 1) return color;
  return amount > 1 ? lighten(color, amount) : darken(color, amount);
}

// The top of a wall seen from above: a stone slab with rounded edges, like
// the 3D things. A dark outline where the wall ends; just inside it, the
// edges facing the light (left and back) are brighter and the edges facing
// away (right) darker. Where the face starts, the front edge catches the light.
function wallTopColor(view: MapView, tx: number, ty: number, px: number, py: number, rows: number): string {
  const wall = (dx: number, dy: number) => isWallKind(view.tileAt(tx + dx, ty + dy));
  const openLeft = !wall(-1, 0);
  const openRight = !wall(1, 0);
  const openBack = !wall(0, -1);
  const front = rows < 16; // the brick face starts below this top
  if ((openLeft && px === 0) || (openRight && px === 15) || (openBack && py === 0)) return ART.wallTopEdge;
  // Inside corners: the outline turns the corner where only the diagonal is open.
  if (px === 0 && py === 0 && !wall(-1, -1)) return ART.wallTopEdge;
  if (px === 15 && py === 0 && !wall(1, -1)) return ART.wallTopEdge;
  if (front && py === rows - 1) return lit(ART.wallTop, 1.1); // the rounded front edge, in the light

  const block = (Math.floor(px / 8) + ty) % 2 === 0 && py % 8 === 7;
  const stone = block || hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 36) < 0.06 ? ART.wallTopJoint : ART.wallTop;
  let amount = 1;
  if (openLeft && px <= 2) amount *= WALL_LIT_EDGE[px - 1] ?? 1;
  if (openBack && py <= 2) amount *= WALL_LIT_EDGE[py - 1] ?? 1;
  if (openRight && px >= 12) amount *= WALL_BEVEL[px - 12];
  if (front && py === rows - 2) amount *= 1.04;
  return lit(stone, amount);
}

const FACE_TOP = 5; // pixels of wall top above the brick face
export const WALL_BEVEL = [0.95, 0.88, 0.8]; // the right end of a wall top, darker toward the edge
export const WALL_LIT_EDGE = [1.15, 1.07]; // the left and back ends of a wall top, in the light

// Under the top: a stone ledge that sticks out (row FACE_TOP), its dark
// underside, then the bricks, and the dark foot of the wall.
const LEDGE_SHADOW = FACE_TOP + 1;
export const BRICKS_TOP = FACE_TOP + 2;

function wallColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  if (!showsWallFace(view, tx, ty)) return wallTopColor(view, tx, ty, px, py, 16);
  if (py < FACE_TOP) return wallTopColor(view, tx, ty, px, py, FACE_TOP);
  if (py === FACE_TOP) return px % 8 === 7 ? ART.wallTopJoint : lit(ART.wallTopLight, 1.04); // the ledge, in the light
  if (py === LEDGE_SHADOW) return darken(ART.brickDark, 0.7); // under the ledge
  if (py === 15) return ART.wallBase; // the dark foot of the wall
  if (hasWindow(view, tx, ty)) {
    const window = windowColor(px, py);
    if (window) return window;
    if (windowColor(px - 1, py - 1)) return darken(brickColor(tx, ty, px, py), 0.72); // the window's shadow
  }
  const decor = wallDecor(view, tx, ty);
  if (decor) {
    const color = decorColor(decor, tx, ty, px, py);
    if (color) return color;
    // Things on the wall stick out a little: a small shadow down and right.
    if (decorColor(decor, tx, ty, px - 1, py - 1)) return darken(brickColor(tx, ty, px, py), 0.7);
    if (decor === "lamp" && Math.hypot(px - 7.5, py - 8) < 6) return lighten(brickColor(tx, ty, px, py), 1.12); // its glow
  }
  return brickColor(tx, ty, px, py);
}

// Bricks: 8 wide, 3 tall, every other row shifted half a brick. Each brick
// is rounded like a little 3D block: its top and left edges catch the light,
// its right edge is in shadow, and the mortar between bricks sits deeper.
// Each brick has its own slightly different color, and the wall gets a bit
// darker toward its foot.
function brickColor(tx: number, ty: number, px: number, py: number): string {
  const y = py - BRICKS_TOP;
  if (y < 0) return ART.brickDark;
  const row = Math.floor(y / 3);
  const shift = (ty + row) % 2 === 0 ? 0 : 4;
  const bx = (px + shift) % 8; // the pixel inside its brick, 0 to 7
  const by = y % 3; // the row inside its brick, 0 to 2
  if (by === 2 || bx === 7) return darken(ART.brickDark, 0.85); // the mortar, set deeper
  const brick = Math.floor((px + shift) / 8);
  let amount = 0.95 + hash(tx * 2 + brick, ty * 8 + row, 19) * 0.1; // each brick a little different
  if (by === 0) amount *= 1.1; // the lit top edge
  if (bx === 0) amount *= 1.04; // the lit left edge
  if (bx === 6) amount *= 0.9; // the right edge, in shadow
  if (py === BRICKS_TOP) amount *= 0.85; // the ledge's soft shadow
  if (py >= 13) amount *= 0.92; // darker toward the foot
  return lit(ART.brick, amount);
}

// A small window set into the wall: a wooden frame (lit on its top and
// left, darker on its bottom and right), glass that is darker just inside
// the frame (the frame's shadow) and brighter at the top (the sky), a cross
// in the middle, a shine, a sill, and curtains on both sides.
export function windowColor(px: number, py: number): string | undefined {
  // Curtains on both sides, tied back in the middle.
  if ((px === 2 || px === 3 || px === 12 || px === 13) && py >= 7 && py <= 14) {
    if (py === 10) return ART.curtainDark; // the tie
    return px === 3 || px === 12 ? ART.curtainDark : ART.curtain;
  }
  if (px < 4 || px > 11 || py < 7 || py > 14) return undefined;
  if (py === 14) return px === 4 ? lighten(ART.windowSill, 1.1) : ART.windowSill;
  if (py === 7 || px === 4) return lighten(ART.windowFrame, 1.3); // the frame's lit sides
  if (py === 13 || px === 11) return darken(ART.windowFrame, 0.8); // the frame's dark sides
  if (px === 7 || px === 8 || py === 10) return ART.windowFrame; // the cross
  if (py === 8 || px === 5) return darken(ART.glass, 0.72); // the frame's shadow on the glass
  if (px - 6 === py - 9 || px - 9 === py - 11) return ART.glassLight; // the shine
  return py <= 9 ? lighten(ART.glass, 1.08) : ART.glass;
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

function decorColor(decor: WallDecor, tx: number, ty: number, px: number, rawPy: number): string | undefined {
  const py = rawPy - 1; // everything hangs one pixel lower, under the ledge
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
  const inFrame = py >= 7 && py <= 14 && (left || px >= 1) && (right || px <= 14);
  if (!inFrame) {
    // The board sticks out of the wall: a shadow to the right of its end.
    if (!right && px === 15 && py >= 8 && py <= 14) return darken(wallColor(view, tx, ty, px, py), 0.7);
    return wallColor(view, tx, ty, px, py);
  }
  if (py === 14) return ART.woodLight; // the chalk tray
  if (py === 7 || (!left && px === 1)) return lighten(ART.wood, 1.2); // the frame, lit on its top and left
  if (py === 13 || (!right && px === 14)) return darken(ART.wood, 0.8); // and darker on its bottom and right
  // Chalk writing: short lines at different lengths on two rows.
  for (const [row, salt] of [[9, 21], [11, 22]] as const) {
    if (py !== row) continue;
    const startAt = 2 + Math.floor(hash(tx, ty, salt) * 4);
    const length = 4 + Math.floor(hash(tx, ty, salt + 10) * 7);
    if (px >= startAt && px < startAt + length) return ART.chalk;
  }
  if (py === 8) return ART.chalkboardDark; // the frame's shadow on the board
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

// A soft oval shadow on the ground under a thing (a desk, a table, a bed,
// a fence post): darkest in the middle. The thing itself is a 3D picture
// drawn on top (see objects.ts). The light comes from the top-left, so the
// shadow sits a little to the right.
export function groundShadow(ground: string, px: number, py: number, rx: number, ry: number): string {
  const dx = (px - 8.5) / rx;
  const dy = (py - 12.5) / ry;
  const d = dx * dx + dy * dy;
  return d <= 1 ? darken(ground, 0.7 + 0.24 * d) : ground;
}

function furnitureGroundColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  return groundShadow(floorColor(view, tx, ty, px, py), px, py, 8, 3.5);
}

// The floor under a tall bookshelf, with its shadow. The shelf itself is a
// 3D picture drawn in front of the characters (see objects.ts).
function shelfGroundColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const floor = floorColor(view, tx, ty, px, py);
  return shadowed(floor, inside(px, py, 3, 15, 13, 15) || px === 15);
}

function waterColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const water = (dx: number, dy: number) => view.tileAt(tx + dx, ty + dy) === WATER;
  // A rim of rounded stones where the pond meets the ground: each stone 4
  // pixels long with a dark joint, lit on the sides facing the light (top
  // and left), darker on the others, and the front of the rim in shadow.
  if (py === 15 && !water(0, 1)) return darken(ART.waterRim, 0.75);
  const rimTop = py === 0 && !water(0, -1);
  const rimLeft = px === 0 && !water(-1, 0);
  const rimRight = px === 15 && !water(1, 0);
  const rimBottom = py === 14 && !water(0, 1);
  if (rimTop || rimLeft || rimRight || rimBottom) {
    const along = rimTop || rimBottom ? px : py;
    if (along % 4 === 3) return darken(ART.waterRim, 0.8); // the joint between two stones
    if (rimTop || rimLeft) return lighten(ART.waterRim, 1.08);
    return rimRight ? darken(ART.waterRim, 0.9) : ART.waterRim;
  }
  // The far edge of the water catches the light: a soft bright band.
  if (!water(0, 1) && py === 13) return lighten(ART.water, 1.12);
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
  const head = flowerHead(px, py, fx, fy, petals[Math.floor(hash(tx * 4 + cellX, ty * 4 + cellY, 34) * petals.length)]);
  if (head) return head;
  if ((px === fx && py === fy + 2) || (px === fx + 1 && py === fy + 2)) return ART.leaf;
  if (px === fx + 2 && py === fy + 1) return ART.soilDark; // the flower's shadow on the soil
  if (!bed(0, -1) && py === 1) return ART.soilDark; // the border's shadow on the soil
  if (!bed(-1, 0) && px === 1) return ART.soilDark;
  return hash(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py, 35) < 0.15 ? ART.soilDark : ART.soil;
}

// ---------- The tall bookshelf ----------

// Which books a shelf on this tile holds.
export function shelfVariant(tx: number, ty: number): number {
  return Math.floor(hash(tx, ty, 37) * 4);
}

// ---------- The lesson board ----------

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

// The colors of the ring of lights on the disco machine (see objects.ts).
export const JUKEBOX_LIGHTS = ["#ff6f9c", "#ffd166", "#5ee0c1", "#6fa8ff"];

// The floor under the disco machine, with its shadow (light from the top-left).
function jukeboxGroundColor(view: MapView, tx: number, ty: number, px: number, py: number): string {
  const floor = floorColor(view, tx, ty, px, py);
  return shadowed(floor, px >= 15 && py >= 4);
}

function fenceGroundColor(tx: number, ty: number, px: number, py: number): string {
  return groundShadow(grassColor(tx, ty, px, py), px, py, 3, 1.6);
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
  return isOutdoorTile(kind) ? groundLight(tx * TILE_PIXELS + px, ty * TILE_PIXELS + py) : 1;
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
      color = furnitureGroundColor(view, tx, ty, px, py);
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
      color = furnitureGroundColor(view, tx, ty, px, py);
      break;
    case BED:
      color = furnitureGroundColor(view, tx, ty, px, py);
      break;
    case WATER:
      color = waterColor(view, tx, ty, px, py);
      break;
    case FLOWERS:
      color = flowersColor(view, tx, ty, px, py);
      break;
    case FENCE:
      color = fenceGroundColor(tx, ty, px, py);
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
