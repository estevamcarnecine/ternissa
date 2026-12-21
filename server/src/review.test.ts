import { describe, expect, it } from "vitest";
import { LESSONS, SECTIONS, exerciseKey, lessonKeys, questionOf } from "./lessons";
import {
  BOOST_MS,
  CHALLENGE_FROM_SECTION,
  CHALLENGE_SIZE,
  DAILY_PLAN,
  MAX_WEAK,
  PRACTICE_SIZE,
  boostedXp,
  challengeExercises,
  checkReview,
  dailyInfo,
  dailyLevelOf,
  dailyRunId,
  dayKey,
  emptyReview,
  isChallenge,
  isCourseDone,
  isDailyLevel,
  isDailyOpen,
  practiceExercises,
  startDaily,
  storiesOf,
  todayStars,
  withDailyStars,
  withWeak,
  withoutWeak,
  type Review,
} from "./review";
import { STORIES } from "./stories";

const alwaysFirst = () => 0;
const DAY = "2026-12-21";
const review = (changes: Partial<Review> = {}): Review => ({ ...emptyReview(), ...changes });

describe("Daily Review days", () => {
  it("names a day by the server's calendar", () => {
    expect(dayKey(new Date(2026, 11, 21, 23, 59).getTime())).toBe("2026-12-21");
    expect(dayKey(new Date(2027, 0, 1, 0, 1).getTime())).toBe("2027-01-01");
  });

  it("forgets the stars of another day", () => {
    const old = review({ day: "2026-12-20", stars: [3, 2] });
    expect(todayStars(old, "2026-12-20")).toEqual([3, 2]);
    expect(todayStars(old, DAY)).toEqual([]);
  });
});

describe("opening the Daily Review", () => {
  it("opens when the last lesson of the course has stars", () => {
    expect(isCourseDone({})).toBe(false);
    expect(isCourseDone({ [LESSONS[0].id]: 3 })).toBe(false);
    expect(isCourseDone({ [LESSONS[LESSONS.length - 1].id]: 1 })).toBe(true);
  });

  it("has 6 levels a day: 3 practice, 2 stories and the final challenge last", () => {
    expect(DAILY_PLAN).toHaveLength(6);
    expect(DAILY_PLAN.filter((kind) => kind === "practice")).toHaveLength(3);
    expect(DAILY_PLAN.filter((kind) => kind === "story")).toHaveLength(2);
    expect(DAILY_PLAN[5]).toBe("challenge");
    expect(isChallenge(5)).toBe(true);
    expect(isChallenge(0)).toBe(false);
  });

  it("only accepts a level number from 0 to 5", () => {
    expect(isDailyLevel(0)).toBe(true);
    expect(isDailyLevel(5)).toBe(true);
    expect(isDailyLevel(6)).toBe(false);
    expect(isDailyLevel(-1)).toBe(false);
    expect(isDailyLevel(1.5)).toBe(false);
    expect(isDailyLevel("1")).toBe(false);
  });

  it("opens the levels one after another, and keeps finished ones open", () => {
    expect(isDailyOpen(0, emptyReview(), DAY)).toBe(true);
    expect(isDailyOpen(1, emptyReview(), DAY)).toBe(false);
    const two = review({ day: DAY, stars: [3, 1] });
    expect(isDailyOpen(0, two, DAY)).toBe(true);
    expect(isDailyOpen(2, two, DAY)).toBe(true);
    expect(isDailyOpen(3, two, DAY)).toBe(false);
    // A new day starts again from the first level.
    expect(isDailyOpen(2, two, "2026-12-22")).toBe(false);
  });
});

describe("today's levels", () => {
  it("picks two different stories, which change from day to day", () => {
    const [a, b] = storiesOf(DAY);
    expect(a.id).not.toBe(b.id);
    expect(storiesOf("2026-12-22")[0].id).not.toBe(a.id);
  });

  it("names the 6 levels in both languages", () => {
    const info = dailyInfo(new Date(2026, 11, 21, 12).getTime());
    expect(info.day).toBe(DAY);
    expect(info.levels.map((level) => level.kind)).toEqual(DAILY_PLAN);
    expect(info.levels[0].name).toEqual({ en: "Practice 1", pt: "Prática 1" });
    expect(info.levels[1].name.en).toBe(`Story: ${storiesOf(DAY)[0].title.en}`);
    expect(info.levels[1].name.pt).toBe(`História: ${storiesOf(DAY)[0].title.pt}`);
    expect(info.levels[5].name).toEqual({ en: "Final challenge", pt: "Desafio final" });
  });

  it("practices the exercises answered wrong first, filled up with others", () => {
    const weak = lessonKeys(LESSONS[0]).slice(0, 2);
    const exercises = practiceExercises(weak, alwaysFirst);
    expect(exercises).toHaveLength(PRACTICE_SIZE);
    expect(exercises.slice(0, 2).map(exerciseKey).sort()).toEqual([...weak].sort());
  });

  it("skips weak exercises that no longer exist", () => {
    expect(practiceExercises(["gone|pick|dragon"], alwaysFirst)).toHaveLength(PRACTICE_SIZE);
  });

  it("makes the final challenge from gaps and sentences of the later sections", () => {
    const later = new Set(
      SECTIONS.slice(CHALLENGE_FROM_SECTION).flatMap((section) => section.units.flatMap((unit) => unit.lessons.map((l) => l.id))),
    );
    const exercises = challengeExercises(alwaysFirst);
    expect(exercises).toHaveLength(CHALLENGE_SIZE);
    for (const exercise of exercises) {
      expect(["gap", "build"]).toContain(exercise.kind);
      expect(later.has(exercise.from)).toBe(true);
    }
  });

  it("starts a story level with the story, then its questions", () => {
    const run = startDaily(1, emptyReview(), DAY, alwaysFirst);
    const story = storiesOf(DAY)[0];
    expect(run.lessonId).toBe("daily:1");
    expect(run.queue.map((e) => e.kind)).toEqual(["read", "question", "question", "question"]);
    const question = questionOf(run);
    expect(question).toMatchObject({ kind: "read", prompt: story.title.en, hint: story.title.pt, options: [] });
    expect(question.lines).toEqual(story.lines);
    // The second story level reads the second story.
    expect(startDaily(3, emptyReview(), DAY, alwaysFirst).queue[0]).toMatchObject({ story: { id: storiesOf(DAY)[1].id } });
  });

  it("names a Daily Review run 'daily:N' and knows it again", () => {
    expect(dailyRunId(4)).toBe("daily:4");
    expect(dailyLevelOf("daily:4")).toBe(4);
    expect(dailyLevelOf("greetings")).toBeUndefined();
    expect(dailyLevelOf("daily:x")).toBeUndefined();
  });
});

