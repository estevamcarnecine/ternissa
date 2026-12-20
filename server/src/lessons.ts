// Lessons: a short, Duolingo-like trail of English lessons.
// A student stands next to the lesson board in Classroom 2 and opens their
// trail: 3 units of 5 lessons, one after another. Each lesson is a list of
// "pick the answer" exercises: a word in one language, and 4 words in the
// other language to pick from. A wrong answer comes back at the end, so the
// lesson ends when every word was answered right once.
// Stars are a score: 3 stars with no mistakes, 2 with one, 1 with more.
// A lesson never fails. Mistakes cost sleep points instead (see sleep.ts):
// at 0 the student is too tired and game.ts stops the lesson.
//
// Only rules here, no Socket.IO, so they are easy to test. game.ts keeps
// track of who is in which lesson.

import type { Term } from "./map";
import type { RandomFn } from "./names";

// ---------- The trail ----------

export interface Lesson {
  id: string;
  name: Term;
  words: Term[]; // every word is asked once (more if you get it wrong)
}

// A unit is a group of lessons with a name, shown as a banner on the trail.
export interface Unit {
  name: Term;
  lessons: Lesson[];
}

const w = (en: string, pt: string): Term => ({ en, pt });

// The order matters: lessons open one after another, also from the last
// lesson of a unit to the first lesson of the next unit.
// Lesson ids are saved with the stars, so never change an id.
export const UNITS: readonly Unit[] = [
  {
    name: { en: "Unit 1: Hello!", pt: "Unidade 1: Olá!" },
    lessons: [
      {
        id: "greetings",
        name: { en: "Greetings", pt: "Cumprimentos" },
        words: [
          w("hello", "olá"),
          w("goodbye", "tchau"),
          w("good morning", "bom dia"),
          w("thank you", "obrigado"),
          w("please", "por favor"),
          w("yes", "sim"),
          w("no", "não"),
        ],
      },
      {
        id: "people",
        name: { en: "People", pt: "Pessoas" },
        words: [w("I", "eu"), w("you", "você"), w("friend", "amigo"), w("teacher", "professor"), w("student", "aluno"), w("name", "nome")],
      },
      {
        id: "classroom",
        name: { en: "The classroom", pt: "A sala de aula" },
        words: [w("book", "livro"), w("pen", "caneta"), w("chair", "cadeira"), w("desk", "carteira"), w("door", "porta"), w("window", "janela")],
      },
      {
        id: "numbers",
        name: { en: "Numbers", pt: "Números" },
        words: [
          w("one", "um"),
          w("two", "dois"),
          w("three", "três"),
          w("four", "quatro"),
          w("five", "cinco"),
          w("six", "seis"),
          w("seven", "sete"),
          w("eight", "oito"),
          w("nine", "nove"),
          w("ten", "dez"),
        ],
      },
      {
        id: "colors",
        name: { en: "Colors", pt: "Cores" },
        words: [w("red", "vermelho"), w("blue", "azul"), w("green", "verde"), w("yellow", "amarelo"), w("black", "preto"), w("white", "branco")],
      },
    ],
  },
  {
    name: { en: "Unit 2: Every day", pt: "Unidade 2: Todo dia" },
    lessons: [
      {
        id: "family",
        name: { en: "Family", pt: "Família" },
        words: [
          w("mother", "mãe"),
          w("father", "pai"),
          w("sister", "irmã"),
          w("brother", "irmão"),
          w("baby", "bebê"),
          w("family", "família"),
        ],
      },
      {
        id: "food",
        name: { en: "Food", pt: "Comida" },
        words: [
          w("bread", "pão"),
          w("rice", "arroz"),
          w("beans", "feijão"),
          w("apple", "maçã"),
          w("water", "água"),
          w("coffee", "café"),
          w("milk", "leite"),
        ],
      },
      {
        id: "animals",
        name: { en: "Animals", pt: "Animais" },
        words: [
          w("dog", "cachorro"),
          w("cat", "gato"),
          w("bird", "pássaro"),
          w("fish", "peixe"),
          w("horse", "cavalo"),
          w("cow", "vaca"),
        ],
      },
      {
        id: "days",
        name: { en: "Days of the week", pt: "Dias da semana" },
        words: [
          w("Monday", "segunda-feira"),
          w("Tuesday", "terça-feira"),
          w("Wednesday", "quarta-feira"),
          w("Thursday", "quinta-feira"),
          w("Friday", "sexta-feira"),
          w("Saturday", "sábado"),
          w("Sunday", "domingo"),
        ],
      },
      {
        // The rooms of Ternissa University, with the same names as their signs.
        id: "university",
        name: { en: "At the university", pt: "Na universidade" },
        words: [
          w("library", "biblioteca"),
          w("cafeteria", "refeitório"),
          w("garden", "jardim"),
          w("dormitory", "dormitório"),
          w("classroom", "sala de aula"),
          w("entrance hall", "hall de entrada"),
        ],
      },
    ],
  },
  {
    name: { en: "Unit 3: Actions and feelings", pt: "Unidade 3: Ações e sentimentos" },
    lessons: [
      {
        id: "verbs",
        name: { en: "Verbs", pt: "Verbos" },
        words: [
          w("eat", "comer"),
          w("drink", "beber"),
          w("read", "ler"),
          w("write", "escrever"),
          w("sleep", "dormir"),
          w("walk", "andar"),
        ],
      },
      {
        id: "feelings",
        name: { en: "Feelings", pt: "Sentimentos" },
        words: [
          w("happy", "feliz"),
          w("sad", "triste"),
          w("tired", "cansado"),
          w("hungry", "com fome"),
          w("angry", "bravo"),
          w("sick", "doente"),
        ],
      },
      {
        id: "body",
        name: { en: "The body", pt: "O corpo" },
        words: [
          w("head", "cabeça"),
          w("hand", "mão"),
          w("eye", "olho"),
          w("mouth", "boca"),
          w("foot", "pé"),
          w("arm", "braço"),
        ],
      },
      {
        id: "clothes",
        name: { en: "Clothes", pt: "Roupas" },
        words: [
          w("shirt", "camisa"),
          w("pants", "calça"),
          w("shoes", "sapatos"),
          w("hat", "chapéu"),
          w("dress", "vestido"),
          w("jacket", "jaqueta"),
        ],
      },
      {
        id: "phrases",
        name: { en: "Phrases", pt: "Frases" },
        words: [
          w("How are you?", "Como você está?"),
          w("I'm fine", "Estou bem"),
          w("What's your name?", "Qual é o seu nome?"),
          w("My name is…", "Meu nome é…"),
          w("Nice to meet you", "Prazer em conhecer você"),
          w("See you later", "Até mais"),
        ],
      },
    ],
  },
];

