import { describe, expect, it } from "vitest";
import { Game, isDirection, type GameOptions } from "./game";
import { BED, JUKEBOX, LESSON_BOARD, type TileMap } from "./map";
import { findNpc, type NpcInfo } from "./npcs";
import { FULL_SLEEP_MS, MISTAKE_COST } from "./sleep";
import { LESSONS, LESSON_XP, exerciseKey, rightAnswer } from "./lessons";
import { BOOST_MS, DAILY_PLAN } from "./review";
import { SONG_XP, findSong, splitLine } from "./songs";
import type { Position } from "./movement";
import { MIN_STEP_GAP_MS, STEP_MS } from "./movement";

// Steps need a time (the server refuses steps that come too fast).
// Each call is one full step later than the last, so tests never walk too fast.
let stepClock = 0;
function nextStep(): number {
  stepClock += STEP_MS;
  return stepClock;
}

// ---------- A tiny map for joining, leaving, moving and chat ----------

// Players start at (1,1). There is a wall right of the start, at (2,1).
// prettier-ignore
const testMap: TileMap = [
  [1,1,1,1],
  [1,0,1,1],
  [1,0,0,1],
  [1,1,1,1],
];

// random() always 0 means: first name syllables ("Tavo" + "rin").
const alwaysFirst = () => 0;

// These tests use small maps instead of the university: students start at
// (1,1), and there are no NPCs unless a test adds some.
const SMALL_WORLD: GameOptions = {
  start: { x: 1, y: 1 },
  npcs: [],
};

function newGame() {
  return new Game({ ...SMALL_WORLD, map: testMap, random: alwaysFirst });
}

describe("joining", () => {
  it("gives a new player a name, the Traveler outfit in the default colors, a cat, 100 sleep points, no quests, no XP and the start position, looking down", () => {
    const game = newGame();
    expect(game.addPlayer("a")).toEqual({
      id: "a",
      name: "Tavorin",
      outfit: "traveler",
      colors: { head: "green", body: "orange", legs: "blue", boots: "brown" },
      pet: "cat",
      facing: "down",
      x: 1,
      y: 1,
      sleep: 100,
      maxSleep: 100,
      quests: {},
      xp: 0,
      lessons: {},
      gold: 0,
      owned: [],
      addon: "none",
      songs: {},
      review: { day: "", stars: [], weak: [], boostUntil: 0 },
    });
  });

  it("lists every player who joined", () => {
    const game = newGame();
    game.addPlayer("a");
    game.addPlayer("b");
    expect(game.getPlayers().map((p) => p.id)).toEqual(["a", "b"]);
  });

  it("uses the random function to choose names", () => {
    const game = new Game({
      ...SMALL_WORLD,
      map: testMap,
      random: () => 0.999,
    });
    const player = game.addPlayer("a");
    expect(player.name).toBe("Torka");
  });

  it("does not let outside code change the game through returned players", () => {
    const game = newGame();
    const returned = game.addPlayer("a");
    returned.x = 99;
    game.getPlayers()[0].sleep = 1;
    game.getPlayer("a")!.quests["first-class"] = "done";
    game.getPlayer("a")!.lessons.greetings = 3;
    game.getPlayer("a")!.name = "Hacker";
    game.getPlayer("a")!.colors.head = "pink";
    game.getPlayers()[0].colors.boots = "red";
    expect(game.getPlayer("a")).toMatchObject({ name: "Tavorin", x: 1, y: 1, sleep: 100, quests: {}, lessons: {} });
    expect(game.getPlayer("a")?.colors).toMatchObject({ head: "green", boots: "brown" });
    expect(game.addPlayer("b")).toMatchObject({ x: 1, y: 1 }); // the start tile did not change
  });
});

describe("coming back with a save", () => {
  const save = {
    name: "Mirasa",
    outfit: "guard",
    colors: { head: "red", body: "black", legs: "gray", boots: "pink" },
    pet: "dog",
    x: 2,
    y: 2,
    sleep: 40,
    quests: { "first-class": 2 },
    xp: 30,
    lessons: { greetings: 2, people: 3 },
    gold: 25,
    owned: ["glasses"],
    addon: "glasses",
    songs: { "good-morning-sun": 2 },
    review: { day: "2026-12-20", stars: [3], weak: [], boostUntil: 0 },
  };

  it("brings back the name, looks, place, sleep points, quests, XP, lesson stars, gold and bought items, looking down", () => {
    const game = newGame();
    expect(game.addPlayer("a", save)).toEqual({
      id: "a",
      ...save,
      facing: "down",
      maxSleep: 100,
    });
  });

  it("checks the save: a place that is a wall now means the start", () => {
    const game = newGame();
    const player = game.addPlayer("a", { ...save, x: 0, y: 0 });
    expect(player).toMatchObject({ x: 1, y: 1, name: "Mirasa" });
  });

  it("checks the save: an outfit that does not exist means the Traveler", () => {
    const game = newGame();
    expect(game.addPlayer("a", { ...save, outfit: "wizard" }).outfit).toBe("traveler");
  });
});

describe("leaving", () => {
  it("removes the player who leaves", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.removePlayer("a")).toBe(true);
    expect(game.getPlayer("a")).toBeUndefined();
    expect(game.getPlayers()).toEqual([]);
  });

  it("keeps the other players when one leaves", () => {
    const game = newGame();
    game.addPlayer("a");
    game.addPlayer("b");
    game.removePlayer("a");
    expect(game.getPlayers().map((p) => p.id)).toEqual(["b"]);
  });

  it("does nothing when an unknown player leaves", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.removePlayer("nobody")).toBe(false);
    expect(game.getPlayers()).toHaveLength(1);
  });

  it("ignores moves from a player who left", () => {
    const game = newGame();
    game.addPlayer("a");
    game.removePlayer("a");
    expect(game.handleMove("a", "down", nextStep())).toBeUndefined();
  });
});

describe("moving", () => {
  it("moves a player when the tile is free", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleMove("a", "down", nextStep());
    expect(result?.moved).toBe(true);
    expect(result?.player).toMatchObject({ x: 1, y: 2 });
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 2 });
  });

  it("reports 'not moved' when a wall is in the way", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleMove("a", "right", nextStep());
    expect(result?.moved).toBe(false);
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 1 });
  });

  it("ignores bad input from the client", () => {
    const game = newGame();
    game.addPlayer("a");
    for (const bad of ["jump", "", 42, null, undefined, { x: 5 }, ["down"]]) {
      expect(game.handleMove("a", bad, nextStep())).toBeUndefined();
    }
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 1 });
  });

  it("ignores moves from unknown players", () => {
    const game = newGame();
    expect(game.handleMove("nobody", "down", nextStep())).toBeUndefined();
  });

  it("turns the player toward the key pressed", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleMove("a", "down", nextStep());
    expect(result).toMatchObject({ moved: true, turned: false }); // already looking down
    expect(game.getPlayer("a")?.facing).toBe("down");
  });

  it("turns the player even when a wall is in the way", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleMove("a", "right", nextStep()); // wall at (2,1)
    expect(result).toMatchObject({ moved: false, turned: true });
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 1, facing: "right" });
  });

  it("does not report a turn when facing the same way again", () => {
    const game = newGame();
    game.addPlayer("a");
    game.handleMove("a", "right", nextStep());
    expect(game.handleMove("a", "right", nextStep())).toMatchObject({ moved: false, turned: false });
  });

  it("keeps each player's position separate", () => {
    const game = newGame();
    game.addPlayer("a");
    game.addPlayer("b");
    game.handleMove("a", "down", nextStep());
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 2 });
    expect(game.getPlayer("b")).toMatchObject({ x: 1, y: 1 });
  });
});

