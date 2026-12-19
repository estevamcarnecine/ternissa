// The pixel art for characters, pets and the creature, written as text.
// Every sprite is 16 x 16 pixels, and each letter is one pixel.
//
// Characters:
//   .  see-through          o  dark outline
//   a  head color (hat, helmet or hair)
//   h  hair under a hat     s  skin          e  eyes
//   c  body color           d  body shadow (a darker body color)
//   p  legs color           b  boots color
//
// The outfit decides the SHAPE of the head (cap, helmet or hair). The player's
// colors decide what color the head, body, legs and boots are.
// All art here is original to Ternissa. This file only holds data and small
// pure functions, so it can be tested without a browser.

export const SPRITE_SIZE = 16;

export type Facing = "up" | "down" | "left" | "right";
export type Frame = "stand" | "walkA" | "walkB";
export type Palette = Record<string, string>; // letter -> color

// The colors a player picked, already turned into paint (hex) colors.
export interface PartColors {
  head: string;
  body: string;
  legs: string;
  boots: string;
}

// ---------- Heads: one shape per outfit ----------

type HeadSet = Record<"down" | "up" | "left", string[]>;

// Traveler: a cap with a brim.
// prettier-ignore
const TRAVELER_HEAD: HeadSet = {
  down: [
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    "..oaaaaaaaaaao..",
    "..ohhhhhhhhhho..",
    "..ohssssssssho..",
    "..ohsessssesho..",
    "..ohssssssssho..",
    "...osssssssso...",
  ],
  up: [
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    "..oaaaaaaaaaao..",
    "..ohhhhhhhhhho..",
    "..ohhhhhhhhhho..",
    "..ohhhhhhhhhho..",
    "..ohhhhhhhhhho..",
    "...ohhhhhhhho...",
  ],
  left: [
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    ".oaaaaaaaaaaao..",
    "..ohhhhhhhhhho..",
    "..osssssshhhho..",
    "..osesssshhhho..",
    "..ossssssshhho..",
    "...osssssssho...",
  ],
};

// Guard: a round helmet that also covers the sides of the head.
// prettier-ignore
const GUARD_HEAD: HeadSet = {
  down: [
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    "..oaaaaaaaaaao..",
    "..oaaaaaaaaaao..",
    "..oassssssssao..",
    "..oasessssesao..",
    "..oassssssssao..",
    "...osssssssso...",
  ],
  up: [
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    "..oaaaaaaaaaao..",
    "..oaaaaaaaaaao..",
    "..oaaaaaaaaaao..",
    "..oaaaaaaaaaao..",
    "..oaaaaaaaaaao..",
    "...oaaaaaaaao...",
  ],
  left: [
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    "..oaaaaaaaaaao..",
    "..oaaaaaaaaaao..",
    "..osssssaaaaao..",
    "..osesssaaaaao..",
    "..ossssssaaaao..",
    "...osssssssao...",
  ],
};

// Student: no hat, just hair (the head color is the hair color).
// prettier-ignore
const STUDENT_HEAD: HeadSet = {
  down: [
    "................",
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    "..oaaaaaaaaaao..",
    "..oaassssssaao..",
    "..oasessssesao..",
    "..oassssssssao..",
    "...osssssssso...",
  ],
  up: [
    "................",
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    "..oaaaaaaaaaao..",
    "..oaaaaaaaaaao..",
    "..oaaaaaaaaaao..",
    "..oaaaaaaaaaao..",
    "...oaaaaaaaao...",
  ],
  left: [
    "................",
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    "..oaaaaaaaaaao..",
    "..ossssssaaaao..",
    "..osessssaaaao..",
    "..osssssssaaao..",
    "...osssssssao...",
  ],
};

const HEADS: Record<string, HeadSet> = {
  traveler: TRAVELER_HEAD,
  guard: GUARD_HEAD,
  student: STUDENT_HEAD,
};

export const DEFAULT_OUTFIT = "traveler";

// ---------- Bodies and legs: the same for every outfit ----------

