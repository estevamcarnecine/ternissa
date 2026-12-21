// The lesson trail: every unit's lessons as round buttons on a winding path,
// with a banner with the unit's name above each unit, and a bigger sign with
// the section's name and level (A1, A2...) above each section. The server says which lessons exist (in "init") and
// your best stars (your player's "lessons"); this file only works out what to
// draw: which lessons are done, which one is next, which are locked, where
// each circle and banner goes, and the texts of a lesson (English with Portuguese below).
// At the end of the trail comes the Daily Review: 6 new levels every day,
// open once the last lesson of the course is finished.
// Pure functions only, so tests can check them without a browser.

import { TERMS, type Term } from "./terms";
import { mistakeCostTerm } from "./sleeping";

// What the server sends in "init".
export interface LessonInfo {
  id: string;
  name: Term;
  size: number; // how many words it has
}
export interface UnitInfo {
  name: Term;
  lessons: LessonInfo[];
}
export interface SectionInfo {
  name: Term;
  level: string; // A1, A2, B1, B2
  units: UnitInfo[];
}
export interface TrailInfo {
  sections: SectionInfo[];
}

// The Daily Review, as the server sends it in "init": today's 6 levels.
export type DailyKind = "practice" | "story" | "challenge";
export interface DailyInfo {
  day: string; // like "2026-12-21"
  levels: { kind: DailyKind; name: Term }[];
}
// Your Daily Review, as the server sends it with your player.
export interface ReviewInfo {
  day: string; // the day of "stars"
  stars: number[]; // the stars of that day's levels, in order
  boostUntil: number; // the time (ms) double XP ends
}
// Extra things the trail can show.
export interface TrailOptions {
  daily?: DailyInfo;
  review?: ReviewInfo;
  openAll?: boolean; // the server runs in test mode: every lesson is open
}

// The best stars (1 to 3) of each finished lesson. No entry: not finished yet.
export type LessonStars = Record<string, number>;

export type SpotState = "done" | "next" | "locked";

export interface TrailSpot {
  lesson: LessonInfo;
  unit: number; // which unit it belongs to: 0, 1, 2...
  number: number; // 1, 2, 3... inside its unit
  state: SpotState;
  stars: number; // 0 when not finished
  daily?: DailyKind; // a level of the Daily Review (its id is "daily:0" to "daily:5")
  x: number; // the circle's center, in pixels, inside the trail box
  y: number;
}

export const TRAIL_WIDTH = 440;
export const TRAIL_STEP = 96; // pixels from one circle down to the next
export const TRAIL_TOP = 44; // space above the first section sign and below the last circle
export const SECTION_HEIGHT = 84;
export const SECTION_TO_BANNER = 96; // from a section sign's center to its first banner's center
export const LESSON_TO_SECTION = 130; // from a section's last circle to the next section sign's center
export const BANNER_TO_LESSON = 76; // from a banner's center to its first circle's center
export const LESSON_TO_BANNER = 100; // from a unit's last circle to the next banner's center
const TRAIL_CENTER = 130;
const SWAY = [0, 0.9, 1.3, 0.9, 0, -0.9, -1.3, -0.9]; // the path winds right, then left
const SWAY_PIXELS = 60;

// A unit's banner: its name, and where its center is.
export interface TrailBanner {
  name: Term;
  y: number;
  locked: boolean; // the unit's first lesson is still locked
}

// A section's sign: its name, level, and where its center is.
export interface TrailSection {
  name: Term;
  level: string;
  y: number;
  locked: boolean; // the section's first lesson is still locked
  daily?: true; // the Daily Review's sign
}

export interface TrailLayout {
  spots: TrailSpot[]; // every lesson of every unit, in trail order
  banners: TrailBanner[]; // one per unit
  sections: TrailSection[]; // one per section
  height: number; // how tall the trail box must be
}

