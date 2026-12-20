// The people who work at the university. Each one gives a quest
// (see quests.ts). Students cannot walk through them.

import type { Term } from "./map";
import type { Position } from "./movement";
import type { OutfitColors } from "./colors";

export interface NpcInfo {
  id: string;
  name: Term;
  outfit: string; // the same outfits players wear
  colors: OutfitColors;
  position: Position;
  questId: string; // the quest this person gives
}

export const NPCS: readonly NpcInfo[] = [
  {
    id: "teacher-nilo",
    name: { en: "Teacher Nilo", pt: "Professor Nilo" },
    outfit: "student", // just hair, no hat
    colors: { head: "gray", body: "green", legs: "brown", boots: "black" },
    position: { x: 5, y: 1 }, // in front of the chalkboard in Classroom 1
    questId: "first-class",
  },
  {
    id: "librarian-ivy",
    name: { en: "Librarian Ivy", pt: "Bibliotecária Ivy" },
    outfit: "student",
    colors: { head: "purple", body: "blue", legs: "gray", boots: "black" },
    position: { x: 28, y: 2 }, // between the bookshelves in the Library
    questId: "library-words",
  },
  {
    id: "cook-bruno",
    name: { en: "Cook Bruno", pt: "Cozinheiro Bruno" },
    outfit: "traveler", // a cook's cap
    colors: { head: "gray", body: "red", legs: "black", boots: "brown" },
    position: { x: 13, y: 11 }, // in the Cafeteria
    questId: "lunch-time",
  },
];

export const TALK_RANGE = 3; // say hi from this close to start talking
export const LEAVE_RANGE = 6; // walk further away than this and the talk stops
export const HEAR_RANGE = 8; // players this close to an NPC see what they say

export function findNpc(id: string): NpcInfo | undefined {
  return NPCS.find((npc) => npc.id === id);
}
