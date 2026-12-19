// Network tests: start a real Socket.IO server and connect fake browsers to it.
// These check the messages, not the rules (the rules are tested in game.test.ts).

import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Server } from "socket.io";
import { io as connect, type Socket as ClientSocket } from "socket.io-client";
import { Game, type Player } from "./game";
import { attachGame } from "./server";
import { MUSIC_VIDEO_ID } from "./music";

let io: Server;
let url: string;
let stopGame: () => void;
const clients: ClientSocket[] = [];

beforeEach(async () => {
  const httpServer = createServer();
  io = new Server(httpServer);
  // Set up a fight right away:
  // - random 0.99: the monster stands still, characters hit for 30, creatures for 15
  // - the monster stands at (5,3), right next to the start tile (4,3) in the depot
  // - the protection zone is moved to a far corner, so both sides can fight
  const game = new Game({
    random: () => 0.99,
    monsterSpawn: { x: 5, y: 3 },
    protectionZone: { minX: 28, minY: 18, maxX: 28, maxY: 18 },
    now: Date.now(),
  });
  stopGame = attachGame(io, game);
  // Port 0 means "any free port", so tests never clash with a running game.
  await new Promise<void>((resolve) => httpServer.listen(0, resolve));
  url = `http://localhost:${(httpServer.address() as AddressInfo).port}`;
});

afterEach(async () => {
  for (const client of clients) client.disconnect();
  clients.length = 0;
  stopGame();
  await io.close();
});

function newClient(): ClientSocket {
  const client = connect(url, { transports: ["websocket"], forceNew: true });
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
  music: string;
  protectionZone: unknown;
  selfId: string;
  players: Player[];
  monster: unknown;
}

describe("joining", () => {
  it("sends the map, the zone, your id and yourself to a new player", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.map.length).toBeGreaterThan(0);
    expect(init.protectionZone).toEqual({ minX: 28, minY: 18, maxX: 28, maxY: 18 });
    expect(init.players).toHaveLength(1);
    expect(init.players[0]).toMatchObject({
      id: init.selfId,
      name: expect.any(String),
      outfit: "traveler",
      pet: "cat",
      facing: "down",
      maxHealth: 100,
    });
  });

  it("sends the music video id, the same for everyone", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    const initB = await waitFor<Init>(b, "init");
    expect(initA.music).toBe(MUSIC_VIDEO_ID);
    expect(initB.music).toBe(initA.music);
  });

  it("sends the places with English and Portuguese names", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    const bank = init.places.find((p) => p.id === "bank");
    expect(bank?.name).toEqual({ en: "Bank", pt: "Banco" });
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

    // The monster may also be hitting A, which sends "player" messages too,
    // so wait for the one that shows A on the new tile.
    const movedA = (p: Player) => p.id === initA.selfId && p.x === 4 && p.y === 4;
    const seenByA = waitFor(a, "player", movedA);
    const seenByB = waitFor(b, "player", movedA);
    a.emit("move", "down"); // from (4,3) to (4,4) inside the depot

    await seenByA;
    await seenByB;
  });
});

describe("outfits", () => {
  it("sends the three outfits, in English and Portuguese, when you join", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.outfits.map((o) => o.name.en)).toEqual(["Traveler", "Guard", "Student"]);
    expect(init.outfits.map((o) => o.name.pt)).toEqual(["Viajante", "Guarda", "Estudante"]);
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
  it("sends the 10 colors and the 3 pets, in English and Portuguese, when you join", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.colors).toHaveLength(10);
    expect(init.colors[0]).toMatchObject({ id: "red", name: { en: "Red", pt: "Vermelho" } });
    expect(init.pets.map((p) => p.name.pt)).toEqual(["Gato", "Cachorro", "Coelho"]);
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
  it("sends a message to everyone, with only the sender's name and the text", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");
    const nameA = initA.players.find((p) => p.id === initA.selfId)!.name;

    const seenByA = waitFor(a, "chat");
    const seenByB = waitFor(b, "chat");
    a.emit("chat", "hello everyone");

    const expected = { name: nameA, text: "hello everyone" };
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

describe("fighting", () => {
  it("includes the monster with 50 hitpoints when a player joins", async () => {
    const a = newClient();
    const init = await waitFor<Init>(a, "init");
    expect(init.monster).toMatchObject({ name: "Mossling", x: 5, y: 3, health: 50, alive: true });
  });

  it("tells everyone the monster's new health after a click attack", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");

    const seenByA = waitFor(a, "monster");
    const seenByB = waitFor(b, "monster");
    a.emit("attack", "monster-1"); // a stands at (4,3), the monster at (5,3)

    expect(await seenByA).toMatchObject({ health: 20, alive: true });
    expect(await seenByB).toMatchObject({ health: 20, alive: true });
  });

  it("ignores an attack on a creature that does not exist", async () => {
    const a = newClient();
    await waitFor<Init>(a, "init");

    // Attack a wrong id, then the right one. If the first "monster" message
    // shows only one hit (50 -> 20), the wrong attack did nothing.
    const first = waitFor(a, "monster");
    a.emit("attack", "monster-999");
    a.emit("attack", "monster-1");
    expect(await first).toMatchObject({ health: 20 });
  });

  it("tells everyone when the monster hits a player", async () => {
    const a = newClient();
    const initA = await waitFor<Init>(a, "init");
    const b = newClient();
    await waitFor<Init>(b, "init");

    // The monster hits once per second, for 15 with this random number.
    const hurt = (p: Player) => p.health < 100;
    const seenByA = await waitFor(a, "player", hurt);
    const seenByB = await waitFor(b, "player", hurt);
    expect([initA.selfId, b.id]).toContain(seenByA.id);
    expect((100 - seenByB.health) % 15).toBe(0);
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