// The same rule as the server: the first lesson is open, every other one
// opens when the lesson before it is finished (also across units: the first
// lesson of a unit opens when the last lesson of the unit before is finished).
// Finished lessons stay open and can be played again; an open lesson that is
// not finished is "next".
// In test mode (openAll) every lesson is open.
// The Daily Review comes last: its levels open one after another, every day.
export function trailLayout(trail: TrailInfo, stars: LessonStars, options: TrailOptions = {}): TrailLayout {
  const spots: TrailSpot[] = [];
  const banners: TrailBanner[] = [];
  const sections: TrailSection[] = [];
  let previous: LessonInfo | undefined; // the lesson before, in trail order
  let unitIndex = 0; // units are counted across sections
  let y = TRAIL_TOP + SECTION_HEIGHT / 2; // the first section sign's center

  for (const section of trail.sections) {
    const sign: TrailSection = { name: section.name, level: section.level, y, locked: false };
    sections.push(sign);
    const firstSpot = spots.length;
    y += SECTION_TO_BANNER;
    for (const unit of section.units) {
      layUnit(unit, unitIndex);
      unitIndex++;
    }
    sign.locked = spots[firstSpot]?.state === "locked";
    y += LESSON_TO_SECTION - LESSON_TO_BANNER; // from the last circle to the next section sign
  }

  if (options.daily) layDaily(options.daily);

  // The Daily Review: a sign, a banner, and today's levels.
  function layDaily(daily: DailyInfo): void {
    const courseDone = previous === undefined || stars[previous.id] !== undefined;
    const open = options.openAll === true || courseDone;
    const today = options.review && options.review.day === daily.day ? options.review.stars : [];
    sections.push({ name: TERMS.dailyReview, level: DAILY_BADGE, y, locked: !open, daily: true });
    y += SECTION_TO_BANNER;
    banners.push({ name: TERMS.todaysLevels, y, locked: !open });
    y += BANNER_TO_LESSON;
    daily.levels.forEach((level, i) => {
      const done = today[i] !== undefined;
      spots.push({
        lesson: { id: dailyId(i), name: level.name, size: 0 },
        unit: unitIndex,
        number: i + 1,
        state: done ? "done" : open && i <= today.length ? "next" : "locked",
        stars: today[i] ?? 0,
        daily: level.kind,
        x: TRAIL_CENTER + SWAY[i % SWAY.length] * SWAY_PIXELS,
        y,
      });
      y += TRAIL_STEP;
    });
    unitIndex++;
  }

  function layUnit(unit: UnitInfo, unitIndex: number): void {
    const banner: TrailBanner = { name: unit.name, y, locked: false };
    banners.push(banner);
    y += BANNER_TO_LESSON;
    unit.lessons.forEach((lesson, i) => {
      const done = stars[lesson.id] !== undefined;
      const open = options.openAll === true || previous === undefined || stars[previous.id] !== undefined;
      spots.push({
        lesson,
        unit: unitIndex,
        number: i + 1,
        state: done ? "done" : open ? "next" : "locked",
        stars: stars[lesson.id] ?? 0,
        x: TRAIL_CENTER + SWAY[i % SWAY.length] * SWAY_PIXELS, // every unit starts in the middle
        y,
      });
      previous = lesson;
      y += TRAIL_STEP;
    });
    const first = spots.find((spot) => spot.unit === unitIndex);
    banner.locked = first?.state === "locked";
    y += LESSON_TO_BANNER - TRAIL_STEP; // from the last circle to the next banner
  }

  const last = spots[spots.length - 1];
  const bottom = last ? last.y : (banners[banners.length - 1]?.y ?? sections[sections.length - 1]?.y ?? 0);
  return { spots, banners, sections, height: bottom + TRAIL_TOP };
}

export const DAILY_BADGE = "★"; // the Daily Review's badge, where sections show their level

// The id of a Daily Review level on the trail, and back.
export function dailyId(level: number): string {
  return `daily:${level}`;
}
export function dailyLevel(id: string): number | undefined {
  const match = /^daily:(\d)$/.exec(id);
  return match ? Number(match[1]) : undefined;
}

