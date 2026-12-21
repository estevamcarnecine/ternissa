// The database: where players are saved, so they come back as they left.
// It uses SQLite, which is built into Node 24. The whole database is one file
// (server/data/ternissa.db). Tests use ":memory:", a database that only
// lives in memory and is gone when the test ends.
//
// The table "players" has one row per player:
//   key       the player's secret key (see saved.ts)
//   name, outfit, head, body, legs, boots, pet, x, y
//   sleep     sleep points
//   quests    quest progress, written as JSON text, for example {"first-class":"done"}
//   xp        XP from finished lessons
//   lessons   the best stars of each finished lesson, as JSON text, for example {"greetings":3}
//   gold      gold to spend in the shop
//   owned     what they bought in the shop, as JSON text, for example ["fox","glasses"]
//   addon     the add-on they wear, or "none"
//   songs     the best stars of each song finished, as JSON text, for example {"good-morning-sun":3}
//   review    the Daily Review, as JSON text: today's stars, the exercises answered wrong, the XP boost
//   slept_at  when they went to sleep in a Dormitory bed (milliseconds since 1970), 0 when awake
//   saved_at  when it was last saved (milliseconds since 1970)
//
// The table "accounts" has one row per account (see accounts.ts):
//   username_key  the username in small letters, so "Ana" and "ana" are the same account
//   username      the username as the player typed it
//   password      the scrambled password (never the password itself)
//   player_key    the character this account plays (one account per character)
//   created_at    when it was made (milliseconds since 1970)

import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { SavedPlayer, UncheckedSave } from "./saved";
import { usernameKey } from "./accounts";

// An account as stored: the scrambled password and the character's key.
export interface StoredAccount {
  username: string;
  passwordHash: string;
  playerKey: string;
}

// What the game needs from a database. server.ts only uses these,
// so the game does not care how the saving is done.
export interface PlayerStore {
  load(key: string): UncheckedSave | undefined;
  // Save a player. `sleptAt` is when they went to sleep (0, the usual: awake).
  save(key: string, player: SavedPlayer, now: number, sleptAt?: number): void;
  // Everyone who went to sleep after `since`, to put them back in their beds
  // when the server starts.
  sleepers(since: number): { key: string; save: UncheckedSave; sleptAt: number }[];
  // Make an account for the character with this key. False if the username
  // is taken (whatever its capital letters) or the character already has one.
  createAccount(username: string, passwordHash: string, playerKey: string, now: number): boolean;
  // The account with this username (whatever its capital letters), if any.
  findAccount(username: string): StoredAccount | undefined;
  // The username of the account that plays this character, if any.
  accountOf(playerKey: string): string | undefined;
  close(): void;
}

