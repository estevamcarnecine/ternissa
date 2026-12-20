// The lesson trail: every unit's lessons as round buttons on a winding path,
// like a Duolingo trail, with a banner with the unit's name above each unit. The server says which lessons exist (in "init") and
// your best stars (your player's "lessons"); this file only works out what to
// draw: which lessons are done, which one is next, which are locked, where
// each circle and banner goes, and the texts of a lesson (English with Portuguese below).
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
export interface TrailInfo {
  units: UnitInfo[];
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
  x: number; // the circle's center, in pixels, inside the trail box
  y: number;
}

export const TRAIL_WIDTH = 440;
export const TRAIL_STEP = 96; // pixels from one circle down to the next
export const TRAIL_TOP = 44; // space above the first banner and below the last circle
export const BANNER_HEIGHT = 56;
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

export interface TrailLayout {
  spots: TrailSpot[]; // every lesson of every unit, in trail order
  banners: TrailBanner[]; // one per unit
  height: number; // how tall the trail box must be
}

// The same rule as the server: the first lesson is open, every other one
// opens when the lesson before it is finished (also across units: the first
// lesson of a unit opens when the last lesson of the unit before is finished).
// Finished lessons can be played again; the first open lesson that is not
// finished is "next".
export function trailLayout(trail: TrailInfo, stars: LessonStars): TrailLayout {
  const spots: TrailSpot[] = [];
  const banners: TrailBanner[] = [];
  let previous: LessonInfo | undefined; // the lesson before, in trail order
  let y = TRAIL_TOP + BANNER_HEIGHT / 2; // the first banner's center

  trail.units.forEach((unit, unitIndex) => {
    const banner: TrailBanner = { name: unit.name, y, locked: false };
    banners.push(banner);
    y += BANNER_TO_LESSON;
    unit.lessons.forEach((lesson, i) => {
      const done = stars[lesson.id] !== undefined;
      const open = previous === undefined || stars[previous.id] !== undefined;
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
  });

  const last = spots[spots.length - 1];
  const bottom = last ? last.y : (banners[banners.length - 1]?.y ?? 0);
  return { spots, banners, height: bottom + TRAIL_TOP };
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

// What to do in a question: the word is shown in one language, you pick it
// in the other.
export function instruction(show: "en" | "pt"): Term {
  return show === "pt" ? TERMS.pickEnglish : TERMS.pickPortuguese;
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