describe("remembering the Daily Review", () => {
  it("remembers wrong exercises, the newest first, without repeats, at most 60", () => {
    let r = withWeak(emptyReview(), "a");
    r = withWeak(r, "b");
    r = withWeak(r, "a");
    expect(r.weak).toEqual(["a", "b"]);
    for (let i = 0; i < 100; i++) r = withWeak(r, `k${i}`);
    expect(r.weak).toHaveLength(MAX_WEAK);
    expect(r.weak[0]).toBe("k99");
  });

  it("forgets an exercise once it is answered right", () => {
    expect(withoutWeak(review({ weak: ["a", "b"] }), "a").weak).toEqual(["b"]);
  });

  it("keeps the best stars of today, and starts again on a new day", () => {
    let r = withDailyStars(emptyReview(), DAY, 0, 2);
    expect(r).toMatchObject({ day: DAY, stars: [2] });
    r = withDailyStars(r, DAY, 0, 1);
    expect(r.stars).toEqual([2]);
    r = withDailyStars(r, DAY, 1, 3);
    expect(r.stars).toEqual([2, 3]);
    expect(withDailyStars(r, "2026-12-22", 0, 1)).toMatchObject({ day: "2026-12-22", stars: [1] });
  });

  it("does not count a level that is not open today (no holes in the stars)", () => {
    const yesterday = review({ day: "2026-12-20", stars: [3, 3, 3] });
    expect(withDailyStars(yesterday, DAY, 3, 3)).toBe(yesterday);
  });

  it("gives double XP during the boost only", () => {
    expect(boostedXp(10, 1000, 0)).toBe(10);
    expect(boostedXp(10, 1000, 1000 + BOOST_MS)).toBe(20);
    expect(boostedXp(10, 1000 + BOOST_MS, 1000 + BOOST_MS)).toBe(10);
  });
});

describe("checking a saved Daily Review", () => {
  const key = lessonKeys(LESSONS[0])[0];

  it("keeps a good one", () => {
    const good = { day: DAY, stars: [3, 2], weak: [key], boostUntil: 5000 };
    expect(checkReview(good)).toEqual(good);
  });

  it("turns anything else into an empty review", () => {
    expect(checkReview(undefined)).toEqual(emptyReview());
    expect(checkReview("hi")).toEqual(emptyReview());
    expect(checkReview([])).toEqual(emptyReview());
    expect(checkReview({})).toEqual(emptyReview());
  });

  it("drops bad days, bad stars, unknown or repeated exercises and bad boosts", () => {
    expect(checkReview({ day: "yesterday", stars: [3] })).toMatchObject({ day: "", stars: [] });
    expect(checkReview({ day: DAY, stars: [3, 7, 2] }).stars).toEqual([3]);
    expect(checkReview({ day: DAY, stars: [1, 1, 1, 1, 1, 1, 1, 1] }).stars).toHaveLength(6);
    expect(checkReview({ weak: [key, key, "gone|pick|x", 5] }).weak).toEqual([key]);
    expect(checkReview({ boostUntil: -1 }).boostUntil).toBe(0);
    expect(checkReview({ boostUntil: 1.5 }).boostUntil).toBe(0);
  });
});

describe("stories", () => {
  it("has unique ids, and every story has a title, 6 lines and 3 questions in both languages", () => {
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(STORIES.length);
    for (const story of STORIES) {
      expect(story.title.en && story.title.pt).toBeTruthy();
      expect(story.lines).toHaveLength(6);
      for (const line of story.lines) expect(line.en && line.pt).toBeTruthy();
      expect(story.questions).toHaveLength(3);
    }
  });

  it("asks questions with one right answer and wrong answers that are different", () => {
    for (const story of STORIES) {
      for (const question of story.questions) {
        expect(question.en && question.pt).toBeTruthy();
        expect(question.wrong.length).toBeGreaterThanOrEqual(2);
        const ens = [question.answer.en, ...question.wrong.map((w) => w.en)];
        const pts = [question.answer.pt, ...question.wrong.map((w) => w.pt)];
        expect(new Set(ens).size).toBe(ens.length);
        expect(new Set(pts).size).toBe(pts.length);
      }
    }
  });
});
