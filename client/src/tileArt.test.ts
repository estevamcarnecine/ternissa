import { describe, expect, it } from "vitest";
import {
  ART,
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
  danceFloorColor,
  PATH,
  SHELF,
  TABLE,
  TILE_PIXELS,
  TREE,
  WALL,
  WATER,
  WALL_BEVEL,
  CLOVER,
  STONE,
  roundStone,
  WALL_LIT_EDGE,
  BRICKS_TOP,
  windowColor,
  groundLight,
  outdoorLight,
  shade,
  smoothNoise,
  wallShade,
  hasWindow,
  hash,
  isOpenTileKind,
  isTallTile,
  lighten,
  showsWallFace,
  wallDecor,
  tileColor,
  type MapView,
} from "./tileArt";
import { darken } from "./spriteData";

// A small map with every kind of tile.
// prettier-ignore
const rows = [
  [WALL,    BOARD, BOARD, WALL ],
  [FLOOR,   DESK,  SHELF, FENCE],
  [HALL,    PATH,  BED,   FENCE],
  [GRASS,   WATER, WATER, TREE ],
  [FLOWERS, TABLE, GRASS, GRASS],
];
const view: MapView = { tileAt: (x, y) => rows[y]?.[x] };

const HEX = /^#[0-9a-f]{6}$/;

function allPixels(tx: number, ty: number): string[] {
  const colors: string[] = [];
  for (let py = 0; py < TILE_PIXELS; py++) {
    for (let px = 0; px < TILE_PIXELS; px++) colors.push(tileColor(view, tx, ty, px, py));
  }
  return colors;
}

