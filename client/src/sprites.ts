// Turns the text pixel art from spriteData.ts into small pictures (canvases)
// the game can draw quickly. Each picture is made once and then reused.

import {
  MOSSLING_PALETTE,
  MOSSLING_ROWS,
  PET_PALETTES,
  SPRITE_SIZE,
  characterPalette,
  characterRows,
  petRows,
  type Facing,
  type Frame,
  type Palette,
  type PartColors,
} from "./spriteData";

const cache = new Map<string, HTMLCanvasElement>();

// Paint the rows onto a 16 x 16 canvas, one pixel per letter.
function render(rows: string[], palette: Palette): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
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

// A character in an outfit and colors, looking one way, in one step of the walk.
export function characterSprite(
  outfitId: string,
  colors: PartColors,
  facing: Facing,
  frame: Frame,
): HTMLCanvasElement {
  const key = `${outfitId}/${colors.head}/${colors.body}/${colors.legs}/${colors.boots}/${facing}/${frame}`;
  return cached(key, () => render(characterRows(outfitId, facing, frame), characterPalette(colors)));
}

export function petSprite(petId: string, facing: Facing): HTMLCanvasElement {
  return cached(`pet/${petId}/${facing}`, () =>
    render(petRows(petId, facing), PET_PALETTES[petId] ?? PET_PALETTES.cat),
  );
}

export function mosslingSprite(): HTMLCanvasElement {
  return cached("mossling", () => render(MOSSLING_ROWS, MOSSLING_PALETTE));
}
