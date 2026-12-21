import { describe, expect, it } from "vitest";
import {
  LESSONS,
  OPTIONS_PER_EXERCISE,
  SECTIONS,
  UNITS,
  answerRun,
  exerciseFromKey,
  exerciseKey,
  lessonKeys,
  runOf,
  storyExercises,
  checkLessonStars,
  checkXp,
  filledGap,
  findLesson,
  goldFor,
  isAnswer,
  isRight,
  isUnlocked,
  lessonSize,
  lessonTrail,
  makeBuild,
  makeExercise,
  makeGap,
  questionOf,
  rightAnswer,
  sentenceWords,
  shuffled,
  starsFor,
  startRun,
  withStars,
  type Answer,
  type Exercise,
  type LessonRun,
} from "./lessons";
import { STORIES } from "./stories";

const alwaysFirst = () => 0;
const greetings = findLesson("greetings")!;
const cafe = findLesson("cafe")!; // words, gaps and builds

// A wrong answer: the option after the right one, or just one tile.
function wrongAnswer(exercise: Exercise): Answer {
  if (exercise.kind === "build") return [rightAnswer(exercise) as number[]].flat().slice(1);
  if (exercise.kind === "read") return 0; // reading a story cannot be wrong
  return (exercise.answer + 1) % exercise.options.length;
}

// Answer every question of a lesson. The first `wrongFirst` questions are
// answered wrong.
function playLesson(run: LessonRun, wrongFirst = 0) {
  let result;
  let wrongLeft = wrongFirst;
  let current = run;
  for (let i = 0; i < 100; i++) {
    const exercise = current.queue[0];
    const choice = wrongLeft > 0 ? wrongAnswer(exercise) : rightAnswer(exercise);
    if (wrongLeft > 0) wrongLeft--;
    result = answerRun(current, choice, alwaysFirst);
    current = result.run;
    if (result.finished) return result;
  }
  throw new Error("the lesson never ended");
}