describe("the random numbers for the art", () => {
  it("are always between 0 and 1", () => {
    for (let i = 0; i < 500; i++) {
      const n = hash(i, i * 7 - 300, i % 5);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });

  it("give the same number for the same place, so nothing flickers", () => {
    expect(hash(12, 7, 3)).toBe(hash(12, 7, 3));
    expect(hash(12, 7, 3)).not.toBe(hash(7, 12, 3));
  });
});

describe("tile colors", () => {
  it("gives every pixel of every tile a real color", () => {
    for (let ty = 0; ty < rows.length; ty++) {
      for (let tx = 0; tx < rows[0].length; tx++) {
        for (const color of allPixels(tx, ty)) expect(color).toMatch(HEX);
      }
    }
  });

  it("draws the same tile the same way every time", () => {
    expect(allPixels(0, 2)).toEqual(allPixels(0, 2));
  });

  it("makes grass mostly green, with some variety", () => {
    const grass = allPixels(3, 3);
    expect(grass.filter((c) => c === ART.grass).length).toBeGreaterThan(grass.length / 2);
    expect(new Set(grass).size).toBeGreaterThan(1);
  });

  it("gives a wall a dark foot only where open ground is below it", () => {
    // (0,0) has floor below; the bottom pixels are the dark base.
    expect(tileColor(view, 0, 0, 5, 15)).toBe(ART.wallBase);
  });

  it("draws a chalkboard as one board across its tiles, framed only at its ends", () => {
    expect(tileColor(view, 1, 0, 1, 10)).toBe(lighten(ART.wood, 1.2)); // the left end has a frame, lit from the left
    expect(tileColor(view, 1, 0, 15, 10)).not.toBe(lighten(ART.wood, 1.2)); // no frame where the next board tile joins
    expect([ART.chalkboard, ART.chalkboardDark]).toContain(tileColor(view, 2, 0, 0, 12));
    expect(allPixels(1, 0).concat(allPixels(2, 0))).toContain(ART.chalk);
  });

  it("shows the floor with a soft shadow under desks and beds (the 3D thing is drawn on top)", () => {
    const desk = allPixels(1, 1);
    expect(desk).not.toContain(ART.paper);
    expect(new Set(desk).size).toBeGreaterThan(2); // floor, and the shadow
    const room: MapView = { tileAt: (x, y) => [[FLOOR, BED, FLOOR]][y]?.[x] };
    const plain: MapView = { tileAt: (x, y) => [[FLOOR, FLOOR, FLOOR]][y]?.[x] };
    expect(tileColor(room, 1, 0, 1, 1)).toBe(tileColor(plain, 1, 0, 1, 1)); // open floor in the corner
    expect(tileColor(room, 1, 0, 8, 12)).not.toBe(tileColor(plain, 1, 0, 8, 12)); // the shadow in the middle
  });

  it("draws the hall as two shades of stone tiles", () => {
    const hall = allPixels(0, 2);
    expect(hall).toContain(ART.hallTile);
    expect(hall).toContain(ART.hallTileDark);
  });

  it("gives the pond a stone rim only where it meets the ground", () => {
    expect(tileColor(view, 1, 3, 0, 8)).toBe(lighten(ART.waterRim, 1.08)); // grass on the left: a lit rim stone
    expect(tileColor(view, 1, 3, 15, 8)).not.toBe(lighten(ART.waterRim, 1.08)); // more water on the right
    expect(tileColor(view, 1, 3, 0, 7)).toBe(darken(ART.waterRim, 0.8)); // the joint between two rim stones
  });

  it("makes the far edge of the pond catch the light", () => {
    const pond: MapView = { tileAt: (_x, y) => (y === 0 ? WATER : GRASS) };
    expect(tileColor(pond, 0, 0, 8, 13)).toBe(lighten(ART.water, 1.12));
  });

  it("puts flowers in the flower bed", () => {
    expect(allPixels(0, 4)).toContain(ART.flowerCenter);
  });

  it("shows grass with a small post shadow under a fence (the fence is drawn in 3D)", () => {
    const fence = allPixels(3, 1);
    expect(fence).not.toContain(ART.woodLight);
    expect(tileColor(view, 3, 1, 8, 12)).not.toBe(tileColor(view, 3, 1, 1, 1));
  });

  it("shades whatever is right below a wall or a chalkboard", () => {
    const hallUnderWall: MapView = { tileAt: (x, y) => [[WALL], [HALL]][y]?.[x] };
    const hallInTheOpen: MapView = { tileAt: (x, y) => [[HALL], [HALL]][y]?.[x] };
    expect(tileColor(hallUnderWall, 0, 1, 3, 1)).not.toBe(tileColor(hallInTheOpen, 0, 1, 3, 1));
    const deskUnderBoard: MapView = { tileAt: (x, y) => [[BOARD], [DESK]][y]?.[x] };
    const deskInTheOpen: MapView = { tileAt: (x, y) => [[HALL], [DESK]][y]?.[x] };
    expect(tileColor(deskUnderBoard, 0, 1, 5, 0)).not.toBe(tileColor(deskInTheOpen, 0, 1, 5, 0));
  });
});

describe("3D ground", () => {
  const brightness = (hex: string) => parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16);

  it("draws round stones: outlined, lit on the top-left, darker on the bottom-right, with a shadow", () => {
    expect(roundStone(10, 10, 10, 10, 3)).toBe(STONE.middle); // the middle
    expect(roundStone(8, 9, 10, 10, 3)).toBe(STONE.lit); // the top-left
    expect(roundStone(12, 11, 10, 10, 3)).toBe(STONE.shade); // the bottom-right
    expect(roundStone(13, 10, 10, 10, 3)).toBe(STONE.outline); // the edge
    expect(roundStone(13, 12, 10, 10, 3)).toBe(darken(ART.dirt, 0.84)); // its shadow
    expect(roundStone(0, 0, 10, 10, 3)).toBeUndefined();
    expect(brightness(STONE.lit)).toBeGreaterThan(brightness(STONE.shade));
  });

  it("gives some grass tiles a clover clump, lit on the top-left and outlined", () => {
    const grass: MapView = { tileAt: () => GRASS };
    const seen = new Set<string>();
    for (let tx = 0; tx < 40; tx++) for (let px = 0; px < 16; px++) for (let py = 0; py < 16; py++) seen.add(tileColor(grass, tx, 0, px, py));
    for (const color of [CLOVER.lit, CLOVER.middle, CLOVER.shade, CLOVER.outline, CLOVER.shadow]) expect(seen).toContain(color);
    expect(brightness(CLOVER.lit)).toBeGreaterThan(brightness(CLOVER.shade));
  });

  it("gives flowers 3D heads: petals toward the light brighter than the others", () => {
    const bed: MapView = { tileAt: () => FLOWERS };
    const pixels = Array.from({ length: 256 }, (_, i) => tileColor(bed, 3, 3, i % 16, Math.floor(i / 16)));
    expect(pixels).toContain(ART.flowerCenter);
    // Find a flower center: its upper petal is brighter than its lower one.
    const i = pixels.indexOf(ART.flowerCenter);
    const [px, py] = [i % 16, Math.floor(i / 16)];
    expect(brightness(tileColor(bed, 3, 3, px, py - 1))).toBeGreaterThan(brightness(tileColor(bed, 3, 3, px, py + 1)));
  });
});