describe("choosing a name", () => {
  it("changes the name when the server allows it", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleRename("a", "  João  ");
    expect(result).toMatchObject({ ok: true, name: "João", player: { id: "a", name: "João" } });
    expect(game.getPlayer("a")?.name).toBe("João");
  });

  it("keeps the old name and says why when the name is not allowed", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleRename("a", "<script>")).toMatchObject({ ok: false });
    expect(game.getPlayer("a")?.name).toBe("Tavorin");
  });

  it("tells nobody when the name is the same", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleRename("a", "Tavorin")).toEqual({ ok: true, name: "Tavorin" });
  });

  it("ignores players who are not in the game", () => {
    expect(newGame().handleRename("nobody", "Ana")).toBeUndefined();
  });
});

describe("changing outfit", () => {
  it("puts on the outfit the player picked", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleOutfit("a", "guard")?.outfit).toBe("guard");
    expect(game.getPlayer("a")?.outfit).toBe("guard");
    expect(game.handleOutfit("a", "student")?.outfit).toBe("student");
    expect(game.handleOutfit("a", "traveler")?.outfit).toBe("traveler");
  });

  it("refuses outfits that do not exist", () => {
    const game = newGame();
    game.addPlayer("a");
    for (const bad of ["wizard", "Guard", "", 3, null, undefined, { id: "guard" }]) {
      expect(game.handleOutfit("a", bad)).toBeUndefined();
    }
    expect(game.getPlayer("a")?.outfit).toBe("traveler");
  });

  it("does nothing when the outfit is the one already worn", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleOutfit("a", "traveler")).toBeUndefined();
  });

  it("changes only that player's outfit", () => {
    const game = newGame();
    game.addPlayer("a");
    game.addPlayer("b");
    game.handleOutfit("a", "guard");
    expect(game.getPlayer("b")?.outfit).toBe("traveler");
  });

  it("ignores outfit requests from unknown players", () => {
    const game = newGame();
    expect(game.handleOutfit("nobody", "guard")).toBeUndefined();
  });
});

describe("changing outfit colors", () => {
  it("paints one part of the outfit in the chosen color", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleColor("a", { part: "boots", color: "black" });
    expect(result?.colors).toEqual({ head: "green", body: "orange", legs: "blue", boots: "black" });
    expect(game.getPlayer("a")?.colors.boots).toBe("black");
  });

  it("can color the head, body, legs and boots", () => {
    const game = newGame();
    game.addPlayer("a");
    game.handleColor("a", { part: "head", color: "red" });
    game.handleColor("a", { part: "body", color: "purple" });
    game.handleColor("a", { part: "legs", color: "gray" });
    game.handleColor("a", { part: "boots", color: "yellow" });
    expect(game.getPlayer("a")?.colors).toEqual({ head: "red", body: "purple", legs: "gray", boots: "yellow" });
  });

  it("refuses colors and parts that are not on our lists", () => {
    const game = newGame();
    game.addPlayer("a");
    const bad = [
      { part: "boots", color: "#ff0000" },
      { part: "boots", color: "rainbow" },
      { part: "hands", color: "red" },
      { part: "__proto__", color: "red" },
      { color: "red" },
      { part: "head" },
      "red",
      null,
      undefined,
      42,
    ];
    for (const input of bad) expect(game.handleColor("a", input)).toBeUndefined();
    expect(game.getPlayer("a")?.colors).toEqual({ head: "green", body: "orange", legs: "blue", boots: "brown" });
  });

  it("does nothing when the color is the same as before", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleColor("a", { part: "head", color: "green" })).toBeUndefined();
  });

  it("keeps the colors when the player changes outfit", () => {
    const game = newGame();
    game.addPlayer("a");
    game.handleColor("a", { part: "body", color: "pink" });
    game.handleOutfit("a", "guard");
    expect(game.getPlayer("a")).toMatchObject({ outfit: "guard", colors: { body: "pink" } });
  });

  it("changes only that player's colors", () => {
    const game = newGame();
    game.addPlayer("a");
    game.addPlayer("b");
    game.handleColor("a", { part: "legs", color: "red" });
    expect(game.getPlayer("b")?.colors.legs).toBe("blue");
  });

  it("ignores color requests from unknown players", () => {
    const game = newGame();
    expect(game.handleColor("nobody", { part: "legs", color: "red" })).toBeUndefined();
  });
});

describe("choosing a pet", () => {
  it("gives the player the pet they picked", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handlePet("a", "dog")?.pet).toBe("dog");
    expect(game.handlePet("a", "bunny")?.pet).toBe("bunny");
    expect(game.getPlayer("a")?.pet).toBe("bunny");
  });

  it("lets the player have no pet", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handlePet("a", "none")?.pet).toBe("none");
  });

  it("refuses pets that do not exist", () => {
    const game = newGame();
    game.addPlayer("a");
    for (const bad of ["dragon", "Dog", "", 7, null, undefined, { id: "dog" }]) {
      expect(game.handlePet("a", bad)).toBeUndefined();
    }
    expect(game.getPlayer("a")?.pet).toBe("cat");
  });

  it("does nothing when the pet is the one they already have", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handlePet("a", "cat")).toBeUndefined();
  });

  it("is only for looks: a pet changes nothing else", () => {
    const game = newGame();
    game.addPlayer("a");
    const before = game.getPlayer("a")!;
    const after = game.handlePet("a", "dog")!;
    expect({ ...after, pet: before.pet }).toEqual(before);
  });

  it("ignores pet requests from unknown players", () => {
    const game = newGame();
    expect(game.handlePet("nobody", "dog")).toBeUndefined();
  });
});

