import { describe, expect, it } from "vitest";
import {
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
