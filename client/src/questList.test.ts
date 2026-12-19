import { describe, expect, it } from "vitest";
import { questNextStep, questStatus, type QuestInfo } from "./questList";

const library: QuestInfo = {
  id: "library-words",
  name: { en: "Words in the Library", pt: "Palavras na biblioteca" },
  giver: { en: "Librarian Ivy", pt: "Bibliotecária Ivy" },
  where: { en: "Library", pt: "Biblioteca" },
  todos: [null, null, { en: "Take the book to Teacher Nilo", pt: "Leve o livro para o Professor Nilo" }],
};

describe("quest status", () => {
  it("says not started, in progress or done, in English and Portuguese", () => {
    expect(questStatus(undefined)).toEqual({ en: "Not started", pt: "Não iniciada" });
    expect(questStatus(0)).toEqual({ en: "In progress", pt: "Em andamento" });
    expect(questStatus(2)).toEqual({ en: "In progress", pt: "Em andamento" });
    expect(questStatus("done")).toEqual({ en: "Done", pt: "Concluída" });
  });
});

describe("the next step of a quest", () => {
  it("tells you whom to talk to and where", () => {
    const talk = {
      en: "Talk to Librarian Ivy (Library) and say hi",
      pt: "Fale com Bibliotecária Ivy (Biblioteca) e diga oi",
    };
    expect(questNextStep(library, undefined)).toEqual(talk);
    expect(questNextStep(library, 1)).toEqual(talk);
  });

  it("shows the errand when you are on one", () => {
    expect(questNextStep(library, 2)?.en).toBe("Take the book to Teacher Nilo");
  });

  it("shows nothing for a quest that is done", () => {
    expect(questNextStep(library, "done")).toBeNull();
  });
});
