// Reading what a student wrote in English, so NPCs can check answers.
// Pure functions only, so they are easy to test.

import type { Position } from "./movement";

// Make answers easy to compare: small letters, no punctuation, single spaces,
// and short forms written out ("I'm" becomes "i am", "I'd" becomes
// "i would"). Learners often write "im" without the apostrophe, so that
// counts too.
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\b(i'm|im)\b/g, "i am")
    .replace(/\bi'd\b/g, "i would")
    .replace(/\bi'll\b/g, "i will")
    .replace(/\bit's\b/g, "it is")
    .replace(/\bwhat's\b/g, "what is")
    .replace(/-/g, " ") // "twenty-five" -> "twenty five"
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isGreeting(text: string): boolean {
  return /^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(normalize(text));
}

export function isGoodbye(text: string): boolean {
  return /^(bye|goodbye|good bye|see you)\b/.test(normalize(text));
}

// Does the answer match one of the accepted patterns (checked after normalize)?
export function matchesAny(patterns: readonly RegExp[], text: string): boolean {
  const answer = normalize(text);
  return patterns.some((pattern) => pattern.test(answer));
}

// Distance in tiles, counting diagonal steps as one (like a square around you).
export function tileDistance(a: Position, b: Position): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}
