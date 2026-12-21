// Network tests: start a real Socket.IO server and connect fake browsers to it.
// These check the messages, not the rules (the rules are tested in game.test.ts).

import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Server } from "socket.io";
import { io as connect, type Socket as ClientSocket } from "socket.io-client";
import { Game, type Player } from "./game";
import { attachGame } from "./server";
import { MUSIC } from "./music";
import { openPlayerStore, type PlayerStore } from "./database";
import { isPlayerKey, newPlayerKey } from "./saved";
import { findNpc } from "./npcs";
import { FULL_SLEEP_MS } from "./sleep";
import { LESSONS, type LessonStars } from "./lessons";
import { dayKey } from "./review";

let io: Server;
let url: string;
let stopGame: () => void;
let store: PlayerStore;
const clients: ClientSocket[] = [];

beforeEach(async () => {
  const httpServer = createServer();
  io = new Server(httpServer);
  // The real university map. For these tests students start at (18,12) in
  // the roomy Entrance Hall (the real start is next to the lesson board), and
  // Teacher Nilo stands right next to them, at (19,12).
  const game = new Game({
    start: { x: 18, y: 12 },
    npcs: [{ ...findNpc("teacher-nilo")!, position: { x: 19, y: 12 } }],
    now: Date.now(),
  });
  store = openPlayerStore(":memory:"); // a fresh database for every test
  stopGame = attachGame(io, game, store);
  // Port 0 means "any free port", so tests never clash with a running game.
  await new Promise<void>((resolve) => httpServer.listen(0, resolve));
  url = `http://localhost:${(httpServer.address() as AddressInfo).port}`;
});

afterEach(async () => {
  for (const client of clients) client.disconnect();
  clients.length = 0;
  stopGame();
  await io.close();
  store.close();
});

// A fake browser. Give it a key to come back as a saved player.
function newClient(key?: string): ClientSocket {
  const client = connect(url, { transports: ["websocket"], forceNew: true, auth: key ? { key } : {} });
  clients.push(client);
  return client;
}

// Wait until a client receives a message that matches, or fail after 2 seconds.
function waitFor<T>(
  client: ClientSocket,
  event: string,
  matches: (data: T) => boolean = () => true,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      client.off(event, listener);
      reject(new Error(`no matching "${event}" message`));
    }, 2000);
    function listener(data: T) {
      if (!matches(data)) return;
      clearTimeout(timer);
      client.off(event, listener);
      resolve(data);
    }
    client.on(event, listener);
  });
}

interface Init {
  map: number[][];
  places: { id: string; name: { en: string; pt: string } }[];
  outfits: { id: string; name: { en: string; pt: string } }[];
  colors: { id: string; hex: string; name: { en: string; pt: string } }[];
  pets: { id: string; name: { en: string; pt: string } }[];
  music: { src: string; durationSeconds: number; position: number };
  selfId: string;
  playerKey: string;
  account: string | null;
  npcs: { id: string; name: { en: string; pt: string }; x: number; y: number }[];
  quests: { id: string; name: { en: string; pt: string }; todos: unknown[] }[];
  lessons: {
    sections: {
      name: { en: string; pt: string };
      level: string;
      units: { name: { en: string; pt: string }; lessons: { id: string; name: { en: string; pt: string } }[] }[];
    }[];
  };
  addons: { id: string; name: { en: string; pt: string } }[];
  shop: { id: string; kind: string; name: { en: string; pt: string }; price: number }[];
  songs: { id: string; title: { en: string; pt: string }; level: { en: string; pt: string }; gaps: number }[];
  daily: { day: string; levels: { kind: string; name: { en: string; pt: string } }[] };
  openAll: boolean;
  isNew: boolean;
  players: Player[];
}

