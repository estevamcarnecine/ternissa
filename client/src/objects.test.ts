import { describe, expect, it } from "vitest";
import { renderShapes } from "./model3d";
import { characterShapes, EYES } from "./models";
import {
  FENCE_DOWN,
  FENCE_LEFT,
  FENCE_RIGHT,
  FENCE_UP,
  LOW_PITCH,
  OBJECT_KINDS,
  OBJECT_VIEW,
  fenceNeighbors,
  findMapObjects,
  moved,
  objectShapes,
  objectView,
  sleepingBedShapes,
  type ObjectKind,
} from "./objects";
import { ART, BED, DESK, FENCE, FLOOR, GRASS, JUKEBOX, LESSON_BOARD, SHELF, TABLE, TREE, WALL } from "./tileArt";
import { PITCH } from "./model3d";

const picture = (kind: ObjectKind, variant = 0) => renderShapes(objectShapes(kind, variant), objectView(kind));
const colorsOf = (kind: ObjectKind, variant = 0) => new Set(objectShapes(kind, variant).map((s) => s.color));
const COLORS = { head: "#c0504d", body: "#4f81bd", legs: "#5e4434", boots: "#3a2618" };

describe("3D things on the map", () => {
  it("has a model for every thing", () => {
    expect(OBJECT_KINDS).toEqual(["tree", "shelf", "easel", "jukebox", "desk", "table", "bed", "fence"]);
    for (const kind of OBJECT_KINDS) expect(objectShapes(kind).length).toBeGreaterThan(0);
  });

  it("fits every thing inside its picture: the edges stay see-through", () => {
    for (const kind of OBJECT_KINDS) {
      const rows = picture(kind, kind === "fence" ? FENCE_LEFT | FENCE_RIGHT | FENCE_UP | FENCE_DOWN : 0);
      expect(rows).toHaveLength(OBJECT_VIEW.height);
      expect(rows[0].every((c) => !c), `${kind}: top row`).toBe(true);
      expect(rows.every((row) => !row[0] && !row[OBJECT_VIEW.width - 1]), `${kind}: sides`).toBe(true);
    }
  });

  it("stands every thing on the ground of its tile", () => {
    for (const kind of OBJECT_KINDS) {
      const rows = picture(kind);
      const lowest = rows.reduce((low, row, y) => (row.some(Boolean) ? y : low), -1);
      expect(Math.abs(lowest - OBJECT_VIEW.footRow), kind).toBeLessThanOrEqual(8);
    }
  });

  it("shows tall things at the characters' angle and low furniture a little more from above", () => {
    expect(objectView("tree").pitch).toBe(PITCH);
    expect(objectView("shelf").pitch).toBe(PITCH);
    for (const kind of ["desk", "table", "bed"]) expect(objectView(kind).pitch).toBe(LOW_PITCH);
    expect(LOW_PITCH).toBeGreaterThan(PITCH);
  });

  it("makes trees and shelves taller than desks and tables", () => {
    const height = (kind: ObjectKind) => picture(kind).filter((row) => row.some(Boolean)).length;
    expect(height("tree")).toBeGreaterThan(height("desk"));
    expect(height("shelf")).toBeGreaterThan(height("table"));
  });

  it("puts paper on the desk, a pillow and a blanket on the bed", () => {
    expect(colorsOf("desk")).toContain(ART.paper);
    expect(colorsOf("bed")).toContain(ART.pillow);
    expect(colorsOf("bed")).toContain(ART.blanket);
  });

  it("puts a plate on some tables and a cup on others", () => {
    expect(colorsOf("table", 0)).toContain(ART.plate);
    expect(colorsOf("table", 1)).toContain(ART.cup);
  });

  it("fills shelves with books, different on each variant", () => {
    const books = (variant: number) => objectShapes("shelf", variant).filter((s) => ART.books.includes(s.color));
    expect(books(0).length).toBeGreaterThan(10);
    expect(JSON.stringify(books(0))).not.toBe(JSON.stringify(books(1)));
  });

  it("gives a fence rails only toward its fence neighbors", () => {
    const alone = objectShapes("fence", 0).length;
    expect(objectShapes("fence", FENCE_LEFT).length).toBe(alone + 2); // two rails
    expect(objectShapes("fence", FENCE_LEFT | FENCE_RIGHT).length).toBe(alone + 4);
    expect(objectShapes("fence", FENCE_UP | FENCE_DOWN | FENCE_LEFT | FENCE_RIGHT).length).toBe(alone + 8);
  });
});

