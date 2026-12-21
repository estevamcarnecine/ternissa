// Lessons: the trail of English lessons, like a language-learning app.
// A student stands next to the lesson board in Classroom 2 and opens their
// trail: sections (with their level, like A1), units and lessons, one after
// another. The course itself (every word and sentence) is in course.ts.
//
// A lesson is a list of exercises of three kinds:
//   pick   a word in one language; pick it among 4 words in the other language
//   gap    a sentence with a gap; pick the word that completes it
//   build  a Portuguese sentence; tap the English words in the right order
// The stories of the Daily Review (see review.ts) add two more:
//   read      read a short story (nothing to get wrong)
//   question  a question about the story; pick the right answer
// A wrong answer comes back at the end, so the lesson ends when every
// exercise was answered right once.
// Stars are a score: 3 stars with no mistakes, 2 with one, 1 with more.
// A lesson never fails. Mistakes cost sleep points instead (see sleep.ts):
// at 0 the student is too tired and game.ts stops the lesson.
//
// Only rules here, no Socket.IO, so they are easy to test. game.ts keeps
// track of who is in which lesson.

import { SECTIONS } from "./course";
import type { Term } from "./map";
import type { RandomFn } from "./names";
import type { Story, StoryQuestion } from "./stories";

// ---------- The trail ----------

// A sentence with a gap ("___") and the word that goes there.
export interface Gap {
  en: string; // "She ___ a teacher."
  pt: string; // the whole sentence in Portuguese: "Ela é professora."
  answer: string; // "is"
  wrong: string[]; // ["am", "are"]
}

// A sentence to build from English words. The extra words do not belong in it.
// Some sentences can be said in another order with the same words ("Turn
// off the light." / "Turn the light off."): those orders are right too.
export interface Build {
  en: string; // "I am a student."
  pt: string; // "Eu sou aluno."
  extra: string[];
  also?: string[]; // other right orders of the same words
}

export interface Lesson {
  id: string;
  name: Term;
  words?: Term[]; // every word is asked once (more if you get it wrong)
  gaps?: Gap[];
  builds?: Build[];
}

// A unit is a group of lessons with a name, shown as a banner on the trail.
export interface Unit {
  name: Term;
  lessons: Lesson[];
}

// A section is a big step of the course, with its level (A1, A2, B1, B2).
export interface Section {
  name: Term;
  level: string;
  units: Unit[];
}

export { SECTIONS };

// Every unit and every lesson, in trail order. The order matters: lessons
// open one after another, also across units and sections.
export const UNITS: readonly Unit[] = SECTIONS.flatMap((section) => section.units);
export const LESSONS: readonly Lesson[] = UNITS.flatMap((unit) => unit.lessons);

export const OPTIONS_PER_EXERCISE = 4; // in a "pick": the right word and 3 wrong ones
export const LESSON_XP = 10; // XP for every finished lesson (also when you play it again)
export const LESSON_RANGE = 1; // stand right next to the board to start a lesson
export const GOLD_PER_STAR = 5; // gold for every finished lesson: 5, 10 or 15 (also when you play it again)

// The gold a finished lesson pays.
export function goldFor(stars: Stars): number {
  return stars * GOLD_PER_STAR;
}

export type Stars = 1 | 2 | 3;
// The best stars for each lesson finished at least once. No entry: not finished yet.
export type LessonStars = Record<string, Stars>;

export function findLesson(id: unknown): Lesson | undefined {
  return typeof id === "string" ? LESSONS.find((lesson) => lesson.id === id) : undefined;
}

// How many exercises a lesson has.
export function lessonSize(lesson: Lesson): number {
  return (lesson.words?.length ?? 0) + (lesson.gaps?.length ?? 0) + (lesson.builds?.length ?? 0);
}

// The first lesson is always open. Every other one opens when the lesson
// before it was finished. A lesson you finished once stays open (also when
// new lessons were added before it).
export function isUnlocked(lessonId: string, stars: LessonStars): boolean {
  const index = LESSONS.findIndex((lesson) => lesson.id === lessonId);
  if (index < 0) return false;
  return index === 0 || stars[lessonId] !== undefined || stars[LESSONS[index - 1].id] !== undefined;
}

// The stars for finishing with this many mistakes: 3 with none, 2 with one,
// 1 with two or more.
export function starsFor(mistakes: number): Stars {
  return mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
}

// Keep the best stars: playing again never takes stars away.
export function withStars(stars: LessonStars, lessonId: string, earned: Stars): LessonStars {
  const best = Math.max(stars[lessonId] ?? 0, earned) as Stars;
  return { ...stars, [lessonId]: best };
}