// prettier-ignore
const BODY_FRONT = [ // facing up or down
  "...occcccccco...",
  "..odccccccccdo..",
  "..osccccccccso..",
  "...oppppppppo...",
];

// prettier-ignore
const BODY_LEFT = [
  "...occcccccco...",
  "...occcddccco...",
  "...occcssccco...",
  "...oppppppppo...",
];

// prettier-ignore
const LEGS_FRONT: Record<Frame, string[]> = {
  stand: [
    "...opppoopppo...",
    "...obbo..obbo...",
    "................",
  ],
  walkA: [ // right foot lifted
    "...opppoobbbo...",
    "...obbo.........",
    "................",
  ],
  walkB: [ // left foot lifted
    "...obbboopppo...",
    ".........obbo...",
    "................",
  ],
};

// prettier-ignore
const LEGS_LEFT_STAND = [
  "....opppppo.....",
  "....obbbbbo.....",
  "................",
];
// prettier-ignore
const LEGS_LEFT_WALK = [
  "...oppo.oppo....",
  "..obbo...obbo...",
  "................",
];

function mirror(rows: string[]): string[] {
  return rows.map((row) => [...row].reverse().join(""));
}

// The 16 rows of a character in an outfit, looking one way, in one step of the walk.
export function characterRows(outfitId: string, facing: Facing, frame: Frame): string[] {
  const head = HEADS[outfitId] ?? HEADS[DEFAULT_OUTFIT];
  if (facing === "down") return [...head.down, ...BODY_FRONT, ...LEGS_FRONT[frame]];
  if (facing === "up") return [...head.up, ...BODY_FRONT, ...LEGS_FRONT[frame]];
  const legs = frame === "stand" ? LEGS_LEFT_STAND : LEGS_LEFT_WALK;
  const left = [...head.left, ...BODY_LEFT, ...legs];
  return facing === "left" ? left : mirror(left);
}

// ---------- Character colors ----------

const OUTLINE = "#2b2333";
const SKIN = "#f2c9a0";
const HAIR_UNDER_HAT = "#6b4329";

// Make a color darker: 0.8 means 80% as bright. Used for the body shadow.
export function darken(hex: string, amount = 0.78): string {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.round(((value >> shift) & 255) * amount);
  const rgb = (channel(16) << 16) | (channel(8) << 8) | channel(0);
  return `#${rgb.toString(16).padStart(6, "0")}`;
}

// Which paint goes on which letter, for a character in these colors.
export function characterPalette(colors: PartColors): Palette {
  return {
    o: OUTLINE,
    s: SKIN,
    e: OUTLINE,
    h: HAIR_UNDER_HAT,
    a: colors.head,
    c: colors.body,
    d: darken(colors.body),
    p: colors.legs,
    b: colors.boots,
  };
}

// ---------- Pets ----------
//
//   o  outline     f  fur          l  light fur (belly)
//   k  dark fur (dog ears)         i  inside of the ears (bunny)
//   e  eyes        n  nose
//
// Pets are small: they use only the bottom part of the 16 x 16 square.
// A walking pet hops (the drawing moves up a little), so there is one
// picture per direction.

type PetSet = Record<"down" | "up" | "left", string[]>;

// prettier-ignore
const CAT: PetSet = {
  down: [
    "....o......o....",
    "...ofo....ofo...",
    "...offooooffo...",
    "...offffffffo...",
    "...ofeffffefo...",
    "...offfnnfffo...",
    "....offffffo....",
    "...offllllffo...",
    "...offllllffo...",
    "...offo..offo...",
    "................",
  ],
  up: [
    "....o......o....",
    "...ofo....ofo...",
    "...offooooffo...",
    "...offffffffo...",
    "...offffffffo...",
    "...offffffffo...",
    "....offffffo....",
    "...offffffffo...",
    "...offffffffo...",
    "...offo..offo...",
    "................",
  ],
  left: [
    "..o..o..........",
    ".ofoofo......o..",
    ".offffo.....ofo.",
    ".oeffffoooooofo.",
    "onfffffffffffo..",
    ".offfflllllffo..",
    "..offffffffffo..",
    "..ofo.....ofo...",
    "..oo......oo....",
    "................",
    "................",
  ],
};

