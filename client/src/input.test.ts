import { describe, expect, it } from "vitest";
import { HeldDirections, STEP_MS, directionForKey, nextStepTime } from "./input";

describe("walking keys", () => {
  it("walks with the arrow keys", () => {
    expect(directionForKey("ArrowUp")).toBe("up");
    expect(directionForKey("ArrowDown")).toBe("down");
    expect(directionForKey("ArrowLeft")).toBe("left");
    expect(directionForKey("ArrowRight")).toBe("right");
  });

  it("walks with W, A, S and D, also with Caps Lock on", () => {
    expect(directionForKey("w")).toBe("up");
    expect(directionForKey("a")).toBe("left");
    expect(directionForKey("s")).toBe("down");
    expect(directionForKey("d")).toBe("right");
    expect(directionForKey("W")).toBe("up");
    expect(directionForKey("D")).toBe("right");
  });

  it("does not walk with other keys", () => {
    for (const key of ["q", "Enter", " ", "Escape", "constructor", "toString", ""]) {
      expect(directionForKey(key)).toBeUndefined();
    }
  });
});

describe("held arrow keys", () => {
  it("walks nowhere when no key is held", () => {
    expect(new HeldDirections().current).toBeUndefined();
  });

  it("walks the way of the key held", () => {
    const held = new HeldDirections();
    held.press("left");
    expect(held.current).toBe("left");
  });

  it("follows the newest key when two are held", () => {
    const held = new HeldDirections();
    held.press("left");
    held.press("up");
    expect(held.current).toBe("up");
  });

  it("goes back to the older key when the newest is let go", () => {
    const held = new HeldDirections();
    held.press("left");
    held.press("up");
    held.release("up");
    expect(held.current).toBe("left");
  });

  it("does not count a key twice when pressed again", () => {
    const held = new HeldDirections();
    held.press("left");
    held.press("up");
    held.press("left");
    held.release("left");
    expect(held.current).toBe("up");
  });

  it("lets go of everything at once", () => {
    const held = new HeldDirections();
    held.press("left");
    held.press("down");
    held.clear();
    expect(held.current).toBeUndefined();
  });
});

describe("when to step", () => {
  it("steps right away when a key is held and it is time", () => {
    expect(nextStepTime("down", 1000, 0)).toBe(1000 + STEP_MS);
  });

  it("waits until the last step is done", () => {
    expect(nextStepTime("down", 1100, 1250)).toBeUndefined();
  });

  it("does not step without a key", () => {
    expect(nextStepTime(undefined, 1000, 0)).toBeUndefined();
  });

  it("walks 4 tiles a second", () => {
    expect(1000 / STEP_MS).toBe(4);
  });
});
