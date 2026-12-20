import { describe, expect, it } from "vitest";
import {
  ACCOUNT_ERRORS,
  checkPassword,
  hashPassword,
  isPassword,
  isUsername,
  readAccountRequest,
  usernameKey,
} from "./accounts";

describe("usernames", () => {
  it("allows 3 to 16 letters or numbers", () => {
    expect(isUsername("Ana")).toBe(true);
    expect(isUsername("student2026")).toBe(true);
    expect(isUsername("a".repeat(16))).toBe(true);
  });

  it("refuses names that are too short, too long or have other characters", () => {
    expect(isUsername("ab")).toBe(false);
    expect(isUsername("a".repeat(17))).toBe(false);
    expect(isUsername("ana maria")).toBe(false);
    expect(isUsername("joão")).toBe(false);
    expect(isUsername("ana!")).toBe(false);
    expect(isUsername(123456)).toBe(false);
    expect(isUsername(undefined)).toBe(false);
  });

  it("treats capital and small letters as the same account", () => {
    expect(usernameKey("Ana")).toBe(usernameKey("ANA"));
    expect(usernameKey("Ana")).toBe("ana");
  });
});

describe("passwords", () => {
  it("must have 6 to 100 characters", () => {
    expect(isPassword("123456")).toBe(true);
    expect(isPassword("senha com espaço")).toBe(true);
    expect(isPassword("12345")).toBe(false);
    expect(isPassword("x".repeat(101))).toBe(false);
    expect(isPassword(123456)).toBe(false);
  });

  it("are never stored as they were typed", async () => {
    const stored = await hashPassword("banana123");
    expect(stored).not.toContain("banana123");
    expect(stored.startsWith("scrypt$")).toBe(true);
  });

  it("give a different hash every time (a new salt), but both still match", async () => {
    const first = await hashPassword("banana123");
    const second = await hashPassword("banana123");
    expect(first).not.toBe(second);
    expect(await checkPassword("banana123", first)).toBe(true);
    expect(await checkPassword("banana123", second)).toBe(true);
  });

  it("do not match a wrong password", async () => {
    const stored = await hashPassword("banana123");
    expect(await checkPassword("banana124", stored)).toBe(false);
    expect(await checkPassword("Banana123", stored)).toBe(false);
  });

  it("do not match a broken stored hash", async () => {
    expect(await checkPassword("banana123", "")).toBe(false);
    expect(await checkPassword("banana123", "plain$text")).toBe(false);
    expect(await checkPassword("banana123", "scrypt$00$11")).toBe(false);
  });
});

describe("reading a request", () => {
  it("accepts a good username and password", () => {
    expect(readAccountRequest({ username: "Ana", password: "banana123" }, false)).toEqual({
      ok: true,
      username: "Ana",
      password: "banana123",
    });
  });

  it("says what is wrong when creating an account", () => {
    expect(readAccountRequest({ username: "a", password: "banana123" }, false)).toEqual({
      ok: false,
      error: ACCOUNT_ERRORS.badUsername,
    });
    expect(readAccountRequest({ username: "Ana", password: "123" }, false)).toEqual({
      ok: false,
      error: ACCOUNT_ERRORS.badPassword,
    });
  });

  it("only says 'wrong username or password' when logging in", () => {
    expect(readAccountRequest({ username: "a", password: "banana123" }, true)).toEqual({
      ok: false,
      error: ACCOUNT_ERRORS.wrongLogIn,
    });
    expect(readAccountRequest({ username: "Ana", password: "123" }, true)).toEqual({
      ok: false,
      error: ACCOUNT_ERRORS.wrongLogIn,
    });
  });

  it("refuses anything that is not { username, password }", () => {
    expect(readAccountRequest(null, false).ok).toBe(false);
    expect(readAccountRequest("Ana", false).ok).toBe(false);
    expect(readAccountRequest(undefined, true).ok).toBe(false);
  });

  it("has every message in English and Portuguese", () => {
    for (const error of Object.values(ACCOUNT_ERRORS)) {
      expect(error.en).not.toBe("");
      expect(error.pt).not.toBe("");
    }
  });
});
