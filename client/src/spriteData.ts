// The pixel art for characters, pets and add-ons, written as text.
// Every sprite is 16 x 16 pixels, and each letter is one pixel.
//
// Characters:
//   .  see-through          o  dark outline
//   a  head color (hat, helmet or hair)
//   h  hair under a hat     s  skin          e  eyes
//   c  body color           d  body shadow (a darker body color)
//   p  legs color           b  boots color
//   r  legs in shadow       m  boots in shadow (the leg further away)
//   t  the gold tassel of the graduation cap
//
// Add-ons are drawn on top (see ADDONS below), with their own fixed colors.
//
// The outfit decides the SHAPE of the head (cap, helmet or hair). The player's
// colors decide what color the head, body, legs and boots are.
// All art here is original to Ternissa. This file only holds data and small
// pure functions, so it can be tested without a browser.

export const SPRITE_SIZE = 16;

export type Facing = "up" | "down" | "left" | "right";
// One walking step has two pictures: a foot forward (walkA, or walkB on the
// next step), then the feet passing each other ("pass"), when the body bobs
// up a little. Standing still is "stand".
export type Frame = "stand" | "walkA" | "pass" | "walkB";

// How many art pixels the body goes up in this picture: the walking bob.
export function bobPixels(frame: Frame): number {
  return frame === "pass" ? 1 : 0;
}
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

// Artist: a soft beret, tilted to one side, with a little stem on top.
// prettier-ignore
const ARTIST_HEAD: HeadSet = {
  down: [
    "........o.......",
    ".....ooooooo....",
    "...ooaaaaaaaoo..",
    "..oaaaaaaaaaaao.",
    "..ohhhhhhhhhho..",
    "..ohssssssssho..",
    "..ohsessssesho..",
    "..ohssssssssho..",
    "...osssssssso...",
  ],
  up: [
    "........o.......",
    ".....ooooooo....",
    "...ooaaaaaaaoo..",
    "..oaaaaaaaaaaao.",
    "..ohhhhhhhhhho..",
    "..ohhhhhhhhhho..",
    "..ohhhhhhhhhho..",
    "..ohhhhhhhhhho..",
    "...ohhhhhhhho...",
  ],
  left: [
    ".......o........",
    "....ooooooo.....",
    "..ooaaaaaaaoo...",
    ".oaaaaaaaaaaao..",
    "..ohhhhhhhhhho..",
    "..osssssshhhho..",
    "..osesssshhhho..",
    "..ossssssshhho..",
    "...osssssssho...",
  ],
};

// Graduate: a flat square graduation cap with a gold tassel.
// prettier-ignore
const GRADUATE_HEAD: HeadSet = {
  down: [
    "................",
    "..oooooooooooo..",
    ".oaaaaaaaaaaaaao",
    "..oooaaaaaaooot.",
    "..ohhhhhhhhhhot.",
    "..ohssssssssho..",
    "..ohsessssesho..",
    "..ohssssssssho..",
    "...osssssssso...",
  ],
  up: [
    "................",
    "..oooooooooooo..",
    ".oaaaaaaaaaaaaao",
    "..oooaaaaaaooot.",
    "..ohhhhhhhhhhot.",
    "..ohhhhhhhhhho..",
    "..ohhhhhhhhhho..",
    "..ohhhhhhhhhho..",
    "...ohhhhhhhho...",
  ],
  left: [
    "................",
    "..oooooooooooo..",
    "oaaaaaaaaaaaaao.",
    "..oooaaaaaaooo..",
    "..ohhhhhhhhhhot.",
    "..osssssshhhhot.",
    "..osesssshhhho..",
    "..ossssssshhho..",
    "...osssssssho...",
  ],
};