describe("joining", () => {
  it("sends the map, your id and yourself to a new player", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.map.length).toBeGreaterThan(0);
    expect(init.players).toHaveLength(1);
    expect(init.players[0]).toMatchObject({
      id: init.selfId,
      name: expect.any(String),
      outfit: "traveler",
      pet: "cat",
      facing: "down",
      x: 18,
      y: 12,
      sleep: 100,
      maxSleep: 100,
      quests: {},
      xp: 0,
      lessons: {},
      gold: 0,
      owned: [],
      addon: "none",
    });
  });

  it("sends the music and which second is playing, the same for everyone", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    await new Promise((done) => setTimeout(done, 50));
    const b = newClient();
    const initB = await waitFor<Init>(b, "init");
    expect(initA.music).toMatchObject({ src: MUSIC.src, durationSeconds: MUSIC.durationSeconds });
    expect(initB.music.src).toBe(initA.music.src);
    // Both hear the same song clock: the second player joined a bit later,
    // so their position is a bit further along, never behind.
    expect(initA.music.position).toBeGreaterThanOrEqual(0);
    expect(initB.music.position).toBeGreaterThan(initA.music.position);
    expect(initB.music.position - initA.music.position).toBeLessThan(1);
  });

  it("sends the places with English and Portuguese names", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    const library = init.places.find((p) => p.id === "library");
    expect(library?.name).toEqual({ en: "Library", pt: "Biblioteca" });
    for (const p of init.places) expect(p.name.pt).not.toBe("");
  });

  it("shows players who are already there, and tells them about the newcomer", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");

    const joined = waitFor<Player>(a, "playerJoined");
    const b = newClient();
    const initB = await waitFor<Init>(b, "init");

    expect(initB.players.map((p) => p.id).sort()).toEqual([initA.selfId, initB.selfId].sort());
    expect((await joined).id).toBe(initB.selfId);
  });
});

describe("moving", () => {
  it("tells everyone when a player moves", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");

    const movedA = (p: Player) => p.id === initA.selfId && p.x === 18 && p.y === 13;
    const seenByA = waitFor(a, "player", movedA);
    const seenByB = waitFor(b, "player", movedA);
    a.emit("move", "down"); // from (18,12) to (18,13) in the Entrance Hall

    await seenByA;
    await seenByB;
  });

  it("walks a player to the tile they clicked, one step at a time", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const steps: number[] = [];
    a.on("player", (p: Player) => p.id === initA.selfId && steps.push(p.x));
    const arrived = waitFor<Player>(a, "player", (p) => p.id === initA.selfId && p.x === 16);
    a.emit("walkTo", { x: 16, y: 12 }); // two tiles left of the start
    expect(await arrived).toMatchObject({ x: 16, y: 12, facing: "left" });
    expect(steps).toEqual([17, 16]);
  });

  it("ignores a click outside the map", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    // Click outside, then a real tile: the first step must go toward the real one.
    const firstStep = waitFor<Player>(a, "player", (p) => p.id === initA.selfId);
    a.emit("walkTo", { x: -5, y: 999 });
    a.emit("walkTo", { x: 18, y: 14 });
    expect(await firstStep).toMatchObject({ x: 18, y: 13 });
  });
});

describe("names", () => {
  it("says a new student is new, and a student who comes back is not", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.isNew).toBe(true);
    a.disconnect();
    const again = newClient(init.playerKey);
    expect((await waitFor<Init>(again, "init")).isNew).toBe(false);
  });

  it("changes a name, tells everyone and saves it", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");
    const seenByB = waitFor(b, "player", (p: Player) => p.id === initA.selfId && p.name === "Ana Sol");
    const reply = await a.emitWithAck("rename", " Ana  Sol ");
    expect(reply).toEqual({ ok: true, name: "Ana Sol" });
    await seenByB;
    expect(store.load(initA.playerKey)).toMatchObject({ name: "Ana Sol" });
  });

  it("answers why a name is not allowed", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    const reply = await a.emitWithAck("rename", "!");
    expect(reply).toMatchObject({ ok: false, error: { en: expect.any(String), pt: expect.any(String) } });
  });
});

describe("outfits", () => {
  it("sends the five outfits, in English and Portuguese, when you join", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.outfits.map((o) => o.name.en)).toEqual(["Traveler", "Guard", "Student", "Artist", "Graduate"]);
    expect(init.outfits.map((o) => o.name.pt)).toEqual(["Viajante", "Guarda", "Estudante", "Artista", "Formando"]);
  });

  it("tells everyone when a player changes outfit", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");

    const isGuardA = (p: Player) => p.id === initA.selfId && p.outfit === "guard";
    const seenByA = waitFor(a, "player", isGuardA);
    const seenByB = waitFor(b, "player", isGuardA);
    a.emit("outfit", "guard");

    await seenByA;
    await seenByB;
  });
});

