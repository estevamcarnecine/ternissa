import { describe, expect, it } from "vitest";
import { NPCS } from "./npcs";
import { QUESTS, checkProgress, npcReply, questList, type Conversation, type QuestProgress } from "./quests";

const NAME = "Ana";

// Say each line to an NPC in turn, the way game.ts does: keep the talk and
// the progress from one answer to the next. Returns the last reply and all
// the English lines said.
function chat(npcId: string, lines: string[], start: QuestProgress = {}) {
  let conversation: Conversation | undefined;
  let progress = start;
  const said: string[] = [];
  let reply;
  for (const text of lines) {
    reply = npcReply(npcId, conversation, progress, text, NAME);
    if (!reply) continue;
    conversation = reply.conversation;
    progress = reply.progress;
    said.push(...reply.lines.map((l) => l.en));
  }
  return { reply, conversation, progress, said };
}

describe("the quests", () => {
  it("has one quest for each NPC, given by that NPC", () => {
    expect(QUESTS.map((q) => q.id)).toEqual(["first-class", "library-words", "lunch-time"]);
    for (const npc of NPCS) {
      const quest = QUESTS.find((q) => q.id === npc.questId);
      expect(quest?.giver).toBe(npc.id);
    }
  });

  it("has every line in English and Portuguese", () => {
    for (const quest of QUESTS) {
      const terms = [quest.name, quest.where, ...quest.intro(NAME), ...quest.finish];
      for (const step of quest.steps) {
        if (step.kind === "answer") terms.push(step.ask, step.example);
        else terms.push(step.say, step.todo, step.thanks(NAME));
      }
      for (const term of terms) {
        expect(term.en.trim(), quest.id).not.toBe("");
        expect(term.pt.trim(), quest.id).not.toBe("");
      }
    }
  });

  it("accepts each example answer it shows as a hint", () => {
    for (const quest of QUESTS) {
      quest.steps.forEach((step, i) => {
        if (step.kind !== "answer") return;
        const conversation = { npcId: quest.giver, step: i, replay: false };
        const reply = npcReply(quest.giver, conversation, { [quest.id]: i }, step.example.en, NAME);
        expect(reply?.lines[0].en, `${quest.id} step ${i}`).not.toMatch(/^Not quite/);
      });
    }
  });
});

describe("starting a quest", () => {
  it("only reacts to a greeting when the student is not talking yet", () => {
    expect(npcReply("teacher-nilo", undefined, {}, "I am fine", NAME)).toBeUndefined();
    expect(npcReply("teacher-nilo", undefined, {}, "Hello!", NAME)).toBeDefined();
  });

  it("introduces the quest and asks the first question, using the student's name", () => {
    const reply = npcReply("teacher-nilo", undefined, {}, "hi", NAME)!;
    expect(reply.lines.map((l) => l.en)).toEqual(["Hello, Ana! Welcome to your first class.", "How are you?"]);
    expect(reply.lines[1].pt).toBe("Como você está?");
    expect(reply.progress).toEqual({ "first-class": 0 });
    expect(reply.conversation).toEqual({ npcId: "teacher-nilo", step: 0, replay: false });
  });

  it("does not change the progress it was given", () => {
    const progress = {};
    npcReply("teacher-nilo", undefined, progress, "hi", NAME);
    expect(progress).toEqual({});
  });

  it("ignores an NPC that does not exist", () => {
    expect(npcReply("dragon", undefined, {}, "hi", NAME)).toBeUndefined();
  });
});

describe("answering", () => {
  it("gives a hint in English and Portuguese after a wrong answer, and asks again later", () => {
    const { reply, conversation } = chat("teacher-nilo", ["hi", "banana"]);
    expect(reply?.lines).toEqual([
      { en: "Not quite. Try: I'm fine, thank you.", pt: 'Quase! Tente: "I\'m fine, thank you." (Estou bem, obrigado.)' },
    ]);
    expect(conversation?.step).toBe(0);
    expect(reply?.mistake).toBe(true);
  });

  it("does not call a right answer or a greeting a mistake", () => {
    expect(chat("teacher-nilo", ["hi"]).reply?.mistake).toBeUndefined();
    expect(chat("teacher-nilo", ["hi", "im good thanks"]).reply?.mistake).toBeUndefined();
  });

  it("praises a right answer and asks the next question", () => {
    const { reply, progress } = chat("teacher-nilo", ["hi", "im good thanks"]);
    expect(reply?.lines.map((l) => l.en)).toEqual(["Great!", "What's your name?"]);
    expect(progress).toEqual({ "first-class": 1 });
  });

  it("ends the talk when the student says bye, keeping the progress", () => {
    const { reply, conversation, progress } = chat("teacher-nilo", ["hi", "I am fine", "bye"]);
    expect(reply?.lines[0].en).toBe("Goodbye! Come back anytime.");
    expect(conversation).toBeUndefined();
    expect(progress).toEqual({ "first-class": 1 });
  });

  it("continues where the student stopped", () => {
    const { reply, conversation } = chat("teacher-nilo", ["hello"], { "first-class": 3 });
    expect(reply?.lines.map((l) => l.en)).toEqual(["Welcome back, Ana! Let's continue.", "How old are you?"]);
    expect(conversation?.step).toBe(3);
  });
});