describe("chatting", () => {
  it("sends a player's message with who said it, their name and the text", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleChat("a", "  hello  ")).toEqual({ from: "a", name: "Tavorin", text: "hello" });
  });

  it("rejects a message over the 100 character limit", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleChat("a", "a".repeat(100))?.text).toHaveLength(100);
    expect(game.handleChat("a", "a".repeat(101))).toBeUndefined();
  });

  it("ignores chat from unknown players", () => {
    const game = newGame();
    expect(game.handleChat("nobody", "hello")).toBeUndefined();
  });

  it("ignores chat from a player who left", () => {
    const game = newGame();
    game.addPlayer("a");
    game.removePlayer("a");
    expect(game.handleChat("a", "hello")).toBeUndefined();
  });
});
describe("walking speed", () => {
  it("refuses a step that comes too soon after the last one", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleMove("a", "down", 1000)?.moved).toBe(true);
    expect(game.handleMove("a", "up", 1000 + MIN_STEP_GAP_MS - 1)).toBeUndefined();
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 2 });
  });

  it("allows the next step after the gap, with leeway for internet delays", () => {
    const game = newGame();
    game.addPlayer("a");
    game.handleMove("a", "down", 1000);
    expect(game.handleMove("a", "up", 1000 + MIN_STEP_GAP_MS)?.moved).toBe(true);
    expect(MIN_STEP_GAP_MS).toBeLessThan(STEP_MS);
  });

  it("walks 4 tiles a second", () => {
    expect(1000 / STEP_MS).toBe(4);
  });

  it("keeps each player's pace separate", () => {
    const game = newGame();
    game.addPlayer("a");
    game.addPlayer("b");
    game.handleMove("a", "down", 1000);
    expect(game.handleMove("b", "down", 1001)?.moved).toBe(true);
  });
});


describe("isDirection", () => {
  it("accepts the four directions", () => {
    for (const dir of ["up", "down", "left", "right"]) {
      expect(isDirection(dir)).toBe(true);
    }
  });

  it("rejects anything else", () => {
    for (const bad of ["UP", "north", "", 1, null, undefined, {}]) {
      expect(isDirection(bad)).toBe(false);
    }
  });
});

// ---------- A room for NPCs, click-to-walk and sleep ----------

// Students start at (1,1). A short wall stands at (3,2) and (3,3).
// Two beds lie at (1,4) and (2,4).
const B = BED;
// prettier-ignore
const room: TileMap = [
  [1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,1],
  [1,0,0,1,0,0,0,1],
  [1,0,0,1,0,0,0,1],
  [1,B,B,0,0,0,0,1],
  [1,1,1,1,1,1,1,1],
];

// A long open hall, 20 tiles wide, for hearing distances.
function openMap(width: number, height: number): TileMap {
  return Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => (x === 0 || y === 0 || x === width - 1 || y === height - 1 ? 1 : 0)),
  );
}

// A real NPC from npcs.ts, standing somewhere else for the test.
function npcAt(id: string, x: number, y: number): NpcInfo {
  return { ...findNpc(id)!, position: { x, y } };
}

function roomGame(npcs: NpcInfo[] = [], map: TileMap = room) {
  return new Game({ map, start: { x: 1, y: 1 }, random: alwaysFirst, npcs, now: 0 });
}

// Run the game clock, one walking step at a time, from `from` for `steps` steps.
function runClock(game: Game, from: number, steps: number): number {
  let now = from;
  for (let i = 0; i < steps; i++) {
    game.update(now);
    now += STEP_MS;
  }
  return now;
}

function at(game: Game, id: string): Position {
  const { x, y } = game.getPlayer(id)!;
  return { x, y };
}

describe("NPCs", () => {
  it("lists the NPCs with their names in English and Portuguese, looking down", () => {
    const game = roomGame([npcAt("teacher-nilo", 5, 1)]);
    expect(game.getNpcs()).toEqual([
      {
        id: "teacher-nilo",
        name: { en: "Teacher Nilo", pt: "Professor Nilo" },
        outfit: "student",
        colors: { head: "gray", body: "green", legs: "brown", boots: "black" },
        facing: "down",
        x: 5,
        y: 1,
      },
    ]);
  });

  it("does not let students walk onto an NPC", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)]);
    game.addPlayer("a");
    const result = game.handleMove("a", "right", nextStep());
    expect(result).toMatchObject({ moved: false, turned: true });
    expect(at(game, "a")).toEqual({ x: 1, y: 1 });
  });

  it("puts a returning student who was saved on an NPC's tile at the start", () => {
    const game = roomGame([npcAt("teacher-nilo", 5, 1)]);
    expect(game.addPlayer("a", { x: 5, y: 1 })).toMatchObject({ x: 1, y: 1 });
  });
});

describe("click to walk", () => {
  it("walks the student to the clicked tile, around the wall", () => {
    const game = roomGame();
    game.addPlayer("a");
    expect(game.handleWalkTo("a", { x: 4, y: 3 })).toBe(true);
    runClock(game, 1000, 10);
    expect(at(game, "a")).toEqual({ x: 4, y: 3 });
    expect(game.getWalkTarget("a")).toBeUndefined(); // arrived, so the walk is over
  });

  it("takes one step at a time, at the normal walking speed", () => {
    const game = roomGame();
    game.addPlayer("a");
    game.handleWalkTo("a", { x: 5, y: 1 });
    expect(game.update(1000).changedPlayers.map((p) => p.x)).toEqual([2]);
    expect(game.update(1100).changedPlayers).toEqual([]); // too soon for the next step
    game.update(1000 + STEP_MS);
    expect(at(game, "a")).toEqual({ x: 3, y: 1 });
  });

  it("stops next to a wall that was clicked", () => {
    const game = roomGame();
    game.addPlayer("a");
    game.handleWalkTo("a", { x: 3, y: 2 });
    runClock(game, 1000, 10);
    const { x, y } = at(game, "a");
    expect(Math.abs(x - 3) + Math.abs(y - 2)).toBe(1);
  });

  it("stops next to an NPC that was clicked, never on them", () => {
    const game = roomGame([npcAt("teacher-nilo", 5, 1)]);
    game.addPlayer("a");
    game.handleWalkTo("a", { x: 5, y: 1 });
    runClock(game, 1000, 10);
    expect(at(game, "a")).toEqual({ x: 4, y: 1 });
  });

  it("walks around an NPC standing in the way", () => {
    const game = roomGame([npcAt("teacher-nilo", 3, 1)]);
    game.addPlayer("a");
    game.handleWalkTo("a", { x: 5, y: 1 });
    runClock(game, 1000, 20);
    expect(at(game, "a")).toEqual({ x: 5, y: 1 });
  });

  it("gives up when there is no way to get there", () => {
    const game = newGame(); // the tiny map: the corner (0,0) has only walls around it
    game.addPlayer("a");
    game.handleWalkTo("a", { x: 0, y: 0 });
    game.update(1000);
    expect(game.getWalkTarget("a")).toBeUndefined();
    expect(at(game, "a")).toEqual({ x: 1, y: 1 });
  });

  it("stops walking to the clicked tile when the student presses a key", () => {
    const game = roomGame();
    game.addPlayer("a");
    game.handleWalkTo("a", { x: 6, y: 4 });
    game.handleMove("a", "down", 1000);
    expect(game.getWalkTarget("a")).toBeUndefined();
  });

  it("refuses clicks outside the map and bad input from the client", () => {
    const game = roomGame();
    game.addPlayer("a");
    const bad = [{ x: -1, y: 1 }, { x: 8, y: 1 }, { x: 1, y: 6 }, { x: 1.5, y: 1 }, { x: "1", y: 1 }, { x: 1 }, "1,1", null, 7];
    for (const input of bad) expect(game.handleWalkTo("a", input)).toBe(false);
    expect(game.getWalkTarget("a")).toBeUndefined();
  });

  it("ignores clicks from unknown players", () => {
    const game = roomGame();
    expect(game.handleWalkTo("nobody", { x: 2, y: 1 })).toBe(false);
  });
});