const HEADS: Record<string, HeadSet> = {
  traveler: TRAVELER_HEAD,
  guard: GUARD_HEAD,
  student: STUDENT_HEAD,
  artist: ARTIST_HEAD,
  graduate: GRADUATE_HEAD,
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
const LEGS_FRONT_STAND = [
  "...opppoopppo...",
  "...obbo..obbo...",
  "................",
];
// prettier-ignore
const LEGS_FRONT: Record<Frame, string[]> = {
  stand: LEGS_FRONT_STAND,
  pass: LEGS_FRONT_STAND,
  walkA: [ // the left leg steps down, the right foot is lifted
    "...opppoommmo...",
    "...opppo.ooo....",
    "...obbbo........",
  ],
  walkB: [ // the right leg steps down, the left foot is lifted
    "...ommmoopppo...",
    "....ooo.opppo...",
    "........obbbo...",
  ],
};

// prettier-ignore
const LEGS_LEFT_STAND = [
  "....opppppo.....",
  "....obbbbbo.....",
  "................",
];
// Seen from the side: the near leg in full color, the far leg in shadow.
// prettier-ignore
const LEGS_LEFT: Record<Frame, string[]> = {
  stand: LEGS_LEFT_STAND,
  pass: LEGS_LEFT_STAND,
  walkA: [ // the near leg forward
    "...oppo..orro...",
    "..obbo....ommo..",
    "................",
  ],
  walkB: [ // the far leg forward
    "...orro..oppo...",
    "..ommo....obbo..",
    "................",
  ],
};

function mirror(rows: string[]): string[] {
  return rows.map((row) => [...row].reverse().join(""));
}

// ---------- Add-ons: drawn on top of the character ----------
//
//   g  glasses frame
//   x  scarf            y  scarf shadow
//   k  backpack         q  backpack straps and pocket
//   f  pink flower      u  yellow flower    v  leaf
//
// Each add-on is 16 rows, like a character; "." leaves the character as it is.

type AddonSet = Record<"down" | "up" | "left", string[]>;

const EMPTY_ROW = "................";
// 16 rows: the given rows starting at row `from`, see-through everywhere else.
function overlay(from: number, rows: string[]): string[] {
  return Array.from({ length: SPRITE_SIZE }, (_, y) => rows[y - from] ?? EMPTY_ROW);
}

// prettier-ignore
const GLASSES: AddonSet = {
  down: overlay(5, [
    "....ggg..ggg....",
    "....g.gggg.g....",
  ]),
  up: overlay(0, []), // seen from behind: nothing shows
  left: overlay(5, [
    "...ggg..........",
    "...g.ggggg......",
  ]),
};

// prettier-ignore
const SCARF: AddonSet = {
  down: overlay(8, [
    "....xxxxxxxx....",
    "....xxxxxxxx....",
    ".....y..........",
    ".....y..........",
  ]),
  up: overlay(8, [
    "....xxxxxxxx....",
    "....xxxxxxxx....",
  ]),
  left: overlay(8, [
    "....xxxxxxxx....",
    "....xxxxxxxx....",
    "..........yy....",
    "...........y....",
  ]),
};

// prettier-ignore
const BACKPACK: AddonSet = {
  down: overlay(9, [
    ".....q....q.....",
    ".....q....q.....",
  ]),
  up: overlay(9, [
    "....okkkkkko....",
    "....okqqqqko....",
    "....okkkkkko....",
  ]),
  left: overlay(9, [
    "......q....okkko",
    "......q....okqko",
    "...........okkko",
  ]),
};

// prettier-ignore
const CROWN: AddonSet = {
  down: overlay(3, ["..fvuvfvuvfvu..."]),
  up: overlay(3, ["..fvuvfvuvfvu..."]),
  left: overlay(3, ["..fvuvfvuvfvu..."]),
};

const ADDONS: Record<string, AddonSet> = { glasses: GLASSES, scarf: SCARF, backpack: BACKPACK, crown: CROWN };

export const ADDON_COLORS: Palette = {
  g: "#2b2333",
  x: "#d94a4a",
  y: "#a83232",
  k: "#8a5a33",
  q: "#5a3d26",
  f: "#f28cb1",
  u: "#f6cf4f",
  v: "#5fa84a",
};

export function isKnownAddon(addonId: string): boolean {
  return addonId in ADDONS;
}

// Put the add-on's pixels over the character's (see-through "." keeps the character).
function wear(rows: string[], addon: string[]): string[] {
  return rows.map((row, y) => [...row].map((pixel, x) => (addon[y][x] === "." ? pixel : addon[y][x])).join(""));
}

// The 16 rows of a character in an outfit (and maybe an add-on), looking one
// way, in one step of the walk.
export function characterRows(outfitId: string, facing: Facing, frame: Frame, addonId = "none"): string[] {
  const head = HEADS[outfitId] ?? HEADS[DEFAULT_OUTFIT];
  const addon = ADDONS[addonId];
  const dress = (rows: string[], side: "down" | "up" | "left") => (addon ? wear(rows, addon[side]) : rows);
  if (facing === "down") return dress([...head.down, ...BODY_FRONT, ...LEGS_FRONT[frame]], "down");
  if (facing === "up") return dress([...head.up, ...BODY_FRONT, ...LEGS_FRONT[frame]], "up");
  const left = dress([...head.left, ...BODY_LEFT, ...LEGS_LEFT[frame]], "left");
  return facing === "left" ? left : mirror(left);
}

// ---------- Character colors ----------

const OUTLINE = "#2b2333";
const SKIN = "#f2c9a0";
const HAIR_UNDER_HAT = "#6b4329";
const TASSEL = "#f6cf4f";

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
    r: darken(colors.legs),
    m: darken(colors.boots),
    t: TASSEL,
    ...ADDON_COLORS,
  };
}

