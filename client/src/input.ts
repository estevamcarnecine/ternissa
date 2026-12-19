// Holding arrow keys (or W, A, S, D) to walk. This file remembers which arrows are held down
// and decides when to ask the server for the next step. It does not move
// anyone itself: the server decides every step.

export type Direction = "up" | "down" | "left" | "right";

// One step every STEP_MS while a key is held: 4 tiles a second.
// The same number as on the server (server/src/movement.ts).
export const STEP_MS = 250;

// Which key means which direction: the arrows, or W A S D (with or without
// Caps Lock).
const KEY_TO_DIRECTION: Record<string, Direction> = {
  arrowup: "up",
  arrowdown: "down",
  arrowleft: "left",
  arrowright: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

export function directionForKey(key: string): Direction | undefined {
  return Object.hasOwn(KEY_TO_DIRECTION, key.toLowerCase()) ? KEY_TO_DIRECTION[key.toLowerCase()] : undefined;
}

export class HeldDirections {
  private held: Direction[] = []; // oldest first, newest last

  press(direction: Direction): void {
    this.release(direction);
    this.held.push(direction);
  }

  release(direction: Direction): void {
    this.held = this.held.filter((d) => d !== direction);
  }

  // Let go of everything (for example when the window loses focus, so a
  // key released in another window does not keep you walking).
  clear(): void {
    this.held = [];
  }

  // The direction to walk: the newest key still held down.
  get current(): Direction | undefined {
    return this.held[this.held.length - 1];
  }
}

// Time for the next step? Returns the time of the step after it, or
// undefined if it is too early (or no key is held).
export function nextStepTime(direction: Direction | undefined, now: number, nextStepAt: number): number | undefined {
  if (!direction || now < nextStepAt) return undefined;
  return now + STEP_MS;
}