describe("sleep points", () => {
  it("are not lost by walking or by time", () => {
    const game = roomGame();
    game.addPlayer("a");
    for (let i = 0; i < 60; i++) game.handleMove("a", i % 2 ? "right" : "left", nextStep());
    game.update(60 * 60_000);
    expect(game.getPlayer("a")?.sleep).toBe(100);
  });

  it("are not given back by standing on a bed", () => {
    const game = roomGame();
    game.addPlayer("a", { x: 1, y: 4, sleep: 50 });
    game.update(60 * 60_000);
    expect(game.getPlayer("a")?.sleep).toBe(50);
  });

  it("stay at 0 when the student comes back without sleeping", () => {
    const game = roomGame();
    expect(game.addPlayer("a", { sleep: 0 }, 99_999_999).sleep).toBe(0);
  });

  it("does not report anything when nobody changed", () => {
    const game = roomGame();
    game.addPlayer("a");
    expect(game.update(10)).toEqual({ changedPlayers: [], woke: [] });
  });
});

describe("going to sleep", () => {
  it("lies down in a bed next to the student, leaves the game, and shows a sleeper", () => {
    const game = roomGame();
    game.addPlayer("a", { x: 1, y: 3, sleep: 30 });
    const result = game.goToSleep("a", { x: 1, y: 4 }, 5000)!;
    expect(result.sleptAt).toBe(5000);
    expect(result.saved).toMatchObject({ x: 1, y: 4, sleep: 30, name: "Tavorin" });
    expect(result.sleeper).toMatchObject({ x: 1, y: 4, sleep: 30, facing: "down", asleep: true, name: "Tavorin" });
    expect(result.sleeper.id).not.toBe("a");
    expect(game.getPlayer("a")).toBeUndefined();
    expect(game.getSleepers()).toEqual([result.sleeper]);
    expect(game.getPlayers()).toEqual([result.sleeper]);
  });

  it("also works lying on the bed already", () => {
    const game = roomGame();
    game.addPlayer("a", { x: 2, y: 4 });
    expect(game.goToSleep("a", { x: 2, y: 4 }, 1)).toBeDefined();
  });

  it("refuses a bed too far away, a tile that is not a bed, and bad input", () => {
    const game = roomGame();
    game.addPlayer("a", { x: 4, y: 4 });
    expect(game.goToSleep("a", { x: 2, y: 4 }, 1)).toBeUndefined(); // 2 tiles away
    expect(game.goToSleep("a", { x: 4, y: 3 }, 1)).toBeUndefined(); // the floor
    for (const bad of [null, "bed", { x: 1.5, y: 4 }, { x: "1", y: 4 }, {}]) expect(game.goToSleep("a", bad, 1)).toBeUndefined();
    expect(game.goToSleep("nobody", { x: 2, y: 4 }, 1)).toBeUndefined();
    expect(game.getPlayer("a")).toBeDefined();
  });

  it("refuses a bed where someone sleeps or another student stands", () => {
    const game = roomGame();
    game.addPlayer("a", { x: 1, y: 4 });
    game.addPlayer("b", { x: 2, y: 3 });
    expect(game.goToSleep("b", { x: 1, y: 4 }, 1)).toBeUndefined(); // a is standing there
    game.goToSleep("a", { x: 1, y: 4 }, 1);
    expect(game.goToSleep("b", { x: 1, y: 4 }, 1)).toBeUndefined(); // a is sleeping there
    expect(game.goToSleep("b", { x: 2, y: 4 }, 1)).toBeDefined();
  });

  it("ends the student's lesson, song and talk", () => {
    const game = roomGame([npcAt("teacher-nilo", 3, 4)]);
    game.addPlayer("a", { x: 2, y: 4 });
    game.talk("a", "hi");
    expect(game.getConversation("a")).toBeDefined();
    game.goToSleep("a", { x: 2, y: 4 }, 1);
    expect(game.getConversation("a")).toBeUndefined();
  });

  it("blocks the bed: nobody can walk onto a sleeper", () => {
    const game = roomGame();
    game.addPlayer("a", { x: 1, y: 4 });
    game.goToSleep("a", { x: 1, y: 4 }, 1);
    game.addPlayer("b", { x: 1, y: 3 });
    expect(game.handleMove("b", "down", nextStep())?.moved).toBe(false);
  });

  it("takes the sleeper out of the bed when they are rested, after 30 minutes", () => {
    const game = roomGame();
    game.addPlayer("a", { x: 1, y: 4 });
    const { sleeper } = game.goToSleep("a", { x: 1, y: 4 }, 1000)!;
    expect(game.update(1000 + FULL_SLEEP_MS - 1).woke).toEqual([]);
    expect(game.update(1000 + FULL_SLEEP_MS).woke).toEqual([sleeper.id]);
    expect(game.getSleepers()).toEqual([]);
  });

  it("puts students who slept before back in their beds, unless they are rested already", () => {
    const game = roomGame();
    const sleeper = game.addSleeper({ x: 1, y: 4, name: "Ana", sleep: 10 }, 0, FULL_SLEEP_MS / 2);
    expect(sleeper).toMatchObject({ x: 1, y: 4, name: "Ana", asleep: true });
    expect(game.addSleeper({ x: 2, y: 4 }, 0, FULL_SLEEP_MS)).toBeUndefined(); // rested
    expect(game.addSleeper({ x: 1, y: 4 }, 5, 5)).toBeUndefined(); // the bed is taken
    expect(game.addSleeper({ x: 3, y: 1 }, 5, 5)).toBeUndefined(); // not a bed
    expect(game.removeSleeper(sleeper!.id)).toBe(true);
    expect(game.getSleepers()).toEqual([]);
  });

  it("wakes the student up in their bed with the sleep points they got back", () => {
    const game = roomGame();
    const half = game.addPlayer("a", { x: 1, y: 4, sleep: 0, sleptAt: 1000 }, 1000 + FULL_SLEEP_MS / 2);
    expect(half).toMatchObject({ x: 1, y: 4, sleep: 50 });
    const full = game.addPlayer("b", { x: 2, y: 4, sleep: 40, sleptAt: 1000 }, 1000 + FULL_SLEEP_MS);
    expect(full.sleep).toBe(100);
    expect(full).not.toHaveProperty("asleep");
  });
});


