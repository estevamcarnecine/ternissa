import { describe, expect, it } from "vitest";
import {
  NAME_ERROR,
  checkName,
  NAME_ENDS,
  NAME_STARTS,
  pick,
  randomName,
} from "./names";

// A fake random function that returns the given numbers in order.
function sequence(...values: number[]) {
  let i = 0;
  return () => values[i++ % values.length];
}

describe("pick", () => {
  const list = ["a", "b", "c", "d"];

  it("picks the first item for 0 and the last for almost 1", () => {
    expect(pick(list, () => 0)).toBe("a");
    expect(pick(list, () => 0.999)).toBe("d");
  });

  it("maps the random number evenly across the list", () => {
    expect(pick(list, () => 0.25)).toBe("b");
    expect(pick(list, () => 0.5)).toBe("c");
  });

  it("stays inside the list even if random gives a bad number", () => {
    expect(pick(list, () => 1)).toBe("d");
    expect(pick(list, () => -0.5)).toBe("a");
  });
});

describe("randomName", () => {
  it("joins a start and an end syllable", () => {
    expect(randomName(sequence(0, 0))).toBe("Tavorin");
    expect(randomName(sequence(0.999, 0.999))).toBe("Torka");
  });

  it("always builds a name from our own syllable lists", () => {
    for (let i = 0; i < 50; i++) {
      const name = randomName(Math.random);
      const start = NAME_STARTS.find((s) => name.startsWith(s));
      expect(start).toBeDefined();
      expect(NAME_ENDS).toContain(name.slice(start!.length) as (typeof NAME_ENDS)[number]);
    }
  });
});

describe("checkName", () => {
  it("accepts 2 to 16 letters or numbers, with accents and spaces between words", () => {
    expect(checkName("Lu")).toEqual({ ok: true, name: "Lu" });
    expect(checkName("João Pedro")).toEqual({ ok: true, name: "João Pedro" });
    expect(checkName("Ana 2")).toEqual({ ok: true, name: "Ana 2" });
    expect(checkName("Abcdefghijklmnop")).toEqual({ ok: true, name: "Abcdefghijklmnop" });
  });

  it("drops spaces at the ends and joins spaces in a row", () => {
    expect(checkName("  Mira   Sol  ")).toEqual({ ok: true, name: "Mira Sol" });
  });

  it("refuses names that are too short, too long, empty or not text", () => {
    for (const bad of ["A", "", "   ", "Abcdefghijklmnopq", 42, null, undefined, ["Ana"]]) {
      expect(checkName(bad)).toEqual({ ok: false, error: NAME_ERROR });
    }
  });

  it("refuses symbols, line breaks and tabs", () => {
    for (const bad of ["<b>Ana</b>", "Ana!", "Ana_Sol", "Ana\nSol", "Ana\tSol", "Ana.Sol"]) {
      expect(checkName(bad).ok).toBe(false);
    }
  });

  it("explains the rule in English and Portuguese", () => {
    expect(NAME_ERROR.en).toContain("2 to 16");
    expect(NAME_ERROR.pt).toContain("2 a 16");
  });
});
