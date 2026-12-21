// The 3D models of the things on the map: trees, bookshelves, the lesson
// easel, the disco machine, desks, cafeteria tables, beds and fences
// (see model3d.ts for how shapes become pixels). All original to Ternissa.
//
// Sizes are in the same "units" as the characters (a character is about
// 1.9 units tall), so everything fits together. One tile is TILE units wide.
// The middle of the tile, on the ground, is (0, 0, 0); the front of the tile
// (toward you) is +z.

import { darken, lighten } from "./spriteData";
import { PITCH, type Shape, type Vec3, type View } from "./model3d";
import { ART, BED, DESK, FENCE, hash, JUKEBOX, JUKEBOX_LIGHTS, LESSON_BOARD, SHELF, shelfVariant, TABLE, TREE } from "./tileArt";
import { EYES } from "./models";

const ball = (center: Vec3, radius: number, color: string): Shape => ({ kind: "ellipsoid", center, radii: [radius, radius, radius], color });
const blob = (center: Vec3, radii: Vec3, color: string, clip?: Shape["clip"]): Shape => ({ kind: "ellipsoid", center, radii, color, clip });
const tube = (a: Vec3, b: Vec3, radius: number, color: string): Shape => ({ kind: "capsule", a, b, radius, color });
const box = (center: Vec3, half: Vec3, color: string): Shape => ({ kind: "box", center, half, color });

// The picture of one thing: a little wider than a tile (tree tops spread out)
// and tall enough for the tallest tree. Same scale as the characters.
export const OBJECT_VIEW = { width: 40, height: 68, scale: 22, footRow: 61 };
export const TILE = 32 / OBJECT_VIEW.scale; // one tile is 32 picture pixels wide
const HALF = TILE / 2;

// Low furniture (desks, tables, beds) is seen a little more from above, so
// you can see what is on top. Tall things use the characters' angle.
export const LOW_PITCH = (34 * Math.PI) / 180;
export const LOW_KINDS: readonly string[] = ["desk", "table", "bed"];

export function objectView(kind: string): View {
  return { ...OBJECT_VIEW, yaw: 0, pitch: LOW_KINDS.includes(kind) ? LOW_PITCH : PITCH };
}

export type ObjectKind = "tree" | "shelf" | "easel" | "jukebox" | "desk" | "table" | "bed" | "fence";
export const OBJECT_KINDS: ObjectKind[] = ["tree", "shelf", "easel", "jukebox", "desk", "table", "bed", "fence"];

// Fence neighbors, added together into one number (the fence's "variant").
export const FENCE_UP = 1;
export const FENCE_RIGHT = 2;
export const FENCE_DOWN = 4;
export const FENCE_LEFT = 8;

const LEAVES = "#4fa553";
const TRUNK = "#8a5a34";

// A round, leafy tree on a short trunk.
function tree(): Shape[] {
  return [
    tube([0, 0, 0], [0, 0.9, 0], 0.18, TRUNK),
    blob([0, 0.05, 0], [0.3, 0.08, 0.3], darken(TRUNK, 0.85)), // roots
    blob([0, 1.48, 0], [0.72, 0.68, 0.62], LEAVES),
    ball([-0.42, 1.2, 0.18], 0.42, LEAVES),
    ball([0.44, 1.24, 0.12], 0.44, darken(LEAVES, 0.94)),
    ball([-0.18, 2.0, 0.08], 0.4, LEAVES),
    ball([0.26, 1.95, 0.1], 0.38, LEAVES),
    ball([0.1, 1.1, 0.42], 0.36, LEAVES),
  ];
}

