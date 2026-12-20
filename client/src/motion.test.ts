import { describe, expect, it } from "vitest";
import { SLIDE_MS, frameAt, isSliding, moveTo, positionAt } from "./motion";

describe("smooth movement", () => {
  it("starts standing on the first tile the server sends", () => {
    const m = moveTo(undefined, 4, 3, 1000);
    expect(positionAt(m, 1000)).toEqual({ x: 4, y: 3 });
    expect(isSliding(m, 1000)).toBe(false);
  });

  it("slides one tile over a short time", () => {
    const m = moveTo(moveTo(undefined, 4, 3, 0), 5, 3, 1000);
    expect(positionAt(m, 1000)).toEqual({ x: 4, y: 3 });
    expect(positionAt(m, 1000 + SLIDE_MS / 2)).toEqual({ x: 4.5, y: 3 });
    expect(positionAt(m, 1000 + SLIDE_MS)).toEqual({ x: 5, y: 3 });
    expect(positionAt(m, 1000 + SLIDE_MS * 5)).toEqual({ x: 5, y: 3 }); // and stays there
  });

  it("jumps straight there when the new tile is far (for example a respawn)", () => {
    const m = moveTo(moveTo(undefined, 24, 10, 0), 4, 3, 1000);
    expect(positionAt(m, 1000)).toEqual({ x: 4, y: 3 });
    expect(isSliding(m, 1000)).toBe(false);
  });

  it("keeps sliding smoothly from the middle when a second step comes quickly", () => {
    const first = moveTo(moveTo(undefined, 0, 0, 0), 1, 0, 1000);
    const second = moveTo(first, 2, 0, 1000 + SLIDE_MS / 2); // halfway through the first step
    expect(positionAt(second, 1000 + SLIDE_MS / 2)).toEqual({ x: 0.5, y: 0 });
    expect(positionAt(second, 1000 + SLIDE_MS * 2)).toEqual({ x: 2, y: 0 });
  });

  it("can slide two tiles (a pet catching up diagonally) when allowed", () => {
    const start = moveTo(undefined, 0, 0, 0);
    expect(isSliding(moveTo(start, 1, 1, 1000), 1000)).toBe(false); // normally a jump
    const pet = moveTo(start, 1, 1, 1000, 2);
    expect(positionAt(pet, 1000 + SLIDE_MS / 2)).toEqual({ x: 0.5, y: 0.5 });
  });

  it("ignores the same tile sent again (for example after a turn or a hit)", () => {
    const m = moveTo(undefined, 4, 3, 0);
    expect(moveTo(m, 4, 3, 500)).toBe(m);
  });
});

describe("walking pictures", () => {
  it("uses the standing picture when not moving", () => {
    const m = moveTo(undefined, 4, 3, 0);
    expect(frameAt(m, 0)).toBe("stand");
  });

  it("swaps feet on every step, and stands when the step is over", () => {
    const step1 = moveTo(moveTo(undefined, 0, 0, 0), 1, 0, 1000);
    const step2 = moveTo(step1, 2, 0, 2000);
    expect(frameAt(step1, 1050)).toBe("walkB");
    expect(frameAt(step2, 2050)).toBe("walkA");
    expect(frameAt(step2, 2000 + SLIDE_MS)).toBe("stand");
  });

  it("shows the feet passing each other in the second half of a step", () => {
    const step = moveTo(moveTo(undefined, 0, 0, 0), 1, 0, 1000);
    expect(frameAt(step, 1000 + SLIDE_MS / 2 - 1)).toBe("walkB");
    expect(frameAt(step, 1000 + SLIDE_MS / 2)).toBe("pass");
    expect(frameAt(step, 1000 + SLIDE_MS - 1)).toBe("pass");
  });
});