describe("a little 3D", () => {
  // A room seen from above: a wall row on top, a wall column on the left,
  // and the outside (grass) under the bottom wall.
  // prettier-ignore
  const room = [
    [WALL, WALL,  WALL,  WALL ],
    [WALL, FLOOR, FLOOR, FLOOR],
    [WALL, WALL,  WALL,  WALL ],
    [GRASS, GRASS, GRASS, GRASS],
  ];
  const roomView: MapView = { tileAt: (x, y) => room[y]?.[x] };

  it("shows the front of a wall only where nothing tall stands below it", () => {
    expect(showsWallFace(roomView, 1, 0)).toBe(true); // floor below
    expect(showsWallFace(roomView, 0, 0)).toBe(false); // more wall below: we only see its top
    expect(showsWallFace(roomView, 2, 2)).toBe(true); // grass below
  });

  it("draws a wall seen from above as its stone top, and a wall front as bricks", () => {
    const top = new Set([ART.wallTop, ART.wallTopLight, ART.wallTopEdge, ART.wallTopJoint]);
    expect(top.has(tileColor(roomView, 0, 1, 8, 8))).toBe(true);
    const face = tileColor(roomView, 2, 2, 2, 11); // the front wall, between its windows
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(face.slice(i, i + 2), 16));
    expect(r > g && g > b).toBe(true); // a warm brick red
    expect(top.has(face)).toBe(false);
  });

  it("outlines a wall top where it ends, and lights its left and back edges", () => {
    // (0,0) is the top-left corner of the room walls: open on the left and the back.
    const corner: MapView = { tileAt: (x, y) => [[GRASS, GRASS, GRASS], [GRASS, WALL, WALL], [GRASS, WALL, WALL]][y]?.[x] };
    expect(tileColor(corner, 1, 1, 0, 8)).toBe(ART.wallTopEdge); // the outline on the left
    expect(tileColor(corner, 1, 1, 8, 0)).toBe(ART.wallTopEdge); // and at the back
    const brightness = (hex: string) => parseInt(hex.slice(1, 3), 16);
    const middle = tileColor(corner, 1, 1, 9, 9);
    expect(brightness(tileColor(corner, 1, 1, 1, 9))).toBeGreaterThan(brightness(middle)); // the lit left edge
    expect(brightness(tileColor(corner, 1, 1, 9, 1))).toBeGreaterThan(brightness(middle)); // the lit back edge
    for (let i = 1; i < WALL_LIT_EDGE.length; i++) expect(WALL_LIT_EDGE[i]).toBeLessThan(WALL_LIT_EDGE[i - 1]);
  });

  it("puts a lit stone ledge over the bricks, with a dark shadow under it", () => {
    const brightness = (hex: string) => parseInt(hex.slice(1, 3), 16);
    const ledge = tileColor(roomView, 2, 2, 2, BRICKS_TOP - 2);
    const under = tileColor(roomView, 2, 2, 2, BRICKS_TOP - 1);
    const brick = tileColor(roomView, 2, 2, 2, BRICKS_TOP + 3);
    expect(brightness(ledge)).toBeGreaterThan(brightness(brick));
    expect(brightness(under)).toBeLessThan(brightness(brick));
  });

  it("rounds each brick: a lit top edge, deeper mortar, and its own color", () => {
    const brightness = (hex: string) => parseInt(hex.slice(1, 3), 16);
    const topEdge = tileColor(roomView, 2, 2, 2, BRICKS_TOP + 3); // the first row of a brick
    const body = tileColor(roomView, 2, 2, 2, BRICKS_TOP + 4);
    const mortar = tileColor(roomView, 2, 2, 2, BRICKS_TOP + 5);
    expect(brightness(topEdge)).toBeGreaterThan(brightness(body));
    expect(brightness(mortar)).toBeLessThan(brightness(body));
    const bricks = new Set([0, 1, 2, 3].map((x) => tileColor(roomView, x, 2, 2, BRICKS_TOP + 4)));
    expect(bricks.size).toBeGreaterThan(1); // not all the same
  });

  it("sets windows into the wall: the frame lit on top, darker below, with a shadow on the glass", () => {
    const brightness = (hex: string) => parseInt(hex.slice(1, 3), 16);
    expect(brightness(windowColor(6, 7)!)).toBeGreaterThan(brightness(windowColor(6, 13)!));
    expect(windowColor(6, 8)).toBe(darken(ART.glass, 0.72));
    expect(windowColor(0, 0)).toBeUndefined();
  });

  it("puts windows on every third wall front that looks outside", () => {
    expect(hasWindow(roomView, 1, 2)).toBe(true); // 1 % 3 === 1, grass below
    expect(hasWindow(roomView, 2, 2)).toBe(false);
    expect(hasWindow(roomView, 1, 0)).toBe(true); // the top edge of the map, a room below
    expect(tileColor(roomView, 1, 2, 6, 12)).toBe(ART.glass);
  });

  it("lets sunlight from a window fall on the floor below it", () => {
    // The same floor, once under a window and once under a chalkboard (no window).
    const noWindow: MapView = { tileAt: (x, y) => (x === 1 && y === 0 ? BOARD : room[y]?.[x]) };
    const lit = tileColor(roomView, 1, 1, 6, 4);
    expect(lit).toBe(lighten(tileColor(noWindow, 1, 1, 6, 4), 1.1));
    expect(tileColor(roomView, 1, 1, 1, 4)).toBe(tileColor(noWindow, 1, 1, 1, 4)); // outside the patch
  });

  it("knows which tiles are tall", () => {
    for (const kind of [WALL, BOARD, SHELF, LESSON_BOARD, JUKEBOX]) expect(isTallTile(kind)).toBe(true);
    for (const kind of [FLOOR, DESK, BED, GRASS, undefined]) expect(isTallTile(kind)).toBe(false);
  });

  it("casts shadows down and to the right, away from the light", () => {
    // The floor at (1,1) has a wall on its left: its left edge is in shadow.
    const openLeft: MapView = { tileAt: (x, y) => [[FLOOR, FLOOR]][y]?.[x] };
    const wallLeft: MapView = { tileAt: (x, y) => [[WALL, FLOOR]][y]?.[x] };
    expect(tileColor(wallLeft, 1, 0, 1, 8)).not.toBe(tileColor(openLeft, 1, 0, 1, 8));
    // A wall on the right casts no shadow on this side.
    const wallRight: MapView = { tileAt: (x, y) => [[FLOOR, WALL]][y]?.[x] };
    expect(tileColor(wallRight, 0, 0, 14, 8)).toBe(tileColor(openLeft, 0, 0, 14, 8));
  });

  it("gives the Listening Room a dance floor of purple squares, some of them glowing", () => {
    const listening: MapView = {
      tileAt: () => FLOOR,
      roomAt: () => ({ kind: "listening", area: { minX: 0, minY: 0, maxX: 20, maxY: 20 } }),
    };
    expect(tileColor(listening, 3, 3, 4, 4)).toBe(danceFloorColor(3, 3, 4, 4));
    const colors = new Set<string>();
    for (let ty = 0; ty < 20; ty++) for (let tx = 0; tx < 20; tx++) colors.add(danceFloorColor(tx, ty, 3, 3));
    expect(colors.size).toBeGreaterThan(3); // two purples and some glowing squares
    for (const c of colors) expect(c).toMatch(HEX);
    expect(danceFloorColor(0, 0, 7, 3)).toBe(danceFloorColor(5, 2, 7, 10)); // the lines between squares
  });

  it("draws the floor and the easel's shadow under the lesson board, never walls", () => {
    const room: MapView = { tileAt: (x, y) => [[FLOOR, LESSON_BOARD, FLOOR]][y]?.[x] };
    const plain: MapView = { tileAt: (x, y) => [[FLOOR, FLOOR, FLOOR]][y]?.[x] };
    expect(tileColor(room, 1, 0, 2, 2)).toBe(tileColor(plain, 1, 0, 2, 2)); // open floor in the top-left
    expect(tileColor(room, 1, 0, 10, 14)).not.toBe(tileColor(plain, 1, 0, 10, 14)); // the shadow
    expect(isOpenTileKind(LESSON_BOARD)).toBe(false); // pets cannot stand on it
  });

  it("gives the flower bed a raised wooden border", () => {
    const one: MapView = { tileAt: (x, y) => (x === 0 && y === 0 ? FLOWERS : undefined) };
    expect(tileColor(one, 0, 0, 8, 15)).toBe(ART.woodDark); // its front, in shadow
    expect(tileColor(one, 0, 0, 8, 0)).toBe(ART.woodLight); // its top edge, in the light
  });
});