// A tall bookshelf: a wooden frame, a dark back, 4 shelves of books.
// `variant` (0 to 3) picks which books it holds.
function shelf(variant: number): Shape[] {
  const height = 2.1;
  const depth = 0.28;
  const back = -0.2; // the middle of the shelf, a little toward the wall
  const width = 0.62;
  const shapes: Shape[] = [
    box([-width + 0.04, height / 2, back], [0.04, height / 2, depth], ART.shelfBoard), // left side
    box([width - 0.04, height / 2, back], [0.04, height / 2, depth], ART.shelfBoard), // right side
    box([0, height - 0.04, back], [width, 0.04, depth + 0.02], ART.shelfTop), // top
    box([0, 0.07, back], [width, 0.07, depth], ART.shelfWood), // plinth
    box([0, height / 2, back - depth + 0.03], [width - 0.04, height / 2, 0.03], ART.shelfBack), // back
  ];
  const levels = [0.14, 0.62, 1.1, 1.58];
  levels.forEach((y, level) => {
    shapes.push(box([0, y + 0.02, back], [width - 0.04, 0.025, depth - 0.02], ART.shelfBoard));
    // Books, left to right, each its own width, height and color.
    let x = -width + 0.1;
    let i = 0;
    while (x < width - 0.12) {
      const seed = hash(variant * 16 + i, level, 24);
      const w = 0.08 + hash(variant * 16 + i, level, 26) * 0.06;
      if (seed >= 0.1) {
        const h = 0.26 + hash(variant * 16 + i, level, 25) * 0.14;
        const color = ART.books[Math.floor(seed * ART.books.length)];
        shapes.push(box([x + w / 2, y + 0.045 + h / 2, back + 0.02], [w / 2 - 0.008, h / 2, depth - 0.07], color));
      }
      x += w;
      i++;
    }
  });
  return shapes;
}

// The lesson board: a green chalkboard with a gold star, on a wooden easel.
function easel(): Shape[] {
  const board = 0.06; // how far the board stands in front of the legs
  return [
    tube([-0.34, 1.1, board - 0.02], [-0.5, 0, 0.22], 0.05, ART.wood),
    tube([0.34, 1.1, board - 0.02], [0.5, 0, 0.22], 0.05, ART.wood),
    tube([0, 1.5, -0.04], [0, 0, -0.5], 0.045, ART.woodDark),
    box([0, 1.2, board - 0.01], [0.6, 0.46, 0.035], ART.wood), // the frame
    box([0, 1.2, board + 0.01], [0.52, 0.39, 0.03], ART.chalkboard),
    blob([-0.22, 1.36, board + 0.045], [0.16, 0.15, 0.02], ART.sun), // a gold star sticker
    box([0.2, 1.36, board + 0.045], [0.16, 0.022, 0.006], ART.chalk), // chalk writing
    box([0.04, 1.12, board + 0.045], [0.32, 0.022, 0.006], ART.chalk),
    box([-0.08, 0.98, board + 0.045], [0.24, 0.022, 0.006], ART.chalk),
    box([0, 0.72, board + 0.08], [0.62, 0.03, 0.09], ART.woodLight), // the chalk tray
    box([-0.3, 0.77, board + 0.1], [0.08, 0.02, 0.02], ART.chalk),
  ];
}

const JUKEBOX_ART = {
  glass: "#2a2440",
  record: "#16131f",
  label: "#e0524a",
  grille: "#e0b04a",
  base: "#3a2618",
};

// The old disco machine: a wooden cabinet with a round top, a ring of
// colored lights, a window with a record inside, and a speaker grille.
function jukebox(): Shape[] {
  const front = 0.33;
  const shapes: Shape[] = [
    box([0, 0.08, 0], [0.6, 0.08, 0.38], JUKEBOX_ART.base),
    box([0, 0.72, 0], [0.55, 0.6, 0.33], ART.wood),
    blob([0, 1.3, 0], [0.55, 0.5, 0.33], ART.wood, [{ axis: 1, min: 1.3 }]),
    box([0, 1.05, front], [0.36, 0.24, 0.02], JUKEBOX_ART.glass),
    blob([0, 1.05, front + 0.02], [0.2, 0.2, 0.012], JUKEBOX_ART.record),
    blob([0, 1.05, front + 0.03], [0.07, 0.07, 0.01], JUKEBOX_ART.label),
    box([0, 0.45, front], [0.38, 0.17, 0.015], JUKEBOX_ART.grille),
    ball([-0.24, 0.73, front + 0.02], 0.05, JUKEBOX_LIGHTS[0]),
    ball([0.24, 0.73, front + 0.02], 0.05, JUKEBOX_LIGHTS[2]),
  ];
  // Grille bars.
  for (let i = -3; i <= 3; i++) shapes.push(box([i * 0.1, 0.45, front + 0.02], [0.018, 0.16, 0.01], darken(JUKEBOX_ART.grille, 0.55)));
  // The ring of lights around the round top.
  for (let i = 0; i <= 8; i++) {
    const angle = (Math.PI * i) / 8;
    shapes.push(ball([Math.cos(angle) * 0.47, 1.3 + Math.sin(angle) * 0.42, front - 0.02], 0.065, JUKEBOX_LIGHTS[i % JUKEBOX_LIGHTS.length]));
  }
  return shapes;
}

