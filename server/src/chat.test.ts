import { describe, expect, it } from "vitest";
import { MAX_CHAT_LENGTH, cleanChatMessage, countCharacters } from "./chat";

describe("cleanChatMessage: the 100 character limit", () => {
  it("is 100 characters", () => {
    expect(MAX_CHAT_LENGTH).toBe(100);
  });

  it("accepts a message of exactly 100 characters", () => {
    const text = "a".repeat(100);
    expect(cleanChatMessage(text)).toBe(text);
  });

  it("rejects a message of 101 characters", () => {
    expect(cleanChatMessage("a".repeat(101))).toBeUndefined();
  });

  it("rejects a very long message", () => {
    expect(cleanChatMessage("a".repeat(10_000))).toBeUndefined();
  });

  it("counts an emoji as one character", () => {
    const hundredEmoji = "🙂".repeat(100);
    expect(cleanChatMessage(hundredEmoji)).toBe(hundredEmoji);
    expect(cleanChatMessage("🙂".repeat(101))).toBeUndefined();
  });

  it("does not count spaces at the start and end", () => {
    const text = "a".repeat(100);
    expect(cleanChatMessage(`   ${text}   `)).toBe(text);
  });
});

describe("cleanChatMessage: other rules", () => {
  it("removes spaces at the start and end", () => {
    expect(cleanChatMessage("  hello there  ")).toBe("hello there");
  });

  it("rejects an empty message or only spaces", () => {
    expect(cleanChatMessage("")).toBeUndefined();
    expect(cleanChatMessage("     ")).toBeUndefined();
    expect(cleanChatMessage("\n\t ")).toBeUndefined();
  });

  it("rejects anything that is not text", () => {
    for (const bad of [42, null, undefined, true, {}, ["hi"], { text: "hi" }]) {
      expect(cleanChatMessage(bad)).toBeUndefined();
    }
  });

  it("keeps the text exactly as typed, including HTML-looking text", () => {
    // The client shows chat as plain text, so this is harmless there.
    expect(cleanChatMessage("<b>hi</b>")).toBe("<b>hi</b>");
  });
});

describe("countCharacters", () => {
  it("counts letters and emoji the way a person would", () => {
    expect(countCharacters("abc")).toBe(3);
    expect(countCharacters("🙂🙂")).toBe(2);
    expect(countCharacters("")).toBe(0);
  });
});
