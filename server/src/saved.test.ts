import { describe, expect, it } from "vitest";
import type { TileMap } from "./map";
import { checkSaved, isPlayerKey, newPlayerKey, toSaved, type SavedPlayer } from "./saved";

// (1,1), (1,2) and (2,2) are floor; everything else is wall.
// prettier-ignore
const map: TileMap = [
  [1,1,1,1],
  [1,0,1,1],
  [1,0,0,1],
  [1,1,1,1],
];
const start = { x: 1, y: 1 };

const goodSave: SavedPlayer = {
  name: "Mirasa",
  outfit: "guard",
  colors: { head: "red", body: "black", legs: "gray", boots: "pink" },
  pet: "dog",
  addon: "scarf",
  x: 2,
  y: 2,
  sleep: 70,
  quests: { "first-class": 3, "lunch-time": "done" },
  xp: 50,
  lessons: { greetings: 3, people: 1 },
  gold: 60,
  owned: ["scarf", "owl"],
  songs: { "last-train-home": 3 },
  review: { day: "2026-12-21", stars: [3, 2], weak: ["greetings|pick|hello"], boostUntil: 5000 },
};

describe("player keys", () => {
  it("makes new keys that pass the check", () => {
    expect(isPlayerKey(newPlayerKey())).toBe(true);
  });

  it("makes a different key every time", () => {
    expect(newPlayerKey()).not.toBe(newPlayerKey());
  });

  it("refuses anything that is not a key we made", () => {
    expect(isPlayerKey(undefined)).toBe(false);
    expect(isPlayerKey(null)).toBe(false);
    expect(isPlayerKey(42)).toBe(false);
    expect(isPlayerKey("")).toBe(false);
    expect(isPlayerKey("hello")).toBe(false);
    expect(isPlayerKey("' OR 1=1 --")).toBe(false);
    expect(isPlayerKey("3F2504E0-4F89-41D3-9A0C-0305E82C3301")).toBe(false); // capitals: not ours
  });
});

describe("what is saved", () => {
  it("keeps the name, looks, place, sleep points and quests, and leaves out facing", () => {
    const player = { ...goodSave, id: "a", facing: "left", maxSleep: 100 };
    expect(toSaved(player)).toEqual(goodSave);
  });

  it("copies the colors, so changing the player later does not change the save", () => {
    const player = { ...goodSave, colors: { ...goodSave.colors } };
    const saved = toSaved(player);
    player.colors.head = "blue";
    expect(saved.colors.head).toBe("red");
  });

  it("copies the quests, so finishing one later does not change the save", () => {
    const player = { ...goodSave, quests: { ...goodSave.quests } };
    const saved = toSaved(player);
    player.quests["first-class"] = "done";
    expect(saved.quests["first-class"]).toBe(3);
  });
});