describe("cozy rooms", () => {
  // A wide room with its wall on top: x from 0 to 9, floor on rows 1 to 6.
  const width = 10;
  const rows2 = Array.from({ length: 8 }, (_, y) =>
    Array.from({ length: width }, () => (y === 0 || y === 7 ? WALL : FLOOR)),
  );
  const area = { minX: 0, minY: 1, maxX: width - 1, maxY: 6 };
  const roomOf = (kind: string): MapView => ({
    tileAt: (x, y) => rows2[y]?.[x],
    roomAt: (x, y) => (y >= 1 && y <= 6 && x >= 0 && x < width ? { kind, area } : undefined),
  });
  const pixelsOf = (v: MapView, tx: number, ty: number) => {
    const colors: string[] = [];
    for (let py = 0; py < TILE_PIXELS; py++) for (let px = 0; px < TILE_PIXELS; px++) colors.push(tileColor(v, tx, ty, px, py));
    return colors;
  };

  it("gives each room its own floor", () => {
    expect(pixelsOf(roomOf("classroom"), 4, 5)).toContain(ART.plank);
    expect(pixelsOf(roomOf("cafeteria"), 4, 5)).toContain(ART.cafeTileDark);
    expect(pixelsOf(roomOf("dormitory"), 4, 5)).toContain(ART.carpet);
    expect(pixelsOf(roomOf("library"), 0, 5)).toContain(ART.libraryPlank);
  });

  it("puts a rug in the middle of the library, not by the walls", () => {
    expect(pixelsOf(roomOf("library"), 4, 4)).toContain(ART.rug);
    expect(pixelsOf(roomOf("library"), 0, 1)).not.toContain(ART.rug);
  });

  it("hangs decorations only on walls facing a room, never two side by side", () => {
    const view = roomOf("classroom");
    const decor = Array.from({ length: width }, (_, x) => wallDecor(view, x, 0));
    decor.forEach((d, x) => {
      if (x % 2 === 1) expect(d).toBeUndefined();
      if (d) expect(["clock", "picture"]).toContain(d);
    });
    expect(wallDecor(view, 4, 7)).toBeUndefined(); // the bottom wall faces off the map
  });

  it("only hangs the decorations that belong in each room", () => {
    const allowed: Record<string, string[]> = {
      classroom: ["clock", "picture"],
      cafeteria: ["menu", "lamp"],
      library: ["lamp"],
      dormitory: ["picture", "lamp"],
    };
    for (const [kind, ok] of Object.entries(allowed)) {
      for (let x = 0; x < width; x++) {
        const d = wallDecor(roomOf(kind), x, 0);
        if (d) expect(ok).toContain(d);
      }
    }
  });

  it("lights up the floor under a wall lamp", () => {
    const view = roomOf("library");
    const lampX = Array.from({ length: width }, (_, x) => x).find((x) => wallDecor(view, x, 0) === "lamp");
    if (lampX === undefined) return; // no lamp in this little room
    const lit = tileColor(view, lampX, 1, 8, 6);
    const dark = tileColor({ ...view, tileAt: (x, y) => (y === 0 ? BOARD : rows2[y]?.[x]) }, lampX, 1, 8, 6);
    expect(lit).not.toBe(dark);
  });

  it("lays a welcome mat on the hall floor in the front door", () => {
    const door: MapView = { tileAt: (x, y) => [[HALL], [PATH]][y]?.[x] };
    expect([ART.mat, ART.matLight, ART.matEdge]).toContain(tileColor(door, 0, 0, 8, 8));
  });

  it("hangs curtains beside the windows", () => {
    const view: MapView = { tileAt: (x, y) => [[WALL, WALL], [GRASS, GRASS]][y]?.[x] };
    expect([ART.curtain, ART.curtainDark]).toContain(tileColor(view, 1, 0, 2, 8));
  });
});

