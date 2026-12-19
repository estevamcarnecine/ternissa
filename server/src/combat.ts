// The combat rules: hitpoints, random damage, attack speed and healing.
// All the numbers live here, so they are easy to find and change.

import type { RandomFn } from "./names";

export interface DamageRange {
  min: number;
  max: number;
}

export const PLAYER_MAX_HEALTH = 100;
export const PLAYER_DAMAGE: DamageRange = { min: 1, max: 30 }; // a character hitting a creature
export const PLAYER_ATTACK_COOLDOWN_MS = 500; // a character can hit at most twice per second

export const MONSTER_DAMAGE: DamageRange = { min: 1, max: 15 }; // a creature hitting a character
export const MONSTER_ATTACK_MS = 1000; // a creature hits at most once per second

export const HEAL_AMOUNT = 5; // HP healed inside the protection zone...
export const HEAL_INTERVAL_MS = 2000; // ...every 2 seconds

// A random whole number from min to max, both included.
// random() gives a number from 0 up to (not including) 1.
export function rollDamage(range: DamageRange, random: RandomFn): number {
  const roll = range.min + Math.floor(random() * (range.max - range.min + 1));
  // Stay inside the range even if random() misbehaves.
  return Math.min(range.max, Math.max(range.min, roll));
}

// Take damage. Health never goes below 0.
export function applyDamage(health: number, damage: number): number {
  return Math.max(0, health - damage);
}

// Heal. Health never goes above the maximum.
export function applyHealing(health: number, amount: number, maxHealth: number): number {
  return Math.min(maxHealth, health + amount);
}