describe("colors and pets", () => {
  it("sends the 10 colors and the 5 pets, in English and Portuguese, when you join", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.colors).toHaveLength(10);
    expect(init.colors[0]).toMatchObject({ id: "red", name: { en: "Red", pt: "Vermelho" } });
    expect(init.pets.map((p) => p.name.pt)).toEqual(["Gato", "Cachorro", "Coelho", "Raposa", "Coruja"]);
  });

  it("tells everyone when a player changes a color", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");

    const redLegsA = (p: Player) => p.id === initA.selfId && p.colors.legs === "red";
    const seenByB = waitFor(b, "player", redLegsA);
    a.emit("color", { part: "legs", color: "red" });
    await seenByB;
  });

  it("tells everyone when a player changes pet", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");

    const bunnyA = (p: Player) => p.id === initA.selfId && p.pet === "bunny";
    const seenByB = waitFor(b, "player", bunnyA);
    a.emit("pet", "bunny");
    await seenByB;
  });
});

describe("chatting", () => {
  it("sends a message to everyone, with who said it, their name and the text", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");
    const nameA = initA.players.find((p) => p.id === initA.selfId)!.name;

    const seenByA = waitFor(a, "chat");
    const seenByB = waitFor(b, "chat");
    a.emit("chat", "hello everyone");

    const expected = { from: initA.selfId, name: nameA, text: "hello everyone" };
    expect(await seenByA).toEqual(expected);
    expect(await seenByB).toEqual(expected);
  });

  it("does not deliver a message over 100 characters", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");

    // Send a too-long message, then a normal one. Messages arrive in order,
    // so if the first chat B sees is the normal one, the long one was dropped.
    const firstSeenByB = waitFor<{ text: string }>(b, "chat");
    a.emit("chat", "a".repeat(101));
    a.emit("chat", "short");

    expect((await firstSeenByB).text).toBe("short");
  });
});

describe("leaving", () => {
  it("tells the others when a player disconnects", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    const b = newClient();
    const initB = await waitFor<Init>(b, "init");

    const left = waitFor<{ id: string }>(a, "playerLeft");
    b.disconnect();
    expect(await left).toEqual({ id: initB.selfId });
  });

  it("does not list a player who left to the next newcomer", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    const b = newClient();
    const initB = await waitFor<Init>(b, "init");

    const left = waitFor(a, "playerLeft");
    b.disconnect();
    await left;

    const c = newClient();
    const initC = await waitFor<Init>(c, "init");
    expect(initC.players.map((p) => p.id)).not.toContain(initB.selfId);
    expect(initC.players).toHaveLength(2);
  });
});

describe("saving players", () => {
  it("gives a new player a secret key", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(isPlayerKey(init.playerKey)).toBe(true);
  });

  it("brings a player back as they left when they come back with their key", async () => {
    const watcher = newClient();
    await waitFor<Init>(watcher, "init");
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const me = initA.players.find((p) => p.id === initA.selfId)!;

    a.emit("outfit", "guard");
    await waitFor<Player>(a, "player", (p) => p.outfit === "guard");
    const left = waitFor(watcher, "playerLeft");
    a.disconnect();
    await left; // the server saved the player when they left

    const back = newClient(initA.playerKey);
    const initBack = await waitFor<Init>(back, "init");
    const meAgain = initBack.players.find((p) => p.id === initBack.selfId)!;
    expect(initBack.playerKey).toBe(initA.playerKey);
    expect(meAgain).toMatchObject({ name: me.name, outfit: "guard", sleep: 100 });
  });

  it("gives a made-up key a brand-new player with a new key", async () => {
    const madeUp = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";
    const a = newClient(madeUp);
    const init = await waitFor<Init>(a, "init");
    expect(isPlayerKey(init.playerKey)).toBe(true);
    expect(init.playerKey).not.toBe(madeUp);
  });

  it("lets a second tab with the same key take over, and tells the first tab", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const replaced = waitFor(a, "replaced");

    const b = newClient(initA.playerKey);
    const initB = await waitFor<Init>(b, "init");
    await replaced;

    const me = initA.players.find((p) => p.id === initA.selfId)!;
    const sameName = initB.players.filter((p) => p.name === me.name);
    expect(sameName).toHaveLength(1); // the player is in the game only once
    expect(sameName[0].id).toBe(initB.selfId);
  });
});