describe("the course", () => {
  it("has Section 1 (A1) with 9 units, every name in English and Portuguese", () => {
    expect(SECTIONS[0]).toMatchObject({ name: { en: "Section 1: First steps", pt: "Seção 1: Primeiros passos" }, level: "A1" });
    expect(SECTIONS[0].units).toHaveLength(9);
    for (const section of SECTIONS) expect(section.name.en && section.name.pt && section.level).toBeTruthy();
    for (const unit of UNITS) {
      expect(unit.name.en && unit.name.pt).toBeTruthy();
      expect(unit.lessons.length).toBeGreaterThanOrEqual(4);
    }
    for (const lesson of LESSONS) {
      expect(lesson.name.en && lesson.name.pt).toBeTruthy();
      expect(lessonSize(lesson)).toBeGreaterThanOrEqual(4);
    }
  });

  it("has Sections 2 to 8, from A2 to B2", () => {
    expect(SECTIONS.map((section) => [section.name.en, section.level, section.units.length])).toEqual([
      ["Section 1: First steps", "A1", 9],
      ["Section 2: Out and about", "A2", 3],
      ["Section 3: Stories and plans", "A2+", 3],
      ["Section 4: Trips and surprises", "B1", 2],
      ["Section 5: At work", "B1", 3],
      ["Section 6: Everyday life", "B1", 14],
      ["Section 7: The wider world", "B1+", 10],
      ["Section 8: Speaking your mind", "B2", 9],
    ]);
  });

  it("numbers the units in order across the whole course, in both languages", () => {
    UNITS.forEach((unit, i) => {
      expect(unit.name.en.startsWith(`Unit ${i + 1}: `)).toBe(true);
      expect(unit.name.pt.startsWith(`Unidade ${i + 1}: `)).toBe(true);
    });
  });

  it("has every lesson id only once, and keeps every id that saved stars use", () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids[0]).toBe("greetings");
    const oldIds = ["greetings", "people", "classroom", "numbers", "colors", "family", "food", "animals", "days"];
    for (const id of [...oldIds, "university", "verbs", "feelings", "body", "clothes", "phrases"]) expect(ids).toContain(id);
  });

  it("has words in both languages, at least 4 of them (for the options), never the same twice", () => {
    for (const lesson of LESSONS) {
      const words = lesson.words ?? [];
      if (words.length === 0) continue;
      expect(words.length).toBeGreaterThanOrEqual(OPTIONS_PER_EXERCISE);
      for (const word of words) expect(word.en && word.pt).toBeTruthy();
      expect(new Set(words.map((word) => word.en)).size).toBe(words.length);
      expect(new Set(words.map((word) => word.pt)).size).toBe(words.length);
    }
  });

  it("has gaps with one gap, a translation, and wrong words that are not the answer", () => {
    for (const lesson of LESSONS) {
      for (const gap of lesson.gaps ?? []) {
        expect(gap.en.split("___")).toHaveLength(2);
        expect(gap.pt).toBeTruthy();
        expect(gap.wrong.length).toBeGreaterThanOrEqual(1);
        expect(gap.wrong).not.toContain(gap.answer);
        expect(new Set(gap.wrong).size).toBe(gap.wrong.length);
      }
    }
  });

  it("has sentences to build with a translation, and extra words that are not in the sentence", () => {
    for (const lesson of LESSONS) {
      for (const build of lesson.builds ?? []) {
        expect(build.pt).toBeTruthy();
        expect(sentenceWords(build.en).length).toBeGreaterThanOrEqual(2);
        for (const extra of build.extra) expect(sentenceWords(build.en)).not.toContain(extra);
        // Another right order uses exactly the same words.
        for (const also of build.also ?? []) expect([...sentenceWords(also)].sort()).toEqual([...sentenceWords(build.en)].sort());
      }
    }
  });

  it("gives the client the sections, units and lesson names, but not the words or sentences", () => {
    const trail = lessonTrail();
    expect(trail.sections[0]).toMatchObject({ name: { en: "Section 1: First steps" }, level: "A1" });
    const units = trail.sections[0].units;
    expect(units[0].name).toEqual({ en: "Unit 1: Hello!", pt: "Unidade 1: Olá!" });
    expect(units[0].lessons[0]).toEqual({ id: "greetings", name: { en: "Greetings", pt: "Cumprimentos" }, size: 7 });
    expect(units[0].lessons.find((lesson) => lesson.id === "cafe")?.size).toBe(lessonSize(cafe));
    expect(JSON.stringify(trail)).not.toContain("goodbye");
    expect(JSON.stringify(trail)).not.toContain("jacket");
    expect(JSON.stringify(trail)).not.toContain("___");
  });

  it("finds lessons by id, and nothing for anything else", () => {
    expect(findLesson("colors")?.name.en).toBe("Colors");
    for (const id of ["dragons", 3, null, undefined, {}]) expect(findLesson(id)).toBeUndefined();
  });

  it("counts a lesson's words, gaps and builds", () => {
    expect(lessonSize(greetings)).toBe(7);
    expect(lessonSize(cafe)).toBe(cafe.words!.length + cafe.gaps!.length + cafe.builds!.length);
  });
});