describe("checking a save", () => {
  it("keeps a good save as it is", () => {
    expect(checkSaved(goodSave, map, start, "Tavorin")).toEqual(goodSave);
  });

  it("puts you at the start if your place is now a wall or off the map", () => {
    expect(checkSaved({ ...goodSave, x: 0, y: 0 }, map, start, "Tavorin")).toMatchObject(start);
    expect(checkSaved({ ...goodSave, x: 50, y: 50 }, map, start, "Tavorin")).toMatchObject(start);
    expect(checkSaved({ ...goodSave, x: 1.5, y: 1 }, map, start, "Tavorin")).toMatchObject(start);
  });

  it("goes back to the default outfit, colors or pet that no longer exist", () => {
    const save = {
      ...goodSave,
      outfit: "wizard",
      colors: { head: "gold", body: "black", legs: "gray", boots: "pink" },
      pet: "dragon",
    };
    expect(checkSaved(save, map, start, "Tavorin")).toMatchObject({
      outfit: "traveler",
      colors: { head: "green", body: "black", legs: "gray", boots: "pink" },
      pet: "cat",
    });
  });

  it("keeps 'none' as a pet choice", () => {
    expect(checkSaved({ ...goodSave, pet: "none" }, map, start, "Tavorin").pet).toBe("none");
  });

  it("gives a new name if the saved one is missing, empty or too long", () => {
    expect(checkSaved({ ...goodSave, name: undefined }, map, start, "Tavorin").name).toBe("Tavorin");
    expect(checkSaved({ ...goodSave, name: "" }, map, start, "Tavorin").name).toBe("Tavorin");
    expect(checkSaved({ ...goodSave, name: "x".repeat(21) }, map, start, "Tavorin").name).toBe("Tavorin");
  });

  it("turns an empty save into a new player", () => {
    expect(checkSaved({}, map, start, "Tavorin")).toEqual({
      name: "Tavorin",
      outfit: "traveler",
      colors: { head: "green", body: "orange", legs: "blue", boots: "brown" },
      pet: "cat",
      addon: "none",
      x: 1,
      y: 1,
      sleep: 100,
      quests: {},
      xp: 0,
      lessons: {},
      gold: 0,
      owned: [],
      songs: {},
      review: { day: "", stars: [], weak: [], boostUntil: 0 },
    });
  });

  it("keeps only song stars of songs that exist", () => {
    const save = { ...goodSave, songs: { "last-train-home": 3, "no-such-song": 2, "good-morning-sun": 9 } };
    expect(checkSaved(save, map, start, "Tavorin").songs).toEqual({ "last-train-home": 3 });
  });

  it("gives full sleep points when the saved ones are missing or wrong", () => {
    expect(checkSaved({ ...goodSave, sleep: 0 }, map, start, "Tavorin").sleep).toBe(0); // too tired is kept
    for (const sleep of [undefined, -5, 101, 2.5, "50", null]) {
      expect(checkSaved({ ...goodSave, sleep }, map, start, "Tavorin").sleep).toBe(100);
    }
    expect(checkSaved({ ...goodSave, sleep: 1 }, map, start, "Tavorin").sleep).toBe(1);
  });

  it("keeps only quests that exist, at a step that exists", () => {
    const quests = { "first-class": 99, "lunch-time": 1, "dragon-hunt": "done", "library-words": "half" };
    expect(checkSaved({ ...goodSave, quests }, map, start, "Tavorin").quests).toEqual({ "lunch-time": 1 });
    expect(checkSaved({ ...goodSave, quests: "all" }, map, start, "Tavorin").quests).toEqual({});
  });

  it("keeps gold that is a whole number from 0 up, and only shop items that exist", () => {
    expect(checkSaved(goodSave, map, start, "Tavorin")).toMatchObject({ gold: 60, owned: ["scarf", "owl"] });
    for (const gold of [undefined, -1, 2.5, "60", null]) {
      expect(checkSaved({ ...goodSave, gold }, map, start, "Tavorin").gold).toBe(0);
    }
    expect(checkSaved({ ...goodSave, owned: ["owl", "dragon", "cat", "owl"] }, map, start, "Tavorin").owned).toEqual(["owl"]);
    expect(checkSaved({ ...goodSave, owned: "everything" }, map, start, "Tavorin").owned).toEqual([]);
  });

  it("takes off anything from the shop that was never bought", () => {
    const save = { ...goodSave, outfit: "graduate", pet: "fox", addon: "crown", owned: [] };
    expect(checkSaved(save, map, start, "Tavorin")).toMatchObject({ outfit: "traveler", pet: "cat", addon: "none" });
    const bought = { ...save, owned: ["graduate", "fox", "crown"] };
    expect(checkSaved(bought, map, start, "Tavorin")).toMatchObject({ outfit: "graduate", pet: "fox", addon: "crown" });
    expect(checkSaved({ ...goodSave, addon: "cape" }, map, start, "Tavorin").addon).toBe("none");
  });

  it("keeps XP that is a whole number from 0 up, and only lessons that exist with 1 to 3 stars", () => {
    expect(checkSaved(goodSave, map, start, "Tavorin")).toMatchObject({ xp: 50, lessons: { greetings: 3, people: 1 } });
    for (const xp of [undefined, -1, 2.5, "50", null]) {
      expect(checkSaved({ ...goodSave, xp }, map, start, "Tavorin").xp).toBe(0);
    }
    const lessons = { greetings: 9, colors: 2, dragons: 3 };
    expect(checkSaved({ ...goodSave, lessons }, map, start, "Tavorin").lessons).toEqual({ colors: 2 });
  });
});
