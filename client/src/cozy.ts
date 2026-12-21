// Small rules for a cozy, gentle page. Plain functions, so tests can check them.

// Should a number (gold, XP) bounce? Only when it grows, not the first time
// we see it (joining the game) and not when it goes down (buying something).
export function shouldBounce(before: number | undefined, now: number): boolean {
  return before !== undefined && now > before;
}

// What moves in the game. Someone who asked their computer for less motion
// ("reduce motion") gets a calmer world: no swaying trees, no flickering
// lamps, no breathing bob and no dust puffs. Slow things (butterflies,
// fireflies, the light of the day) stay, because they move gently.
export interface MotionSettings {
  treeSway: boolean;
  lampFlicker: boolean;
  breathing: boolean;
  dustPuffs: boolean;
}

export function motionSettings(reduceMotion: boolean): MotionSettings {
  return {
    treeSway: !reduceMotion,
    lampFlicker: !reduceMotion,
    breathing: !reduceMotion,
    dustPuffs: !reduceMotion,
  };
}
