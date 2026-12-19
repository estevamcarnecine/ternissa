// The game state: who is playing, where everyone stands, and the monster.
// This file does not know about Socket.IO. It only holds the rules,
// so it is easy to test. server.ts connects it to the network.
//
// Time is passed in as "now" (milliseconds), so tests can fake it.

import {
  HUNTING_ZONE,
  MONSTER_SPAWN,
  PLACES,
  PROTECTION_ZONE,
  START_POSITION,
  isInArea,
  worldMap,
  type Area,
  type Place,
  type TileMap,
} from "./map";
import { STEPS, tryMove, type Direction, type Position } from "./movement";
import { findNextStep } from "./pathfinding";
import { randomName, type RandomFn } from "./names";
import { DEFAULT_OUTFIT, isOutfitId, type OutfitId } from "./outfits";
import { DEFAULT_COLORS, isBodyPart, isColorId, type OutfitColors } from "./colors";
import { DEFAULT_PET, isPetChoice, type PetChoice } from "./pets";
import { cleanChatMessage } from "./chat";
import {
  HEAL_AMOUNT,
  HEAL_INTERVAL_MS,
  MONSTER_ATTACK_MS,
  MONSTER_DAMAGE,
  PLAYER_ATTACK_COOLDOWN_MS,
  PLAYER_DAMAGE,
  PLAYER_MAX_HEALTH,
  applyDamage,
  applyHealing,
  rollDamage,
} from "./combat";
import {
  CHASE_RANGE,
  CHASE_STEP_MS,
  MONSTER_STEP_MS,
  canRespawn,
  chooseStep,
  createMonster,
  damageMonster,
  isNextTo,
  respawnMonster,
  toMonsterState,
  type Monster,
  type MonsterState,
} from "./monster";

export { START_POSITION, MONSTER_SPAWN };

const DIRECTIONS: readonly Direction[] = ["up", "down", "left", "right"];

export interface Player {
  id: string;
  name: string;
  outfit: OutfitId; // what the character wears; everyone starts as a Traveler
  colors: OutfitColors; // the color of each part of the outfit
  pet: PetChoice; // the pet that follows them (only for looks), or "none"
  facing: Direction; // which way the character looks
  x: number;
  y: number;
  health: number;
  maxHealth: number;
}

export interface MoveResult {
  player: Player;
  moved: boolean; // false when a wall or the monster was in the way
  turned: boolean; // true when the character now faces a new direction
}

// A chat message as everyone receives it. The name comes from the server,
// never from the client, so nobody can pretend to be someone else.
export interface ChatMessage {
  name: string;
  text: string;
}

// What changed during one update, so the server knows what to tell everyone.
export interface UpdateResult {
  monsterChanged: boolean;
  changedPlayers: Player[];
}

// Settings for a new game. Tests change these; the real game uses the defaults.
export interface GameOptions {
  map?: TileMap;
  places?: readonly Place[];
  protectionZone?: Area; // where nobody fights and characters heal
  huntingZone?: Area; // where the creature lives; it never leaves it
  start?: Position; // where characters appear and respawn
  random?: RandomFn;
  monsterSpawn?: Position;
  now?: number; // the time the game starts
}

// Never trust the client: check that the input really is one of our directions.
export function isDirection(input: unknown): input is Direction {
  return typeof input === "string" && (DIRECTIONS as readonly string[]).includes(input);
}

// A copy of a player, including their colors, so code outside the game
// cannot change the game state by changing what it got back.
function copyPlayer(player: Player): Player {
  return { ...player, colors: { ...player.colors } };
}

