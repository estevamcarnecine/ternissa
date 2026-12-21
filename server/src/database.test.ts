// Database tests use ":memory:": a real SQLite database that only lives in
// memory, so no file is written and every test starts empty.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it } from "vitest";
import { openPlayerStore, type PlayerStore } from "./database";
import type { SavedPlayer } from "./saved";

const KEY = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";

const player: SavedPlayer = {
  name: "Mirasa",
  outfit: "student",
  colors: { head: "purple", body: "yellow", legs: "black", boots: "red" },
  pet: "bunny",
  addon: "glasses",
  x: 7,
  y: 9,
  sleep: 64,
  quests: { "first-class": "done", "lunch-time": 1 },
  xp: 20,
  lessons: { greetings: 3, people: 2 },
  gold: 35,
  owned: ["glasses", "fox"],
  songs: { "good-morning-sun": 2 },
  review: { day: "2026-12-21", stars: [3], weak: ["greetings|pick|hello"], boostUntil: 0 },
};

let store: PlayerStore;
afterEach(() => store.close());

describe("the player database", () => {
  it("gives back what was saved", () => {
    store = openPlayerStore(":memory:");
    store.save(KEY, player, 1000);
    expect(store.load(KEY)).toEqual({ ...player, sleptAt: 0 });
  });

  it("remembers when the student went to sleep, and lists the sleepers", () => {
    store = openPlayerStore(":memory:");
    const OTHER = "9b2e7c1a-1d3f-4a5b-8c6d-7e8f9a0b1c2d";
    store.save(KEY, player, 1000, 5000);
    store.save(OTHER, { ...player, name: "Kelven" }, 1000);
    expect(store.load(KEY)?.sleptAt).toBe(5000);
    expect(store.load(OTHER)?.sleptAt).toBe(0);
    expect(store.sleepers(4000)).toEqual([{ key: KEY, save: { ...player, sleptAt: 5000 }, sleptAt: 5000 }]);
    expect(store.sleepers(5000)).toEqual([]); // fell asleep too long ago
    store.save(KEY, player, 9000); // awake again
    expect(store.sleepers(0)).toEqual([]);
  });

  it("knows nothing about a key that was never saved", () => {
    store = openPlayerStore(":memory:");
    expect(store.load(KEY)).toBeUndefined();
  });

  it("updates the same player when saved again", () => {
    store = openPlayerStore(":memory:");
    store.save(KEY, player, 1000);
    store.save(KEY, { ...player, x: 3, y: 4, pet: "none" }, 2000);
    expect(store.load(KEY)).toEqual({ ...player, x: 3, y: 4, pet: "none", sleptAt: 0 });
  });

  it("keeps different players apart", () => {
    store = openPlayerStore(":memory:");
    const otherKey = "9b2d5c1e-0a3f-4c7d-8e6b-1f2a3b4c5d6e";
    store.save(KEY, player, 1000);
    store.save(otherKey, { ...player, name: "Kelven" }, 1000);
    expect(store.load(KEY)?.name).toBe("Mirasa");
    expect(store.load(otherKey)?.name).toBe("Kelven");
  });

  it("stores strange text safely, as plain text", () => {
    store = openPlayerStore(":memory:");
    const name = "Bob'); DROP TABLE players; --";
    store.save(KEY, { ...player, name }, 1000);
    expect(store.load(KEY)?.name).toBe(name);
  });

  it("saves sleep points and quest progress", () => {
    store = openPlayerStore(":memory:");
    store.save(KEY, player, 1000);
    store.save(KEY, { ...player, sleep: 12, quests: { "library-words": 5 } }, 2000);
    expect(store.load(KEY)).toMatchObject({ sleep: 12, quests: { "library-words": 5 } });
  });

  it("saves XP and lesson stars", () => {
    store = openPlayerStore(":memory:");
    store.save(KEY, player, 1000);
    store.save(KEY, { ...player, xp: 70, lessons: { greetings: 3, people: 3, classroom: 1 } }, 2000);
    expect(store.load(KEY)).toMatchObject({ xp: 70, lessons: { greetings: 3, people: 3, classroom: 1 } });
  });

  it("saves gold, bought items and the add-on", () => {
    store = openPlayerStore(":memory:");
    store.save(KEY, player, 1000);
    store.save(KEY, { ...player, gold: 5, owned: ["glasses", "fox", "owl"], addon: "none" }, 2000);
    expect(store.load(KEY)).toMatchObject({ gold: 5, owned: ["glasses", "fox", "owl"], addon: "none" });
  });

  it("adds the sleep, quest, XP, lesson and shop columns to a database made before they existed", () => {
    const folder = mkdtempSync(join(tmpdir(), "ternissa-"));
    const path = join(folder, "old.db");
    const old = new DatabaseSync(path);
    old.exec(`CREATE TABLE players (
      key TEXT PRIMARY KEY, name TEXT NOT NULL, outfit TEXT NOT NULL,
      head TEXT NOT NULL, body TEXT NOT NULL, legs TEXT NOT NULL, boots TEXT NOT NULL,
      pet TEXT NOT NULL, x INTEGER NOT NULL, y INTEGER NOT NULL, saved_at INTEGER NOT NULL)`);
    old.prepare("INSERT INTO players VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .run(KEY, "Mirasa", "student", "purple", "yellow", "black", "red", "bunny", 7, 9, 1000);
    old.close();

    store = openPlayerStore(path);
    expect(store.load(KEY)).toEqual({
      ...player,
      sleep: 100,
      quests: {},
      xp: 0,
      lessons: {},
      gold: 0,
      owned: [],
      addon: "none",
      songs: {},
      review: {}, // raw; saved.ts turns it into an empty review
      sleptAt: 0,
    });
    store.save(KEY, player, 2000);
    expect(store.load(KEY)).toEqual({ ...player, sleptAt: 0 });
    store.close();
    store = openPlayerStore(":memory:"); // afterEach closes this one
    rmSync(folder, { recursive: true, force: true });
  });
});

describe("accounts", () => {
  const OTHER_KEY = "9b2e7c1a-1d3f-4a5b-8c6d-7e8f9a0b1c2d";

  it("finds an account by its username and knows which character it plays", () => {
    store = openPlayerStore(":memory:");
    expect(store.createAccount("Ana", "scrypt$aa$bb", KEY, 1000)).toBe(true);
    expect(store.findAccount("Ana")).toEqual({ username: "Ana", passwordHash: "scrypt$aa$bb", playerKey: KEY });
    expect(store.accountOf(KEY)).toBe("Ana");
  });

  it("finds the account whatever the capital letters", () => {
    store = openPlayerStore(":memory:");
    store.createAccount("Ana", "scrypt$aa$bb", KEY, 1000);
    expect(store.findAccount("ANA")?.playerKey).toBe(KEY);
    expect(store.findAccount("ana")?.username).toBe("Ana");
  });

  it("knows nothing about a username or character without an account", () => {
    store = openPlayerStore(":memory:");
    expect(store.findAccount("Nobody")).toBeUndefined();
    expect(store.accountOf(KEY)).toBeUndefined();
  });

  it("does not make a second account with the same username", () => {
    store = openPlayerStore(":memory:");
    store.createAccount("Ana", "scrypt$aa$bb", KEY, 1000);
    expect(store.createAccount("aNa", "scrypt$cc$dd", OTHER_KEY, 2000)).toBe(false);
    expect(store.findAccount("Ana")?.playerKey).toBe(KEY);
  });

  it("does not give one character two accounts", () => {
    store = openPlayerStore(":memory:");
    store.createAccount("Ana", "scrypt$aa$bb", KEY, 1000);
    expect(store.createAccount("Bia", "scrypt$cc$dd", KEY, 2000)).toBe(false);
    expect(store.findAccount("Bia")).toBeUndefined();
  });

  it("keeps accounts after the database is closed and opened again", () => {
    const folder = mkdtempSync(join(tmpdir(), "ternissa-"));
    const path = join(folder, "accounts.db");
    store = openPlayerStore(path);
    store.createAccount("Ana", "scrypt$aa$bb", KEY, 1000);
    store.close();
    store = openPlayerStore(path);
    expect(store.findAccount("ana")?.playerKey).toBe(KEY);
    store.close();
    store = openPlayerStore(":memory:"); // afterEach closes this one
    rmSync(folder, { recursive: true, force: true });
  });
});
