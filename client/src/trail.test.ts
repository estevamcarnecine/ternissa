import { describe, expect, it } from "vitest";
import {
  BANNER_TO_LESSON,
  LESSON_TO_SECTION,
  SECTION_TO_BANNER,
  afterAnswer,
  DAILY_BADGE,
  boostMinutesLeft,
  boostTerm,
  dailyId,
  dailyLevel,
  builtText,
  toggleTile,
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
  type DailyInfo,
  type TrailInfo,
} from "./trail";
import { TERMS } from "./terms";

const lesson = (id: string) => ({ id, name: { en: id, pt: id }, size: 6 });
const trail: TrailInfo = {
  sections: [
    {
      name: { en: "Section 1: First steps", pt: "Seção 1: Primeiros passos" },
      level: "A1",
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
    },
  ],
};
// The same trail with a second section after it.
const twoSections: TrailInfo = {
  sections: [
    ...trail.sections,
    {
      name: { en: "Section 2: Every day", pt: "Seção 2: Todo dia" },
      level: "A2",
      units: [{ name: { en: "Unit 3: Travel", pt: "Unidade 3: Viagem" }, lessons: ["bus", "time"].map(lesson) }],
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
    const { spots, banners, sections, height } = trailLayout(trail, {});
    expect(banners[0].y).toBe(sections[0].y + SECTION_TO_BANNER);
    expect(spots[0].y).toBe(banners[0].y + BANNER_TO_LESSON);
    for (let i = 1; i < 5; i++) expect(spots[i].y - spots[i - 1].y).toBe(TRAIL_STEP);
    expect(banners[1].y).toBe(spots[4].y + LESSON_TO_BANNER);
    expect(spots[5].y).toBe(banners[1].y + BANNER_TO_LESSON);
    expect(height).toBe(spots[9].y + TRAIL_TOP);
  });

  it("shows a sign for every section, with its level, dimmed while the section is locked", () => {
    const start = trailLayout(twoSections, {});
    expect(start.sections.map((s) => [s.name.en, s.level])).toEqual([
      ["Section 1: First steps", "A1"],
      ["Section 2: Every day", "A2"],
    ]);
    expect(start.sections.map((s) => s.locked)).toEqual([false, true]);
    const done = { ...UNIT_1_DONE, family: 3, food: 3, animals: 3, days: 3, university: 3 };
    const later = trailLayout(twoSections, done);
    expect(later.sections.map((s) => s.locked)).toEqual([false, false]);
    expect(later.spots.map((s) => s.state).slice(9)).toEqual(["done", "next", "locked"]);
  });

  it("puts a section sign below the last circle of the section before, and counts units across sections", () => {
    const { spots, banners, sections } = trailLayout(twoSections, {});
    expect(sections[1].y).toBe(spots[9].y + LESSON_TO_SECTION);
    expect(banners[2].y).toBe(sections[1].y + SECTION_TO_BANNER);
    expect(spots[10]).toMatchObject({ unit: 2, number: 1 });
  });

  it("keeps a finished lesson open, also when the lesson before it is not finished", () => {
    expect(states({ classroom: 3 }).slice(0, 4)).toEqual(["next", "locked", "done", "next"]);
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

describe("the Daily Review on the trail", () => {
  const DAY = "2026-12-21";
  const daily: DailyInfo = {
    day: DAY,
    levels: [
      { kind: "practice", name: { en: "Practice 1", pt: "Prática 1" } },
      { kind: "story", name: { en: "Story: The lost key", pt: "História: A chave perdida" } },
      { kind: "practice", name: { en: "Practice 2", pt: "Prática 2" } },
      { kind: "story", name: { en: "Story: A rainy Saturday", pt: "História: Um sábado chuvoso" } },
      { kind: "practice", name: { en: "Practice 3", pt: "Prática 3" } },
      { kind: "challenge", name: { en: "Final challenge", pt: "Desafio final" } },
    ],
  };
  const ALL_DONE = Object.fromEntries(trail.sections[0].units.flatMap((u) => u.lessons).map((l) => [l.id, 3]));
  const dailySpots = (stars: Record<string, number>, options: Parameters<typeof trailLayout>[2] = {}) =>
    trailLayout(trail, stars, { daily, ...options }).spots.filter((spot) => spot.daily);

  it("comes last, with its own purple sign and a banner, all locked until the course is finished", () => {
    const layout = trailLayout(trail, {}, { daily });
    const sign = layout.sections[layout.sections.length - 1];
    expect(sign).toMatchObject({ name: TERMS.dailyReview, level: DAILY_BADGE, locked: true, daily: true });
    expect(layout.banners[layout.banners.length - 1]).toMatchObject({ name: TERMS.todaysLevels, locked: true });
    const spots = dailySpots({});
    expect(spots.map((s) => s.lesson.id)).toEqual(["daily:0", "daily:1", "daily:2", "daily:3", "daily:4", "daily:5"]);
    expect(spots.map((s) => s.state)).toEqual(Array(6).fill("locked"));
    expect(spots[5].daily).toBe("challenge");
    expect(layout.height).toBe(spots[5].y + TRAIL_TOP);
  });

  it("opens the levels one after another once the last lesson is finished", () => {
    expect(dailySpots(ALL_DONE).map((s) => s.state)).toEqual(["next", "locked", "locked", "locked", "locked", "locked"]);
    const spots = dailySpots(ALL_DONE, { review: { day: DAY, stars: [3, 2], boostUntil: 0 } });
    expect(spots.map((s) => s.state)).toEqual(["done", "done", "next", "locked", "locked", "locked"]);
    expect(spots.map((s) => s.stars)).toEqual([3, 2, 0, 0, 0, 0]);
  });

  it("forgets the stars of another day", () => {
    const spots = dailySpots(ALL_DONE, { review: { day: "2026-12-20", stars: [3, 3, 3], boostUntil: 0 } });
    expect(spots.map((s) => s.state)).toEqual(["next", "locked", "locked", "locked", "locked", "locked"]);
  });

  it("opens every lesson and the Daily Review in test mode", () => {
    const layout = trailLayout(trail, {}, { daily, openAll: true });
    expect(layout.spots.filter((s) => !s.daily).every((s) => s.state === "next")).toBe(true);
    expect(dailySpots({}, { openAll: true })[0].state).toBe("next");
    expect(layout.sections.every((s) => !s.locked)).toBe(true);
  });

  it("still shows the next lesson first when the course is not finished", () => {
    expect(spotToShow(trailLayout(trail, {}, { daily }).spots)?.lesson.id).toBe("greetings");
    expect(spotToShow(trailLayout(trail, ALL_DONE, { daily }).spots)?.lesson.id).toBe("daily:0");
  });

  it("names Daily Review levels 'daily:N' and knows them again", () => {
    expect(dailyId(3)).toBe("daily:3");
    expect(dailyLevel("daily:3")).toBe(3);
    expect(dailyLevel("greetings")).toBeUndefined();
  });

  it("counts the minutes of double XP left, rounded up", () => {
    expect(boostMinutesLeft(0, 1000)).toBe(0);
    expect(boostMinutesLeft(1000, 1000)).toBe(0);
    expect(boostMinutesLeft(1000 + 15 * 60_000, 1000)).toBe(15);
    expect(boostMinutesLeft(1000 + 61_000, 1000)).toBe(2);
    expect(boostTerm(12)).toEqual({ en: "2× XP: 12 min", pt: "XP em dobro: 12 min" });
  });
});

describe("lesson texts", () => {
  it("shows stars as filled and empty stars", () => {
    expect(starRow(0)).toBe("☆☆☆");
    expect(starRow(2)).toBe("★★☆");
    expect(starRow(3)).toBe("★★★");
    expect(starRow(7)).toBe("★★★");
  });

  it("says what to do, in English and Portuguese", () => {
    expect(instruction("pick", "pt")).toEqual(TERMS.pickEnglish);
    expect(instruction("pick", "en")).toEqual(TERMS.pickPortuguese);
    expect(instruction("gap", "en")).toEqual({ en: "Complete the sentence", pt: "Complete a frase" });
    expect(instruction("build", "pt")).toEqual({ en: "Write this in English", pt: "Escreva isto em inglês" });
    expect(instruction("read", "en")).toEqual({ en: "Read the story", pt: "Leia a história" });
    expect(instruction("question", "en")).toEqual({ en: "Answer the question", pt: "Responda à pergunta" });
  });

  it("adds a tapped word to the sentence, and takes it out when tapped again", () => {
    expect(toggleTile([], 2)).toEqual([2]);
    expect(toggleTile([2], 0)).toEqual([2, 0]);
    expect(toggleTile([2, 0, 1], 0)).toEqual([2, 1]);
    expect(builtText(["am", "I", "fine"], [1, 0, 2])).toBe("I am fine");
    expect(builtText(["am"], [])).toBe("");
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