function samePlace(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

export class Game {
  readonly map: TileMap;
  readonly places: readonly Place[];
  readonly protectionZone: Area;
  readonly huntingZone: Area;
  private readonly start: Position;
  private readonly random: RandomFn;
  private players = new Map<string, Player>();
  private lastAttackAt = new Map<string, number>(); // player id -> time of their last hit
  private monster: Monster;
  private nextHealAt: number;

  constructor(options: GameOptions = {}) {
    const now = options.now ?? 0;
    this.map = options.map ?? worldMap;
    this.places = options.places ?? PLACES;
    this.protectionZone = options.protectionZone ?? PROTECTION_ZONE;
    this.huntingZone = options.huntingZone ?? HUNTING_ZONE;
    this.start = options.start ?? START_POSITION;
    this.random = options.random ?? Math.random;
    this.monster = createMonster(options.monsterSpawn ?? MONSTER_SPAWN, now);
    this.nextHealAt = now + HEAL_INTERVAL_MS;
  }

  isInProtectionZone(pos: Position): boolean {
    return isInArea(this.protectionZone, pos);
  }

  isInHuntingZone(pos: Position): boolean {
    return isInArea(this.huntingZone, pos);
  }

  // ---------- Players ----------

  // A new player joins with a random name, as a Traveler in the default
  // colors with a cat, looking down, with full health, at the start.
  addPlayer(id: string): Player {
    const player: Player = {
      id,
      name: randomName(this.random),
      outfit: DEFAULT_OUTFIT,
      colors: { ...DEFAULT_COLORS },
      pet: DEFAULT_PET,
      facing: "down",
      ...this.start,
      health: PLAYER_MAX_HEALTH,
      maxHealth: PLAYER_MAX_HEALTH,
    };
    this.players.set(id, player);
    return copyPlayer(player);
  }

  // Returns true if the player was there and is now gone.
  removePlayer(id: string): boolean {
    this.lastAttackAt.delete(id);
    return this.players.delete(id);
  }

  getPlayer(id: string): Player | undefined {
    const player = this.players.get(id);
    return player ? copyPlayer(player) : undefined;
  }

  // Everyone in the game. We return copies, so nobody outside can change
  // the game state by accident.
  getPlayers(): Player[] {
    return [...this.players.values()].map(copyPlayer);
  }

  private isPlayerAt(pos: Position): boolean {
    for (const player of this.players.values()) {
      if (samePlace(player, pos)) return true;
    }
    return false;
  }

  // ---------- Moving ----------

  // Handle a "move" request from a player.
  // Returns undefined if the request is invalid (unknown player or bad input).
  handleMove(id: string, input: unknown): MoveResult | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (!isDirection(input)) return undefined;

    // The character always turns toward the key pressed, even if they cannot
    // step there (so you can face a wall or a creature).
    const turned = player.facing !== input;
    player.facing = input;

    const next = tryMove(this.map, player, input);
    // Players cannot walk onto a living monster. (They can walk through each other.)
    const blockedByMonster = this.monster.alive && samePlace(next, this.monster);
    const moved = !samePlace(next, player) && !blockedByMonster;
    if (moved) {
      player.x = next.x;
      player.y = next.y;
    }
    return { player: copyPlayer(player), moved, turned };
  }

  // ---------- Outfits ----------

  // Handle a "change outfit" request. Returns the player in the new outfit,
  // or undefined if the request is invalid or the outfit is the same as before.
  handleOutfit(id: string, input: unknown): Player | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (!isOutfitId(input)) return undefined;
    if (player.outfit === input) return undefined;

    player.outfit = input;
    return copyPlayer(player);
  }

  // Handle a "change color" request: { part, color }, for example
  // { part: "boots", color: "black" }. Returns the player with the new color,
  // or undefined if the request is invalid or nothing changes.
  handleColor(id: string, input: unknown): Player | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (typeof input !== "object" || input === null) return undefined;
    const { part, color } = input as { part?: unknown; color?: unknown };
    if (!isBodyPart(part) || !isColorId(color)) return undefined;
    if (player.colors[part] === color) return undefined;

    player.colors[part] = color;
    return copyPlayer(player);
  }

  // ---------- Pets ----------

  // Handle a "change pet" request: a pet id or "none". Pets are only for
  // looks, so nothing else in the game changes.
  handlePet(id: string, input: unknown): Player | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (!isPetChoice(input)) return undefined;
    if (player.pet === input) return undefined;

    player.pet = input;
    return copyPlayer(player);
  }

  // ---------- Chat ----------

  // Handle a "chat" request from a player.
  // Returns undefined if the sender is unknown or the message is not allowed.
  handleChat(id: string, input: unknown): ChatMessage | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;

    const text = cleanChatMessage(input);
    if (text === undefined) return undefined;

    return { name: player.name, text };
  }

  // ---------- Fighting ----------

  getMonster(): MonsterState {
    return toMonsterState(this.monster);
  }

  // Handle an "attack" request: the player clicked a creature.
  // The client only says which creature. The server checks everything else
  // and rolls the damage. Returns the monster after the hit, or undefined if
  // the attack is not allowed.
  handleAttack(id: string, targetId: unknown, now: number): MonsterState | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (targetId !== this.monster.id) return undefined;
    if (!this.monster.alive) return undefined;
    if (this.isInProtectionZone(player)) return undefined; // no fighting from the safe zone
    if (!isNextTo(player, this.monster)) return undefined;

    const last = this.lastAttackAt.get(id);
    if (last !== undefined && now - last < PLAYER_ATTACK_COOLDOWN_MS) return undefined;

    this.lastAttackAt.set(id, now);
    const damage = rollDamage(PLAYER_DAMAGE, this.random);
    this.monster = damageMonster(this.monster, damage, now);
    return toMonsterState(this.monster);
  }

  // A player at 0 HP goes straight back to the start with full health.
  private respawnPlayer(player: Player): void {
    player.x = this.start.x;
    player.y = this.start.y;
    player.health = player.maxHealth;
    player.facing = "down";
  }

  // ---------- The game clock ----------

  // Called often by the server (10 times a second). Lets the monster fight,
  // chase or wander, brings it back after death, and heals players in the
  // safe zone.
  update(now: number): UpdateResult {
    const changed = new Set<Player>();
    const monsterChanged = this.updateMonster(now, changed);
    this.healPlayersInZone(now, changed);
    return { monsterChanged, changedPlayers: [...changed].map(copyPlayer) };
  }

  // Returns true if the monster itself changed (moved or respawned).
  private updateMonster(now: number, changed: Set<Player>): boolean {
    const monster = this.monster;

    if (!monster.alive) {
      // Come back only when the time is up and nobody stands on the spawn point.
      if (canRespawn(monster, now) && !this.isPlayerAt(monster.spawn)) {
        this.monster = respawnMonster(monster, now);
        return true;
      }
      return false;
    }

    // Is someone next to the monster and outside the safe zone? Then fight
    // instead of walking away.
    const target = [...this.players.values()].find(
      (p) => isNextTo(p, monster) && !this.isInProtectionZone(p),
    );
    if (target) {
      if (now >= monster.nextAttackAt) {
        this.monster = { ...monster, nextAttackAt: now + MONSTER_ATTACK_MS };
        target.health = applyDamage(target.health, rollDamage(MONSTER_DAMAGE, this.random));
        if (target.health === 0) this.respawnPlayer(target);
        changed.add(target);
      }
      return false;
    }

    // Nobody next to it. Not time to step yet? Then wait.
    if (now < monster.nextStepAt) return false;

    // Someone to chase? Take one step toward them, quickly.
    const chaseStep = this.findChaseStep();
    if (chaseStep) {
      const step = STEPS[chaseStep];
      this.monster = {
        ...monster,
        x: monster.x + step.x,
        y: monster.y + step.y,
        nextStepAt: now + CHASE_STEP_MS,
      };
      return true;
    }

    // Nobody to chase: maybe take a random step.
    this.monster = { ...monster, nextStepAt: now + MONSTER_STEP_MS };

    const direction = chooseStep(this.random);
    if (direction === null) return false; // standing still this time

    const next = tryMove(this.map, monster, direction);
    if (samePlace(next, monster)) return false; // a wall is in the way
    if (this.isPlayerAt(next)) return false; // never walk onto a player
    if (this.isInProtectionZone(next)) return false; // never walk into the safe zone
    if (!this.isInHuntingZone(next)) return false; // never leave the hunting zone

    this.monster = { ...this.monster, x: next.x, y: next.y };
    return true;
  }

  // The first step toward the nearest character the monster can chase:
  // inside the hunting zone (and not in the safe zone), at most CHASE_RANGE
  // steps away, and reachable. Returns null if there is nobody to chase.
  private findChaseStep(): Direction | null {
    const monster = this.monster;
    const distance = (p: Position) => Math.abs(p.x - monster.x) + Math.abs(p.y - monster.y);

    // Nearest first. When two are equally near, sort keeps the one who joined first.
    const candidates = [...this.players.values()]
      .filter(
        (p) =>
          this.isInHuntingZone(p) && !this.isInProtectionZone(p) && distance(p) <= CHASE_RANGE,
      )
      .sort((a, b) => distance(a) - distance(b));

    // The monster may not leave the hunting zone, step into the safe zone, or onto anyone.
    const blocked = (tile: Position) =>
      !this.isInHuntingZone(tile) || this.isInProtectionZone(tile) || this.isPlayerAt(tile);

    for (const target of candidates) {
      const step = findNextStep(this.map, monster, (tile) => isNextTo(tile, target), blocked);
      if (step) return step;
    }
    return null;
  }

  // Every 2 seconds, everyone inside the safe zone heals a little.
  private healPlayersInZone(now: number, changed: Set<Player>): void {
    if (now < this.nextHealAt) return;
    this.nextHealAt = now + HEAL_INTERVAL_MS;

    for (const player of this.players.values()) {
      if (!this.isInProtectionZone(player) || player.health >= player.maxHealth) continue;
      player.health = applyHealing(player.health, HEAL_AMOUNT, player.maxHealth);
      changed.add(player);
    }
  }
}
