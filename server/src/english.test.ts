import { describe, expect, it } from "vitest";
import { isGoodbye, isGreeting, matchesAny, normalize, tileDistance } from "./english";

describe("normalize", () => {
  it("uses small letters, drops punctuation and extra spaces", () => {
    expect(normalize("  Hello,   WORLD!!  ")).toBe("hello world");
  });

  it("writes short forms out in full", () => {
    expect(normalize("I'm fine")).toBe("i am fine");
    expect(normalize("im fine")).toBe("i am fine");
    expect(normalize("I’m fine")).toBe("i am fine"); // a curly apostrophe from a phone
    expect(normalize("I'd like soup")).toBe("i would like soup");
    expect(normalize("I'll have tea")).toBe("i will have tea");
    expect(normalize("It's a book")).toBe("it is a book");
    expect(normalize("What's up")).toBe("what is up");
  });

  it("turns dashes into spaces", () => {
    expect(normalize("twenty-five")).toBe("twenty five");
  });

  it("does not change words that only start like a short form", () => {
    expect(normalize("image")).toBe("image");
  });
});

describe("greetings and goodbyes", () => {
  it("knows the usual ways to say hi", () => {
    for (const hi of ["hi", "Hi!", "hello", "Hey there", "Good morning", "good afternoon", "Good evening, teacher"]) {
      expect(isGreeting(hi), hi).toBe(true);
    }
  });

  it("does not take other words for a greeting", () => {
    for (const text of ["high", "this is hi", "goodbye", "", "history"]) {
      expect(isGreeting(text), text).toBe(false);
    }
  });

  it("knows the usual ways to say bye", () => {
    for (const bye of ["bye", "Goodbye!", "good bye", "See you later"]) expect(isGoodbye(bye), bye).toBe(true);
    expect(isGoodbye("hello")).toBe(false);
  });
});

describe("matchesAny", () => {
  it("checks the normalized answer against each pattern", () => {
    const patterns = [/^i am fine$/, /^fine$/];
    expect(matchesAny(patterns, "I'm fine!")).toBe(true);
    expect(matchesAny(patterns, "Fine.")).toBe(true);
    expect(matchesAny(patterns, "I am sad")).toBe(false);
  });
});

describe("tileDistance", () => {
  it("counts diagonal steps as one", () => {
    expect(tileDistance({ x: 0, y: 0 }, { x: 0, y: 0 })).toBe(0);
    expect(tileDistance({ x: 0, y: 0 }, { x: 3, y: 0 })).toBe(3);
    expect(tileDistance({ x: 0, y: 0 }, { x: 2, y: 2 })).toBe(2);
    expect(tileDistance({ x: 5, y: 1 }, { x: 1, y: 3 })).toBe(4);
  });
});
