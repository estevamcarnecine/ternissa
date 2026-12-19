// Turns the text pixel art from spriteData.ts into small pictures (canvases)
// the game can draw quickly. Each picture is made once and then reused.

import {
  PET_PALETTES,
  SPRITE_SIZE,
  characterPalette,
  characterRows,
  petRows,
  topLitPixels,
  type Facing,
  type Frame,
  type Palette,
  type PartColors,
} from "./spriteData";
import { TREE_PALETTE, TREE_ROWS } from "./tileData";
import { SHELF_HEIGHT, SHELF_WIDTH, TILE_PIXELS, lighten, shelfPixel, tileColor, type MapView } from "./tileArt";

const cache = new Map<string, HTMLCanvasElement>();

// Paint the rows onto a canvas (16 x 16 for characters), one pixel per letter.
// With `topLight`, the pixels that catch the light from above are a little brighter.
function render(rows: string[], palette: Palette, topLight = false): HTMLCanvasElement {
  const lit = topLight ? topLitPixels(rows) : undefined;
  const canvas = document.createElement("canvas");
  canvas.width = rows[0]?.length ?? SPRITE_SIZE;
  canvas.height = rows.length;
  const ctx = canvas.getContext("2d")!;
  rows.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      const color = palette[letter];
      if (!color) return; // "." is see-through
      ctx.fillStyle = lit?.[y][x] ? lighten(color, 1.2) : color;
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

// A character in an outfit and colors, looking one way, in one step of the walk.
export function characterSprite(
  outfitId: string,
  colors: PartColors,
  facing: Facing,
  frame: Frame,
): HTMLCanvasElement {
  const key = `${outfitId}/${colors.head}/${colors.body}/${colors.legs}/${colors.boots}/${facing}/${frame}`;
  return cached(key, () => render(characterRows(outfitId, facing, frame), characterPalette(colors), true));
}

export function petSprite(petId: string, facing: Facing): HTMLCanvasElement {
  return cached(`pet/${petId}/${facing}`, () =>
    render(petRows(petId, facing), PET_PALETTES[petId] ?? PET_PALETTES.cat, true),
  );
}

export function treeSprite(): HTMLCanvasElement {
  return cached("tree", () => render(TREE_ROWS, TREE_PALETTE));
}

// A tall bookshelf (16 x 24), holding one of 4 sets of books.
export function shelfSprite(variant: number): HTMLCanvasElement {
  return cached(`shelf/${variant}`, () => {
    const canvas = document.createElement("canvas");
    canvas.width = SHELF_WIDTH;
    canvas.height = SHELF_HEIGHT;
    const ctx = canvas.getContext("2d")!;
    for (let py = 0; py < SHELF_HEIGHT; py++) {
      for (let px = 0; px < SHELF_WIDTH; px++) {
        const color = shelfPixel(variant, px, py);
        if (!color) continue; // see-through
        ctx.fillStyle = color;
        ctx.fillRect(px, py, 1, 1);
      }
    }
    return canvas;
  });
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
          const color = parseInt(tileColor(view, tx, ty, px, py).slice(1), 16);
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