// ---------- Sentences ----------

// The words of a sentence, without the punctuation at their ends:
// "Excuse me, please." → ["Excuse", "me", "please"]
export function sentenceWords(sentence: string): string[] {
  return sentence
    .split(" ")
    .map((word) => word.replace(/[.,!?]+$/, ""))
    .filter((word) => word !== "");
}

// The gap sentence with the right word in it: "She is a teacher."
export function filledGap(gap: Gap): string {
  return gap.en.replace("___", gap.answer);
}

// ---------- One lesson being played ----------

// Every exercise knows the lesson it comes from ("from": a lesson id, or a
// story id), so a wrong answer can be remembered for the Daily Review.
export type Exercise =
  // The word is shown in one language ("show"); pick it among the options in the other.
  | { kind: "pick"; from: string; word: Term; show: "en" | "pt"; options: Term[]; answer: number }
  // The sentence with a gap; pick the word that completes it.
  | { kind: "gap"; from: string; gap: Gap; options: string[]; answer: number }
  // The Portuguese sentence; tap the tiles (English words) in the right order.
  | { kind: "build"; from: string; build: Build; tiles: string[] }
  // A story to read.
  | { kind: "read"; from: string; story: Story }
  // A question about the story; pick the right answer.
  | { kind: "question"; from: string; question: StoryQuestion; options: Term[]; answer: number };

// A student's answer: the number of an option (pick and gap), or the
// numbers of the tiles in the order they were tapped (build).
export type Answer = number | number[];

export interface LessonRun {
  lessonId: string;
  queue: Exercise[]; // what is still to be answered; the first one is asked now
  done: number; // exercises answered right
  total: number; // exercises in the lesson
  mistakes: number;
}

// What the student's screen gets: the question, and never the answer.
export interface LessonQuestion {
  lessonId: string;
  kind: Exercise["kind"];
  prompt: string; // pick: the word; gap: the sentence with "___"; build: the Portuguese sentence;
  //                  read: the story's title; question: the question
  hint?: string; // gap: the whole sentence in Portuguese; read and question: the Portuguese
  lines?: Term[]; // read: the story, every line in English and Portuguese
  show: "en" | "pt"; // the language of the prompt
  options: string[]; // pick and gap: the options; build: the tiles
  done: number;
  total: number;
  stars: Stars; // the stars they would get now (3, 2 or 1)
}

// The result of one answer. Now the student may see everything.
export interface AnswerResult {
  correct: boolean;
  answer: number; // pick, gap and question: the right option; build and read: -1
  solution: Term; // pick: the word; gap and build: the whole sentence; question: the right answer
  options: Term[]; // pick and question: every option in both languages; the others: none
  run: LessonRun; // the lesson after this answer
  finished: boolean; // true when the last exercise was answered right
  stars: Stars; // the stars after this answer (earned, when finished)
}

// A copy of the list in a random order.
export function shuffled<T>(list: readonly T[], random: RandomFn): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// The word, plus 3 other words of the same lesson, in a random order.
export function makeExercise(lesson: Lesson, word: Term, show: "en" | "pt", random: RandomFn): Exercise {
  const others = shuffled(
    (lesson.words ?? []).filter((other) => other.en !== word.en),
    random,
  ).slice(0, OPTIONS_PER_EXERCISE - 1);
  const options = shuffled([word, ...others], random);
  return { kind: "pick", from: lesson.id, word, show, options, answer: options.indexOf(word) };
}

// The right word and the wrong ones, in a random order.
export function makeGap(gap: Gap, random: RandomFn, from = ""): Exercise {
  const options = shuffled([gap.answer, ...gap.wrong], random);
  return { kind: "gap", from, gap, options, answer: options.indexOf(gap.answer) };
}

// The sentence's words and the extra words, in a random order.
export function makeBuild(build: Build, random: RandomFn, from = ""): Exercise {
  return { kind: "build", from, build, tiles: shuffled([...sentenceWords(build.en), ...build.extra], random) };
}

// A question about a story: the right answer and the wrong ones, in a random order.
export function makeQuestion(question: StoryQuestion, random: RandomFn, from = ""): Exercise {
  const options = shuffled([question.answer, ...question.wrong], random);
  return { kind: "question", from, question, options, answer: options.indexOf(question.answer) };
}

// A story to read, then its questions.
export function storyExercises(story: Story, random: RandomFn): Exercise[] {
  return [{ kind: "read", from: story.id, story }, ...story.questions.map((q) => makeQuestion(q, random, story.id))];
}

