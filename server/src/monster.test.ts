import { describe, expect, it } from "vitest";
import {
  MONSTER_MAX_HEALTH,
  MONSTER_RESPAWN_MS,
  MONSTER_STEP_MS,
  canRespawn,
  chooseStep,
  createMonster,
  damageMonster,
  isNextTo,
  respawnMonster,
  toMonsterState,
} from "./monster";

const spawn = { x: 5, y: 5 };

describe("damage", () => {
  it("starts with 50 hitpoints", () => {
    expect(MONSTER_MAX_HEALTH).toBe(50);
    expect(createMonster(spawn, 0).health).toBe(50);
  });

  it("loses as much health as the damage", () => {
    expect(damageMonster(createMonster(spawn, 0), 17, 0).health).toBe(33);
  });

  it("stays alive while health is above 0", () => {
    const monster = damageMonster(createMonster(spawn, 0), 49, 0);
    expect(monster.health).toBe(1);
    expect(monster.alive).toBe(true);
  });

  it("dies at exactly 0 health and remembers when", () => {
    let monster = createMonster(spawn, 0);
    monster = damageMonster(monster, 30, 100);
    monster = damageMonster(monster, 20, 300);
    expect(monster.health).toBe(0);
    expect(monster.alive).toBe(false);
    expect(monster.diedAt).toBe(300);
  });

  it("never goes below 0 health", () => {
    const monster = damageMonster(createMonster(spawn, 0), 999, 0);
    expect(monster.health).toBe(0);
    expect(monster.alive).toBe(false);
  });

  it("takes no more damage once dead", () => {
    const dead = damageMonster(createMonster(spawn, 0), 50, 100);
    const hitAgain = damageMonster(dead, 10, 200);
    expect(hitAgain.health).toBe(0);
    expect(hitAgain.diedAt).toBe(100); // the time of death does not change
  });

  it("does not change the original monster object", () => {
    const monster = createMonster(spawn, 0);
    damageMonster(monster, 10, 0);
    expect(monster.health).toBe(50);
  });
});

describe("respawn", () => {
  it("waits 5 seconds after death", () => {
    expect(MONSTER_RESPAWN_MS).toBe(5000);
    const dead = damageMonster(createMonster(spawn, 0), 50, 1000);
    expect(canRespawn(dead, 1000)).toBe(false);
    expect(canRespawn(dead, 5999)).toBe(false);
    expect(canRespawn(dead, 6000)).toBe(true);
  });

  it("never respawns a monster that is alive", () => {
    expect(canRespawn(createMonster(spawn, 0), 999_999)).toBe(false);
  });

  it("comes back with full health at the spawn point", () => {
    let monster = createMonster(spawn, 0);
    monster = { ...monster, x: 8, y: 2 }; // it wandered away
    monster = damageMonster(monster, 50, 1000);
    const back = respawnMonster(monster, 6000);
    expect(back).toMatchObject({ x: 5, y: 5, health: 50, alive: true, diedAt: null });
  });

  it("waits a full step before walking again after respawning", () => {
    const back = respawnMonster(damageMonster(createMonster(spawn, 0), 50, 0), 6000);
    expect(back.nextStepAt).toBe(6000 + MONSTER_STEP_MS);
  });
});

describe("isNextTo", () => {
  const center = { x: 3, y: 3 };

  it("is true for up, down, left and right", () => {
    expect(isNextTo(center, { x: 3, y: 2 })).toBe(true);
    expect(isNextTo(center, { x: 3, y: 4 })).toBe(true);
    expect(isNextTo(center, { x: 2, y: 3 })).toBe(true);
    expect(isNextTo(center, { x: 4, y: 3 })).toBe(true);
  });

  it("is false for diagonals, the same tile and further away", () => {
    expect(isNextTo(center, { x: 4, y: 4 })).toBe(false);
    expect(isNextTo(center, { x: 2, y: 2 })).toBe(false);
    expect(isNextTo(center, center)).toBe(false);
    expect(isNextTo(center, { x: 5, y: 3 })).toBe(false);
  });
});

describe("chooseStep", () => {
  it("can pick each direction or standing still", () => {
    expect(chooseStep(() => 0)).toBe("up");
    expect(chooseStep(() => 0.2)).toBe("down");
    expect(chooseStep(() => 0.4)).toBe("left");
    expect(chooseStep(() => 0.6)).toBe("right");
    expect(chooseStep(() => 0.99)).toBeNull();
  });
});

describe("toMonsterState", () => {
  it("shows clients only what they need, not the timers", () => {
    const state = toMonsterState(createMonster(spawn, 0));
    expect(state).toEqual({
      id: "monster-1",
      name: "Mossling",
      x: 5,
      y: 5,
      health: 50,
      maxHealth: 50,
      alive: true,
    });
  });
});
