// The Daily Review: the last stage of the lesson trail. It opens when the
// student finished the last lesson of the course, and it never ends: every
// day it has 6 new levels, one after another:
//   practice   exercises the student got wrong before (filled up with others)
//   story      a short story to read, then questions about it
//   challenge  the final challenge: harder sentences from the later sections
// Each level pays like a lesson (10 XP, 5 gold per star). Finishing the final
// challenge gives an XP boost: double XP for 15 minutes.
//
// The server remembers the exercises a student got wrong ("weak"), and the
// stars of today's levels. Only rules here, no Socket.IO, so they are easy to
// test. game.ts keeps track of who plays what.

import type { Term } from "./map";
import type { RandomFn } from "./names";
import {
  LESSONS,
  SECTIONS,
  exerciseFromKey,
  lessonKeys,
  runOf,
  shuffled,
  storyExercises,
  type Exercise,
  type LessonRun,
  type LessonStars,
  type Stars,
} from "./lessons";
import { STORIES, type Story } from "./stories";

export type DailyKind = "practice" | "story" | "challenge";

// The 6 levels of every day, in order.
export const DAILY_PLAN: readonly DailyKind[] = ["practice", "story", "practice", "story", "practice", "challenge"];
export const PRACTICE_SIZE = 8; // exercises in a practice level
export const CHALLENGE_SIZE = 10; // exercises in the final challenge
export const CHALLENGE_FROM_SECTION = 4; // the challenge uses Sections 5 to 8 (B1 and B2)
export const MAX_WEAK = 60; // the most wrong exercises remembered
export const BOOST_MS = 15 * 60 * 1000; // the XP boost lasts 15 minutes
export const BOOST_TIMES = 2; // double XP

// What the server remembers about a student's Daily Review.
export interface Review {
  day: string; // the day of "stars", like "2026-12-21"
  stars: Stars[]; // the stars of today's levels, in order (a level is done when it has stars)
  weak: string[]; // exercises answered wrong (see exerciseKey in lessons.ts), the newest first
  boostUntil: number; // the time (ms) the XP boost ends; 0: no boost
}

export function emptyReview(): Review {
  return { day: "", stars: [], weak: [], boostUntil: 0 };
}

// ---------- Days ----------

// The day of a time, on the server's calendar: "2026-12-21".
export function dayKey(now: number): string {
  const date = new Date(now);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

// A number for the day, one more every day (to pick the day's stories).
export function dayNumber(day: string): number {
  const [year, month, date] = day.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, date) / 86_400_000);
}

// The stars of today's levels (none when the saved stars are from another day).
export function todayStars(review: Review, day: string): Stars[] {
  return review.day === day ? review.stars : [];
}

// ---------- Opening ----------

// The Daily Review opens when the last lesson of the course was finished.
export function isCourseDone(lessons: LessonStars): boolean {
  return lessons[LESSONS[LESSONS.length - 1].id] !== undefined;
}

// Never trust the client: a level is a whole number from 0 to 5.
export function isDailyLevel(input: unknown): input is number {
  return Number.isInteger(input) && (input as number) >= 0 && (input as number) < DAILY_PLAN.length;
}

// A level is open when every level before it was finished today. Finished
// levels can be played again.
export function isDailyOpen(level: number, review: Review, day: string): boolean {
  return isDailyLevel(level) && level <= todayStars(review, day).length;
}

// ---------- Today's levels ----------

// The two stories of a day: they change every day.
export function storiesOf(day: string): [Story, Story] {
  const n = dayNumber(day) * 2;
  return [STORIES[n % STORIES.length], STORIES[(n + 1) % STORIES.length]];
}

// The names of today's 6 levels, for the trail.
export function dailyNames(day: string): Term[] {
  const stories = storiesOf(day);
  let practice = 0;
  let story = 0;
  return DAILY_PLAN.map((kind) => {
    if (kind === "practice") {
      practice++;
      return { en: `Practice ${practice}`, pt: `Prática ${practice}` };
    }
    if (kind === "story") {
      const title = stories[story++].title;
      return { en: `Story: ${title.en}`, pt: `História: ${title.pt}` };
    }
    return { en: "Final challenge", pt: "Desafio final" };
  });
}

// What the client needs to show the Daily Review on the trail.
export function dailyInfo(now: number) {
  const day = dayKey(now);
  return { day, levels: DAILY_PLAN.map((kind, i) => ({ kind, name: dailyNames(day)[i] })) };
}

