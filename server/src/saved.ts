// What we save about a player, and the secret key that says who they are.
// No database code here: just the rules, so they are easy to test.
// database.ts stores these; game.ts uses them when a player comes back.

import { randomUUID } from "node:crypto";
import type { TileMap } from "./map";
import { isWalkable, type Position } from "./movement";
import { DEFAULT_OUTFIT, isOutfitId, type OutfitId } from "./outfits";
import { BODY_PARTS, DEFAULT_COLORS, isColorId, type OutfitColors } from "./colors";
import { DEFAULT_PET, isPetChoice, type PetChoice } from "./pets";
import { checkSleep } from "./sleep";
import { checkProgress, type QuestProgress } from "./quests";
import { checkLessonStars, checkXp, type LessonStars } from "./lessons";
import { DEFAULT_ADDON, isAddonChoice, type AddonChoice } from "./addons";
import { canUse, checkGold, checkOwned } from "./shop";
import { checkSongStars, type SongStars } from "./songs";
import { checkReview, type Review } from "./review";

// Saved: looks, place, sleep points, quest progress, XP, lesson stars, gold,
// what they bought in the shop, song stars from the Listening Room, and
// their Daily Review (today's stars, the exercises they got wrong, the XP boost).
export interface SavedPlayer {
  name: string;
  outfit: OutfitId;
  colors: OutfitColors;
  pet: PetChoice;
  addon: AddonChoice;
  x: number;
  y: number;
  sleep: number;
  quests: QuestProgress;
  xp: number;
  lessons: LessonStars;
  gold: number;
  owned: string[]; // ids of the outfits, pets and add-ons bought in the shop
  songs: SongStars; // the best stars of each song finished in the Listening Room
  review: Review; // the Daily Review (see review.ts)
}

// What the save looks like before we checked it (it may come from an old
// database, made before the map or the outfits changed). It may also say
// when the student went to sleep (sleptAt, see sleep.ts; 0: awake).
export type UncheckedSave = { [field in keyof SavedPlayer]?: unknown } & { sleptAt?: unknown };

export const MAX_NAME_LENGTH = 20;

// ---------- Player keys ----------

// A new secret key: random and impossible to guess. Only the server makes them.
export function newPlayerKey(): string {
  return randomUUID();
}

// Never trust the client: a key must look exactly like one we made.
export function isPlayerKey(input: unknown): input is string {
  return (
    typeof input === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(input)
  );
}

// ---------- Saving and loading ----------

// Pick out what we save from a player.
export function toSaved(player: SavedPlayer): SavedPlayer {
  return {
    name: player.name,
    outfit: player.outfit,
    colors: { ...player.colors },
    pet: player.pet,
    addon: player.addon,
    x: player.x,
    y: player.y,
    sleep: player.sleep,
    quests: { ...player.quests },
    xp: player.xp,
    lessons: { ...player.lessons },
    gold: player.gold,
    owned: [...player.owned],
    songs: { ...player.songs },
    review: { ...player.review, stars: [...player.review.stars], weak: [...player.review.weak] },
  };
}

// Check a save before using it. Anything that is no longer valid goes back to
// the default: an outfit, color or pet that does not exist, a place you can
// no longer stand on (for example, the map changed and it is a wall now),
// sleep points out of range, a quest or lesson that does not exist, XP or
// gold that is not a whole number from 0 up, a shop item that does not exist,
// or an outfit, pet or add-on that was never bought.
export function checkSaved(
  save: UncheckedSave,
  map: TileMap,
  start: Position,
  fallbackName: string,
): SavedPlayer {
  const name =
    typeof save.name === "string" && save.name.length > 0 && save.name.length <= MAX_NAME_LENGTH
      ? save.name
      : fallbackName;
  const owned = checkOwned(save.owned);
  const outfit = isOutfitId(save.outfit) && canUse(save.outfit, owned) ? save.outfit : DEFAULT_OUTFIT;
  const pet = isPetChoice(save.pet) && canUse(save.pet, owned) ? save.pet : DEFAULT_PET;
  const addon = isAddonChoice(save.addon) && canUse(save.addon, owned) ? save.addon : DEFAULT_ADDON;

  const savedColors = (typeof save.colors === "object" && save.colors !== null ? save.colors : {}) as Record<
    string,
    unknown
  >;
  const colors = { ...DEFAULT_COLORS };
  for (const part of BODY_PARTS) {
    const color = savedColors[part];
    if (isColorId(color)) colors[part] = color;
  }

  const place = { x: save.x, y: save.y };
  const { x, y } =
    Number.isInteger(place.x) && Number.isInteger(place.y) && isWalkable(map, place as Position)
      ? (place as Position)
      : start;

  return {
    name,
    outfit,
    colors,
    pet,
    addon,
    x,
    y,
    sleep: checkSleep(save.sleep),
    quests: checkProgress(save.quests),
    xp: checkXp(save.xp),
    lessons: checkLessonStars(save.lessons),
    gold: checkGold(save.gold),
    owned,
    songs: checkSongStars(save.songs),
    review: checkReview(save.review),
  };
}