// The name of an exercise, to remember it when it was answered wrong:
// its lesson, its kind and its English. Stories are not remembered.
export function exerciseKey(exercise: Exercise): string | undefined {
  if (exercise.kind === "pick") return `${exercise.from}|pick|${exercise.word.en}`;
  if (exercise.kind === "gap") return `${exercise.from}|gap|${exercise.gap.en}`;
  if (exercise.kind === "build") return `${exercise.from}|build|${exercise.build.en}`;
  return undefined;
}

// The exercise with this name, made again (for the Daily Review), or
// undefined when that lesson or exercise no longer exists.
export function exerciseFromKey(key: string, random: RandomFn): Exercise | undefined {
  const [lessonId, kind, en] = key.split("|");
  const lesson = findLesson(lessonId);
  if (!lesson || en === undefined) return undefined;
  if (kind === "pick") {
    const word = lesson.words?.find((w) => w.en === en);
    return word ? makeExercise(lesson, word, random() < 0.5 ? "pt" : "en", random) : undefined;
  }
  if (kind === "gap") {
    const gap = lesson.gaps?.find((g) => g.en === en);
    return gap ? makeGap(gap, random, lesson.id) : undefined;
  }
  if (kind === "build") {
    const build = lesson.builds?.find((b) => b.en === en);
    return build ? makeBuild(build, random, lesson.id) : undefined;
  }
  return undefined;
}

// Every exercise of a lesson, as names (see exerciseKey).
export function lessonKeys(lesson: Lesson): string[] {
  return [
    ...(lesson.words ?? []).map((w) => `${lesson.id}|pick|${w.en}`),
    ...(lesson.gaps ?? []).map((g) => `${lesson.id}|gap|${g.en}`),
    ...(lesson.builds ?? []).map((b) => `${lesson.id}|build|${b.en}`),
  ];
}

// The same exercise again, with its options or tiles in a new order.
function remake(exercise: Exercise, random: RandomFn): Exercise {
  if (exercise.kind === "pick") {
    const lesson = findLesson(exercise.from);
    return lesson ? makeExercise(lesson, exercise.word, exercise.show, random) : exercise;
  }
  if (exercise.kind === "gap") return makeGap(exercise.gap, random, exercise.from);
  if (exercise.kind === "build") return makeBuild(exercise.build, random, exercise.from);
  if (exercise.kind === "question") return makeQuestion(exercise.question, random, exercise.from);
  return exercise;
}

// Start a lesson: first its words (half show the Portuguese, half the
// English), then its gaps, then its builds, each group in a random order.
export function startRun(lesson: Lesson, random: RandomFn): LessonRun {
  const queue = [
    ...shuffled(lesson.words ?? [], random).map((word, i) => makeExercise(lesson, word, i % 2 === 0 ? "pt" : "en", random)),
    ...shuffled(lesson.gaps ?? [], random).map((gap) => makeGap(gap, random, lesson.id)),
    ...shuffled(lesson.builds ?? [], random).map((build) => makeBuild(build, random, lesson.id)),
  ];
  return runOf(lesson.id, queue);
}

// A new run of these exercises.
export function runOf(lessonId: string, queue: Exercise[]): LessonRun {
  return { lessonId, queue, done: 0, total: queue.length, mistakes: 0 };
}

// The question being asked now, as the student's screen sees it.
export function questionOf(run: LessonRun): LessonQuestion {
  const exercise = run.queue[0];
  const base = { lessonId: run.lessonId, done: run.done, total: run.total, stars: starsFor(run.mistakes) };
  if (exercise.kind === "pick") {
    const other = exercise.show === "pt" ? "en" : "pt";
    return {
      ...base,
      kind: "pick",
      prompt: exercise.word[exercise.show],
      show: exercise.show,
      options: exercise.options.map((option) => option[other]),
    };
  }
  if (exercise.kind === "gap") {
    return { ...base, kind: "gap", prompt: exercise.gap.en, hint: exercise.gap.pt, show: "en", options: [...exercise.options] };
  }
  if (exercise.kind === "read") {
    const { title, lines } = exercise.story;
    return { ...base, kind: "read", prompt: title.en, hint: title.pt, lines: lines.map((l) => ({ ...l })), show: "en", options: [] };
  }
  if (exercise.kind === "question") {
    const { en, pt } = exercise.question;
    return { ...base, kind: "question", prompt: en, hint: pt, show: "en", options: exercise.options.map((o) => o.en) };
  }
  return { ...base, kind: "build", prompt: exercise.build.pt, show: "pt", options: [...exercise.tiles] };
}