const legs = (halfX: number, halfZ: number, top: number, radius: number, color: string, z = 0): Shape[] =>
  [-1, 1].flatMap((sx) => [-1, 1].map((sz) => tube([sx * halfX, 0, z + sz * halfZ], [sx * halfX, top, z + sz * halfZ], radius, color)));

// A classroom desk with a sheet of paper, and its chair behind it.
function desk(): Shape[] {
  return [
    ...legs(0.52, 0.3, 0.66, 0.05, ART.deskLeg),
    box([0, 0.5, 0.32], [0.56, 0.16, 0.03], ART.deskFront), // the front panel
    box([0, 0.69, 0], [0.62, 0.06, 0.4], ART.deskTop),
    box([-0.2, 0.755, 0.04], [0.16, 0.008, 0.21], ART.paper),
    tube([0.12, 0.77, 0.1], [0.36, 0.77, -0.06], 0.025, ART.cup), // a pencil
  ];
}

// A cafeteria table with a plate (variant 0) or a red cup (variant 1).
function table(variant: number): Shape[] {
  const top = 0.68;
  const shapes: Shape[] = [
    ...legs(0.52, 0.38, top - 0.12, 0.06, ART.deskLeg),
    box([0, top - 0.02, 0], [0.66, 0.07, 0.5], ART.tableTop),
  ];
  if (variant % 2 === 0) {
    shapes.push(blob([0, top + 0.06, 0.04], [0.3, 0.025, 0.3], ART.plateRim));
    shapes.push(blob([0, top + 0.075, 0.04], [0.2, 0.025, 0.2], ART.plate));
    shapes.push(blob([0.04, top + 0.12, 0.04], [0.13, 0.07, 0.1], "#e0a24f")); // a bread roll
  } else {
    shapes.push(tube([0.05, top + 0.14, 0.06], [0.05, top + 0.26, 0.06], 0.11, ART.cup));
    shapes.push(blob([0.05, top + 0.37, 0.06], [0.1, 0.012, 0.1], "#6b3a1e")); // cocoa inside
  }
  return shapes;
}

// A bed: a wooden frame, a headboard at the back, a pillow and a blue blanket.
function bed(): Shape[] {
  return [
    ...bedFrame(),
    blob([0, 0.5, -0.42], [0.36, 0.09, 0.16], ART.pillow),
    box([0, 0.44, 0.18], [0.58, 0.07, 0.48], ART.blanket),
    blob([0, 0.5, -0.27], [0.56, 0.05, 0.07], ART.blanketLight), // the folded top
  ];
}

function bedFrame(): Shape[] {
  return [
    box([0, 0.2, 0], [0.6, 0.12, 0.68], ART.bedFrame),
    ...legs(0.55, 0.62, 0.12, 0.05, ART.bedHead),
    box([0, 0.62, -0.66], [0.62, 0.36, 0.05], ART.bedHead), // headboard
    blob([0, 0.98, -0.66], [0.62, 0.06, 0.07], ART.bedHead),
    box([0, 0.38, -0.02], [0.55, 0.07, 0.62], darken(ART.pillow, 0.92)), // the sheet
  ];
}

// ---------- Someone asleep in a bed ----------

// The parts of a standing character that are its head (and hat, hair,
// glasses or crown): everything above the neck.
const NECK_TOP = 1.12;
function isHeadPart(shape: Shape): boolean {
  if (shape.kind === "capsule") return Math.min(shape.a[1], shape.b[1]) > NECK_TOP;
  return shape.center[1] > NECK_TOP;
}

// Move a shape by `offset` (its clips move with it).
export function moved(shape: Shape, offset: Vec3): Shape {
  const add = (p: Vec3): Vec3 => [p[0] + offset[0], p[1] + offset[1], p[2] + offset[2]];
  const clip = shape.clip?.map((c) => ({
    axis: c.axis,
    min: c.min === undefined ? undefined : c.min + offset[c.axis],
    max: c.max === undefined ? undefined : c.max + offset[c.axis],
  }));
  if (shape.kind === "capsule") return { ...shape, clip, a: add(shape.a), b: add(shape.b) };
  return { ...shape, clip, center: add(shape.center) };
}

// Asleep, the eyes are closed: thin lines instead of round eyes.
function closeEyes(shape: Shape): Shape {
  if (shape.kind !== "ellipsoid" || shape.color !== EYES) return shape;
  return { ...shape, radii: [shape.radii[0] * 1.2, shape.radii[1] * 0.3, shape.radii[2]] };
}

