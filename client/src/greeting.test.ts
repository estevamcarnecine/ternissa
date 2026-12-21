import { describe, expect, it } from "vitest";
import { greetAction, HI_COOLDOWN_MS, isWithin, npcAt } from "./greeting";

const npc = { id: "librarian", x: 10, y: 10 };

describe("isWithin", () => {
  it("counts diagonal steps as one", () => {
    expect(isWithin({ x: 7, y: 7 }, npc, 3)).toBe(true);
    expect(isWithin({ x: 6, y: 10 }, npc, 3)).toBe(false);
  });
});

describe("greetAction", () => {
  it("says hi right away when close", () => {
    expect(greetAction({ x: 9, y: 10 }, npc, 3, null, 0)).toBe("sayHi");
    expect(greetAction({ x: 13, y: 13 }, npc, 3, null, 0)).toBe("sayHi");
  });

  it("walks first when far away", () => {
    expect(greetAction({ x: 2, y: 10 }, npc, 3, null, 0)).toBe("walk");
  });

  it("does not say hi twice to the same NPC too soon", () => {
    const last = { npcId: "librarian", at: 1000 };
    expect(greetAction({ x: 9, y: 10 }, npc, 3, last, 1000 + HI_COOLDOWN_MS - 1)).toBe("wait");
    expect(greetAction({ x: 9, y: 10 }, npc, 3, last, 1000 + HI_COOLDOWN_MS)).toBe("sayHi");
  });

  it("can say hi to another NPC right away", () => {
    const last = { npcId: "cook", at: 1000 };
    expect(greetAction({ x: 9, y: 10 }, npc, 3, last, 1001)).toBe("sayHi");
  });

  it("still walks when far, even just after a hi", () => {
    const last = { npcId: "librarian", at: 1000 };
    expect(greetAction({ x: 0, y: 0 }, npc, 3, last, 1001)).toBe("walk");
  });
});

describe("npcAt", () => {
  it("finds the NPC on a tile", () => {
    expect(npcAt([npc], { x: 10, y: 10 })).toBe(npc);
    expect(npcAt([npc], { x: 10, y: 11 })).toBeUndefined();
  });
});