// ---------- Pets ----------
//
//   o  outline     f  fur          l  light fur (belly)
//   k  dark fur (dog ears)         i  inside of the ears (bunny)
//   e  eyes        n  nose
//
// Pets are small: they use only the bottom part of the 16 x 16 square.
// One picture per direction; the walking legs are made from it (see petRows).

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

// A fox: pointy dark-tipped ears, a white muzzle and belly, a big bushy tail.
// prettier-ignore
const FOX: PetSet = {
  down: [
    "....o......o....",
    "...oko....oko...",
    "...offooooffo...",
    "...offffffffo...",
    "...ofeffffefo...",
    "...offlnnlffo...",
    "....ollllllo....",
    "...offllllffo...",
    "...offllllffo...",
    "...okko..okko...",
    "................",
  ],
  up: [
    "....o......o....",
    "...oko....oko...",
    "...offooooffo...",
    "...offffffffo...",
    "...offffffffo...",
    "...offffffffo...",
    "....offffffo....",
    "...offffffffo...",
    "...offflfffffo..",
    "...okko..okko...",
    "................",
  ],
  left: [
    "..o..o..........",
    ".okooko.....oo..",
    ".offffo....offo.",
    ".oeffffoooofflo.",
    "onlfffffffffffo.",
    ".offfflllllffo..",
    "..offffffffffo..",
    "..oko.....oko...",
    "..oo......oo....",
    "................",
    "................",
  ],
};

// An owl: ear tufts, big round eyes, a little beak and yellow feet.
// prettier-ignore
const OWL: PetSet = {
  down: [
    "...o........o...",
    "...ofoooooofo...",
    "...offffffffo...",
    "..offwwffwwffo..",
    "..ofwewffwewfo..",
    "..offwwnnwwffo..",
    "..offllllllffo..",
    "...offllllffo...",
    "....offffffo....",
    ".....nn..nn.....",
  ],
  up: [
    "...o........o...",
    "...ofoooooofo...",
    "...offffffffo...",
    "..offffffffffo..",
    "..offffffffffo..",
    "..offffffffffo..",
    "..offffffffffo..",
    "...offffffffo...",
    "....offffffo....",
    ".....nn..nn.....",
  ],
  left: [
    "....o...........",
    "....ofooooo.....",
    "...offffffffo...",
    "..owwfffffffo...",
    "..oewffffffffo..",
    ".onwwfffffffffo.",
    "..oflllfffffffo.",
    "...offllffffffo.",
    "....offffffffo..",
    ".....nn...nn....",
  ],
};

const PET_SHAPES: Record<string, PetSet> = { cat: CAT, dog: DOG, bunny: BUNNY, fox: FOX, owl: OWL };

export const PET_PALETTES: Record<string, Palette> = {
  cat: { o: OUTLINE, f: "#e8a04a", l: "#f6d7a8", e: OUTLINE, n: "#e47f8f" },
  dog: { o: OUTLINE, f: "#b07a4a", k: "#6b4329", l: "#ecd3ac", e: OUTLINE, n: OUTLINE },
  bunny: { o: "#4a4658", f: "#eceef2", l: "#ffffff", i: "#f2a7b8", e: OUTLINE, n: "#f2a7b8" },
  fox: { o: OUTLINE, f: "#df6f2e", k: "#3a2a26", l: "#fbf1e3", e: OUTLINE, n: OUTLINE },
  owl: { o: OUTLINE, f: "#8a6a4a", l: "#e9d9b8", w: "#f6efdc", e: OUTLINE, n: "#f2b33d" },
};

export function isKnownPet(petId: string): boolean {
  return petId in PET_SHAPES;
}