// Every lesson of every unit, in trail order.
export const LESSONS: readonly Lesson[] = UNITS.flatMap((unit) => unit.lessons);

export const OPTIONS_PER_EXERCISE = 4; // the right word and 3 wrong ones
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

// The first lesson is always open. Every other one opens when the lesson
// before it was finished.
export function isUnlocked(lessonId: string, stars: LessonStars): boolean {
  const index = LESSONS.findIndex((lesson) => lesson.id === lessonId);
  if (index < 0) return false;
  return index === 0 || stars[LESSONS[index - 1].id] !== undefined;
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

// ---------- One lesson being played ----------

// One exercise: the word is shown in one language ("show"), and the student
// picks it among the options in the other language.
export interface Exercise {
  word: Term;
  show: "en" | "pt";
  options: Term[]; // the right word is one of them
  answer: number; // which option is right
}

export interface LessonRun {
  lessonId: string;
  queue: Exercise[]; // what is still to be answered; the first one is asked now
  done: number; // words answered right
  total: number; // words in the lesson
  mistakes: number;
}

// What the student's screen gets: the question and the options in ONE
// language, and never which option is right.
export interface LessonQuestion {
  lessonId: string;
  prompt: string;
  show: "en" | "pt";
  options: string[];
  done: number;
  total: number;
  stars: Stars; // the stars they would get now (3, 2 or 1)
}

// The result of one answer. Now the student may see everything: the right
// option, and every word in both languages.
export interface AnswerResult {
  correct: boolean;
  answer: number;
  word: Term;
  options: Term[];
  run: LessonRun; // the lesson after this answer
  finished: boolean; // true when the last word was answered right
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
    lesson.words.filter((other) => other.en !== word.en),
    random,
  ).slice(0, OPTIONS_PER_EXERCISE - 1);
  const options = shuffled([word, ...others], random);
  return { word, show, options, answer: options.indexOf(word) };
}

// Start a lesson: every word once, in a random order. Half the questions
// show the Portuguese (pick the English), half show the English (pick the
// Portuguese).
export function startRun(lesson: Lesson, random: RandomFn): LessonRun {
  const queue = shuffled(lesson.words, random).map((word, i) =>
    makeExercise(lesson, word, i % 2 === 0 ? "pt" : "en", random),
  );
  return { lessonId: lesson.id, queue, done: 0, total: lesson.words.length, mistakes: 0 };
}

// The question being asked now, as the student's screen sees it.
export function questionOf(run: LessonRun): LessonQuestion {
  const exercise = run.queue[0];
  const other = exercise.show === "pt" ? "en" : "pt";
  return {
    lessonId: run.lessonId,
    prompt: exercise.word[exercise.show],
    show: exercise.show,
    options: exercise.options.map((option) => option[other]),
    done: run.done,
    total: run.total,
    stars: starsFor(run.mistakes),
  };
}

// Never trust the client: a choice must be the number of one of the options.
export function isChoice(input: unknown, run: LessonRun): input is number {
  return Number.isInteger(input) && (input as number) >= 0 && (input as number) < run.queue[0].options.length;
}

// Check an answer. Right: the word is done. Wrong: the word comes back at
// the end of the lesson, with its options in a new order.
export function answerRun(run: LessonRun, choice: number, random: RandomFn): AnswerResult {
  const [exercise, ...rest] = run.queue;
  const correct = choice === exercise.answer;
  const lesson = findLesson(run.lessonId)!;
  const mistakes = run.mistakes + (correct ? 0 : 1);
  const queue = correct ? rest : [...rest, makeExercise(lesson, exercise.word, exercise.show, random)];
  const next: LessonRun = {
    ...run,
    queue,
    done: run.done + (correct ? 1 : 0),
    mistakes,
  };
  const finished = queue.length === 0;
  return {
    correct,
    answer: exercise.answer,
    word: { ...exercise.word },
    options: exercise.options.map((option) => ({ ...option })),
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

// What the client needs to draw the trail (the words stay on the server).
export function lessonTrail() {
  return {
    units: UNITS.map((unit) => ({
      name: unit.name,
      lessons: unit.lessons.map((lesson) => ({ id: lesson.id, name: lesson.name, size: lesson.words.length })),
    })),
  };
}
