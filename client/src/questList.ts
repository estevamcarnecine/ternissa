// The Quests / Missões list: what to show for each quest. The server says
// which quests exist and how far you are (your player's "quests"); this file
// only turns that into text, English with the Portuguese below.
// Pure functions only, so tests can check them without a browser.

import { TERMS, type Term } from "./terms";

// A quest as the server sends it in "init".
export interface QuestInfo {
  id: string;
  name: Term;
  giver: Term; // the NPC who gives it
  where: Term; // where to find them
  todos: (Term | null)[]; // for each step: what to do, when it is an errand
}

// For each quest: the step you are on, or "done". No entry: not started.
export type QuestProgress = Record<string, number | "done">;

export function questStatus(progress: number | "done" | undefined): Term {
  if (progress === undefined) return TERMS.notStarted;
  if (progress === "done") return TERMS.questDone;
  return TERMS.inProgress;
}

// What to do next: the errand, or "Talk to ... (where)". Nothing when done.
export function questNextStep(quest: QuestInfo, progress: number | "done" | undefined): Term | null {
  if (progress === "done") return null;
  const todo = typeof progress === "number" ? quest.todos[progress] : null;
  if (todo) return todo;
  return {
    en: `Talk to ${quest.giver.en} (${quest.where.en}) and say hi`,
    pt: `Fale com ${quest.giver.pt} (${quest.where.pt}) e diga oi`,
  };
}
