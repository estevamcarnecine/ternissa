import { describe, expect, it } from "vitest";
import { MUSIC, musicPosition } from "./music";

describe("the music clock", () => {
  it("is at second 0 when the music starts", () => {
    expect(musicPosition(1000, 1000, 120)).toBe(0);
  });

  it("counts the seconds since the start", () => {
    expect(musicPosition(1000, 41_000, 120)).toBe(40);
  });

  it("starts the song again after it ends", () => {
    expect(musicPosition(0, 120_000, 120)).toBe(0); // exactly one loop
    expect(musicPosition(0, 130_000, 120)).toBe(10); // 10 seconds into the second loop
  });

  it("still works many loops later", () => {
    const tenLoopsAnd5Seconds = (10 * 120 + 5) * 1000;
    expect(musicPosition(0, tenLoopsAnd5Seconds, 120)).toBe(5);
  });

  it("never goes below 0, even if the time is before the start", () => {
    expect(musicPosition(5000, 1000, 120)).toBe(0);
  });

  it("has a song file and a real length", () => {
    expect(MUSIC.src).toMatch(/^\/music\/.+\.m4a$/);
    expect(MUSIC.durationSeconds).toBeGreaterThan(0);
  });
});