// Open (or create) the database at `path`, or ":memory:" for tests.
export function openPlayerStore(path: string): PlayerStore {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);

  db.exec(`
    CREATE TABLE IF NOT EXISTS players (
      key      TEXT PRIMARY KEY,
      name     TEXT NOT NULL,
      outfit   TEXT NOT NULL,
      head     TEXT NOT NULL,
      body     TEXT NOT NULL,
      legs     TEXT NOT NULL,
      boots    TEXT NOT NULL,
      pet      TEXT NOT NULL,
      x        INTEGER NOT NULL,
      y        INTEGER NOT NULL,
      saved_at INTEGER NOT NULL
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      username_key TEXT PRIMARY KEY,
      username     TEXT NOT NULL,
      password     TEXT NOT NULL,
      player_key   TEXT NOT NULL UNIQUE,
      created_at   INTEGER NOT NULL
    )
  `);

  // Databases made before sleep points, quests, lessons and the shop existed get the new
  // columns added, so old saves keep working.
  const columns = db.prepare("PRAGMA table_info(players)").all().map((column) => column.name);
  if (!columns.includes("sleep")) db.exec("ALTER TABLE players ADD COLUMN sleep INTEGER NOT NULL DEFAULT 100");
  if (!columns.includes("quests")) db.exec("ALTER TABLE players ADD COLUMN quests TEXT NOT NULL DEFAULT '{}'");
  if (!columns.includes("xp")) db.exec("ALTER TABLE players ADD COLUMN xp INTEGER NOT NULL DEFAULT 0");
  if (!columns.includes("lessons")) db.exec("ALTER TABLE players ADD COLUMN lessons TEXT NOT NULL DEFAULT '{}'");
  if (!columns.includes("gold")) db.exec("ALTER TABLE players ADD COLUMN gold INTEGER NOT NULL DEFAULT 0");
  if (!columns.includes("owned")) db.exec("ALTER TABLE players ADD COLUMN owned TEXT NOT NULL DEFAULT '[]'");
  if (!columns.includes("addon")) db.exec("ALTER TABLE players ADD COLUMN addon TEXT NOT NULL DEFAULT 'none'");
  if (!columns.includes("songs")) db.exec("ALTER TABLE players ADD COLUMN songs TEXT NOT NULL DEFAULT '{}'");
  if (!columns.includes("review")) db.exec("ALTER TABLE players ADD COLUMN review TEXT NOT NULL DEFAULT '{}'");
  if (!columns.includes("slept_at")) db.exec("ALTER TABLE players ADD COLUMN slept_at INTEGER NOT NULL DEFAULT 0");

  // Prepared statements: the "?" are filled in safely by SQLite, so a strange
  // value can never change the command itself.
  const FIELDS = "name, outfit, head, body, legs, boots, pet, x, y, sleep, quests, xp, lessons, gold, owned, addon, songs, review, slept_at";
  const select = db.prepare(`SELECT ${FIELDS} FROM players WHERE key = ?`);
  const selectSleepers = db.prepare(`SELECT key, ${FIELDS} FROM players WHERE slept_at > ?`);
  // Insert a new row, or update the row if this key is already saved.
  const upsert = db.prepare(`
    INSERT INTO players (key, name, outfit, head, body, legs, boots, pet, x, y, sleep, quests, xp, lessons, gold, owned, addon, songs, review, slept_at, saved_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (key) DO UPDATE SET
      name = excluded.name, outfit = excluded.outfit,
      head = excluded.head, body = excluded.body, legs = excluded.legs, boots = excluded.boots,
      pet = excluded.pet, x = excluded.x, y = excluded.y,
      sleep = excluded.sleep, quests = excluded.quests,
      xp = excluded.xp, lessons = excluded.lessons,
      gold = excluded.gold, owned = excluded.owned, addon = excluded.addon, songs = excluded.songs,
      review = excluded.review, slept_at = excluded.slept_at, saved_at = excluded.saved_at
  `);

  const insertAccount = db.prepare(
    "INSERT INTO accounts (username_key, username, password, player_key, created_at) VALUES (?, ?, ?, ?, ?)",
  );
  const selectAccount = db.prepare("SELECT username, password, player_key FROM accounts WHERE username_key = ?");
  const selectAccountOf = db.prepare("SELECT username FROM accounts WHERE player_key = ?");

  return {
    load(key) {
      const row = select.get(key);
      return row ? fromRow(row) : undefined;
    },
    sleepers(since) {
      return selectSleepers.all(since).map((row) => ({
        key: String(row.key),
        save: fromRow(row),
        sleptAt: Number(row.slept_at),
      }));
    },
    save(key, player, now, sleptAt = 0) {
      const { head, body, legs, boots } = player.colors;
      upsert.run(
        key, player.name, player.outfit, head, body, legs, boots, player.pet,
        player.x, player.y, player.sleep, JSON.stringify(player.quests),
        player.xp, JSON.stringify(player.lessons),
        player.gold, JSON.stringify(player.owned), player.addon, JSON.stringify(player.songs),
        JSON.stringify(player.review), sleptAt, now,
      );
    },
    createAccount(username, passwordHash, playerKey, now) {
      try {
        insertAccount.run(usernameKey(username), username, passwordHash, playerKey, now);
        return true;
      } catch {
        return false; // the username or the character already has an account
      }
    },
    findAccount(username) {
      const row = selectAccount.get(usernameKey(username));
      if (!row) return undefined;
      return {
        username: String(row.username),
        passwordHash: String(row.password),
        playerKey: String(row.player_key),
      };
    },
    accountOf(playerKey) {
      const row = selectAccountOf.get(playerKey);
      return row ? String(row.username) : undefined;
    },
    close() {
      db.close();
    },
  };
}

// A row of the players table back into a save (saved.ts checks it).
function fromRow(row: Record<string, unknown>): UncheckedSave {
  return {
    name: row.name,
    outfit: row.outfit,
    colors: { head: row.head, body: row.body, legs: row.legs, boots: row.boots },
    pet: row.pet,
    addon: row.addon,
    x: row.x,
    y: row.y,
    sleep: row.sleep,
    quests: readJson(row.quests),
    xp: row.xp,
    lessons: readJson(row.lessons),
    gold: row.gold,
    owned: readJson(row.owned),
    songs: readJson(row.songs),
    review: readJson(row.review),
    sleptAt: row.slept_at,
  };
}

// JSON text back into data. Broken text gives nothing (saved.ts checks the rest).
function readJson(text: unknown): unknown {
  if (typeof text !== "string") return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
