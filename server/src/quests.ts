// Quests: small English missions the university staff give.
// Say "hi" near an NPC to start (or continue) their quest. Most steps are
// questions you answer in the chat; some ask you to take something to
// another NPC. This file only holds the rules, so it is easy to test.
// game.ts keeps track of who is talking to whom.

import type { Term } from "./map";
import { NPCS, findNpc } from "./npcs";
import { isGoodbye, isGreeting, matchesAny } from "./english";

// ---------- What a quest is made of ----------

// A question: the NPC asks, you answer with a sentence.
export interface AnswerStep {
  kind: "answer";
  ask: Term;
  accepts: RegExp[]; // correct answers, checked after normalize (english.ts)
  example: Term; // shown as a hint after a wrong answer
}

// An errand: take something to another NPC and say hi to them.
export interface DeliverStep {
  kind: "deliver";
  to: string; // the NPC to go to
  say: Term; // what the quest giver says when sending you
  todo: Term; // shown in the quest list
  thanks: (name: string) => Term; // what the other NPC says when you arrive
}

export type QuestStep = AnswerStep | DeliverStep;

export interface Quest {
  id: string;
  name: Term;
  giver: string; // the NPC who gives it
  where: Term; // where to find the giver
  intro: (name: string) => Term[]; // said when the quest starts
  steps: QuestStep[];
  finish: Term[]; // said when the last step is done
}

// For each quest: the step you are on, or "done". No entry: not started.
export type QuestProgress = Record<string, number | "done">;

// ---------- The quests ----------

const FEELING = "(very |really |so )?(fine|good|great|well|ok|okay|alright|all right|happy|tired|sad|not bad|so so)";
const NUMBER_WORD =
  "(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|" +
  "seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)" +
  "( (one|two|three|four|five|six|seven|eight|nine))?";
const AGE = `(\\d{1,3}|${NUMBER_WORD})`;

// "How do you say X in English?" with one or more right words.
function word(pt: string, en: string, accepts: string): AnswerStep {
  return {
    kind: "answer",
    ask: { en: `How do you say "${pt}" in English?`, pt: `Como se diz "${pt}" em inglês?` },
    accepts: [new RegExp(`^(it is )?(a |an |the )?(${accepts})$`)],
    example: { en: en, pt: pt },
  };
}

// Polite ways to order: "I'd like a sandwich, please", "Can I have a soup?"...
const ORDER = "(please )?(i would like|i want|i will have|can i have|could i have|may i have)( a| an| some)?";
const PLEASE = "( please)?";

