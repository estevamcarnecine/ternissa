import { describe, expect, it } from "vitest";
import { drift, expectedPosition, type MusicInfo } from "./music";

const song: MusicInfo = { src: "/music/lofi.m4a", durationSeconds: 120, position: 30 };

describe("where the song should be", () => {
  it("starts at the second the server told us", () => {
    expect(expectedPosition(song, 1000, 1000)).toBe(30);
  });

  it("counts on from there", () => {
    expect(expectedPosition(song, 1000, 11_000)).toBe(40);
  });

  it("starts the song again after it ends", () => {
    expect(expectedPosition(song, 0, 100_000)).toBe(10); // 30 + 100 = 130, so 10 into the next loop
  });

  it("never goes back before the server's second", () => {
    expect(expectedPosition(song, 5000, 1000)).toBe(30);
  });
});

describe("how far off the song is", () => {
  it("is 0 when we are on time", () => {
    expect(drift(40, 40, 120)).toBe(0);
  });

  it("counts seconds ahead or behind the same", () => {
    expect(drift(43, 40, 120)).toBe(3);
    expect(drift(37, 40, 120)).toBe(3);
  });

  it("goes the short way around the loop", () => {
    expect(drift(119, 1, 120)).toBe(2); // the last second and second 1 are close
  });
});
