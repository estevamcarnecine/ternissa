// Turns the text pixel art from spriteData.ts into small pictures (canvases)
// the game can draw quickly. Each picture is made once and then reused.

import { PET_PALETTES, SPRITE_SIZE, type Facing, type Frame, type Palette, type PartColors } from "./spriteData";
import { renderShapes } from "./model3d";
import { characterShapes, characterView, petShapes, petView } from "./models";
import { TREE_PALETTE, TREE_ROWS } from "./tileData";
import {
  EASEL_HEIGHT,
  EASEL_WIDTH,
  JUKEBOX_HEIGHT,
  JUKEBOX_WIDTH,
  jukeboxPixel,
  SHELF_HEIGHT,
  SHELF_WIDTH,
  TILE_PIXELS,
  easelPixel,
  shelfPixel,
  outdoorLight,
  shade,
  tileColor,
  type MapView,
} from "./tileArt";

const cache = new Map<string, HTMLCanvasElement>();

// Paint the rows onto a canvas (the trees), one pixel per letter.
function render(rows: string[], palette: Palette): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = rows[0]?.length ?? SPRITE_SIZE;
  canvas.height = rows.length;
  const ctx = canvas.getContext("2d")!;
  rows.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      const color = palette[letter];
      if (!color) return; // "." is see-through
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
}

function cached(key: string, make: () => HTMLCanvasElement): HTMLCanvasElement {
  let sprite = cache.get(key);
  if (!sprite) {
    sprite = make();
    cache.set(key, sprite);
  }
  return sprite;
}

// Paint a picture made by the 3D painter (see model3d.ts).
function paint(colors: (string | undefined)[][]): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = colors[0]?.length ?? 0;
  canvas.height = colors.length;
  const ctx = canvas.getContext("2d")!;
  colors.forEach((row, y) =>
    row.forEach((color, x) => {
      if (!color) return; // see-through
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  return canvas;
}

// A character in an outfit and colors (and maybe an add-on), looking one way,
// in one step of the walk: a 3D model painted as pixel art (see models.ts).
export function characterSprite(
  outfitId: string,
  colors: PartColors,
  facing: Facing,
  frame: Frame,
  addonId = "none",
): HTMLCanvasElement {
  const key = `${outfitId}/${colors.head}/${colors.body}/${colors.legs}/${colors.boots}/${facing}/${frame}/${addonId}`;
  return cached(key, () => paint(renderShapes(characterShapes(outfitId, colors, frame, addonId), characterView(facing))));
}

export function petSprite(petId: string, facing: Facing, frame: Frame = "stand"): HTMLCanvasElement {
  return cached(`pet/${petId}/${facing}/${frame}`, () =>
    paint(renderShapes(petShapes(petId, PET_PALETTES[petId] ?? PET_PALETTES.cat, frame), petView(facing))),
  );
}

export function treeSprite(): HTMLCanvasElement {
  return cached("tree", () => render(TREE_ROWS, TREE_PALETTE));
}

// A picture made pixel by pixel from a function (undefined: see-through).
function pixelPicture(width: number, height: number, pixel: (px: number, py: number) => string | undefined) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const color = pixel(px, py);
      if (!color) continue; // see-through
      ctx.fillStyle = color;
      ctx.fillRect(px, py, 1, 1);
    }
  }
  return canvas;
}

// A tall bookshelf (16 x 24), holding one of 4 sets of books.
export function shelfSprite(variant: number): HTMLCanvasElement {
  return cached(`shelf/${variant}`, () =>
    pixelPicture(SHELF_WIDTH, SHELF_HEIGHT, (px, py) => shelfPixel(variant, px, py)),
  );
}

// The lesson board: a chalkboard on an easel (16 x 24).
export function easelSprite(): HTMLCanvasElement {
  return cached("easel", () => pixelPicture(EASEL_WIDTH, EASEL_HEIGHT, easelPixel));
}

// The old disco machine in the Listening Room (16 x 24).
export function jukeboxSprite(): HTMLCanvasElement {
  return cached("jukebox", () => pixelPicture(JUKEBOX_WIDTH, JUKEBOX_HEIGHT, jukeboxPixel));
}

// The whole map as one picture, one pixel per art pixel (16 per tile).
// Made once when we join; the game draws it 4 times bigger.
export function mapPicture(width: number, height: number, view: MapView): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width * TILE_PIXELS;
  canvas.height = height * TILE_PIXELS;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(canvas.width, canvas.height);
  for (let ty = 0; ty < height; ty++) {
    for (let tx = 0; tx < width; tx++) {
      for (let py = 0; py < TILE_PIXELS; py++) {
        for (let px = 0; px < TILE_PIXELS; px++) {
          const paint = shade(tileColor(view, tx, ty, px, py), outdoorLight(view, tx, ty, px, py));
          const color = parseInt(paint.slice(1), 16);
          const i = ((ty * TILE_PIXELS + py) * canvas.width + tx * TILE_PIXELS + px) * 4;
          image.data[i] = color >> 16;
          image.data[i + 1] = (color >> 8) & 255;
          image.data[i + 2] = color & 255;
          image.data[i + 3] = 255;
        }
      }
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}
