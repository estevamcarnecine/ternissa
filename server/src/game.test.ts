import { describe, expect, it } from "vitest";
import { Game, START_POSITION, isDirection, type GameOptions } from "./game";
import type { TileMap } from "./map";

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

// These tests use small maps instead of the village: characters start at (1,1),
// and the creature's hunting zone covers the whole small map.
const SMALL_WORLD: GameOptions = {
  start: { x: 1, y: 1 },
  huntingZone: { minX: 0, minY: 0, maxX: 99, maxY: 99 },
};

// The monster sits at (2,2), out of the way of these tests.
function newGame() {
  return new Game({ ...SMALL_WORLD, map: testMap, random: alwaysFirst, monsterSpawn: { x: 2, y: 2 } });
}

describe("joining", () => {
  it("gives a new player a name, the Traveler outfit in the default colors, a cat, 100 hitpoints and the start position, looking down", () => {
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
      health: 100,
      maxHealth: 100,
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
      monsterSpawn: { x: 2, y: 2 },
    });
    const player = game.addPlayer("a");
    expect(player.name).toBe("Torka");
  });

  it("does not let outside code change the game through returned players", () => {
    const game = newGame();
    const returned = game.addPlayer("a");
    returned.x = 99;
    game.getPlayers()[0].health = 1;
    game.getPlayer("a")!.name = "Hacker";
    game.getPlayer("a")!.colors.head = "pink";
    game.getPlayers()[0].colors.boots = "red";
    expect(game.getPlayer("a")).toMatchObject({ name: "Tavorin", x: 1, y: 1, health: 100 });
    expect(game.getPlayer("a")?.colors).toMatchObject({ head: "green", boots: "brown" });
    expect(game.addPlayer("b")).toMatchObject({ x: 1, y: 1 }); // the start tile did not change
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
    expect(game.handleMove("a", "down")).toBeUndefined();
  });
});