describe("open tiles", () => {
  it("are the same tiles people can stand on as on the server", () => {
    for (const kind of [GRASS, FLOOR, PATH, HALL, BED]) expect(isOpenTileKind(kind)).toBe(true);
    for (const kind of [WALL, BOARD, DESK, SHELF, TABLE, WATER, FLOWERS, FENCE, TREE, undefined]) {
      expect(isOpenTileKind(kind)).toBe(false);
    }
  });
});

describe("more 3D: light and shade", () => {
  it("blends soft noise smoothly between 0 and 1", () => {
    for (let x = 0; x < 200; x += 7) {
      const value = smoothNoise(x, 13, 40, 1);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
      // Next-door pixels are almost the same: no hard jumps.
      expect(Math.abs(smoothNoise(x + 1, 13, 40, 1) - value)).toBeLessThan(0.08);
    }
  });

  it("lights the ground outside in gentle patches, from 0.92 to 1.06", () => {
    const values = Array.from({ length: 400 }, (_, i) => groundLight(i * 5, i * 3));
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0.92);
    expect(Math.max(...values)).toBeLessThanOrEqual(1.06);
    expect(Math.max(...values) - Math.min(...values)).toBeGreaterThan(0.05); // it really changes
  });

  it("only lights the ground outside: rooms keep their own light", () => {
    const view: MapView = { tileAt: (x, y) => [[GRASS, FLOOR, WALL]][y]?.[x] };
    expect(outdoorLight(view, 0, 0, 3, 3)).toBe(groundLight(3, 3));
    expect(outdoorLight(view, 1, 0, 3, 3)).toBe(1);
    expect(outdoorLight(view, 2, 0, 3, 3)).toBe(1);
  });

  it("makes colors darker below 1 and brighter above 1", () => {
    expect(shade("#808080", 1)).toBe("#808080");
    expect(shade("#808080", 0.5)).toBe("#404040");
    expect(shade("#808080", 1.5)).toBe("#c0c0c0");
  });

  it("throws a soft shadow down from a wall above, darkest right under it", () => {
    const view: MapView = { tileAt: (x, y) => [[WALL], [FLOOR]][y]?.[x] };
    const rows = [0, 1, 2, 3, 4, 5, 6].map((py) => wallShade(view, 0, 1, 8, py));
    expect(rows[0]).toBeCloseTo(0.64);
    for (let i = 1; i < rows.length; i++) expect(rows[i]).toBeGreaterThan(rows[i - 1]);
    expect(rows[6]).toBe(1); // the shadow ends after 6 pixels
  });

  it("throws a shorter shadow from a wall on the left, and makes the corner darkest", () => {
    const left: MapView = { tileAt: (x, y) => [[WALL, FLOOR]][y]?.[x] };
    expect(wallShade(left, 1, 0, 0, 8)).toBeCloseTo(0.74);
    expect(wallShade(left, 1, 0, 4, 8)).toBe(1);
    const corner: MapView = { tileAt: (x, y) => [[WALL, WALL], [WALL, FLOOR]][y]?.[x] };
    expect(wallShade(corner, 1, 1, 0, 0)).toBeLessThan(wallShade(left, 1, 0, 0, 0));
    const open: MapView = { tileAt: (x, y) => [[FLOOR, FLOOR]][y]?.[x] };
    expect(wallShade(open, 1, 0, 0, 0)).toBe(1);
  });

  it("rounds the right end of a wall top: darker toward the edge", () => {
    const view: MapView = { tileAt: (x, y) => [[WALL, FLOOR], [WALL, FLOOR]][y]?.[x] };
    for (let i = 1; i < WALL_BEVEL.length; i++) expect(WALL_BEVEL[i]).toBeLessThan(WALL_BEVEL[i - 1]);
    const middle = tileColor(view, 0, 0, 8, 10);
    const edge = tileColor(view, 0, 0, 14, 10);
    const brightness = (hex: string) => parseInt(hex.slice(1, 3), 16);
    expect(brightness(edge)).toBeLessThan(brightness(middle));
  });

  it("puts a soft shadow under a tree: darker in the middle than at the edge", () => {
    const view: MapView = { tileAt: () => TREE };
    const plain: MapView = { tileAt: () => GRASS };
    const brightness = (hex: string) => parseInt(hex.slice(3, 5), 16);
    const middle = brightness(tileColor(view, 5, 5, 9, 13)) / brightness(tileColor(plain, 5, 5, 9, 13));
    const edge = brightness(tileColor(view, 5, 5, 3, 13)) / brightness(tileColor(plain, 5, 5, 3, 13));
    expect(middle).toBeLessThan(edge);
    expect(edge).toBeLessThan(1);
  });
});