describe("accounts", () => {
  type Reply = { ok: boolean; username?: string; playerKey?: string; error?: { en: string; pt: string } };

  it("starts every new player as a guest, without an account", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.account).toBeNull();
  });

  it("creates an account for the character you play, and remembers it", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    const reply: Reply = await a.emitWithAck("createAccount", { username: "Ana", password: "banana123" });
    expect(reply).toEqual({ ok: true, username: "Ana" });
    expect(store.accountOf(init.playerKey)).toBe("Ana");

    a.disconnect();
    const back = newClient(init.playerKey);
    const initBack = await waitFor<Init>(back, "init");
    expect(initBack.account).toBe("Ana");
  });

  it("never stores the password as it was typed", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    await a.emitWithAck("createAccount", { username: "Ana", password: "banana123" });
    expect(store.findAccount("Ana")?.passwordHash).not.toContain("banana123");
  });

  it("refuses a username someone already has, whatever the capital letters", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    await a.emitWithAck("createAccount", { username: "Ana", password: "banana123" });
    const b = newClient();
    await waitFor<Init>(b, "init");
    const reply: Reply = await b.emitWithAck("createAccount", { username: "ANA", password: "other123" });
    expect(reply.ok).toBe(false);
    expect(reply.error?.en).toBe("This username is taken.");
  });

  it("refuses a second account for the same character", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    await a.emitWithAck("createAccount", { username: "Ana", password: "banana123" });
    const reply: Reply = await a.emitWithAck("createAccount", { username: "Bia", password: "banana123" });
    expect(reply.ok).toBe(false);
    expect(store.findAccount("Bia")).toBeUndefined();
  });

  it("says what is wrong with a bad username or password, in English and Portuguese", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    const badName: Reply = await a.emitWithAck("createAccount", { username: "a b", password: "banana123" });
    expect(badName.ok).toBe(false);
    expect(badName.error?.pt).toContain("letras ou números");
    const badPassword: Reply = await a.emitWithAck("createAccount", { username: "Ana", password: "123" });
    expect(badPassword.ok).toBe(false);
    expect(badPassword.error?.pt).toContain("6 caracteres");
  });

  it("logs in with the right password and brings back the account's character", async () => {
    const watcher = newClient();
    await waitFor<Init>(watcher, "init");
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const me = initA.players.find((p) => p.id === initA.selfId)!;
    a.emit("outfit", "guard");
    await waitFor<Player>(a, "player", (p) => p.outfit === "guard");
    await a.emitWithAck("createAccount", { username: "Ana", password: "banana123" });
    const left = waitFor(watcher, "playerLeft");
    a.disconnect();
    await left;

    // Another browser: a new guest logs in, then connects again with the key.
    const b = newClient();
    await waitFor<Init>(b, "init");
    const reply: Reply = await b.emitWithAck("logIn", { username: "ana", password: "banana123" });
    expect(reply).toEqual({ ok: true, username: "Ana", playerKey: initA.playerKey });

    const again = newClient(reply.playerKey);
    const initAgain = await waitFor<Init>(again, "init");
    expect(initAgain.account).toBe("Ana");
    expect(initAgain.players.find((p) => p.id === initAgain.selfId)).toMatchObject({ name: me.name, outfit: "guard" });
  });

  it("gives the same answer for a wrong password and a username that does not exist", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    await a.emitWithAck("createAccount", { username: "Ana", password: "banana123" });
    const wrongPassword: Reply = await a.emitWithAck("logIn", { username: "Ana", password: "banana124" });
    const noSuchUser: Reply = await a.emitWithAck("logIn", { username: "Nobody", password: "banana123" });
    expect(wrongPassword).toEqual({ ok: false, error: { en: "Wrong username or password.", pt: "Nome de usuário ou senha errados." } });
    expect(noSuchUser).toEqual(wrongPassword);
    expect(wrongPassword.playerKey).toBeUndefined();
  });

  it("ignores account requests without an answer function", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    a.emit("createAccount", { username: "Ana", password: "banana123" }); // no answer function
    await new Promise((done) => setTimeout(done, 100));
    expect(store.accountOf(init.playerKey)).toBeUndefined();
  });
});