// Minutes of double XP left (rounded up), or 0 when there is no boost.
export function boostMinutesLeft(boostUntil: number, now: number): number {
  return boostUntil > now ? Math.ceil((boostUntil - now) / 60_000) : 0;
}

// "2× XP: 12 min" in the trail, while the boost lasts.
export function boostTerm(minutes: number): Term {
  return { en: `2× XP: ${minutes} min`, pt: `XP em dobro: ${minutes} min` };
}

// The circles of one unit (the path is drawn unit by unit, under its banner).
export function unitSpots(spots: TrailSpot[], unit: number): TrailSpot[] {
  return spots.filter((spot) => spot.unit === unit);
}

// The lesson to scroll to when the trail opens: the next one, or the last
// one when everything is finished.
export function spotToShow(spots: TrailSpot[]): TrailSpot | undefined {
  return spots.find((spot) => spot.state === "next") ?? spots[spots.length - 1];
}

// The path through the circles, as an SVG path: smooth curves from one
// circle to the next.
export function trailPath(spots: { x: number; y: number }[]): string {
  if (spots.length === 0) return "";
  let path = `M ${spots[0].x} ${spots[0].y}`;
  for (let i = 1; i < spots.length; i++) {
    const a = spots[i - 1];
    const b = spots[i];
    const middle = (a.y + b.y) / 2;
    path += ` C ${a.x} ${middle}, ${b.x} ${middle}, ${b.x} ${b.y}`;
  }
  return path;
}

// Stars as text: filled for each star earned, empty for the rest. "★★☆"
export function starRow(stars: number, max = 3): string {
  const earned = Math.max(0, Math.min(max, stars));
  return "★".repeat(earned) + "☆".repeat(max - earned);
}

// The kinds of question (see server/src/lessons.ts). "read" and "question"
// are the stories of the Daily Review.
export type QuestionKind = "pick" | "gap" | "build" | "read" | "question";

// What to do in a question. A word: it is shown in one language, you pick
// it in the other. A gap: pick the word that completes the sentence. A
// sentence to build: tap the English words in the right order. A story: read
// it. A question about the story: pick the answer.
export function instruction(kind: QuestionKind, show: "en" | "pt"): Term {
  if (kind === "gap") return TERMS.completeSentence;
  if (kind === "build") return TERMS.writeInEnglish;
  if (kind === "read") return TERMS.readStory;
  if (kind === "question") return TERMS.answerQuestion;
  return show === "pt" ? TERMS.pickEnglish : TERMS.pickPortuguese;
}

// Building a sentence: tapping a tile in the bank adds it to the end of
// your sentence; tapping it again (in your sentence) takes it out.
export function toggleTile(picked: number[], tile: number): number[] {
  return picked.includes(tile) ? picked.filter((t) => t !== tile) : [...picked, tile];
}

// Your sentence so far, as text: the picked tiles' words in order.
export function builtText(tiles: string[], picked: number[]): string {
  return picked.map((tile) => tiles[tile]).join(" ");
}

// After Continue: the next question, the end of the lesson, or "Out of stars!".
export function afterAnswer(answer: { next?: unknown; finished?: unknown; tooTired?: boolean }): "question" | "finish" | "tired" {
  if (answer.tooTired) return "tired";
  if (answer.next) return "question";
  return "finish";
}

// True when this answer broke a star (so the stars can shake).
export function lostStar(before: number, after: number): boolean {
  return after < before;
}

// What the student sees after answering. A mistake also shows the sleep points it cost.
export function answerFeedback(correct: boolean, rightOption: string): Term {
  if (correct) return TERMS.correct;
  const cost = mistakeCostTerm(1);
  return { en: `The answer is: ${rightOption} · ${cost.en}`, pt: `A resposta é: ${rightOption} · ${cost.pt}` };
}

// How full the progress bar is, from 0 to 100.
export function progressPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((100 * Math.min(done, total)) / total);
}