describe("moving", () => {
  it("moves a player when the tile is free", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleMove("a", "down");
    expect(result?.moved).toBe(true);
    expect(result?.player).toMatchObject({ x: 1, y: 2 });
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 2 });
  });

  it("reports 'not moved' when a wall is in the way", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleMove("a", "right");
    expect(result?.moved).toBe(false);
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 1 });
  });

  it("ignores bad input from the client", () => {
    const game = newGame();
    game.addPlayer("a");
    for (const bad of ["jump", "", 42, null, undefined, { x: 5 }, ["down"]]) {
      expect(game.handleMove("a", bad)).toBeUndefined();
    }
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 1 });
  });

  it("ignores moves from unknown players", () => {
    const game = newGame();
    expect(game.handleMove("nobody", "down")).toBeUndefined();
  });

  it("turns the player toward the key pressed", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleMove("a", "down");
    expect(result).toMatchObject({ moved: true, turned: false }); // already looking down
    expect(game.getPlayer("a")?.facing).toBe("down");
  });

  it("turns the player even when a wall is in the way", () => {
    const game = newGame();
    game.addPlayer("a");
    const result = game.handleMove("a", "right"); // wall at (2,1)
    expect(result).toMatchObject({ moved: false, turned: true });
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 1, facing: "right" });
  });

  it("does not report a turn when facing the same way again", () => {
    const game = newGame();
    game.addPlayer("a");
    game.handleMove("a", "right");
    expect(game.handleMove("a", "right")).toMatchObject({ moved: false, turned: false });
  });

  it("keeps each player's position separate", () => {
    const game = newGame();
    game.addPlayer("a");
    game.addPlayer("b");
    game.handleMove("a", "down");
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 2 });
    expect(game.getPlayer("b")).toMatchObject({ x: 1, y: 1 });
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

  it("is only for looks: a pet changes nothing about fighting or health", () => {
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
  it("sends a player's message with only their name and the text", () => {
    const game = newGame();
    game.addPlayer("a");
    expect(game.handleChat("a", "  hello  ")).toEqual({ name: "Tavorin", text: "hello" });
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

// ---------- An open room for fighting, healing and the protection zone ----------

// Players start at (1,1). In this room the protection zone is just that
// start tile, so one step to the right, to (2,1), leaves the zone.
// prettier-ignore
const roomMap: TileMap = [
  [1,1,1,1,1,1,1],
  [1,0,0,0,0,0,1],
  [1,0,0,0,0,0,1],
  [1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1],
];
const roomZone = { minX: 1, minY: 1, maxX: 1, maxY: 1 };

// random() decides names, monster steps and damage. Some handy values:
//   STAY: the monster stands still; characters hit for 30, creatures for 15
//   LOW:  characters and creatures hit for 1 (and the monster would step up)
//   LEFT / RIGHT: the monster steps that way
const STAY = () => 0.99;
const LOW = () => 0;
const LEFT = () => 0.4;
const RIGHT = () => 0.6;

const MONSTER = "monster-1";

// By default the monster is at (3,1): next to (2,1), one step out of the zone.
function roomGame(options: GameOptions = {}) {
  return new Game({
    ...SMALL_WORLD,
    map: roomMap,
    protectionZone: roomZone,
    random: STAY,
    monsterSpawn: { x: 3, y: 1 },
    ...options,
  });
}

// Add a player and step them out of the zone to (2,1).
function addPlayerOutside(game: Game, id: string) {
  game.addPlayer(id);
  game.handleMove(id, "right");
}

describe("the protection zone", () => {
  it("is where the game says it is", () => {
    const game = roomGame();
    expect(game.isInProtectionZone({ x: 1, y: 1 })).toBe(true);
    expect(game.isInProtectionZone({ x: 2, y: 1 })).toBe(false);
  });

  it("in the real game, is the inside of the depot, where characters start", () => {
    const game = new Game();
    expect(game.addPlayer("a")).toMatchObject(START_POSITION);
    expect(game.isInProtectionZone(START_POSITION)).toBe(true);
    expect(game.isInProtectionZone({ x: 2, y: 2 })).toBe(true); // top-left of the depot floor
    expect(game.isInProtectionZone({ x: 6, y: 5 })).toBe(true); // bottom-right
    expect(game.isInProtectionZone({ x: 4, y: 6 })).toBe(false); // the depot door
    expect(game.isInProtectionZone({ x: 4, y: 7 })).toBe(false); // the road outside
  });
});

describe("the hunting zone", () => {
  // A room split by a fence-like wall at x = 3, with a gate at (3,2).
  // The hunting zone is the right side, x 4 to 6. Characters start left, at (1,2).
  // prettier-ignore
  const fencedMap: TileMap = [
    [1,1,1,1,1,1,1,1],
    [1,0,0,1,0,0,0,1],
    [1,0,0,0,0,0,0,1],
    [1,0,0,1,0,0,0,1],
    [1,1,1,1,1,1,1,1],
  ];
  const fenced = (options: GameOptions = {}) =>
    new Game({
      map: fencedMap,
      start: { x: 1, y: 2 },
      protectionZone: { minX: 1, minY: 1, maxX: 1, maxY: 1 }, // out of the way
      huntingZone: { minX: 4, minY: 1, maxX: 6, maxY: 3 },
      random: LEFT,
      ...options,
    });

  it("the creature never wanders out of it", () => {
    const game = fenced({ monsterSpawn: { x: 4, y: 2 } }); // at the edge, wants to step left
    for (let now = 1000; now <= 10_000; now += 1000) {
      game.update(now);
      expect(game.isInHuntingZone(game.getMonster())).toBe(true);
    }
    expect(game.getMonster()).toMatchObject({ x: 4, y: 2 });
  });

  it("the creature does not chase characters outside it", () => {
    const game = fenced({ random: RIGHT, monsterSpawn: { x: 5, y: 2 } });
    game.addPlayer("a"); // at (1,2), in the village, 4 steps away
    game.update(1000);
    expect(game.getMonster()).toMatchObject({ x: 6, y: 2 }); // wandered right, did not chase left
  });

  it("the creature chases characters inside it, but stops at its edge", () => {
    const game = fenced({ monsterSpawn: { x: 6, y: 1 } });
    game.addPlayer("a");
    game.handleMove("a", "right");
    game.handleMove("a", "right");
    game.handleMove("a", "right"); // at (4,2), just inside
    game.update(1000);
    expect(game.getMonster()).toMatchObject({ x: 6, y: 2 }); // one step closer, toward (5,2)

    game.handleMove("a", "left"); // back to the gate (3,2), outside the hunting zone
    game.handleMove("a", "left"); // (2,2), in the village
    for (let now = 1500; now <= 6000; now += 500) {
      game.update(now);
      expect(game.isInHuntingZone(game.getMonster())).toBe(true);
    }
  });

  it("the creature can still hit a character standing right next to it at the gate", () => {
    const game = fenced({ random: STAY, monsterSpawn: { x: 4, y: 2 } });
    game.addPlayer("a");
    game.handleMove("a", "right");
    game.handleMove("a", "right"); // at the gate (3,2), next to the creature at (4,2)
    game.update(0);
    expect(game.getPlayer("a")?.health).toBe(85);
  });
});

describe("characters attacking a creature", () => {
  it("hit for a random 1 to 30 damage", () => {
    const strong = roomGame({ random: STAY });
    addPlayerOutside(strong, "a");
    expect(strong.handleAttack("a", MONSTER, 1000)?.health).toBe(50 - 30);

    const weak = roomGame({ random: LOW });
    addPlayerOutside(weak, "a");
    expect(weak.handleAttack("a", MONSTER, 1000)?.health).toBe(50 - 1);
  });

  it("must name the right creature", () => {
    const game = roomGame();
    addPlayerOutside(game, "a");
    for (const bad of ["monster-2", "", 42, null, undefined, { id: MONSTER }]) {
      expect(game.handleAttack("a", bad, 1000)).toBeUndefined();
    }
    expect(game.getMonster().health).toBe(50);
  });

  it("cannot hit a creature that is far away", () => {
    const game = roomGame({ monsterSpawn: { x: 5, y: 3 } });
    addPlayerOutside(game, "a");
    expect(game.handleAttack("a", MONSTER, 1000)).toBeUndefined();
  });

  it("cannot hit a creature that is only diagonal", () => {
    const game = roomGame({ monsterSpawn: { x: 3, y: 2 } });
    addPlayerOutside(game, "a"); // at (2,1)
    expect(game.handleAttack("a", MONSTER, 1000)).toBeUndefined();
  });

  it("cannot attack from inside the protection zone", () => {
    const game = roomGame({ monsterSpawn: { x: 2, y: 1 } }); // right next to the zone
    game.addPlayer("a"); // stays in the zone at (1,1)
    expect(game.handleAttack("a", MONSTER, 1000)).toBeUndefined();
    expect(game.getMonster().health).toBe(50);
  });

  it("can attack only once every half second", () => {
    const game = roomGame({ random: LOW });
    addPlayerOutside(game, "a");
    expect(game.handleAttack("a", MONSTER, 1000)?.health).toBe(49);
    expect(game.handleAttack("a", MONSTER, 1499)).toBeUndefined();
    expect(game.handleAttack("a", MONSTER, 1500)?.health).toBe(48);
  });

  it("each have their own half-second wait", () => {
    const game = roomGame({ random: LOW });
    addPlayerOutside(game, "a");
    addPlayerOutside(game, "b");
    expect(game.handleAttack("a", MONSTER, 1000)?.health).toBe(49);
    expect(game.handleAttack("b", MONSTER, 1001)?.health).toBe(48);
  });

  it("kill the creature when its hitpoints reach 0", () => {
    const game = roomGame({ random: STAY }); // 30 damage per hit
    addPlayerOutside(game, "a");
    game.handleAttack("a", MONSTER, 1000); // 50 -> 20
    game.handleAttack("a", MONSTER, 1500); // 20 -> 0
    expect(game.getMonster()).toMatchObject({ health: 0, alive: false });
  });

  it("cannot hit a dead creature", () => {
    const game = roomGame({ random: STAY });
    addPlayerOutside(game, "a");
    game.handleAttack("a", MONSTER, 1000);
    game.handleAttack("a", MONSTER, 1500);
    expect(game.handleAttack("a", MONSTER, 3000)).toBeUndefined();
  });

  it("ignores attacks from unknown players", () => {
    const game = roomGame();
    expect(game.handleAttack("nobody", MONSTER, 1000)).toBeUndefined();
  });
});

describe("a creature attacking characters", () => {
  it("hits a character next to it, outside the zone, for a random 1 to 15", () => {
    const strong = roomGame({ random: STAY });
    addPlayerOutside(strong, "a");
    const result = strong.update(0);
    expect(strong.getPlayer("a")?.health).toBe(100 - 15);
    expect(result.changedPlayers).toEqual([strong.getPlayer("a")]);

    const weak = roomGame({ random: LOW });
    addPlayerOutside(weak, "a");
    weak.update(0);
    expect(weak.getPlayer("a")?.health).toBe(100 - 1);
  });

  it("hits at most once per second", () => {
    const game = roomGame({ random: STAY });
    addPlayerOutside(game, "a");
    game.update(0);
    expect(game.getPlayer("a")?.health).toBe(85);
    expect(game.update(999).changedPlayers).toEqual([]);
    expect(game.getPlayer("a")?.health).toBe(85);
    game.update(1000);
    expect(game.getPlayer("a")?.health).toBe(70);
  });

  it("never hits a character inside the protection zone", () => {
    const game = roomGame({ monsterSpawn: { x: 2, y: 1 } }); // right next to the zone
    game.addPlayer("a"); // in the zone at (1,1)
    for (let now = 0; now <= 5000; now += 100) game.update(now);
    expect(game.getPlayer("a")?.health).toBe(100);
  });

  it("does not hit characters who are far away or diagonal", () => {
    const game = roomGame({ monsterSpawn: { x: 3, y: 2 } });
    addPlayerOutside(game, "a"); // at (2,1), diagonal to the monster
    game.update(0);
    expect(game.getPlayer("a")?.health).toBe(100);
  });

  it("stops wandering while it is fighting", () => {
    const game = roomGame({ random: RIGHT }); // it would step right if it could
    addPlayerOutside(game, "a");
    game.update(1000); // step time has come, but a character is next to it
    expect(game.getMonster()).toMatchObject({ x: 3, y: 1 });
    expect(game.getPlayer("a")!.health).toBeLessThan(100);
  });

  it("sends a character at 0 hitpoints back to the start with full health", () => {
    const game = roomGame({ random: STAY }); // 15 damage per hit
    addPlayerOutside(game, "a");

    for (let hit = 0; hit < 6; hit++) game.update(hit * 1000); // 6 hits: 100 -> 10
    expect(game.getPlayer("a")).toMatchObject({ x: 2, y: 1, health: 10 });

    const result = game.update(6000); // 7th hit: 10 -> 0
    expect(game.getPlayer("a")).toMatchObject({ x: 1, y: 1, health: 100 });
    expect(result.changedPlayers[0]).toMatchObject({ id: "a", x: 1, y: 1, health: 100 });
  });
});

describe("creature respawn", () => {
  it("comes back 5 seconds after dying, with full health", () => {
    const game = roomGame({ random: STAY });
    addPlayerOutside(game, "a");
    game.handleAttack("a", MONSTER, 1000);
    game.handleAttack("a", MONSTER, 1500); // dies at 1500

    expect(game.update(6499).monsterChanged).toBe(false);
    expect(game.getMonster().alive).toBe(false);

    expect(game.update(6500).monsterChanged).toBe(true);
    expect(game.getMonster()).toMatchObject({ x: 3, y: 1, health: 50, alive: true });
  });

  it("waits while a character stands on its spawn point", () => {
    const game = roomGame({ random: STAY });
    addPlayerOutside(game, "a");
    game.handleAttack("a", MONSTER, 1000);
    game.handleAttack("a", MONSTER, 1500);

    game.handleMove("a", "right"); // onto the spawn point (3,1)
    expect(game.update(6500).monsterChanged).toBe(false);

    game.handleMove("a", "down"); // step off it
    expect(game.update(6600).monsterChanged).toBe(true);
    expect(game.getMonster().alive).toBe(true);
  });
});

describe("creature walking and blocking", () => {
  it("characters cannot walk onto a living creature", () => {
    const game = roomGame();
    addPlayerOutside(game, "a"); // at (2,1), the monster at (3,1)
    expect(game.handleMove("a", "right")?.moved).toBe(false);
  });

  it("characters can walk onto the tile of a dead creature", () => {
    const game = roomGame({ random: STAY });
    addPlayerOutside(game, "a");
    game.handleAttack("a", MONSTER, 1000);
    game.handleAttack("a", MONSTER, 1500);
    expect(game.handleMove("a", "right")?.moved).toBe(true);
  });

  it("takes one step per second", () => {
    const game = roomGame({ random: RIGHT, monsterSpawn: { x: 3, y: 2 } });
    expect(game.update(999).monsterChanged).toBe(false); // too early
    expect(game.update(1000).monsterChanged).toBe(true);
    expect(game.getMonster()).toMatchObject({ x: 4, y: 2 });
    expect(game.update(1500).monsterChanged).toBe(false); // too early again
    expect(game.update(2000).monsterChanged).toBe(true);
    expect(game.getMonster()).toMatchObject({ x: 5, y: 2 });
  });

  it("never walks into a wall", () => {
    const game = roomGame({ random: RIGHT, monsterSpawn: { x: 5, y: 2 } });
    expect(game.update(1000).monsterChanged).toBe(false);
    expect(game.getMonster()).toMatchObject({ x: 5, y: 2 });
  });

  it("never walks into the protection zone", () => {
    const game = roomGame({ random: LEFT, monsterSpawn: { x: 2, y: 1 } }); // the zone is left of it
    expect(game.update(1000).monsterChanged).toBe(false);
    expect(game.getMonster()).toMatchObject({ x: 2, y: 1 });
  });

  it("never walks onto a character, even one in the zone", () => {
    const game = roomGame({ random: LEFT, monsterSpawn: { x: 2, y: 1 } });
    game.addPlayer("a"); // at (1,1), in the zone, left of the monster
    expect(game.update(1000).monsterChanged).toBe(false);
    expect(game.getMonster()).toMatchObject({ x: 2, y: 1 });
  });

  it("sometimes stands still", () => {
    const game = roomGame({ random: STAY, monsterSpawn: { x: 3, y: 2 } });
    expect(game.update(1000).monsterChanged).toBe(false);
    expect(game.getMonster()).toMatchObject({ x: 3, y: 2 });
  });
});

describe("creature chasing", () => {
  const distanceToMonster = (game: Game, id: string) => {
    const p = game.getPlayer(id)!;
    const m = game.getMonster();
    return Math.abs(p.x - m.x) + Math.abs(p.y - m.y);
  };

  it("walks toward a character outside the zone", () => {
    const game = roomGame({ monsterSpawn: { x: 5, y: 3 } });
    addPlayerOutside(game, "a"); // at (2,1), 5 steps away
    expect(game.update(1000).monsterChanged).toBe(true);
    expect(distanceToMonster(game, "a")).toBe(4);
  });

  it("does not chase a character inside the zone", () => {
    // It wanders right (away) instead of chasing left toward the zone.
    const game = roomGame({ random: RIGHT, monsterSpawn: { x: 3, y: 1 } });
    game.addPlayer("a"); // stays in the zone at (1,1)
    game.update(1000);
    expect(game.getMonster()).toMatchObject({ x: 4, y: 1 });
  });

  it("chases the nearest character", () => {
    const game = roomGame({ monsterSpawn: { x: 5, y: 3 } });
    addPlayerOutside(game, "far"); // at (2,1), 5 steps away
    addPlayerOutside(game, "near");
    game.handleMove("near", "down");
    game.handleMove("near", "down"); // at (2,3), 3 steps away, straight to the left
    game.update(1000);
    expect(game.getMonster()).toMatchObject({ x: 4, y: 3 }); // stepped left, toward "near"
  });

  it("ignores characters more than 6 steps away", () => {
    // A long corridor. The start tile (1,1) is the zone; the player steps out to (2,1).
    // prettier-ignore
    const corridor: TileMap = [
      [1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1],
    ];
    const options = { ...SMALL_WORLD, map: corridor, protectionZone: roomZone, random: RIGHT };

    const tooFar = new Game({ ...options, monsterSpawn: { x: 9, y: 1 } }); // 7 steps away
    addPlayerOutside(tooFar, "a");
    tooFar.update(1000);
    expect(tooFar.getMonster()).toMatchObject({ x: 9, y: 1 }); // wanders right into the wall

    const justInRange = new Game({ ...options, monsterSpawn: { x: 8, y: 1 } }); // 6 steps away
    addPlayerOutside(justInRange, "a");
    justInRange.update(1000);
    expect(justInRange.getMonster()).toMatchObject({ x: 7, y: 1 }); // chases left
  });

  it("takes one step every half second while chasing", () => {
    const game = roomGame({ monsterSpawn: { x: 5, y: 3 } });
    addPlayerOutside(game, "a");
    expect(game.update(1000).monsterChanged).toBe(true);
    expect(game.update(1499).monsterChanged).toBe(false); // too early
    expect(game.update(1500).monsterChanged).toBe(true);
    expect(distanceToMonster(game, "a")).toBe(3);
  });

  it("walks around a wall to reach a character", () => {
    // A wall at x = 3 with a gap only at the top. The zone is moved out of the way.
    // prettier-ignore
    const walled: TileMap = [
      [1,1,1,1,1,1,1],
      [1,0,0,0,0,0,1],
      [1,0,0,1,0,0,1],
      [1,0,0,1,0,0,1],
      [1,1,1,1,1,1,1],
    ];
    const game = new Game({
      ...SMALL_WORLD,
      map: walled,
      protectionZone: { minX: 5, minY: 1, maxX: 5, maxY: 1 },
      random: STAY,
      monsterSpawn: { x: 4, y: 3 },
    });
    game.addPlayer("a");
    game.handleMove("a", "down");
    game.handleMove("a", "down"); // at (1,3), on the other side of the wall

    game.update(1000);
    expect(game.getMonster()).toMatchObject({ x: 4, y: 2 }); // up toward the gap, not into the wall
  });

  it("stops next to the character and attacks", () => {
    const game = roomGame({ monsterSpawn: { x: 4, y: 1 } });
    addPlayerOutside(game, "a"); // at (2,1)
    game.update(1000);
    expect(game.getMonster()).toMatchObject({ x: 3, y: 1 }); // now right next to the player
    game.update(1500);
    expect(game.getMonster()).toMatchObject({ x: 3, y: 1 }); // does not move any more...
    expect(game.getPlayer("a")?.health).toBe(85); // ...it hits instead
  });

  it("gives up when the character steps into the zone", () => {
    const game = roomGame({ random: RIGHT, monsterSpawn: { x: 4, y: 1 } });
    addPlayerOutside(game, "a");
    game.update(1000);
    expect(game.getMonster()).toMatchObject({ x: 3, y: 1 }); // chased left

    game.handleMove("a", "left"); // back into the zone
    game.update(2000);
    expect(game.getMonster()).toMatchObject({ x: 4, y: 1 }); // wanders right again
  });

  it("never steps into the zone while chasing, even when it is the shortest way", () => {
    // The zone is a column at x = 3 between the monster (4,1) and the player (2,1).
    const game = roomGame({
      protectionZone: { minX: 3, minY: 1, maxX: 3, maxY: 2 },
      monsterSpawn: { x: 4, y: 1 },
    });
    addPlayerOutside(game, "a"); // at (2,1)

    for (let now = 1000; now <= 4000; now += 500) {
      game.update(now);
      expect(game.isInProtectionZone(game.getMonster())).toBe(false);
    }
    // It went round the bottom of the zone and reached the player.
    expect(game.getMonster()).toMatchObject({ x: 2, y: 2 });
    expect(game.getPlayer("a")!.health).toBeLessThan(100);
  });
});

describe("healing", () => {
  // Get hit once (100 -> 85), then step back into the zone or away.
  function hurtPlayer(game: Game) {
    addPlayerOutside(game, "a");
    game.update(0); // the monster hits for 15
    expect(game.getPlayer("a")?.health).toBe(85);
  }

  it("heals 5 hitpoints every 2 seconds inside the zone", () => {
    const game = roomGame({ random: STAY });
    hurtPlayer(game);
    game.handleMove("a", "left"); // back into the zone

    expect(game.update(1999).changedPlayers).toEqual([]);
    expect(game.update(2000).changedPlayers[0]).toMatchObject({ id: "a", health: 90 });
    game.update(3999);
    expect(game.getPlayer("a")?.health).toBe(90);
    game.update(4000);
    expect(game.getPlayer("a")?.health).toBe(95);
  });

  it("does not heal outside the zone", () => {
    const game = roomGame({ random: STAY });
    hurtPlayer(game);
    // Kill the monster (30 + 30 damage), so it cannot chase and change our HP.
    game.handleAttack("a", MONSTER, 100);
    game.handleAttack("a", MONSTER, 600);
    game.handleMove("a", "down"); // to (2,2): outside the zone

    game.update(2000);
    game.update(4000); // the monster is still dead until 5600
    expect(game.getPlayer("a")?.health).toBe(85);
  });

  it("never heals above 100", () => {
    const game = roomGame();
    game.addPlayer("a"); // full health, in the zone
    expect(game.update(2000).changedPlayers).toEqual([]);
    expect(game.getPlayer("a")?.health).toBe(100);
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