describe("NPCs and quests", () => {
  it("sends the NPCs to a new player, with their names in English and Portuguese", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.npcs).toEqual([
      expect.objectContaining({ id: "teacher-nilo", name: { en: "Teacher Nilo", pt: "Professor Nilo" }, x: 19, y: 12 }),
    ]);
  });

  it("sends the list of quests, in English and Portuguese", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.quests.map((q) => q.name)).toEqual([
      { en: "First Class", pt: "Primeira aula" },
      { en: "Words in the Library", pt: "Palavras na biblioteca" },
      { en: "Lunch Time", pt: "Hora do almoço" },
    ]);
  });

  it("answers a hi with the first question, in English and Portuguese, and starts the quest", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const question = waitFor<ChatLine>(a, "chat", (line) => line.text === "How are you?");
    const started = waitFor<Player>(a, "player", (p) => p.id === initA.selfId && p.quests["first-class"] === 0);
    a.emit("chat", "hi");
    expect(await question).toEqual({
      from: "teacher-nilo",
      name: "Teacher Nilo",
      text: "How are you?",
      pt: { name: "Professor Nilo", text: "Como você está?" },
    });
    await started;
  });

  it("checks the answer to the question", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    a.emit("chat", "hi");
    await waitFor<ChatLine>(a, "chat", (line) => line.text === "How are you?");
    const next = waitFor<ChatLine>(a, "chat", (line) => line.text === "What's your name?");
    a.emit("chat", "I'm great, thanks");
    await next;
  });
});

interface ChatLine {
  from?: string;
  name: string;
  text: string;
  pt?: { name: string; text: string };
}

describe("lessons", () => {
  // A saved student standing right next to the lesson board in Classroom 2.
  function studentAtTheBoard(lessons: LessonStars = {}): ClientSocket {
    const key = newPlayerKey();
    store.save(
      key,
      {
        name: "Mirasa",
        outfit: "traveler",
        colors: { head: "green", body: "orange", legs: "blue", boots: "brown" },
        pet: "cat",
        addon: "none",
        x: 13,
        y: 1,
        sleep: 100,
        quests: {},
        xp: 0,
        lessons,
        gold: 0,
        owned: [],
        songs: {},
        review: { day: "", stars: [], weak: [], boostUntil: 0 },
      },
      Date.now(),
    );
    return newClient(key);
  }

  it("sends the lesson trail, in English and Portuguese, but not the words", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    const section = init.lessons.sections[0];
    expect(section).toMatchObject({ name: { en: "Section 1: First steps", pt: "Seção 1: Primeiros passos" }, level: "A1" });
    expect(section.units[0].name).toEqual({ en: "Unit 1: Hello!", pt: "Unidade 1: Olá!" });
    expect(section.units[0].lessons[0].id).toBe("greetings");
    expect(JSON.stringify(init.lessons)).not.toContain("goodbye");
  });

  it("sends a question without the answer, and then says what was right", async () => {
    const a = studentAtTheBoard();
    await waitFor<Init>(a, "init");
    const asked = waitFor<Record<string, unknown>>(a, "lessonQuestion");
    a.emit("lessonStart", "greetings");
    const question = await asked;
    expect(question).toMatchObject({ lessonId: "greetings", kind: "pick", show: "pt", done: 0, total: 7 });
    expect(question.options).toHaveLength(4);
    expect(question).not.toHaveProperty("answer");

    const answered = waitFor<Record<string, unknown>>(a, "lessonAnswer");
    a.emit("lessonAnswer", 0);
    const result = await answered;
    expect(result).toMatchObject({ correct: expect.any(Boolean), answer: expect.any(Number), total: 7 });
    expect(result.options).toHaveLength(4);
    expect(result.next).toMatchObject({ lessonId: "greetings" });
    expect(result.next).not.toHaveProperty("answer");
  });

  it("sends today's Daily Review levels, and says the game is not in test mode", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.openAll).toBe(false);
    expect(init.daily.day).toBe(dayKey(Date.now()));
    expect(init.daily.levels.map((l) => l.kind)).toEqual(["practice", "story", "practice", "story", "practice", "challenge"]);
    expect(init.daily.levels[5].name).toEqual({ en: "Final challenge", pt: "Desafio final" });
  });

  it("starts a Daily Review level for a student who finished the course", async () => {
    const a = studentAtTheBoard({ [LESSONS[LESSONS.length - 1].id]: 2 });
    await waitFor<Init>(a, "init");
    const asked = waitFor<Record<string, unknown>>(a, "lessonQuestion");
    a.emit("dailyStart", 0);
    expect(await asked).toMatchObject({ lessonId: "daily:0", done: 0, total: 8 });
  });
});

