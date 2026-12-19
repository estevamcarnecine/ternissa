import { describe, expect, it } from "vitest";
import { MUSIC_VIDEO_ID, isYouTubeVideoId } from "./music";

describe("music", () => {
  it("uses a valid YouTube video id", () => {
    expect(isYouTubeVideoId(MUSIC_VIDEO_ID)).toBe(true);
  });

  it("accepts ids of 11 letters, digits, - or _", () => {
    expect(isYouTubeVideoId("rFZHOHl-L8A")).toBe(true);
    expect(isYouTubeVideoId("abc_DEF-123")).toBe(true);
  });

  it("rejects full links, wrong lengths and odd characters", () => {
    expect(isYouTubeVideoId("https://www.youtube.com/watch?v=rFZHOHl-L8A")).toBe(false);
    expect(isYouTubeVideoId("short")).toBe(false);
    expect(isYouTubeVideoId("rFZHOHl-L8AB")).toBe(false);
    expect(isYouTubeVideoId("rFZHOHl/L8A")).toBe(false);
    expect(isYouTubeVideoId("")).toBe(false);
  });
});