// Never trust the client. A pick, gap or question answer must be the number
// of one of the options. A build answer must be a list of tile numbers, each
// tile at most once. Reading a story is answered with 0 ("I read it").
export function isAnswer(input: unknown, run: LessonRun): input is Answer {
  const exercise = run.queue[0];
  if (exercise.kind === "read") return input === 0;
  if (exercise.kind !== "build") {
    return Number.isInteger(input) && (input as number) >= 0 && (input as number) < exercise.options.length;
  }
  if (!Array.isArray(input) || input.length === 0 || input.length > exercise.tiles.length) return false;
  const tiles = input as unknown[];
  return (
    tiles.every((tile) => Number.isInteger(tile) && (tile as number) >= 0 && (tile as number) < exercise.tiles.length) &&
    new Set(tiles).size === tiles.length
  );
}

// Is this answer right? A build is right when the tapped tiles make the
// sentence's words, in order (two tiles with the same word are both fine),
// or the words of one of its other right orders.
export function isRight(exercise: Exercise, answer: Answer): boolean {
  if (exercise.kind === "read") return answer === 0;
  if (exercise.kind !== "build") return answer === exercise.answer;
  if (!Array.isArray(answer)) return false;
  const built = answer.map((tile) => exercise.tiles[tile]);
  return [exercise.build.en, ...(exercise.build.also ?? [])].some((sentence) => {
    const words = sentenceWords(sentence);
    return built.length === words.length && built.every((word, i) => word === words[i]);
  });
}

// The right answer to an exercise (the tile numbers, for a build).
export function rightAnswer(exercise: Exercise): Answer {
  if (exercise.kind === "read") return 0;
  if (exercise.kind !== "build") return exercise.answer;
  const used = new Set<number>();
  return sentenceWords(exercise.build.en).map((word) => {
    const tile = exercise.tiles.findIndex((tile, i) => tile === word && !used.has(i));
    used.add(tile);
    return tile;
  });
}

// What the student sees after answering: the whole sentence or word, in
// both languages.
function solutionOf(exercise: Exercise): Term {
  if (exercise.kind === "pick") return { ...exercise.word };
  if (exercise.kind === "gap") return { en: filledGap(exercise.gap), pt: exercise.gap.pt };
  if (exercise.kind === "read") return { ...exercise.story.title };
  if (exercise.kind === "question") return { ...exercise.question.answer };
  return { en: exercise.build.en, pt: exercise.build.pt };
}

// Check an answer. Right: the exercise is done. Wrong: it comes back at
// the end of the lesson, with its options or tiles in a new order.
export function answerRun(run: LessonRun, choice: Answer, random: RandomFn): AnswerResult {
  const [exercise, ...rest] = run.queue;
  const correct = isRight(exercise, choice);
  const mistakes = run.mistakes + (correct ? 0 : 1);
  const queue = correct ? rest : [...rest, remake(exercise, random)];
  const next: LessonRun = {
    ...run,
    queue,
    done: run.done + (correct ? 1 : 0),
    mistakes,
  };
  const finished = queue.length === 0;
  return {
    correct,
    answer: exercise.kind === "build" || exercise.kind === "read" ? -1 : exercise.answer,
    solution: solutionOf(exercise),
    options: exercise.kind === "pick" || exercise.kind === "question" ? exercise.options.map((option) => ({ ...option })) : [],
    run: next,
    finished,
    stars: starsFor(mistakes),
  };
}

// ---------- Checking saved data ----------

// Never trust saved data blindly: keep only lessons that exist, with 1 to 3 stars.
export function checkLessonStars(input: unknown): LessonStars {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return {};
  const stars: LessonStars = {};
  for (const lesson of LESSONS) {
    if (!Object.hasOwn(input, lesson.id)) continue; // only the save's own fields
    const value = (input as Record<string, unknown>)[lesson.id];
    if (value === 1 || value === 2 || value === 3) stars[lesson.id] = value;
  }
  return stars;
}

export const MAX_XP = 1_000_000_000;

// XP is a whole number from 0 up; anything else starts again at 0.
export function checkXp(input: unknown): number {
  return Number.isInteger(input) && (input as number) >= 0 && (input as number) <= MAX_XP ? (input as number) : 0;
}

// What the client needs to draw the trail (the words and sentences stay on the server).
export function lessonTrail() {
  return {
    sections: SECTIONS.map((section) => ({
      name: section.name,
      level: section.level,
      units: section.units.map((unit) => ({
        name: unit.name,
        lessons: unit.lessons.map((lesson) => ({ id: lesson.id, name: lesson.name, size: lessonSize(lesson) })),
      })),
    })),
  };
}
