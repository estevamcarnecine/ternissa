import { describe, expect, it } from "vitest";
import { musicEmbedUrl } from "./music";

describe("music", () => {
  it("uses YouTube's own player and starts right away", () => {
    expect(musicEmbedUrl("rFZHOHl-L8A")).toBe(
      "https://www.youtube.com/embed/rFZHOHl-L8A?autoplay=1",
    );
  });

  it("keeps an odd id from breaking the address", () => {
    expect(musicEmbedUrl("a/b?c")).toBe("https://www.youtube.com/embed/a%2Fb%3Fc?autoplay=1");
  });
});