describe("talking to NPCs", () => {
  const hall = openMap(20, 5);

  it("starts the NPC's quest when a student says hi close to them", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1 });
    const result = game.talk("a", "Hello!")!;
    expect(result.messages[0]).toEqual({
      from: "teacher-nilo",
      name: "Teacher Nilo",
      text: "Hello, Tavorin! Welcome to your first class.",
      pt: { name: "Professor Nilo", text: "Olá, Tavorin! Bem-vindo à sua primeira aula." },
    });
    expect(result.messages.at(-1)?.text).toBe("How are you?");
    expect(result.player?.quests).toEqual({ "first-class": 0 });
    expect(game.getConversation("a")).toEqual({ npcId: "teacher-nilo", step: 0, replay: false });
  });

  it("does not answer a hi from too far away", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 6, y: 1 });
    expect(game.talk("a", "hi")).toBeUndefined();
  });

  it("ignores normal chat when the student is not talking to an NPC", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1 });
    expect(game.talk("a", "nice weather today")).toBeUndefined();
  });

  it("lets the nearest NPC answer", () => {
    const game = roomGame([npcAt("teacher-nilo", 1, 1), npcAt("librarian-ivy", 4, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1 });
    expect(game.talk("a", "hi")?.messages[0].name).toBe("Librarian Ivy");
  });

  it("checks the answers and moves on after a right one", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1 });
    game.talk("a", "hi");
    expect(game.talk("a", "banana")?.messages[0].text).toBe("Not quite. Try: I'm fine, thank you.");
    expect(game.getConversation("a")?.step).toBe(0);
    const right = game.talk("a", "I'm fine, thanks")!;
    expect(right.messages.map((m) => m.text)).toEqual(["Great!", "What's your name?"]);
    expect(right.player?.quests).toEqual({ "first-class": 1 });
  });

  it("is heard by the student and by everyone near the NPC, not by players far away", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1 });
    game.addPlayer("far", { x: 12, y: 1 }); // 10 tiles away
    game.addPlayer("near", { x: 9, y: 1 }); // 7 tiles away
    expect(game.talk("a", "hi")?.hearers).toEqual(["a", "near"]);
  });

  it("ends the talk when the student walks away", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1 });
    game.talk("a", "hi");
    for (let i = 0; i < 5; i++) game.handleMove("a", "right", nextStep()); // now 6 tiles away
    expect(game.getConversation("a")).toBeDefined();
    game.handleMove("a", "right", nextStep()); // 7 tiles away
    expect(game.getConversation("a")).toBeUndefined();
    expect(game.talk("a", "I am fine")).toBeUndefined();
  });

  it("costs nothing to finish a quest", () => {
    const game = roomGame([npcAt("cook-bruno", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1 });
    game.talk("a", "hi");
    game.talk("a", "I'd like a pizza, please");
    const done = game.talk("a", "no, thanks")!;
    expect(done.messages.at(-1)?.text).toBe("Quest complete: Lunch Time!");
    expect(done.player).toMatchObject({ sleep: 100, quests: { "lunch-time": "done" } });
    expect(game.getConversation("a")).toBeUndefined();
  });

  it("finishes an errand when the student says hi to the NPC it is for", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1), npcAt("librarian-ivy", 15, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1, quests: { "library-words": 5 } });
    const result = game.talk("a", "hi")!;
    expect(result.messages.map((m) => m.text)).toEqual([
      "Oh, my book! Thank you, Tavorin.",
      "Quest complete: Words in the Library!",
    ]);
    expect(result.player).toMatchObject({ sleep: 100, quests: { "library-words": "done" } });
  });

  it("does not tell everyone about the student when nothing changed", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1 });
    game.talk("a", "hi");
    expect(game.talk("a", "goodbye")?.player).toBeUndefined();
  });

  it(`costs ${MISTAKE_COST} sleep points for a wrong answer`, () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1 });
    game.talk("a", "hi");
    const wrong = game.talk("a", "banana")!;
    expect(wrong.player?.sleep).toBe(100 - MISTAKE_COST);
    expect(game.getConversation("a")).toBeDefined(); // they can try again
  });

  it("sends a student whose last sleep points went in a mistake to bed, and ends the talk", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1, sleep: MISTAKE_COST });
    game.talk("a", "hi");
    const wrong = game.talk("a", "banana")!;
    expect(wrong.player?.sleep).toBe(0);
    expect(wrong.messages.at(-1)?.text).toBe("You look very tired. Go and sleep in the Dormitory!");
    expect(wrong.messages.at(-1)?.pt?.text).toBe("Você parece muito cansado. Vá dormir no dormitório!");
    expect(game.getConversation("a")).toBeUndefined();
  });

  it("only sends a student at 0 sleep points to bed when they say hi", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    game.addPlayer("a", { x: 3, y: 1, sleep: 0 });
    const result = game.talk("a", "hi")!;
    expect(result.messages.map((m) => m.text)).toEqual(["You look very tired. Go and sleep in the Dormitory!"]);
    expect(result.player).toBeUndefined();
    expect(game.getConversation("a")).toBeUndefined();
  });

  it("ignores talk from unknown players", () => {
    const game = roomGame([npcAt("teacher-nilo", 2, 1)], hall);
    expect(game.talk("nobody", "hi")).toBeUndefined();
  });
});

// ---------- Lessons ----------

// Students start at (1,1), right next to the lesson board at (2,1).
// (4,3) is too far from the board to start a lesson.
const L = LESSON_BOARD;
// prettier-ignore
const classroom: TileMap = [
  [1,1,1,1,1,1],
  [1,0,L,0,0,1],
  [1,0,0,0,0,1],
  [1,0,0,0,0,1],
  [1,B,1,1,1,1],
];

function classroomGame() {
  return new Game({ map: classroom, start: { x: 1, y: 1 }, random: alwaysFirst, npcs: [], now: 0 });
}

// Answer the question being asked now: right, or wrong.
function answer(game: Game, id: string, right: boolean, now = 0) {
  const exercise = game.getLessonRun(id)!.queue[0];
  if (exercise.kind === "build") return game.answerLesson(id, right ? rightAnswer(exercise) : [0], now);
  if (exercise.kind === "read") return game.answerLesson(id, 0, now);
  return game.answerLesson(id, right ? exercise.answer : (exercise.answer + 1) % exercise.options.length, now);
}

// Answer every question right (after `wrong` wrong answers) until the lesson ends.
function finishLesson(game: Game, id: string, wrong = 0, now = 0) {
  for (let i = 0; i < wrong; i++) answer(game, id, false, now);
  for (let i = 0; i < 100; i++) {
    const result = answer(game, id, true, now)!;
    if (result.answer.finished) return result;
  }
  throw new Error("the lesson never ended");
}

