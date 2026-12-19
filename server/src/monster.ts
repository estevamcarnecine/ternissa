// The monster rules: health, death, respawn and random steps.
// Plain functions only. Time is passed in as a number of milliseconds ("now"),
// so tests can pretend time has passed without really waiting.
// How hard things hit lives in combat.ts.

import type { Direction, Position } from "./movement";
import { pick, type RandomFn } from "./names";
import { applyDamage } from "./combat";

export const MONSTER_NAME = "Mossling";
export const MONSTER_MAX_HEALTH = 50;
export const MONSTER_STEP_MS = 1000; // while wandering, the monster tries one step per second
export const CHASE_STEP_MS = 500; // while chasing, it steps twice as fast
export const CHASE_RANGE = 6; // it notices characters up to 6 steps away
export const MONSTER_RESPAWN_MS = 5000; // a dead monster comes back after 5 seconds

export interface Monster {
  id: string;
  name: string;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  alive: boolean;
  spawn: Position; // where it appears and comes back
  diedAt: number | null; // when it died, or null while alive
  nextStepAt: number; // when it may take its next step
  nextAttackAt: number; // when it may hit someone again
}

// What clients get to see. The timers stay on the server.
export interface MonsterState {
  id: string;
  name: string;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  alive: boolean;
}

export function createMonster(spawn: Position, now: number): Monster {
  return {
    id: "monster-1",
    name: MONSTER_NAME,
    x: spawn.x,
    y: spawn.y,
    health: MONSTER_MAX_HEALTH,
    maxHealth: MONSTER_MAX_HEALTH,
    alive: true,
    spawn: { ...spawn },
    diedAt: null,
    nextStepAt: now + MONSTER_STEP_MS,
    nextAttackAt: now,
  };
}

export function toMonsterState(monster: Monster): MonsterState {
  const { id, name, x, y, health, maxHealth, alive } = monster;
  return { id, name, x, y, health, maxHealth, alive };
}

// Take damage. Health never goes below 0. At 0 the monster dies.
// A dead monster takes no more damage.
export function damageMonster(monster: Monster, amount: number, now: number): Monster {
  if (!monster.alive) return monster;
  const health = applyDamage(monster.health, amount);
  if (health === 0) {
    return { ...monster, health, alive: false, diedAt: now };
  }
  return { ...monster, health };
}

// Has the monster been dead long enough to come back?
export function canRespawn(monster: Monster, now: number): boolean {
  return !monster.alive && monster.diedAt !== null && now - monster.diedAt >= MONSTER_RESPAWN_MS;
}

// Come back at the spawn point with full health.
export function respawnMonster(monster: Monster, now: number): Monster {
  return {
    ...monster,
    x: monster.spawn.x,
    y: monster.spawn.y,
    health: monster.maxHealth,
    alive: true,
    diedAt: null,
    nextStepAt: now + MONSTER_STEP_MS,
    nextAttackAt: now,
  };
}

// Are two tiles next to each other? Only up, down, left or right count.
export function isNextTo(a: Position, b: Position): boolean {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}

// The monster picks a direction, or null to stand still this time.
const STEP_CHOICES: readonly (Direction | null)[] = ["up", "down", "left", "right", null];

export function chooseStep(random: RandomFn): Direction | null {
  return pick(STEP_CHOICES, random);
}
