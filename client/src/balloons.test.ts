import { describe, expect, it } from "vitest";
import { Balloons, readingTime, wrapText } from "./balloons";

const hello = { en: "hello" };

describe("reading time", () => {
  it("shows a short line for at least 2.5 seconds", () => {
    expect(readingTime({ en: "hi" })).toBe(2500);
  });

  it("shows longer lines longer, and lines with Portuguese longer still", () => {
    const line = { en: "Today we have sandwiches, salad, soup and pizza." };
    expect(readingTime(line)).toBeGreaterThan(2500);
    expect(readingTime({ ...line, pt: "Hoje temos sanduíches, salada, sopa e pizza." })).toBeGreaterThan(readingTime(line));
  });

  it("never shows a line for more than 9 seconds", () => {
    expect(readingTime({ en: "a".repeat(500) })).toBe(9000);
  });
});

describe("balloons", () => {
  it("shows what someone said, then hides it after the reading time", () => {
    const balloons = new Balloons();
    balloons.say("a", hello, 1000);
    expect(balloons.current("a", 1500)?.speech).toEqual(hello);
    expect(balloons.current("a", 1000 + readingTime(hello))).toBeUndefined();
  });

  it("pops up and fades in, then fades out at the end", () => {
    const balloons = new Balloons();
    balloons.say("a", hello, 0);
    expect(balloons.current("a", 0)).toMatchObject({ alpha: 0, pop: 0 });
    expect(balloons.current("a", 1000)).toMatchObject({ alpha: 1, pop: 1 });
    expect(balloons.current("a", readingTime(hello) - 100)!.alpha).toBeLessThan(1);
  });

  it("replaces a student's old message with the new one", () => {
    const balloons = new Balloons();
    balloons.say("a", hello, 0);
    balloons.say("a", { en: "how are you?" }, 500);
    expect(balloons.current("a", 600)?.speech.en).toBe("how are you?");
  });

  it("shows an NPC's lines one after another", () => {
    const balloons = new Balloons();
    const first = { en: "Great!", pt: "Ótimo!" };
    const second = { en: "What's your name?", pt: "Qual é o seu nome?" };
    balloons.say("nilo", first, 0, true);
    balloons.say("nilo", second, 0, true);
    expect(balloons.current("nilo", 100)?.speech).toEqual(first);
    expect(balloons.current("nilo", readingTime(first) + 100)?.speech).toEqual(second);
  });

  it("keeps each speaker's balloon apart", () => {
    const balloons = new Balloons();
    balloons.say("a", hello, 0);
    expect(balloons.current("b", 100)).toBeUndefined();
  });

  it("can forget one speaker or everyone", () => {
    const balloons = new Balloons();
    balloons.say("a", hello, 0);
    balloons.say("b", hello, 0);
    balloons.forget("a");
    expect(balloons.current("a", 100)).toBeUndefined();
    balloons.clear();
    expect(balloons.current("b", 100)).toBeUndefined();
  });
});

describe("wrapping text", () => {
  const measure = (text: string) => text.length * 10; // every letter 10 pixels wide

  it("keeps a short line as it is", () => {
    expect(wrapText("hi there", 200, measure)).toEqual(["hi there"]);
  });

  it("breaks a long line between words", () => {
    expect(wrapText("What would you like to eat?", 120, measure)).toEqual(["What would", "you like to", "eat?"]);
  });

  it("cuts a word that is too long for one line", () => {
    const lines = wrapText("aaaaaaaaaaaaaaaaaaaa", 50, measure);
    expect(lines.join("")).toBe("aaaaaaaaaaaaaaaaaaaa");
    for (const line of lines) expect(measure(line)).toBeLessThanOrEqual(50);
  });

  it("gives no lines for empty text", () => {
    expect(wrapText("   ", 100, measure)).toEqual([]);
  });
});