describe("lessons", () => {
  it("starts a lesson next to the board, with a question but not the answer", () => {
    const game = classroomGame();
    game.addPlayer("a");
    const question = game.startLesson("a", "greetings");
    expect(question).toMatchObject({ lessonId: "greetings", show: "pt", done: 0, total: 7 });
    expect(question?.options).toHaveLength(4);
    expect(question).not.toHaveProperty("answer");
    expect(game.getLessonRun("a")?.lessonId).toBe("greetings");
  });

  it("refuses a lesson away from the board", () => {
    const game = classroomGame();
    game.addPlayer("a", { x: 4, y: 3 });
    expect(game.isNearLessonBoard("a")).toBe(false);
    expect(game.startLesson("a", "greetings")).toBeUndefined();
  });

  it("refuses a locked lesson, a lesson that does not exist, and unknown players", () => {
    const game = classroomGame();
    game.addPlayer("a");
    expect(game.startLesson("a", "polite")).toBeUndefined();
    expect(game.startLesson("a", "dragons")).toBeUndefined();
    expect(game.startLesson("a", 3)).toBeUndefined();
    expect(game.startLesson("nobody", "greetings")).toBeUndefined();
  });

  it("opens a lesson whose lesson before was finished (from the save)", () => {
    const game = classroomGame();
    game.addPlayer("a", { lessons: { greetings: 1 } });
    expect(game.startLesson("a", "polite")?.lessonId).toBe("polite");
  });

  it("says if an answer was right, with both languages, and asks the next question", () => {
    const game = classroomGame();
    game.addPlayer("a");
    game.startLesson("a", "greetings");
    const result = answer(game, "a", true)!;
    expect(result.answer).toMatchObject({ correct: true, done: 1, total: 7 });
    expect(result.answer.solution).toEqual({ en: expect.any(String), pt: expect.any(String) });
    expect(result.answer.options).toHaveLength(4);
    expect(result.answer.next).toMatchObject({ lessonId: "greetings", show: "en", done: 1 });
    expect(result.answer.finished).toBeUndefined();
    expect(result.player).toBeUndefined(); // nothing changed for everyone yet
  });

  it("asks a wrong answer again at the end", () => {
    const game = classroomGame();
    game.addPlayer("a");
    game.startLesson("a", "greetings");
    const first = game.getLessonRun("a")!.queue[0];
    const result = answer(game, "a", false)!;
    expect(result.answer).toMatchObject({ correct: false, done: 0 });
    const queue = game.getLessonRun("a")!.queue;
    expect(queue).toHaveLength(7);
    expect(queue[6]).toMatchObject({ kind: "pick", word: first.kind === "pick" ? first.word : undefined });
  });

  it("checks sentences built from tiles, and ignores a list of tiles that is not possible", () => {
    const game = classroomGame();
    game.addPlayer("a", { lessons: { greetings: 1 } });
    game.startLesson("a", "polite");
    while (game.getLessonRun("a")!.queue[0].kind !== "build") answer(game, "a", true);
    for (const bad of [[], [0, 0], [99], 0]) expect(game.answerLesson("a", bad)).toBeUndefined();
    const result = finishLesson(game, "a");
    expect(result.answer.finished).toMatchObject({ stars: 3 });
    expect(result.player?.lessons.polite).toBe(3);
  });

  it("ignores answers that are not an option, and answers outside a lesson", () => {
    const game = classroomGame();
    game.addPlayer("a");
    expect(game.answerLesson("a", 0)).toBeUndefined();
    game.startLesson("a", "greetings");
    for (const bad of [4, -1, "0", 0.5, null]) expect(game.answerLesson("a", bad)).toBeUndefined();
    expect(game.getLessonRun("a")?.done).toBe(0);
  });

  it("gives XP and stars at the end, costs no sleep points, and opens the next lesson", () => {
    const game = classroomGame();
    game.addPlayer("a");
    game.startLesson("a", "greetings");
    const result = finishLesson(game, "a");
    expect(result.answer.finished).toEqual({ stars: 3, best: 3, xp: LESSON_XP, gold: 15 });
    expect(result.answer.next).toBeUndefined();
    expect(result.player).toMatchObject({ xp: LESSON_XP, gold: 15, lessons: { greetings: 3 }, sleep: 100 });
    expect(game.getLessonRun("a")).toBeUndefined();
    expect(game.startLesson("a", "polite")).toBeDefined();
  });

  it("gives fewer stars for mistakes, and keeps the best stars when played again", () => {
    const game = classroomGame();
    game.addPlayer("a");
    game.startLesson("a", "greetings");
    expect(finishLesson(game, "a", 2).answer.finished).toEqual({ stars: 1, best: 1, xp: LESSON_XP, gold: 5 });
    game.startLesson("a", "greetings");
    expect(finishLesson(game, "a").answer.finished).toEqual({ stars: 3, best: 3, xp: LESSON_XP, gold: 15 });
    game.startLesson("a", "greetings");
    const again = finishLesson(game, "a", 1);
    expect(again.answer.finished).toEqual({ stars: 2, best: 3, xp: LESSON_XP, gold: 10 });
    expect(again.player).toMatchObject({ xp: 3 * LESSON_XP, gold: 5 + 15 + 10, lessons: { greetings: 3 } });
  });

  it("tells the student their stars after every answer", () => {
    const game = classroomGame();
    game.addPlayer("a");
    game.startLesson("a", "greetings");
    expect(answer(game, "a", true)!.answer.stars).toBe(3);
    const wrong = answer(game, "a", false)!.answer;
    expect(wrong.stars).toBe(2);
    expect(wrong.next?.stars).toBe(2);
  });

  it(`costs ${MISTAKE_COST} sleep points for a wrong answer, and tells everyone`, () => {
    const game = classroomGame();
    game.addPlayer("a");
    game.startLesson("a", "greetings");
    expect(answer(game, "a", true)!.player).toBeUndefined();
    expect(answer(game, "a", false)!.player?.sleep).toBe(100 - MISTAKE_COST);
  });

  it("never fails the lesson: after many mistakes it goes on, worth 1 star", () => {
    const game = classroomGame();
    game.addPlayer("a");
    game.startLesson("a", "greetings");
    for (let i = 0; i < 4; i++) expect(answer(game, "a", false)!.answer.next).toBeDefined();
    const result = finishLesson(game, "a");
    expect(result.answer.finished).toMatchObject({ stars: 1 });
    expect(result.player).toMatchObject({ sleep: 100 - 4 * MISTAKE_COST, lessons: { greetings: 1 } });
  });

  it("stops the lesson when a mistake takes the last sleep points: nothing is earned", () => {
    const game = classroomGame();
    game.addPlayer("a", { sleep: MISTAKE_COST, lessons: { greetings: 2 } });
    game.startLesson("a", "greetings");
    const result = answer(game, "a", false)!;
    expect(result.answer).toMatchObject({ correct: false, tooTired: true });
    expect(result.answer.next).toBeUndefined();
    expect(result.player).toMatchObject({ sleep: 0, xp: 0, gold: 0, lessons: { greetings: 2 } });
    expect(game.getLessonRun("a")).toBeUndefined();
    expect(game.answerLesson("a", 0)).toBeUndefined();
  });

  it("refuses a lesson to a student at 0 sleep points", () => {
    const game = classroomGame();
    game.addPlayer("a", { sleep: 0 });
    expect(game.isTooTired("a")).toBe(true);
    expect(game.startLesson("a", "greetings")).toBeUndefined();
  });

  it("gives nothing for a lesson left before the end", () => {
    const game = classroomGame();
    game.addPlayer("a");
    game.startLesson("a", "greetings");
    answer(game, "a", true);
    expect(game.quitLesson("a")).toBe(true);
    expect(game.answerLesson("a", 0)).toBeUndefined();
    expect(game.getPlayer("a")).toMatchObject({ xp: 0, lessons: {} });
  });

  it("ends the lesson when the student leaves", () => {
    const game = classroomGame();
    game.addPlayer("b");
    game.startLesson("b", "greetings");
    game.removePlayer("b");
    expect(game.getLessonRun("b")).toBeUndefined();
  });
});

