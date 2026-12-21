// Turns the 3D models (models.ts, objects.ts) and the map art (tileArt.ts)
// into small pictures (canvases) the game can draw quickly. Each picture is
// made once and then reused.

import { PET_PALETTES, type Facing, type Frame, type PartColors } from "./spriteData";
import { renderShapes } from "./model3d";
import { characterShapes, characterView, petShapes, petView } from "./models";
import { objectShapes, objectView, sleepingBedShapes, type ObjectKind } from "./objects";
import { TILE_PIXELS, outdoorLight, shade, tileColor, type MapView } from "./tileArt";

const cache = new Map<string, HTMLCanvasElement>();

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
  eyesClosed = false,
): HTMLCanvasElement {
  const key = `${outfitId}/${colors.head}/${colors.body}/${colors.legs}/${colors.boots}/${facing}/${frame}/${addonId}/${eyesClosed}`;
  return cached(key, () =>
    paint(renderShapes(characterShapes(outfitId, colors, frame, addonId, eyesClosed), characterView(facing))),
  );
}

export function petSprite(petId: string, facing: Facing, frame: Frame = "stand"): HTMLCanvasElement {
  return cached(`pet/${petId}/${facing}/${frame}`, () =>
    paint(renderShapes(petShapes(petId, PET_PALETTES[petId] ?? PET_PALETTES.cat, frame), petView(facing))),
  );
}

// A thing on the map (a tree, a bookshelf, a desk...): a 3D model painted
// as pixel art (see objects.ts). `variant`: which books, plate or cup, or
// which fence neighbors.
export function objectSprite(kind: ObjectKind, variant = 0): HTMLCanvasElement {
  return cached(`object/${kind}/${variant}`, () => paint(renderShapes(objectShapes(kind, variant), objectView(kind))));
}

// A bed with a student asleep in it: their head on the pillow, the blanket
// in the color of their shirt.
export function sleepingBedSprite(outfitId: string, colors: PartColors, addonId = "none"): HTMLCanvasElement {
  const key = `bed/${outfitId}/${colors.head}/${colors.body}/${colors.legs}/${colors.boots}/${addonId}`;
  return cached(key, () =>
    paint(renderShapes(sleepingBedShapes(characterShapes(outfitId, colors, "stand", addonId), colors.body), objectView("bed"))),
  );
}

// The first picture row that is not see-through (where the top of a thing is).
export function topRow(sprite: HTMLCanvasElement): number {
  const data = sprite.getContext("2d")!.getImageData(0, 0, sprite.width, sprite.height).data;
  for (let y = 0; y < sprite.height; y++) {
    for (let x = 0; x < sprite.width; x++) if (data[(y * sprite.width + x) * 4 + 3] > 0) return y;
  }
  return sprite.height;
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