// Where the head goes: sunk into the pillow, looking at you.
const SLEEPER_OFFSET: Vec3 = [0, -0.5, -0.4];

// A bed with someone asleep in it: their head (from `characterShapes`) on
// the pillow, eyes closed, and the blanket in the color of their shirt,
// pulled up to the chin, with the bump of their body under it.
export function sleepingBedShapes(character: readonly Shape[], blanket: string): Shape[] {
  return [
    ...bedFrame(),
    blob([0, 0.48, -0.5], [0.38, 0.08, 0.16], ART.pillow),
    ...character.filter(isHeadPart).map((shape) => closeEyes(moved(shape, SLEEPER_OFFSET))),
    box([0, 0.44, 0.22], [0.58, 0.07, 0.44], blanket),
    blob([0, 0.5, 0.14], [0.36, 0.12, 0.42], blanket), // the body under the blanket
    blob([0, 0.52, -0.2], [0.56, 0.06, 0.08], lighten(blanket, 1.15)), // the folded top
  ];
}

// A wooden fence post, with rails toward each fence neighbor.
function fence(neighbors: number): Shape[] {
  const shapes: Shape[] = [box([0, 0.42, 0], [0.1, 0.42, 0.1], ART.wood), blob([0, 0.84, 0], [0.11, 0.05, 0.11], ART.woodLight)];
  for (const y of [0.34, 0.64]) {
    if (neighbors & FENCE_LEFT) shapes.push(box([-HALF / 2, y, 0], [HALF / 2, 0.06, 0.04], ART.wood));
    if (neighbors & FENCE_RIGHT) shapes.push(box([HALF / 2, y, 0], [HALF / 2, 0.06, 0.04], ART.wood));
    if (neighbors & FENCE_UP) shapes.push(box([0, y, -HALF / 2], [0.04, 0.06, HALF / 2], ART.wood));
    if (neighbors & FENCE_DOWN) shapes.push(box([0, y, HALF / 2], [0.04, 0.06, HALF / 2], ART.wood));
  }
  return shapes;
}

// The shapes of one thing. `variant`: which books (shelf), plate or cup
// (table), or which fence neighbors (fence); the others ignore it.
export function objectShapes(kind: ObjectKind, variant = 0): Shape[] {
  switch (kind) {
    case "tree":
      return tree();
    case "shelf":
      return shelf(variant);
    case "easel":
      return easel();
    case "jukebox":
      return jukebox();
    case "desk":
      return desk();
    case "table":
      return table(variant);
    case "bed":
      return bed();
    case "fence":
      return fence(variant);
  }
}

// ---------- Which things stand on the map ----------

export interface MapObject {
  x: number;
  y: number;
  kind: ObjectKind;
  variant: number;
}

const KIND_OF_TILE: Record<number, ObjectKind> = {
  [TREE]: "tree",
  [SHELF]: "shelf",
  [LESSON_BOARD]: "easel",
  [JUKEBOX]: "jukebox",
  [DESK]: "desk",
  [TABLE]: "table",
  [BED]: "bed",
  [FENCE]: "fence",
};

// Which fence neighbors a fence tile has (FENCE_UP + FENCE_RIGHT + ...).
export function fenceNeighbors(tileAt: (x: number, y: number) => number | undefined, x: number, y: number): number {
  return (
    (tileAt(x, y - 1) === FENCE ? FENCE_UP : 0) +
    (tileAt(x + 1, y) === FENCE ? FENCE_RIGHT : 0) +
    (tileAt(x, y + 1) === FENCE ? FENCE_DOWN : 0) +
    (tileAt(x - 1, y) === FENCE ? FENCE_LEFT : 0)
  );
}

// Every thing that stands on the map, with the picture it uses.
export function findMapObjects(tileAt: (x: number, y: number) => number | undefined, width: number, height: number): MapObject[] {
  const found: MapObject[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const tile = tileAt(x, y);
      const kind = tile === undefined ? undefined : KIND_OF_TILE[tile];
      if (!kind) continue;
      let variant = 0;
      if (kind === "shelf") variant = shelfVariant(x, y);
      if (kind === "table") variant = hash(x, y, 26) < 0.6 ? 0 : 1; // a plate on most, a cup on some
      if (kind === "fence") variant = fenceNeighbors(tileAt, x, y);
      found.push({ x, y, kind, variant });
    }
  }
  return found;
}