export const QUESTS: readonly Quest[] = [
  {
    id: "first-class",
    name: { en: "First Class", pt: "Primeira aula" },
    giver: "teacher-nilo",
    where: { en: "Classroom 1", pt: "Sala de aula 1" },
    intro: (name) => [
      { en: `Hello, ${name}! Welcome to your first class.`, pt: `Olá, ${name}! Bem-vindo à sua primeira aula.` },
    ],
    steps: [
      {
        kind: "answer",
        ask: { en: "How are you?", pt: "Como você está?" },
        accepts: [
          new RegExp(`^(i am )?${FEELING}( thank you| thanks)?( and you)?$`),
          new RegExp(`^(thank you|thanks) i am ${FEELING}( and you)?$`),
        ],
        example: { en: "I'm fine, thank you.", pt: "Estou bem, obrigado." },
      },
      {
        kind: "answer",
        ask: { en: "What's your name?", pt: "Qual é o seu nome?" },
        accepts: [/^(my name is|i am|call me) [a-z]+( [a-z]+)*$/],
        example: { en: "My name is Ana.", pt: "Meu nome é Ana." },
      },
      {
        kind: "answer",
        ask: { en: "Where are you from?", pt: "De onde você é?" },
        accepts: [/^(i am |i come )?from [a-z]+( [a-z]+)*$/],
        example: { en: "I'm from Brazil.", pt: "Eu sou do Brasil." },
      },
      {
        kind: "answer",
        ask: { en: "How old are you?", pt: "Quantos anos você tem?" },
        accepts: [new RegExp(`^(i am )?${AGE}( years old| years)?$`)],
        example: { en: "I'm 20 years old.", pt: "Eu tenho 20 anos." },
      },
      {
        kind: "answer",
        ask: { en: "What do you like to do?", pt: "O que você gosta de fazer?" },
        accepts: [/^i (really )?(like|love|enjoy) [a-z]+( [a-z]+)*$/],
        example: { en: "I like to play games.", pt: "Eu gosto de jogar." },
      },
    ],
    finish: [{ en: "Well done! You finished the lesson.", pt: "Parabéns! Você terminou a lição." }],
  },
  {
    id: "library-words",
    name: { en: "Words in the Library", pt: "Palavras na biblioteca" },
    giver: "librarian-ivy",
    where: { en: "Library", pt: "Biblioteca" },
    intro: (name) => [
      { en: `Hi, ${name}! Can you help me with some words?`, pt: `Oi, ${name}! Pode me ajudar com algumas palavras?` },
    ],
    steps: [
      word("livro", "book", "book"),
      word("mesa", "table", "table|desk"),
      word("cadeira", "chair", "chair"),
      word("janela", "window", "window"),
      word("porta", "door", "door"),
      {
        kind: "deliver",
        to: "teacher-nilo",
        say: {
          en: "Thank you! Please take this book to Teacher Nilo in Classroom 1.",
          pt: "Obrigada! Por favor, leve este livro para o Professor Nilo na Sala de aula 1.",
        },
        todo: {
          en: "Take the book to Teacher Nilo and say hi",
          pt: "Leve o livro para o Professor Nilo e diga oi",
        },
        thanks: (name) => ({ en: `Oh, my book! Thank you, ${name}.`, pt: `Ah, meu livro! Obrigado, ${name}.` }),
      },
    ],
    finish: [],
  },
  {
    id: "lunch-time",
    name: { en: "Lunch Time", pt: "Hora do almoço" },
    giver: "cook-bruno",
    where: { en: "Cafeteria", pt: "Refeitório" },
    intro: (name) => [
      { en: `Hello, ${name}! Welcome to the cafeteria.`, pt: `Olá, ${name}! Bem-vindo ao refeitório.` },
      {
        en: "Today we have sandwiches, salad, soup and pizza.",
        pt: "Hoje temos sanduíches, salada, sopa e pizza.",
      },
    ],
    steps: [
      {
        kind: "answer",
        ask: { en: "What would you like to eat?", pt: "O que você gostaria de comer?" },
        accepts: [new RegExp(`^${ORDER} (sandwich|salad|soup|pizza)${PLEASE}$`)],
        example: { en: "I'd like a sandwich, please.", pt: "Eu gostaria de um sanduíche, por favor." },
      },
      {
        kind: "answer",
        ask: { en: "Anything to drink?", pt: "Algo para beber?" },
        accepts: [
          new RegExp(`^(yes )?${ORDER} (juice|orange juice|water|coffee|tea|milk|soda)${PLEASE}$`),
          /^no( thank you| thanks)?$/,
        ],
        example: { en: "I'd like a juice, please.", pt: "Eu gostaria de um suco, por favor." },
      },
    ],
    finish: [{ en: "Here you are. Enjoy your meal!", pt: "Aqui está. Bom apetite!" }],
  },
];

export function findQuest(id: string): Quest | undefined {
  return QUESTS.find((quest) => quest.id === id);
}

// ---------- Talking ----------

// A talk going on between a student and an NPC.
export interface Conversation {
  npcId: string;
  step: number; // the question the student is answering
  replay: boolean; // practicing a quest already done: progress does not change
}

export interface NpcReply {
  conversation: Conversation | undefined; // undefined: the talk is over
  progress: QuestProgress;
  lines: Term[]; // what the NPC says
  completed?: string; // the id of a quest finished just now
  mistake?: true; // the student's answer was wrong (it costs sleep points, see game.ts)
}

const PRAISE: readonly Term[] = [
  { en: "Great!", pt: "Ótimo!" },
  { en: "Very good!", pt: "Muito bem!" },
  { en: "Excellent!", pt: "Excelente!" },
];

function completedLine(quest: Quest): Term {
  return { en: `Quest complete: ${quest.name.en}!`, pt: `Missão concluída: ${quest.name.pt}!` };
}

// The student said `text` to the NPC `npcId`. `conversation` is their talk
// with this NPC, if one is going on. Returns undefined when the NPC does not
// react at all.
export function npcReply(
  npcId: string,
  conversation: Conversation | undefined,
  progress: QuestProgress,
  text: string,
  playerName: string,
): NpcReply | undefined {
  const npc = findNpc(npcId);
  const quest = npc && findQuest(npc.questId);
  if (!npc || !quest) return undefined;

  if (!conversation) {
    if (!isGreeting(text)) return undefined;
    return greet(npcId, quest, progress, playerName);
  }

  if (isGoodbye(text)) {
    return { conversation: undefined, progress, lines: [{ en: "Goodbye! Come back anytime.", pt: "Tchau! Volte quando quiser." }] };
  }

  const step = quest.steps[conversation.step];
  if (step?.kind !== "answer") return { conversation: undefined, progress, lines: [] };
  if (!matchesAny(step.accepts, text)) {
    return {
      conversation,
      progress,
      mistake: true,
      lines: [{ en: `Not quite. Try: ${step.example.en}`, pt: `Quase! Tente: "${step.example.en}" (${step.example.pt})` }],
    };
  }
  return advance(quest, conversation, progress, [PRAISE[conversation.step % PRAISE.length]]);
}

