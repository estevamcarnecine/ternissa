import { describe, expect, it } from "vitest";
import {
  LESSONS,
  UNITS,
  OPTIONS_PER_EXERCISE,
  answerRun,
  checkLessonStars,
  checkXp,
  findLesson,
  goldFor,
  isChoice,
  isUnlocked,
  lessonTrail,
  makeExercise,
  questionOf,
  shuffled,
  starsFor,
  startRun,
  withStars,
  type LessonRun,
} from "./lessons";

const alwaysFirst = () => 0;
const greetings = findLesson("greetings")!;

// Answer every question of a lesson. `wrongFirst` words are answered wrong
// the first time they come up.
function playLesson(run: LessonRun, wrongFirst = 0) {
  let result;
  let wrongLeft = wrongFirst;
  let current = run;
  for (let i = 0; i < 100; i++) {
    const exercise = current.queue[0];
    const choice = wrongLeft > 0 ? (exercise.answer + 1) % exercise.options.length : exercise.answer;
    if (wrongLeft > 0) wrongLeft--;
    result = answerRun(current, choice, alwaysFirst);
    current = result.run;
    if (result.finished) return result;
  }
  throw new Error("the lesson never ended");
}

describe("the lesson trail", () => {
  it("has 3 units of 5 lessons, every name and word in English and Portuguese", () => {
    expect(UNITS).toHaveLength(3);
    for (const unit of UNITS) {
      expect(unit.name.en && unit.name.pt).toBeTruthy();
      expect(unit.lessons).toHaveLength(5);
    }
    expect(LESSONS).toHaveLength(15);
    for (const lesson of LESSONS) {
      expect(lesson.name.en && lesson.name.pt).toBeTruthy();
      expect(lesson.words.length).toBeGreaterThanOrEqual(OPTIONS_PER_EXERCISE);
      for (const word of lesson.words) expect(word.en && word.pt).toBeTruthy();
    }
  });

  it("has every lesson id only once, and keeps the ids saved stars use", () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.slice(0, 5)).toEqual(["greetings", "people", "classroom", "numbers", "colors"]);
  });

  it("never has the same word twice in a lesson, in either language", () => {
    for (const lesson of LESSONS) {
      expect(new Set(lesson.words.map((word) => word.en)).size).toBe(lesson.words.length);
      expect(new Set(lesson.words.map((word) => word.pt)).size).toBe(lesson.words.length);
    }
  });

  it("gives the client the lesson names, but not the words", () => {
    const trail = lessonTrail();
    expect(trail.units.map((unit) => unit.name.en)).toEqual([
      "Unit 1: Hello!",
      "Unit 2: Every day",
      "Unit 3: Actions and feelings",
    ]);
    expect(trail.units[1].name.pt).toBe("Unidade 2: Todo dia");
    expect(trail.units[0].lessons[0]).toEqual({ id: "greetings", name: { en: "Greetings", pt: "Cumprimentos" }, size: 7 });
    expect(trail.units[2].lessons.map((lesson) => lesson.id)).toEqual(["verbs", "feelings", "body", "clothes", "phrases"]);
    expect(JSON.stringify(trail)).not.toContain("goodbye");
    expect(JSON.stringify(trail)).not.toContain("jacket");
  });

  it("finds lessons by id, and nothing for anything else", () => {
    expect(findLesson("colors")?.name.en).toBe("Colors");
    for (const id of ["dragons", 3, null, undefined, {}]) expect(findLesson(id)).toBeUndefined();
  });

  it("opens the first lesson, and each other one when the one before is finished", () => {
    expect(isUnlocked("greetings", {})).toBe(true);
    expect(isUnlocked("people", {})).toBe(false);
    expect(isUnlocked("people", { greetings: 1 })).toBe(true);
    expect(isUnlocked("classroom", { greetings: 3 })).toBe(false);
    expect(isUnlocked("dragons", { greetings: 3 })).toBe(false);
  });

  it("opens the first lesson of a unit when the last lesson of the unit before is finished", () => {
    const unit1 = { greetings: 3, people: 2, classroom: 1, numbers: 3 } as const;
    expect(isUnlocked("family", unit1)).toBe(false); // Colors is not finished yet
    expect(isUnlocked("family", { ...unit1, colors: 2 })).toBe(true);
    expect(isUnlocked("verbs", { university: 1 })).toBe(true);
    expect(isUnlocked("feelings", { university: 1 })).toBe(false);
  });

  it("keeps saved stars of the new lessons too", () => {
    expect(checkLessonStars({ colors: 3, family: 2, phrases: 1 })).toEqual({ colors: 3, family: 2, phrases: 1 });
  });
});

describe("stars", () => {
  it("gives 3 stars with no mistakes, 2 with one, 1 with two or more", () => {
    expect([0, 1, 2, 3, 10].map(starsFor)).toEqual([3, 2, 1, 1, 1]);
  });

  it("keeps the best stars when a lesson is played again", () => {
    expect(withStars({}, "greetings", 2)).toEqual({ greetings: 2 });
    expect(withStars({ greetings: 2 }, "greetings", 3)).toEqual({ greetings: 3 });
    expect(withStars({ greetings: 3 }, "greetings", 1)).toEqual({ greetings: 3 });
  });
});