describe("the Listening Room", () => {
  // A saved student standing right next to the disco machine, at (41,1).
  function studentAtTheMachine(): ClientSocket {
    const key = newPlayerKey();
    store.save(
      key,
      {
        name: "Mirasa",
        outfit: "traveler",
        colors: { head: "green", body: "orange", legs: "blue", boots: "brown" },
        pet: "cat",
        addon: "none",
        x: 40,
        y: 1,
        sleep: 100,
        quests: {},
        xp: 0,
        lessons: {},
        gold: 0,
        owned: [],
        songs: {},
        review: { day: "", stars: [], weak: [], boostUntil: 0 },
      },
      Date.now(),
    );
    return newClient(key);
  }

  interface SongSheet {
    songId: string;
    line: number;
    lines: { at: number; pieces: (string | null)[]; pt: string }[];
  }

  it("sends the 4 songs with their levels, in English and Portuguese, but no lyrics", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.songs.map((song) => song.level)).toEqual([
      { en: "Easy", pt: "Fácil" },
      { en: "Medium", pt: "Médio" },
      { en: "Hard", pt: "Difícil" },
      { en: "Very hard", pt: "Muito difícil" },
    ]);
    expect(JSON.stringify(init.songs)).not.toContain("bread");
  });

  it("starts a song next to the machine, with blanks, and checks the words of a line", async () => {
    const a = studentAtTheMachine();
    await waitFor<Init>(a, "init");
    const started = waitFor<SongSheet>(a, "song");
    a.emit("songStart", "good-morning-sun");
    const sheet = await started;
    expect(sheet.line).toBe(0);
    expect(sheet.lines[0].pieces).toEqual(["Good morning, sun, I ", null, " my eyes"]);
    expect(JSON.stringify(sheet)).not.toContain("open");

    const checked = waitFor<{ right: boolean[]; words: string[]; next: number }>(a, "songLine");
    a.emit("songLine", { line: 0, words: ["open"] });
    expect(await checked).toMatchObject({ right: [true], words: ["open"], next: 2 });
  });

  it("reads a reached line aloud when asked, but not lines further on", async () => {
    const a = studentAtTheMachine();
    await waitFor<Init>(a, "init");
    const started = waitFor(a, "song");
    a.emit("songStart", "good-morning-sun");
    await started;
    const heard = waitFor<{ line: number; text: string }>(a, "songHeard");
    a.emit("songHear", 3); // not reached yet: no answer
    a.emit("songHear", 0);
    expect(await heard).toEqual({ line: 0, text: "Good morning, sun, I open my eyes" });
  });

  it("does not start a song away from the machine", async () => {
    const a = newClient(); // new students start in Classroom 2
    await waitFor<Init>(a, "init");
    const started = waitFor(a, "song");
    a.emit("songStart", "good-morning-sun");
    await expect(started).rejects.toThrow(/no matching/);
  });
});