// The 16 rows of a pet looking one way, in one step of the walk. Empty rows
// on top make it sit low.
export function petRows(petId: string, facing: Facing, frame: Frame = "stand"): string[] {
  const shape = PET_SHAPES[petId] ?? CAT;
  const side = facing === "left" || facing === "right";
  const base = side ? shape.left : shape[facing];
  const walking = petLegs(base, side, frame);
  const rows = facing === "right" ? mirror(walking) : walking;
  const empty = Array<string>(SPRITE_SIZE - rows.length).fill(".".repeat(SPRITE_SIZE));
  return [...empty, ...rows];
}

// The pieces of colored pixels in a row: [first, last] columns of each.
export function pixelGroups(row: string): [number, number][] {
  const groups: [number, number][] = [];
  [...row].forEach((pixel, x) => {
    if (pixel === ".") return;
    const last = groups.at(-1);
    if (last && last[1] === x - 1) last[1] = x;
    else groups.push([x, x]);
  });
  return groups;
}

// The rows at the bottom of a pet that are its legs: rows with exactly two
// pieces (the two legs), under the body (one piece).
export function legRowIndexes(rows: readonly string[]): number[] {
  let end = rows.length;
  while (end > 0 && !rows[end - 1].includes("o") && pixelGroups(rows[end - 1]).length === 0) end--;
  const legs: number[] = [];
  for (let y = end - 1; y >= 0 && pixelGroups(rows[y]).length === 2; y--) legs.unshift(y);
  return legs;
}

// Move the pixels from column `from` to `to` sideways by dx ("." fills the gap).
function shiftPiece(row: string, from: number, to: number, dx: number): string {
  const pixels = [...row];
  const piece = pixels.slice(from, to + 1);
  for (let x = from; x <= to; x++) pixels[x] = ".";
  piece.forEach((pixel, i) => {
    const x = from + i + dx;
    if (x >= 0 && x < pixels.length) pixels[x] = pixel;
  });
  return pixels.join("");
}

// A pet's walking legs. From the side the legs swing: apart (walkA), then
// the other way (walkB). From the front or back one foot is lifted under
// the body: the right one (walkA), then the left one (walkB).
function petLegs(rows: readonly string[], side: boolean, frame: Frame): string[] {
  if (frame === "stand" || frame === "pass") return [...rows];
  const legs = legRowIndexes(rows);
  if (legs.length === 0) return [...rows];
  const swing = frame === "walkA" ? 1 : -1;
  return rows.map((row, y) => {
    if (!legs.includes(y)) return row;
    const [front, back] = pixelGroups(row);
    if (side) return shiftPiece(shiftPiece(row, back[0], back[1], swing), front[0], front[1], -swing);
    if (y !== legs.at(-1)) return row;
    const lifted = frame === "walkA" ? back : front;
    return shiftPiece(row, lifted[0], lifted[1], 99); // gone from the bottom row: lifted
  });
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

// ---------- Shading: making characters and pets look round ----------

// The paint for every pixel of a character or pet, with soft 3D shading:
// - the outline takes a dark shade of the color next to it (brown next to
//   skin, dark blue next to blue trousers), instead of plain black;
// - pixels right under the top outline catch the light (see topLitPixels);
// - pixels on the right edge are in shade (the light comes from the left).
// Undefined means see-through.
export function shadedColors(rows: readonly string[], palette: Palette, outline = "o"): (string | undefined)[][] {
  const lit = topLitPixels(rows, outline);
  const at = (x: number, y: number) => rows[y]?.[x] ?? ".";
  return rows.map((row, y) =>
    [...row].map((letter, x) => {
      const color = palette[letter];
      if (!color) return undefined;
      if (letter === outline) {
        const next = [at(x, y + 1), at(x + 1, y), at(x - 1, y), at(x, y - 1)].find(
          (n) => n !== "." && n !== outline && palette[n] !== undefined && palette[n] !== color,
        );
        return next ? darken(palette[next], OUTLINE_SHADE) : color;
      }
      if (lit[y][x]) return lighten(color, 1.2);
      const right = at(x + 1, y);
      if (right === "." || right === outline) return darken(color, RIGHT_SHADE);
      return color;
    }),
  );
}

export const OUTLINE_SHADE = 0.4; // how dark an outline is next to a color
export const RIGHT_SHADE = 0.84; // how dark the shaded right edge is

// Brighter by `amount` (1.2 is 20% brighter), never past white.
export function lighten(hex: string, amount: number): string {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.min(255, Math.round(((value >> shift) & 255) * amount));
  return `#${((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, "0")}`;
}
