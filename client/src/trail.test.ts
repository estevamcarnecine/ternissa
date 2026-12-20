import { describe, expect, it } from "vitest";
import {
  BANNER_TO_LESSON,
  afterAnswer,
  lostStar,
  LESSON_TO_BANNER,
  TRAIL_STEP,
  TRAIL_TOP,
  TRAIL_WIDTH,
  answerFeedback,
  instruction,
  progressPercent,
  spotToShow,
  starRow,
  trailLayout,
  trailPath,
  unitSpots,
  type TrailInfo,
} from "./trail";
import { TERMS } from "./terms";

const lesson = (id: string) => ({ id, name: { en: id, pt: id }, size: 6 });
const trail: TrailInfo = {
  units: [
    {
      name: { en: "Unit 1: Hello!", pt: "Unidade 1: Olá!" },
      lessons: ["greetings", "people", "classroom", "numbers", "colors"].map(lesson),
    },
    {
      name: { en: "Unit 2: Every day", pt: "Unidade 2: Todo dia" },
      lessons: ["family", "food", "animals", "days", "university"].map(lesson),
    },
  ],
};
const UNIT_1_DONE = { greetings: 3, people: 3, classroom: 2, numbers: 3, colors: 1 };

const states = (stars: Record<string, number>) => trailLayout(trail, stars).spots.map((s) => s.state);

describe("the lesson trail", () => {
  it("opens only the first lesson at the start", () => {
    expect(states({})).toEqual(["next", ...Array(9).fill("locked")]);
  });

  it("marks finished lessons done, with their stars, and opens the one after", () => {
    const { spots } = trailLayout(trail, { greetings: 3, people: 1 });
    expect(spots.slice(0, 5).map((s) => s.state)).toEqual(["done", "done", "next", "locked", "locked"]);
    expect(spots.slice(0, 5).map((s) => s.stars)).toEqual([3, 1, 0, 0, 0]);
  });

  it("opens the next unit when the last lesson of a unit is finished", () => {
    expect(states(UNIT_1_DONE).slice(4, 7)).toEqual(["done", "next", "locked"]);
  });

  it("numbers the lessons from 1 again in every unit", () => {
    const { spots } = trailLayout(trail, {});
    expect(spots.map((s) => s.number)).toEqual([1, 2, 3, 4, 5, 1, 2, 3, 4, 5]);
    expect(spots.map((s) => s.unit)).toEqual([0, 0, 0, 0, 0, 1, 1, 1, 1, 1]);
    expect(unitSpots(spots, 1).map((s) => s.lesson.id)).toEqual(["family", "food", "animals", "days", "university"]);
  });

  it("shows a banner for every unit, dimmed while the unit is locked", () => {
    const start = trailLayout(trail, {});
    expect(start.banners.map((b) => b.name.en)).toEqual(["Unit 1: Hello!", "Unit 2: Every day"]);
    expect(start.banners.map((b) => b.locked)).toEqual([false, true]);
    expect(trailLayout(trail, UNIT_1_DONE).banners.map((b) => b.locked)).toEqual([false, false]);
  });

  it("puts each banner above its unit, and the circles one below the other", () => {
    const { spots, banners, height } = trailLayout(trail, {});
    expect(spots[0].y).toBe(banners[0].y + BANNER_TO_LESSON);
    for (let i = 1; i < 5; i++) expect(spots[i].y - spots[i - 1].y).toBe(TRAIL_STEP);
    expect(banners[1].y).toBe(spots[4].y + LESSON_TO_BANNER);
    expect(spots[5].y).toBe(banners[1].y + BANNER_TO_LESSON);
    expect(height).toBe(spots[9].y + TRAIL_TOP);
  });

  it("winds left and right, and starts every unit in the middle", () => {
    const { spots } = trailLayout(trail, {});
    const xs = spots.map((s) => s.x);
    expect(new Set(xs).size).toBeGreaterThan(1); // not a straight line
    expect(xs[0]).toBe(xs[4]); // back to the middle at the end of a bend
    expect(xs[5]).toBe(xs[0]);
    for (const x of xs) {
      expect(x).toBeGreaterThanOrEqual(40);
      expect(x).toBeLessThanOrEqual(TRAIL_WIDTH - 200); // room for the name on the right
    }
  });

  it("scrolls to the next lesson, or to the last one when everything is done", () => {
    expect(spotToShow(trailLayout(trail, UNIT_1_DONE).spots)?.lesson.id).toBe("family");
    const all = { ...UNIT_1_DONE, family: 3, food: 3, animals: 3, days: 3, university: 3 };
    expect(spotToShow(trailLayout(trail, all).spots)?.lesson.id).toBe("university");
    expect(spotToShow([])).toBeUndefined();
  });

  it("draws the path from the first circle to the last", () => {
    const path = trailPath([
      { x: 10, y: 20 },
      { x: 30, y: 60 },
    ]);
    expect(path).toBe("M 10 20 C 10 40, 30 40, 30 60");
    expect(trailPath([])).toBe("");
  });
});

describe("lesson texts", () => {
  it("shows stars as filled and empty stars", () => {
    expect(starRow(0)).toBe("☆☆☆");
    expect(starRow(2)).toBe("★★☆");
    expect(starRow(3)).toBe("★★★");
    expect(starRow(7)).toBe("★★★");
  });

  it("says which language to pick, in English and Portuguese", () => {
    expect(instruction("pt")).toEqual(TERMS.pickEnglish);
    expect(instruction("en")).toEqual(TERMS.pickPortuguese);
  });

  it("says Correct, or what the answer was", () => {
    expect(answerFeedback(true, "book")).toEqual({ en: "Correct!", pt: "Correto!" });
    expect(answerFeedback(false, "book")).toEqual({
      en: "The answer is: book · −10 sleep points",
      pt: "A resposta é: book · −10 pontos de sono",
    });
  });

  it("fills the progress bar from 0 to 100", () => {
    expect(progressPercent(0, 6)).toBe(0);
    expect(progressPercent(3, 6)).toBe(50);
    expect(progressPercent(6, 6)).toBe(100);
    expect(progressPercent(9, 6)).toBe(100);
    expect(progressPercent(0, 0)).toBe(0);
  });
});

describe("losing stars", () => {
  it("shakes the stars only when one broke", () => {
    expect(lostStar(3, 2)).toBe(true);
    expect(lostStar(1, 0)).toBe(true);
    expect(lostStar(2, 2)).toBe(false);
  });

  it("goes on to the next question, the end of the lesson, or Too tired", () => {
    expect(afterAnswer({ next: {} })).toBe("question");
    expect(afterAnswer({ finished: {} })).toBe("finish");
    expect(afterAnswer({ tooTired: true })).toBe("tired");
  });

  it("shows the stars left, and empty stars when they are gone", () => {
    expect(starRow(2)).toBe("★★☆");
    expect(starRow(0)).toBe("☆☆☆");
  });

  it("has the Too tired texts in English and Portuguese", () => {
    for (const term of [TERMS.tooTired, TERMS.tooTiredHelp, TERMS.close]) {
      expect(term.en).not.toBe("");
      expect(term.pt).not.toBe("");
    }
  });
});
