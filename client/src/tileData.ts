// Pixel art for the trees, written as text like the characters (spriteData.ts).
// A tree is 16 pixels wide and 24 tall: the top of the leaves reaches above
// its tile, so a character standing behind a tree is partly hidden.
// Original art made for this game.

import type { Palette } from "./spriteData";

export const TREE_WIDTH = 16;
export const TREE_HEIGHT = 24;

// o outline · h highlight · l light leaves · m leaves · d dark leaves
// t trunk · k dark trunk · . see-through
// prettier-ignore
export const TREE_ROWS = [
  "......oooo......",
  "....oolllloo....",
  "...ollhhlllmo...",
  "..olhhhllllmmo..",
  "..olhhlllllmmo..",
  ".ollllllllmmmmo.",
  ".olllllllmmmmmo.",
  ".ommllllmmmmmdo.",
  "olllmmmmmmmmddmo",
  "ollhllmmmmmmdddo",
  "olhhllmmmmmmdddo",
  "ollllmmmmmmmdddo",
  "ommmmmmmmmmddddo",
  ".ommmmmmmmdddddo",
  ".odmmmmmmdddddo.",
  "..oddmmddddddo..",
  "...ooddddddoo...",
  "......otko......",
  "......otko......",
  "......otko......",
  "......otko......",
  ".....ottkko.....",
  ".....oooooo.....",
  "................",
];

export const TREE_PALETTE: Palette = {
  o: "#24502f",
  h: "#a6e07a",
  l: "#6cc462",
  m: "#47a253",
  d: "#337f44",
  t: "#8a5a34",
  k: "#5e3b20",
};