describe("First Class", () => {
  const answers = ["hi", "I'm fine, thank you", "My name is Ana", "I'm from Brazil", "I'm 20 years old", "I like to read books"];

  it("is finished after five right answers", () => {
    const { reply, progress, conversation } = chat("teacher-nilo", answers);
    expect(reply?.completed).toBe("first-class");
    expect(reply?.lines.map((l) => l.en).slice(-2)).toEqual(["Well done! You finished the lesson.", "Quest complete: First Class!"]);
    expect(reply?.lines.at(-1)?.pt).toBe("Missão concluída: Primeira aula!");
    expect(progress).toEqual({ "first-class": "done" });
    expect(conversation).toBeUndefined();
  });

  it("accepts ages written as words", () => {
    const { reply } = chat("teacher-nilo", ["hi", "twenty-one"], { "first-class": 3 });
    expect(reply?.lines[0].en).not.toMatch(/^Not quite/);
  });

  it("lets the student practice again after it is done, without finishing it again", () => {
    const { reply, progress, said } = chat("teacher-nilo", answers, { "first-class": "done" });
    expect(said[0]).toBe("Nice to see you again, Ana! Let's practice.");
    expect(reply?.lines.at(-1)?.en).toBe("Well done! Thanks for practicing.");
    expect(reply?.completed).toBeUndefined();
    expect(progress).toEqual({ "first-class": "done" });
  });
});

describe("Words in the Library", () => {
  const words = ["hi", "book", "a table", "It's a chair", "the window", "door"];

  it("asks for five words, then sends the student to Teacher Nilo", () => {
    const { reply, progress, conversation, said } = chat("librarian-ivy", words);
    expect(said).toContain('How do you say "livro" in English?');
    expect(reply?.lines.at(-1)?.en).toBe("Thank you! Please take this book to Teacher Nilo in Classroom 1.");
    expect(progress).toEqual({ "library-words": 5 });
    expect(conversation).toBeUndefined();
    expect(reply?.completed).toBeUndefined();
  });

  it("accepts desk for mesa too", () => {
    const { reply } = chat("librarian-ivy", ["hi", "desk"], { "library-words": 1 });
    expect(reply?.lines[0].en).not.toMatch(/^Not quite/);
  });

  it("reminds the student of the errand when they greet Ivy again", () => {
    const { reply, conversation } = chat("librarian-ivy", ["hi"], { "library-words": 5 });
    expect(reply?.lines[0].en).toBe("Thank you! Please take this book to Teacher Nilo in Classroom 1.");
    expect(conversation).toBeUndefined();
  });

  it("is finished when the student says hi to Teacher Nilo with the book", () => {
    const { reply, progress, conversation } = chat("teacher-nilo", ["hi"], { "library-words": 5 });
    expect(reply?.lines.map((l) => l.en)).toEqual(["Oh, my book! Thank you, Ana.", "Quest complete: Words in the Library!"]);
    expect(reply?.completed).toBe("library-words");
    expect(progress).toEqual({ "library-words": "done" });
    expect(conversation).toBeUndefined(); // Nilo's own lesson waits for the next hi
  });

  it("practicing again ends after the words, with no errand", () => {
    const { reply, progress } = chat("librarian-ivy", words, { "library-words": "done" });
    expect(reply?.lines.at(-1)?.en).toBe("Well done! Thanks for practicing.");
    expect(progress).toEqual({ "library-words": "done" });
  });
});

describe("Lunch Time", () => {
  it("shows the menu, takes a polite order and finishes", () => {
    const { reply, progress, said } = chat("cook-bruno", ["hi", "I'd like a sandwich, please", "Can I have an orange juice?"]);
    expect(said).toContain("Today we have sandwiches, salad, soup and pizza.");
    expect(said).toContain("Anything to drink?");
    expect(reply?.lines.at(-1)?.en).toBe("Quest complete: Lunch Time!");
    expect(progress).toEqual({ "lunch-time": "done" });
  });

  it("accepts no thanks for the drink", () => {
    const { progress } = chat("cook-bruno", ["hi", "I want soup", "No, thank you"]);
    expect(progress).toEqual({ "lunch-time": "done" });
  });

  it("refuses an order that is not polite English or not on the menu", () => {
    for (const order of ["sandwich", "give me pizza", "I'd like a burger"]) {
      const { reply } = chat("cook-bruno", ["hi", order]);
      expect(reply?.lines[0].en, order).toMatch(/^Not quite/);
    }
  });
});

describe("checkProgress", () => {
  it("keeps quests that exist, at a step that exists, or done", () => {
    expect(checkProgress({ "first-class": 4, "library-words": "done", "lunch-time": 0 })).toEqual({
      "first-class": 4,
      "library-words": "done",
      "lunch-time": 0,
    });
  });

  it("drops anything else", () => {
    expect(checkProgress({ "first-class": 5, "lunch-time": -1, "library-words": 1.5, "secret-quest": 0 })).toEqual({});
    expect(checkProgress({ "first-class": "half", __proto__: { "lunch-time": 0 } })).toEqual({});
    for (const bad of [null, undefined, "done", 3, ["first-class"]]) expect(checkProgress(bad)).toEqual({});
  });
});

describe("questList", () => {
  it("tells the client each quest's name, giver and place, in English and Portuguese", () => {
    expect(questList()[0]).toEqual({
      id: "first-class",
      name: { en: "First Class", pt: "Primeira aula" },
      giver: { en: "Teacher Nilo", pt: "Professor Nilo" },
      where: { en: "Classroom 1", pt: "Sala de aula 1" },
      todos: [null, null, null, null, null],
    });
  });

  it("lists what to do on an errand step", () => {
    const library = questList().find((q) => q.id === "library-words")!;
    expect(library.todos[5]).toEqual({
      en: "Take the book to Teacher Nilo and say hi",
      pt: "Leve o livro para o Professor Nilo e diga oi",
    });
  });
});