// Every exercise of the course, as names.
const ALL_KEYS = LESSONS.flatMap(lessonKeys);
// The gaps and sentences of the later sections, for the final challenge.
const HARD_KEYS = SECTIONS.slice(CHALLENGE_FROM_SECTION)
  .flatMap((section) => section.units.flatMap((unit) => unit.lessons))
  .flatMap(lessonKeys)
  .filter((key) => !key.includes("|pick|"));

// Up to `size` exercises from these names (names that no longer exist are skipped).
function exercisesOf(keys: readonly string[], size: number, random: RandomFn): Exercise[] {
  const exercises: Exercise[] = [];
  for (const key of keys) {
    if (exercises.length >= size) break;
    const exercise = exerciseFromKey(key, random);
    if (exercise) exercises.push(exercise);
  }
  return exercises;
}

// A practice level: the exercises the student got wrong, in a random order,
// filled up with other exercises of the course.
export function practiceExercises(weak: readonly string[], random: RandomFn): Exercise[] {
  const mine = shuffled(weak, random);
  const others = shuffled(
    ALL_KEYS.filter((key) => !weak.includes(key)),
    random,
  );
  return exercisesOf([...mine, ...others], PRACTICE_SIZE, random);
}

// The final challenge: gaps and sentences to build from the later sections.
export function challengeExercises(random: RandomFn): Exercise[] {
  return exercisesOf(shuffled(HARD_KEYS, random), CHALLENGE_SIZE, random);
}

// The id of a Daily Review level while it is played, like "daily:3".
export function dailyRunId(level: number): string {
  return `daily:${level}`;
}

// The level of a run, or undefined when the run is a normal lesson.
export function dailyLevelOf(lessonId: string): number | undefined {
  const match = /^daily:(\d)$/.exec(lessonId);
  return match ? Number(match[1]) : undefined;
}

// Start one of today's levels.
export function startDaily(level: number, review: Review, day: string, random: RandomFn): LessonRun {
  const kind = DAILY_PLAN[level];
  let queue: Exercise[];
  if (kind === "practice") queue = practiceExercises(review.weak, random);
  else if (kind === "challenge") queue = challengeExercises(random);
  else {
    const storyNumber = DAILY_PLAN.slice(0, level).filter((k) => k === "story").length;
    queue = storyExercises(storiesOf(day)[storyNumber], random);
  }
  return runOf(dailyRunId(level), queue);
}

// ---------- Remembering ----------

// A wrong answer: remember the exercise (the newest first, at most MAX_WEAK).
export function withWeak(review: Review, key: string): Review {
  return { ...review, weak: [key, ...review.weak.filter((k) => k !== key)].slice(0, MAX_WEAK) };
}

// A right answer in the Daily Review: the exercise is not weak anymore.
export function withoutWeak(review: Review, key: string): Review {
  return review.weak.includes(key) ? { ...review, weak: review.weak.filter((k) => k !== key) } : review;
}

// A finished level: keep the best stars of today. Stars from another day are
// forgotten. A level started yesterday and finished after midnight counts only
// when it is open today (so today's stars never have holes).
export function withDailyStars(review: Review, day: string, level: number, earned: Stars): Review {
  const stars = [...todayStars(review, day)];
  if (level > stars.length) return review;
  stars[level] = Math.max(stars[level] ?? 0, earned) as Stars;
  return { ...review, day, stars };
}

// Is this level the final challenge (the one that gives the XP boost)?
export function isChallenge(level: number): boolean {
  return DAILY_PLAN[level] === "challenge";
}

// XP during the boost counts double.
export function boostedXp(xp: number, now: number, boostUntil: number): number {
  return now < boostUntil ? xp * BOOST_TIMES : xp;
}

// ---------- Checking saved data ----------

// Never trust saved data blindly: a day like "2026-12-21", today's stars
// (1 to 3, at most 6, no holes), names of exercises that still exist, and a
// boost time that is a whole number from 0 up.
export function checkReview(input: unknown): Review {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return emptyReview();
  const save = input as Record<string, unknown>;
  const day = typeof save.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(save.day) ? save.day : "";
  const stars: Stars[] = [];
  if (Array.isArray(save.stars)) {
    for (const value of save.stars.slice(0, DAILY_PLAN.length)) {
      if (value !== 1 && value !== 2 && value !== 3) break;
      stars.push(value);
    }
  }
  const weak = Array.isArray(save.weak)
    ? [...new Set(save.weak.filter((key): key is string => typeof key === "string" && ALL_KEYS.includes(key)))].slice(0, MAX_WEAK)
    : [];
  const boostUntil = Number.isInteger(save.boostUntil) && (save.boostUntil as number) >= 0 ? (save.boostUntil as number) : 0;
  return { day: day === "" ? "" : day, stars: day === "" ? [] : stars, weak, boostUntil };
}