describe("sleep and energy", () => {
  // A saved student at (x, y) with these sleep points. Returns the browser and its key.
  function savedStudent(x: number, y: number, sleep: number): { client: ClientSocket; key: string } {
    const key = newPlayerKey();
    store.save(
      key,
      {
        name: "Mirasa",
        outfit: "traveler",
        colors: { head: "green", body: "orange", legs: "blue", boots: "brown" },
        pet: "cat",
        addon: "none",
        x,
        y,
        sleep,
        quests: {},
        xp: 0,
        lessons: {},
        gold: 0,
        owned: [],
        songs: {},
        review: { day: "", stars: [], weak: [], boostUntil: 0 },
      },
      Date.now(),
    );
    return { client: newClient(key), key };
  }

  // The first Dormitory bed is at (23,11); (23,12) is the floor right below it.
  const BED_TILE = { x: 23, y: 11 };

  it("puts a student to sleep in a bed: logs them out and shows the sleeper to everyone", async () => {
    const { client: a } = savedStudent(23, 12, 30);
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");

    const left = waitFor<{ id: string }>(b, "playerLeft");
    const sleeper = waitFor<Player>(b, "playerJoined");
    const sleeping = waitFor<{ sleep: number; fullIn: number }>(a, "sleeping");
    const loggedOut = waitFor(a, "disconnect");
    a.emit("sleep", BED_TILE);

    expect(await sleeping).toEqual({ sleep: 30, fullIn: FULL_SLEEP_MS });
    expect((await left).id).toBe(initA.selfId);
    expect(await sleeper).toMatchObject({ ...BED_TILE, name: "Mirasa", asleep: true });
    a.disconnect(); // the browser leaves when it gets "sleeping"
    await loggedOut;

    const c = newClient();
    const initC = await waitFor<Init>(c, "init");
    expect(initC.players.find((p) => p.asleep)).toMatchObject({ ...BED_TILE, name: "Mirasa" });
  });

  it("wakes the student up in their bed when they come back, and the sleeper leaves", async () => {
    const { client: a, key } = savedStudent(23, 12, 30);
    await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");
    const sleeper = waitFor<Player>(b, "playerJoined");
    a.emit("sleep", BED_TILE);
    const { id: sleeperId } = await sleeper;
    a.disconnect();

    const sleeperLeft = waitFor<{ id: string }>(b, "playerLeft", (p) => p.id === sleeperId);
    const back = newClient(key);
    const init = await waitFor<Init>(back, "init");
    await sleeperLeft;
    const me = init.players.find((p) => p.id === init.selfId);
    expect(me).toMatchObject({ ...BED_TILE, name: "Mirasa" });
    expect(me?.sleep).toBeGreaterThanOrEqual(30);
    expect(init.players.some((p) => p.asleep)).toBe(false);
  });

  it("does not put a student to sleep in a bed far away", async () => {
    const a = newClient(); // in the Entrance Hall
    await waitFor<Init>(a, "init");
    const sleeping = waitFor(a, "sleeping");
    a.emit("sleep", BED_TILE);
    await expect(sleeping).rejects.toThrow(/no matching/);
  });

  it("tells a student at 0 sleep points to go to bed when they try a lesson", async () => {
    const { client: a } = savedStudent(13, 1, 0); // next to the lesson board
    await waitFor<Init>(a, "init");
    const note = waitFor<ChatLine>(a, "chat");
    a.emit("lessonStart", "greetings");
    expect(await note).toEqual({
      name: "Ternissa",
      text: "You're too tired! Sleep in a Dormitory bed.",
      pt: { name: "Ternissa", text: "Você está cansado demais! Durma em uma cama do dormitório." },
    });
  });
});

describe("the shop", () => {
  it("sends the add-ons and the shop items with prices, in English and Portuguese", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.addons.map((x) => x.name.pt)).toEqual(["Óculos", "Cachecol", "Mochila", "Coroa de flores"]);
    expect(init.shop).toHaveLength(8);
    expect(init.shop[0]).toEqual({ id: "artist", kind: "outfit", name: { en: "Artist", pt: "Artista" }, price: 40 });
  });

  it("sells an item to a student with enough gold and tells everyone", async () => {
    const key = newPlayerKey();
    store.save(
      key,
      {
        name: "Mirasa",
        outfit: "traveler",
        colors: { head: "green", body: "orange", legs: "blue", boots: "brown" },
        pet: "cat",
        addon: "none",
        x: 18,
        y: 12,
        sleep: 100,
        quests: {},
        xp: 0,
        lessons: {},
        gold: 30,
        owned: [],
        songs: {},
        review: { day: "", stars: [], weak: [], boostUntil: 0 },
      },
      Date.now(),
    );
    const a = newClient(key);
    const init = await waitFor<Init>(a, "init");
    const bought = waitFor<Player>(a, "player", (p) => p.id === init.selfId && p.owned.includes("glasses"));
    a.emit("buy", "owl"); // too expensive: nothing happens
    a.emit("buy", "glasses");
    expect(await bought).toMatchObject({ gold: 10, owned: ["glasses"] });

    const wearing = waitFor<Player>(a, "player", (p) => p.id === init.selfId && p.addon === "glasses");
    a.emit("addon", "glasses");
    await wearing;
  });
});