// prettier-ignore
const DOG: PetSet = {
  down: [
    "................",
    "................",
    "....oooooooo....",
    "..okffffffffko..",
    "..okfeffffefko..",
    "..okfffnnfffko..",
    "...koffffffok...",
    "...offllllffo...",
    "...offllllffo...",
    "...offo..offo...",
    "................",
  ],
  up: [
    "................",
    "................",
    "....oooooooo....",
    "..okffffffffko..",
    "..okffffffffko..",
    "..okffffffffko..",
    "...koffffffok...",
    "...offffffffo...",
    "...offffffffo...",
    "...offo..offo...",
    "................",
  ],
  left: [
    "................",
    "..ooooo.........",
    ".offkko.....ofo.",
    ".oefkkfoooooofo.",
    "onfffffffffffo..",
    ".offfflllllffo..",
    "..offffffffffo..",
    "..ofo.....ofo...",
    "..oo......oo....",
    "................",
    "................",
  ],
};

// prettier-ignore
const BUNNY: PetSet = {
  down: [
    "....oo....oo....",
    "...oio....oio...",
    "...oio....oio...",
    "...ofoooooofo...",
    "...offffffffo...",
    "...ofeffffefo...",
    "...offfnnfffo...",
    "....offffffo....",
    "...offllllffo...",
    "...offllllffo...",
    "...offo..offo...",
  ],
  up: [
    "....oo....oo....",
    "...ofo....ofo...",
    "...ofo....ofo...",
    "...ofoooooofo...",
    "...offffffffo...",
    "...offffffffo...",
    "...offffffffo...",
    "....offffffo....",
    "...offfllfffo...",
    "...offfllfffo...",
    "...offo..offo...",
  ],
  left: [
    "..oo............",
    ".oio............",
    ".oio............",
    ".ofoo...........",
    ".offffo.........",
    ".oeffffoooooo...",
    "onfffffffffffo..",
    ".offfflllllfffo.",
    "..offffffffffo..",
    "..ofo.....ofo...",
    "..oo......oo....",
  ],
};

const PET_SHAPES: Record<string, PetSet> = { cat: CAT, dog: DOG, bunny: BUNNY };

export const PET_PALETTES: Record<string, Palette> = {
  cat: { o: OUTLINE, f: "#e8a04a", l: "#f6d7a8", e: OUTLINE, n: "#e47f8f" },
  dog: { o: OUTLINE, f: "#b07a4a", k: "#6b4329", l: "#ecd3ac", e: OUTLINE, n: OUTLINE },
  bunny: { o: "#4a4658", f: "#eceef2", l: "#ffffff", i: "#f2a7b8", e: OUTLINE, n: "#f2a7b8" },
};

export function isKnownPet(petId: string): boolean {
  return petId in PET_SHAPES;
}

// The 16 rows of a pet looking one way. Empty rows on top make it sit low.
export function petRows(petId: string, facing: Facing): string[] {
  const shape = PET_SHAPES[petId] ?? CAT;
  const rows = facing === "right" ? mirror(shape.left) : shape[facing];
  const empty = Array<string>(SPRITE_SIZE - rows.length).fill(".".repeat(SPRITE_SIZE));
  return [...empty, ...rows];
}

// ---------- Light on top ----------

// Which pixels catch the light from above: the first colored pixel right
// under the top outline (the light comes from the top-left of the world).
// The game paints these a little brighter, for a soft rounded look.
export function topLitPixels(rows: readonly string[], outline = "o"): boolean[][] {
  return rows.map((row, y) =>
    [...row].map((letter, x) => {
      if (letter === "." || letter === outline || y === 0) return false;
      const above = rows[y - 1][x];
      const twoAbove = y >= 2 ? rows[y - 2][x] : ".";
      return above === outline && twoAbove === ".";
    }),
  );
}