describe("opening lessons", () => {
  it("opens the first lesson, and each other one when the one before is finished", () => {
    expect(isUnlocked("greetings", {})).toBe(true);
    expect(isUnlocked("polite", {})).toBe(false);
    expect(isUnlocked("polite", { greetings: 1 })).toBe(true);
    expect(isUnlocked("phrases", { greetings: 3 })).toBe(false);
    expect(isUnlocked("dragons", { greetings: 3 })).toBe(false);
  });

  it("opens the first lesson of a unit when the last lesson of the unit before is finished", () => {
    const unit1 = UNITS[0].lessons;
    const lastOfUnit1 = unit1[unit1.length - 1].id;
    const firstOfUnit2 = UNITS[1].lessons[0].id;
    expect(isUnlocked(firstOfUnit2, {})).toBe(false);
    expect(isUnlocked(firstOfUnit2, { [lastOfUnit1]: 2 })).toBe(true);
  });

  it("keeps a finished lesson open, also when the lesson before it is new", () => {
    // Someone who finished "phrases" before "polite" was added before it.
    expect(isUnlocked("phrases", { phrases: 3 })).toBe(true);
  });

  it("keeps saved stars of every lesson", () => {
    expect(checkLessonStars({ colors: 3, family: 2, phrases: 1, cafe: 3 })).toEqual({ colors: 3, family: 2, phrases: 1, cafe: 3 });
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

describe("sentences", () => {
  it("splits a sentence into words, without the punctuation", () => {
    expect(sentenceWords("Excuse me, please.")).toEqual(["Excuse", "me", "please"]);
    expect(sentenceWords("Where is the bank?")).toEqual(["Where", "is", "the", "bank"]);
    expect(sentenceWords("a red apple")).toEqual(["a", "red", "apple"]);
  });

  it("fills a gap with the right word", () => {
    expect(filledGap({ en: "She ___ a teacher.", pt: "Ela é professora.", answer: "is", wrong: ["am"] })).toBe("She is a teacher.");
  });
});

describe("exercises", () => {
  it("shuffles without losing or changing anything", () => {
    const list = [1, 2, 3, 4, 5];
    expect(shuffled(list, Math.random).sort()).toEqual(list);
    expect(shuffled(list, alwaysFirst)).not.toBe(list);
  });

  it("offers the right word and 3 other words of the lesson", () => {
    const word = greetings.words![0];
    const exercise = makeExercise(greetings, word, "pt", Math.random);
    if (exercise.kind !== "pick") throw new Error("not a pick");
    expect(exercise.options).toHaveLength(OPTIONS_PER_EXERCISE);
    expect(exercise.options[exercise.answer]).toEqual(word);
    expect(new Set(exercise.options.map((o) => o.en)).size).toBe(OPTIONS_PER_EXERCISE);
    for (const option of exercise.options) expect(greetings.words).toContainEqual(option);
  });

  it("offers a gap's right word among its wrong words", () => {
    const gap = { en: "I ___ a student.", pt: "Eu sou aluno.", answer: "am", wrong: ["is", "are"] };
    const exercise = makeGap(gap, Math.random);
    if (exercise.kind !== "gap") throw new Error("not a gap");
    expect([...exercise.options].sort()).toEqual(["am", "are", "is"]);
    expect(exercise.options[exercise.answer]).toBe("am");
  });

  it("gives the sentence's words and the extra words as tiles", () => {
    const exercise = makeBuild({ en: "I am fine.", pt: "Eu estou bem.", extra: ["are"] }, Math.random);
    if (exercise.kind !== "build") throw new Error("not a build");
    expect([...exercise.tiles].sort()).toEqual(["I", "am", "are", "fine"]);
  });

  it("asks every word once, half showing Portuguese and half showing English", () => {
    const run = startRun(greetings, Math.random);
    expect(run).toMatchObject({ lessonId: "greetings", done: 0, total: 7, mistakes: 0 });
    const picks = run.queue.map((e) => (e.kind === "pick" ? e : undefined));
    expect(picks.map((e) => e?.word.en).sort()).toEqual(greetings.words!.map((w) => w.en).sort());
    expect(picks.map((e) => e?.show)).toEqual(["pt", "en", "pt", "en", "pt", "en", "pt"]);
  });

  it("asks the words first, then the gaps, then the sentences to build", () => {
    const run = startRun(cafe, Math.random);
    expect(run.total).toBe(lessonSize(cafe));
    const kinds = run.queue.map((e) => e.kind);
    const words = cafe.words!.length;
    const gaps = cafe.gaps!.length;
    expect(kinds).toEqual([
      ...Array(words).fill("pick"),
      ...Array(gaps).fill("gap"),
      ...Array(cafe.builds!.length).fill("build"),
    ]);
  });

  it("shows a word in one language and the options in the other, without the answer", () => {
    const run = startRun(greetings, alwaysFirst);
    const exercise = run.queue[0];
    if (exercise.kind !== "pick") throw new Error("not a pick");
    const question = questionOf(run);
    expect(question).toEqual({
      lessonId: "greetings",
      kind: "pick",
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
    const next = run.queue[1];
    if (next.kind !== "pick") throw new Error("not a pick");
    expect(second.show).toBe("en");
    expect(second.prompt).toBe(next.word.en);
    expect(second.options).toEqual(next.options.map((o) => o.pt));
  });

  it("shows a gap sentence with its translation, and a sentence to build in Portuguese", () => {
    const gap = makeGap({ en: "I ___ fine.", pt: "Eu estou bem.", answer: "am", wrong: ["is"] }, alwaysFirst);
    const gapRun: LessonRun = { lessonId: "i_am", queue: [gap], done: 0, total: 1, mistakes: 0 };
    expect(questionOf(gapRun)).toMatchObject({ kind: "gap", prompt: "I ___ fine.", hint: "Eu estou bem.", show: "en" });
    expect(questionOf(gapRun)).not.toHaveProperty("answer");

    const build = makeBuild({ en: "I am fine.", pt: "Eu estou bem.", extra: [] }, alwaysFirst);
    const buildRun: LessonRun = { lessonId: "i_am", queue: [build], done: 0, total: 1, mistakes: 0 };
    const question = questionOf(buildRun);
    expect(question).toMatchObject({ kind: "build", prompt: "Eu estou bem.", show: "pt" });
    expect([...question.options].sort()).toEqual(["I", "am", "fine"]);
    expect(JSON.stringify(question)).not.toContain("I am fine");
  });

  it("accepts only the number of one of the options", () => {
    const run = startRun(greetings, alwaysFirst);
    for (const good of [0, 1, 2, 3]) expect(isAnswer(good, run)).toBe(true);
    for (const bad of [-1, 4, 1.5, "1", null, undefined, NaN, [0]]) expect(isAnswer(bad, run)).toBe(false);
  });

  it("accepts only a list of different tile numbers to build a sentence", () => {
    const build = makeBuild({ en: "I am fine.", pt: "Eu estou bem.", extra: ["are"] }, alwaysFirst);
    const run: LessonRun = { lessonId: "i_am", queue: [build], done: 0, total: 1, mistakes: 0 };
    for (const good of [[0], [3, 1, 2], [0, 1, 2, 3]]) expect(isAnswer(good, run)).toBe(true);
    for (const bad of [[], [4], [0, 0], [-1], [1.5], ["0"], 0, "0 1", null, [0, 1, 2, 3, 0]]) expect(isAnswer(bad, run)).toBe(false);
  });

  it("checks a sentence by its words in order: the same word on two tiles is fine either way", () => {
    const tiles = ["a", "tea", "A", "and", "cake", "a"];
    const exercise: Exercise = { kind: "build", from: "", build: { en: "A tea and a cake.", pt: "", extra: [] }, tiles };
    expect(isRight(exercise, [2, 1, 3, 0, 4])).toBe(true);
    expect(isRight(exercise, [2, 1, 3, 5, 4])).toBe(true);
    expect(isRight(exercise, [2, 4, 3, 0, 1])).toBe(false); // "A cake and a tea"
    expect(isRight(exercise, [2, 1, 3, 0])).toBe(false); // not finished
    expect(isRight(exercise, rightAnswer(exercise))).toBe(true);
  });

  it("also accepts the other right orders of a sentence ('Turn the light off.')", () => {
    const tiles = ["off", "Turn", "light", "the"];
    const build = { en: "Turn off the light.", pt: "Apague a luz.", extra: [], also: ["Turn the light off."] };
    const exercise: Exercise = { kind: "build", from: "", build, tiles };
    expect(isRight(exercise, [1, 0, 3, 2])).toBe(true); // Turn off the light
    expect(isRight(exercise, [1, 3, 2, 0])).toBe(true); // Turn the light off
    expect(isRight(exercise, [1, 3, 0, 2])).toBe(false); // Turn the off light
  });
});

describe("playing a lesson", () => {
  it("moves on after a right answer and shows both languages of every option", () => {
    const run = startRun(greetings, alwaysFirst);
    const exercise = run.queue[0];
    if (exercise.kind !== "pick") throw new Error("not a pick");
    const result = answerRun(run, exercise.answer, alwaysFirst);
    expect(result).toMatchObject({
      correct: true,
      answer: exercise.answer,
      solution: exercise.word,
      stars: 3,
      finished: false,
    });
    expect(result.options).toEqual(exercise.options);
    expect(result.run).toMatchObject({ done: 1, mistakes: 0 });
    expect(result.run.queue).toHaveLength(6);
    expect(run.queue).toHaveLength(7); // the old run did not change
  });

  it("shows the whole sentence in both languages after a gap or a build", () => {
    const gap = { en: "I ___ fine.", pt: "Eu estou bem.", answer: "am", wrong: ["is"] };
    const gapRun: LessonRun = { lessonId: "i_am", queue: [makeGap(gap, alwaysFirst)], done: 0, total: 1, mistakes: 0 };
    expect(answerRun(gapRun, rightAnswer(gapRun.queue[0]), alwaysFirst)).toMatchObject({
      correct: true,
      solution: { en: "I am fine.", pt: "Eu estou bem." },
      options: [],
      finished: true,
    });

    const build = makeBuild({ en: "I am fine.", pt: "Eu estou bem.", extra: ["are"] }, alwaysFirst);
    const buildRun: LessonRun = { lessonId: "i_am", queue: [build], done: 0, total: 1, mistakes: 0 };
    expect(answerRun(buildRun, [0], alwaysFirst)).toMatchObject({
      correct: false,
      answer: -1,
      solution: { en: "I am fine.", pt: "Eu estou bem." },
      finished: false,
    });
  });

  it("brings a wrong answer back at the end of the lesson", () => {
    const run = startRun(greetings, alwaysFirst);
    const exercise = run.queue[0];
    if (exercise.kind !== "pick") throw new Error("not a pick");
    const result = answerRun(run, wrongAnswer(exercise), alwaysFirst);
    expect(result).toMatchObject({ correct: false, answer: exercise.answer, stars: 2, finished: false });
    expect(result.run).toMatchObject({ done: 0, mistakes: 1 });
    expect(result.run.queue).toHaveLength(7);
    const last = result.run.queue[6];
    if (last.kind !== "pick") throw new Error("not a pick");
    expect(last.word).toEqual(exercise.word);
    expect(last.show).toBe(exercise.show);
    expect(last.options[last.answer]).toEqual(exercise.word);
  });

  it("brings a wrongly built sentence back at the end too", () => {
    let run = startRun(cafe, alwaysFirst);
    while (run.queue[0].kind !== "build") run = answerRun(run, rightAnswer(run.queue[0]), alwaysFirst).run;
    const first = run.queue[0];
    const result = answerRun(run, wrongAnswer(first), alwaysFirst);
    expect(result.correct).toBe(false);
    const last = result.run.queue[result.run.queue.length - 1];
    expect(last.kind === "build" && first.kind === "build" && last.build).toEqual(first.kind === "build" && first.build);
  });

  it("ends when every exercise was answered right, with stars for the mistakes made", () => {
    expect(playLesson(startRun(greetings, alwaysFirst))).toMatchObject({ finished: true, stars: 3 });
    expect(playLesson(startRun(greetings, alwaysFirst), 1)).toMatchObject({ finished: true, stars: 2 });
    const two = playLesson(startRun(greetings, alwaysFirst), 2);
    expect(two).toMatchObject({ finished: true, stars: 1 });
    expect(two.run).toMatchObject({ done: 7, total: 7, mistakes: 2 });
  });

  it("can finish every lesson of the course", () => {
    for (const lesson of LESSONS) {
      expect(playLesson(startRun(lesson, Math.random))).toMatchObject({ finished: true, stars: 3 });
    }
  });

  it("never fails: after many mistakes the lesson goes on, worth 1 star", () => {
    let run = startRun(greetings, alwaysFirst);
    for (let i = 0; i < 5; i++) run = answerRun(run, wrongAnswer(run.queue[0]), alwaysFirst).run;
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

describe("stories and exercise names (for the Daily Review)", () => {
  const random = () => 0;
  const story = STORIES[0];

  it("reads a story with 'I read it' (0), which is always right and shows the title", () => {
    const run = runOf("daily:1", storyExercises(story, random));
    expect(isAnswer(0, run)).toBe(true);
    expect(isAnswer(1, run)).toBe(false);
    const result = answerRun(run, 0, random);
    expect(result).toMatchObject({ correct: true, answer: -1, solution: story.title, options: [] });
    expect(result.run.queue[0].kind).toBe("question");
  });

  it("asks a question with its options in English, and shows them in both languages after the answer", () => {
    const run = runOf("daily:1", storyExercises(story, random).slice(1));
    const exercise = run.queue[0];
    if (exercise.kind !== "question") throw new Error("not a question");
    const question = questionOf(run);
    expect(question).toMatchObject({ kind: "question", prompt: story.questions[0].en, hint: story.questions[0].pt });
    expect(question.options).toEqual(exercise.options.map((o) => o.en));
    const result = answerRun(run, exercise.answer, random);
    expect(result).toMatchObject({ correct: true, solution: story.questions[0].answer, options: exercise.options });
    const wrong = answerRun(run, (exercise.answer + 1) % exercise.options.length, random);
    expect(wrong.correct).toBe(false);
    expect(wrong.run.queue.at(-1)?.kind).toBe("question");
  });

  it("names every exercise of a lesson and makes it again from its name", () => {
    for (const lesson of LESSONS) {
      for (const key of lessonKeys(lesson)) {
        const exercise = exerciseFromKey(key, random);
        expect(exercise && exerciseKey(exercise)).toBe(key);
      }
    }
  });

  it("does not name stories, and gives nothing for names that do not exist", () => {
    expect(exerciseKey(storyExercises(story, random)[0])).toBeUndefined();
    expect(exerciseFromKey("dragons|pick|fire", random)).toBeUndefined();
    expect(exerciseFromKey(`${LESSONS[0].id}|pick|nothing`, random)).toBeUndefined();
    expect(exerciseFromKey(`${LESSONS[0].id}|dance|hello`, random)).toBeUndefined();
    expect(exerciseFromKey("broken", random)).toBeUndefined();
  });
});