describe("exercises", () => {
  it("shuffles without losing or changing anything", () => {
    const list = [1, 2, 3, 4, 5];
    expect(shuffled(list, Math.random).sort()).toEqual(list);
    expect(shuffled(list, alwaysFirst)).not.toBe(list);
  });

  it("offers the right word and 3 other words of the lesson", () => {
    const word = greetings.words[0];
    const exercise = makeExercise(greetings, word, "pt", Math.random);
    expect(exercise.options).toHaveLength(OPTIONS_PER_EXERCISE);
    expect(exercise.options[exercise.answer]).toEqual(word);
    expect(new Set(exercise.options.map((o) => o.en)).size).toBe(OPTIONS_PER_EXERCISE);
    for (const option of exercise.options) expect(greetings.words).toContainEqual(option);
  });

  it("asks every word once, half showing Portuguese and half showing English", () => {
    const run = startRun(greetings, Math.random);
    expect(run).toMatchObject({ lessonId: "greetings", done: 0, total: 7, mistakes: 0 });
    expect(run.queue.map((e) => e.word.en).sort()).toEqual(greetings.words.map((w) => w.en).sort());
    expect(run.queue.map((e) => e.show)).toEqual(["pt", "en", "pt", "en", "pt", "en", "pt"]);
  });

  it("shows the question in one language and the options in the other, without the answer", () => {
    const run = startRun(greetings, alwaysFirst);
    const exercise = run.queue[0];
    const question = questionOf(run);
    expect(question).toEqual({
      lessonId: "greetings",
      prompt: exercise.word.pt,
      show: "pt",
      options: exercise.options.map((o) => o.en),
      done: 0,
      total: 7,
      stars: 3,
    });
    expect(question).not.toHaveProperty("answer");
    expect(questionOf({ ...run, mistakes: 2 }).stars).toBe(1);

    const second = questionOf({ ...run, queue: run.queue.slice(1) });
    expect(second.show).toBe("en");
    expect(second.prompt).toBe(run.queue[1].word.en);
    expect(second.options).toEqual(run.queue[1].options.map((o) => o.pt));
  });

  it("accepts only the number of one of the options", () => {
    const run = startRun(greetings, alwaysFirst);
    for (const good of [0, 1, 2, 3]) expect(isChoice(good, run)).toBe(true);
    for (const bad of [-1, 4, 1.5, "1", null, undefined, NaN]) expect(isChoice(bad, run)).toBe(false);
  });
});

describe("playing a lesson", () => {
  it("moves on after a right answer and shows both languages of every option", () => {
    const run = startRun(greetings, alwaysFirst);
    const exercise = run.queue[0];
    const result = answerRun(run, exercise.answer, alwaysFirst);
    expect(result).toMatchObject({
      correct: true,
      answer: exercise.answer,
      word: exercise.word,
      stars: 3,
      finished: false,
    });
    expect(result.options).toEqual(exercise.options);
    expect(result.run).toMatchObject({ done: 1, mistakes: 0 });
    expect(result.run.queue).toHaveLength(6);
    expect(run.queue).toHaveLength(7); // the old run did not change
  });

  it("brings a wrong answer back at the end of the lesson", () => {
    const run = startRun(greetings, alwaysFirst);
    const exercise = run.queue[0];
    const wrong = (exercise.answer + 1) % 4;
    const result = answerRun(run, wrong, alwaysFirst);
    expect(result).toMatchObject({ correct: false, answer: exercise.answer, stars: 2, finished: false });
    expect(result.run).toMatchObject({ done: 0, mistakes: 1 });
    expect(result.run.queue).toHaveLength(7);
    const last = result.run.queue[6];
    expect(last.word).toEqual(exercise.word);
    expect(last.show).toBe(exercise.show);
    expect(last.options[last.answer]).toEqual(exercise.word);
  });

  it("ends when every word was answered right, with stars for the mistakes made", () => {
    expect(playLesson(startRun(greetings, alwaysFirst))).toMatchObject({ finished: true, stars: 3 });
    expect(playLesson(startRun(greetings, alwaysFirst), 1)).toMatchObject({ finished: true, stars: 2 });
    const two = playLesson(startRun(greetings, alwaysFirst), 2);
    expect(two).toMatchObject({ finished: true, stars: 1 });
    expect(two.run).toMatchObject({ done: 7, total: 7, mistakes: 2 });
  });

  it("never fails: after many mistakes the lesson goes on, worth 1 star", () => {
    let run = startRun(greetings, alwaysFirst);
    const wrong = () => (run.queue[0].answer + 1) % run.queue[0].options.length;
    for (let i = 0; i < 5; i++) run = answerRun(run, wrong(), alwaysFirst).run;
    expect(run.mistakes).toBe(5);
    expect(run.queue).toHaveLength(7);
    expect(questionOf(run).stars).toBe(1);
    expect(playLesson(run)).toMatchObject({ finished: true, stars: 1 });
  });
});

describe("checking saved lessons and XP", () => {
  it("keeps only lessons that exist, with 1 to 3 stars", () => {
    expect(checkLessonStars({ greetings: 3, people: 1, colors: 4, numbers: "2", dragons: 3 })).toEqual({
      greetings: 3,
      people: 1,
    });
    for (const bad of [undefined, null, "all", [3, 3], 5]) expect(checkLessonStars(bad)).toEqual({});
  });

  it("does not read fields the save does not have itself", () => {
    const sneaky = Object.create({ greetings: 3 });
    expect(checkLessonStars(sneaky)).toEqual({});
  });

  it("keeps XP that is a whole number from 0 up, and 0 otherwise", () => {
    expect(checkXp(40)).toBe(40);
    expect(checkXp(0)).toBe(0);
    for (const bad of [-10, 2.5, "40", null, undefined, Infinity, 2e9]) expect(checkXp(bad)).toBe(0);
  });
});

describe("gold", () => {
  it("pays 5 gold per star", () => {
    expect(goldFor(1)).toBe(5);
    expect(goldFor(2)).toBe(10);
    expect(goldFor(3)).toBe(15);
  });
});