// ---------- The Daily Review ----------

const NOON = new Date(2026, 11, 21, 12).getTime();
const LAST_LESSON = LESSONS[LESSONS.length - 1].id;

function reviewGame(openAll = false) {
  return new Game({ map: classroom, start: { x: 1, y: 1 }, random: alwaysFirst, npcs: [], now: 0, openAll });
}

describe("the Daily Review", () => {
  it("stays closed until the last lesson of the course is finished", () => {
    const game = reviewGame();
    game.addPlayer("a");
    expect(game.startDaily("a", 0, NOON)).toBeUndefined();
    game.addPlayer("b", { lessons: { [LAST_LESSON]: 1 } });
    expect(game.startDaily("b", 0, NOON)).toMatchObject({ lessonId: "daily:0", done: 0 });
  });

  it("opens every lesson and the Daily Review in test mode", () => {
    const game = reviewGame(true);
    expect(game.openAll).toBe(true);
    game.addPlayer("a");
    expect(game.startLesson("a", LAST_LESSON)?.lessonId).toBe(LAST_LESSON);
    game.quitLesson("a");
    expect(game.startDaily("a", 0, NOON)?.lessonId).toBe("daily:0");
  });

  it("refuses levels that are not open yet, and anything that is not a level", () => {
    const game = reviewGame(true);
    game.addPlayer("a");
    expect(game.startDaily("a", 1, NOON)).toBeUndefined();
    expect(game.startDaily("a", 6, NOON)).toBeUndefined();
    expect(game.startDaily("a", "0", NOON)).toBeUndefined();
    expect(game.startDaily("nobody", 0, NOON)).toBeUndefined();
  });

  it("needs the student next to the lesson board", () => {
    const game = reviewGame(true);
    game.addPlayer("a", { x: 4, y: 3 });
    expect(game.startDaily("a", 0, NOON)).toBeUndefined();
  });

  it("pays like a lesson, keeps today's stars and opens the next level", () => {
    const game = reviewGame(true);
    game.addPlayer("a");
    game.startDaily("a", 0, NOON);
    const result = finishLesson(game, "a", 0, NOON);
    expect(result.answer.finished).toMatchObject({ stars: 3, best: 3, xp: LESSON_XP });
    expect(game.getPlayer("a")?.review).toMatchObject({ day: "2026-12-21", stars: [3] });
    expect(game.getPlayer("a")?.lessons).toEqual({});
    expect(game.startDaily("a", 1, NOON)?.kind).toBe("read");
  });

  it("remembers exercises answered wrong, and forgets them when practiced right", () => {
    const game = reviewGame(true);
    game.addPlayer("a");
    game.startLesson("a", "greetings");
    const key = exerciseKey(game.getLessonRun("a")!.queue[0])!;
    answer(game, "a", false);
    expect(game.getPlayer("a")?.review.weak).toEqual([key]);
    game.quitLesson("a");
    game.startDaily("a", 0, NOON);
    expect(exerciseKey(game.getLessonRun("a")!.queue[0])).toBe(key);
    answer(game, "a", true, NOON);
    expect(game.getPlayer("a")?.review.weak).toEqual([]);
  });

  it("gives double XP for 15 minutes after the final challenge", () => {
    const game = reviewGame(true);
    game.addPlayer("a");
    for (let level = 0; level < DAILY_PLAN.length; level++) {
      game.startDaily("a", level, NOON);
      const result = finishLesson(game, "a", 0, NOON);
      if (level === DAILY_PLAN.length - 1) expect(result.answer.finished?.boost).toBe(BOOST_MS);
      else expect(result.answer.finished?.boost).toBeUndefined();
    }
    expect(game.getPlayer("a")?.review.boostUntil).toBe(NOON + BOOST_MS);

    game.startLesson("a", "greetings");
    expect(finishLesson(game, "a", 0, NOON + 1000).answer.finished?.xp).toBe(LESSON_XP * 2);
    game.startLesson("a", "greetings");
    expect(finishLesson(game, "a", 0, NOON + BOOST_MS).answer.finished?.xp).toBe(LESSON_XP);
  });
});

// ---------- Gold and the shop ----------

describe("the shop", () => {
  it("sells an item for gold, and the student can then wear it", () => {
    const game = newGame();
    game.addPlayer("a", { gold: 100 });
    const bought = game.handleBuy("a", "fox");
    expect(bought).toMatchObject({ gold: 50, owned: ["fox"] });
    expect(game.handlePet("a", "fox")).toMatchObject({ pet: "fox" });
  });

  it("refuses without enough gold, twice the same item, an unknown item, or an unknown player", () => {
    const game = newGame();
    game.addPlayer("a", { gold: 30 });
    expect(game.handleBuy("a", "owl")).toBeUndefined();
    expect(game.handleBuy("a", "glasses")).toMatchObject({ gold: 10 });
    expect(game.handleBuy("a", "glasses")).toBeUndefined();
    expect(game.handleBuy("a", "dragon")).toBeUndefined();
    expect(game.handleBuy("nobody", "glasses")).toBeUndefined();
    expect(game.getPlayer("a")).toMatchObject({ gold: 10, owned: ["glasses"] });
  });

  it("does not let anyone wear an outfit, pet or add-on they did not buy", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleOutfit("a", "graduate")).toBeUndefined();
    expect(game.handlePet("a", "owl")).toBeUndefined();
    expect(game.handleAddon("a", "crown")).toBeUndefined();
    expect(game.getPlayer("a")).toMatchObject({ outfit: "traveler", pet: "cat", addon: "none" });
  });

  it("still lets everyone wear the free outfits and pets", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleOutfit("a", "guard")).toMatchObject({ outfit: "guard" });
    expect(game.handlePet("a", "bunny")).toMatchObject({ pet: "bunny" });
  });

  it("wears one bought add-on at a time, or none", () => {
    const game = newGame();
    game.addPlayer("a", { gold: 100 });
    game.handleBuy("a", "glasses");
    game.handleBuy("a", "scarf");
    expect(game.handleAddon("a", "glasses")).toMatchObject({ addon: "glasses" });
    expect(game.handleAddon("a", "glasses")).toBeUndefined(); // nothing changes
    expect(game.handleAddon("a", "scarf")).toMatchObject({ addon: "scarf" });
    expect(game.handleAddon("a", "none")).toMatchObject({ addon: "none" });
    expect(game.handleAddon("a", "cape")).toBeUndefined();
  });

  it("does not let outside code change the bought items through returned players", () => {
    const game = newGame();
    game.addPlayer("a");
    game.getPlayer("a")!.owned.push("owl");
    expect(game.handlePet("a", "owl")).toBeUndefined();
  });
});