// Someone said hi. First, are they bringing something to this NPC?
// Otherwise start, continue or practice this NPC's own quest.
function greet(npcId: string, quest: Quest, progress: QuestProgress, name: string): NpcReply {
  for (const other of QUESTS) {
    const at = progress[other.id];
    const step = typeof at === "number" ? other.steps[at] : undefined;
    if (step?.kind === "deliver" && step.to === npcId) {
      const next = (at as number) + 1;
      const done = next >= other.steps.length;
      const lines = [step.thanks(name), ...(done ? [...other.finish, completedLine(other)] : [])];
      return {
        conversation: undefined,
        progress: { ...progress, [other.id]: done ? "done" : next },
        lines,
        completed: done ? other.id : undefined,
      };
    }
  }

  const at = progress[quest.id];
  if (at === undefined) {
    return {
      conversation: { npcId, step: 0, replay: false },
      progress: { ...progress, [quest.id]: 0 },
      lines: [...quest.intro(name), askLine(quest, 0)],
    };
  }
  if (at === "done") {
    return {
      conversation: { npcId, step: 0, replay: true },
      progress,
      lines: [{ en: `Nice to see you again, ${name}! Let's practice.`, pt: `Que bom te ver de novo, ${name}! Vamos praticar.` }, askLine(quest, 0)],
    };
  }
  const step = quest.steps[at];
  if (step.kind === "deliver") return { conversation: undefined, progress, lines: [step.say] }; // a reminder
  return {
    conversation: { npcId, step: at, replay: false },
    progress,
    lines: [{ en: `Welcome back, ${name}! Let's continue.`, pt: `Bem-vindo de volta, ${name}! Vamos continuar.` }, askLine(quest, at)],
  };
}

function askLine(quest: Quest, step: number): Term {
  const s = quest.steps[step];
  return s.kind === "answer" ? s.ask : s.say;
}

// A right answer: go to the next step, or finish.
function advance(quest: Quest, conversation: Conversation, progress: QuestProgress, lines: Term[]): NpcReply {
  const next = conversation.step + 1;
  const save = (value: number | "done") => (conversation.replay ? progress : { ...progress, [quest.id]: value });

  if (next >= quest.steps.length) {
    const finish = conversation.replay
      ? [{ en: "Well done! Thanks for practicing.", pt: "Muito bem! Obrigado por praticar." }]
      : [...quest.finish, completedLine(quest)];
    return { conversation: undefined, progress: save("done"), lines: [...lines, ...finish], completed: conversation.replay ? undefined : quest.id };
  }

  const step = quest.steps[next];
  if (step.kind === "deliver") {
    // When practicing again, there is no errand: the practice ends here.
    if (conversation.replay) {
      return { conversation: undefined, progress, lines: [...lines, { en: "Well done! Thanks for practicing.", pt: "Muito bem! Obrigado por praticar." }] };
    }
    return { conversation: undefined, progress: save(next), lines: [...lines, step.say] };
  }
  return { conversation: { ...conversation, step: next }, progress: save(next), lines: [...lines, step.ask] };
}

// ---------- Checking saved progress ----------

// Never trust saved data blindly: keep only quests that exist, with a step
// that exists.
export function checkProgress(input: unknown): QuestProgress {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return {};
  const progress: QuestProgress = {};
  for (const quest of QUESTS) {
    if (!Object.hasOwn(input, quest.id)) continue; // only the save's own fields
    const value = (input as Record<string, unknown>)[quest.id];
    if (value === "done") progress[quest.id] = "done";
    else if (Number.isInteger(value) && (value as number) >= 0 && (value as number) < quest.steps.length) {
      progress[quest.id] = value as number;
    }
  }
  return progress;
}

// What the client needs to show the quest list.
export function questList() {
  return QUESTS.map((quest) => ({
    id: quest.id,
    name: quest.name,
    giver: NPCS.find((npc) => npc.id === quest.giver)?.name ?? quest.name,
    where: quest.where,
    // For each step: what to do, shown in the list (errands only).
    todos: quest.steps.map((step) => (step.kind === "deliver" ? step.todo : null)),
  }));
}