describe("someone asleep in a bed", () => {
  const sleeper = sleepingBedShapes(characterShapes("traveler", COLORS, "stand"), COLORS.body);

  it("uses the shirt color for the blanket, not the usual blue", () => {
    const colors = sleeper.map((s) => s.color);
    expect(colors).toContain(COLORS.body);
    expect(colors).not.toContain(ART.blanket);
  });

  it("shows the head and hat, but not the legs or boots (under the blanket)", () => {
    const colors = sleeper.map((s) => s.color);
    expect(colors).toContain(COLORS.head); // the cap
    expect(colors).not.toContain(COLORS.boots);
  });

  it("closes the eyes: flat lines instead of round eyes", () => {
    const eyes = sleeper.filter((s) => s.color === EYES);
    expect(eyes.length).toBe(2);
    for (const eye of eyes) if (eye.kind === "ellipsoid") expect(eye.radii[1]).toBeLessThan(eye.radii[0] / 2);
  });

  it("fits inside the bed picture, for every outfit", () => {
    for (const outfit of ["traveler", "guard", "student", "artist", "graduate"]) {
      const rows = renderShapes(sleepingBedShapes(characterShapes(outfit, COLORS, "stand", "crown"), COLORS.body), objectView("bed"));
      expect(rows[0].every((c) => !c), outfit).toBe(true);
    }
  });
});

describe("moved", () => {
  it("moves a shape and its clips together", () => {
    const shape = moved({ kind: "ellipsoid", center: [0, 1, 0], radii: [1, 1, 1], color: "#ffffff", clip: [{ axis: 1, min: 1.2 }] }, [0, -0.5, 2]);
    expect(shape.kind === "ellipsoid" && shape.center).toEqual([0, 0.5, 2]);
    expect(shape.clip).toEqual([{ axis: 1, min: 0.7, max: undefined }]);
  });
});

describe("findMapObjects", () => {
  // prettier-ignore
  const rows = [
    [WALL,  WALL,   WALL,         WALL   ],
    [SHELF, DESK,   LESSON_BOARD, JUKEBOX],
    [FLOOR, TABLE,  BED,          FLOOR  ],
    [FENCE, FENCE,  GRASS,        TREE   ],
  ];
  const tileAt = (x: number, y: number) => rows[y]?.[x];

  it("finds every thing that stands on the map, with its kind", () => {
    const found = findMapObjects(tileAt, 4, 4).map((o) => `${o.kind}@${o.x},${o.y}`);
    expect(found).toEqual(["shelf@0,1", "desk@1,1", "easel@2,1", "jukebox@3,1", "table@1,2", "bed@2,2", "fence@0,3", "fence@1,3", "tree@3,3"]);
  });

  it("joins fences with their neighbors", () => {
    expect(fenceNeighbors(tileAt, 0, 3)).toBe(FENCE_RIGHT);
    expect(fenceNeighbors(tileAt, 1, 3)).toBe(FENCE_LEFT);
    const fences = findMapObjects(tileAt, 4, 4).filter((o) => o.kind === "fence");
    expect(fences.map((f) => f.variant)).toEqual([FENCE_RIGHT, FENCE_LEFT]);
  });

  it("gives each table a plate or a cup, the same every time", () => {
    const table = findMapObjects(tileAt, 4, 4).find((o) => o.kind === "table")!;
    expect([0, 1]).toContain(table.variant);
    expect(findMapObjects(tileAt, 4, 4).find((o) => o.kind === "table")!.variant).toBe(table.variant);
  });

  it("skips walls, floor and grass", () => {
    const kinds = findMapObjects((x, y) => [[WALL, FLOOR, GRASS, BED]][y]?.[x], 4, 1).map((o) => o.kind);
    expect(kinds).toEqual(["bed"]);
  });
});