// ---------- The Listening Room ----------

// Students start at (1,1), right next to the disco machine at (2,1).
// (4,3) is too far from it to play.
const J = JUKEBOX;
// prettier-ignore
const listeningRoom: TileMap = [
  [1,1,1,1,1,1],
  [1,0,J,0,0,1],
  [1,0,0,0,0,1],
  [1,0,0,0,0,1],
  [1,B,1,1,1,1],
];

function listeningGame() {
  return new Game({ map: listeningRoom, start: { x: 1, y: 1 }, random: alwaysFirst, npcs: [], now: 0 });
}

// The right words of the line the student must answer now.
function rightWordsNow(game: Game, id: string): string[] {
  const run = game.getSongRun(id)!;
  return splitLine(findSong(run.songId)!.lines[run.line].en).answers.map((accepted) => accepted[0]);
}

// Answer every line (the first `wrong` lines with wrong words) until the song ends.
function finishSong(game: Game, id: string, wrong = 0) {
  for (let i = 0; i < 100; i++) {
    const run = game.getSongRun(id)!;
    const words = i < wrong ? rightWordsNow(game, id).map(() => "nope") : rightWordsNow(game, id);
    const result = game.answerSongLine(id, { line: run.line, words })!;
    if (result.answer.finished) return result;
  }
  throw new Error("the song never ended");
}

describe("the Listening Room", () => {
  it("starts a song next to the disco machine, with blanks but not the missing words", () => {
    const game = listeningGame();
    game.addPlayer("a");
    const song = game.startSong("a", "good-morning-sun");
    expect(song).toMatchObject({ songId: "good-morning-sun", line: 0, file: "good-morning-sun.mp3" });
    expect(song!.lines[0].pieces).toEqual(["Good morning, sun, I ", null, " my eyes"]);
    expect(JSON.stringify(song)).not.toContain("open");
    expect(game.getSongRun("a")).toMatchObject({ songId: "good-morning-sun", line: 0, right: 0, total: 4 });
  });

  it("refuses a song away from the machine, a song that does not exist, and unknown players", () => {
    const game = listeningGame();
    game.addPlayer("a", { x: 4, y: 3 });
    expect(game.isNearJukebox("a")).toBe(false);
    expect(game.startSong("a", "good-morning-sun")).toBeUndefined();
    game.addPlayer("b");
    expect(game.startSong("b", "dragons")).toBeUndefined();
    expect(game.startSong("b", 3)).toBeUndefined();
    expect(game.startSong("nobody", "good-morning-sun")).toBeUndefined();
  });

  it("checks the words of a line, says the right ones, and moves to the next line with gaps", () => {
    const game = listeningGame();
    game.addPlayer("a");
    game.startSong("a", "good-morning-sun");
    const result = game.answerSongLine("a", { line: 0, words: ["Open"] })!;
    expect(result.answer).toEqual({ line: 0, right: [true], words: ["open"], next: 2, score: 1, total: 4 });
    expect(result.player).toBeUndefined();
    const wrong = game.answerSongLine("a", { line: 2, words: ["cake"] })!;
    expect(wrong.answer).toMatchObject({ right: [false], words: ["bread"], next: 4, score: 1 });
  });

  it("ignores answers for another line, bad answers, and answers outside a song", () => {
    const game = listeningGame();
    game.addPlayer("a");
    expect(game.answerSongLine("a", { line: 0, words: ["open"] })).toBeUndefined();
    game.startSong("a", "good-morning-sun");
    for (const bad of [{ line: 2, words: ["bread"] }, { line: 0, words: [] }, { line: 0 }, "open", null]) {
      expect(game.answerSongLine("a", bad)).toBeUndefined();
    }
    expect(game.getSongRun("a")).toMatchObject({ line: 0, right: 0 });
  });

  it("gives XP, gold and stars at the end, and keeps the best stars", () => {
    const game = listeningGame();
    game.addPlayer("a");
    game.startSong("a", "good-morning-sun");
    const perfect = finishSong(game, "a");
    expect(perfect.answer.finished).toEqual({ stars: 3, best: 3, xp: SONG_XP, gold: 15 });
    expect(perfect.player).toMatchObject({ xp: SONG_XP, gold: 15, songs: { "good-morning-sun": 3 } });
    expect(game.getSongRun("a")).toBeUndefined();

    game.startSong("a", "good-morning-sun");
    const worse = finishSong(game, "a", 1); // 3 of 4 right
    expect(worse.answer.finished).toEqual({ stars: 1, best: 3, xp: SONG_XP, gold: 5 });
    expect(worse.player).toMatchObject({ xp: 2 * SONG_XP, gold: 20, songs: { "good-morning-sun": 3 } });
  });

  it(`costs ${MISTAKE_COST} sleep points for every wrong word, and tells everyone`, () => {
    const game = listeningGame();
    game.addPlayer("a");
    game.startSong("a", "good-morning-sun");
    game.answerSongLine("a", { line: 0, words: ["open"] });
    const wrong = game.answerSongLine("a", { line: 2, words: ["cake"] })!;
    expect(wrong.player?.sleep).toBe(100 - MISTAKE_COST);
    expect(wrong.answer.tooTired).toBeUndefined();
  });

  it("stops the song when mistakes take the last sleep points: nothing is earned", () => {
    const game = listeningGame();
    game.addPlayer("a", { sleep: MISTAKE_COST });
    game.startSong("a", "good-morning-sun");
    const wrong = game.answerSongLine("a", { line: 0, words: ["shut"] })!;
    expect(wrong.answer).toMatchObject({ right: [false], tooTired: true });
    expect(wrong.player).toMatchObject({ sleep: 0, xp: 0, gold: 0, songs: {} });
    expect(game.getSongRun("a")).toBeUndefined();
  });

  it("refuses a song to a student at 0 sleep points", () => {
    const game = listeningGame();
    game.addPlayer("a", { sleep: 0 });
    expect(game.startSong("a", "good-morning-sun")).toBeUndefined();
  });

  it("reads aloud only lines the student has reached", () => {
    const game = listeningGame();
    game.addPlayer("a");
    expect(game.hearSongLine("a", 0)).toBeUndefined(); // not playing
    game.startSong("a", "good-morning-sun");
    expect(game.hearSongLine("a", 0)).toBe("Good morning, sun, I open my eyes");
    expect(game.hearSongLine("a", 1)).toBeUndefined(); // still on line 0
  });

  it("gives nothing for a song stopped before the end, and ends it when the student leaves", () => {
    const game = listeningGame();
    game.addPlayer("a");
    game.startSong("a", "good-morning-sun");
    game.answerSongLine("a", { line: 0, words: ["open"] });
    expect(game.quitSong("a")).toBe(true);
    expect(game.getPlayer("a")).toMatchObject({ xp: 0, gold: 0, songs: {} });
    game.startSong("a", "good-morning-sun");
    game.removePlayer("a");
    expect(game.getSongRun("a")).toBeUndefined();
  });
});
