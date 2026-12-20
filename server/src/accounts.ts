// Accounts: a username and a password, linked to one character (its player
// key, see saved.ts). Without an account you play as a guest, saved only in
// this browser. With one you can log in from any browser and get your
// character back. The username is only for logging in: the character keeps
// its own name.
// Only rules here, no database and no Socket.IO, so they are easy to test.

import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { Term } from "./map";

export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 16;
export const MIN_PASSWORD_LENGTH = 6;
export const MAX_PASSWORD_LENGTH = 100; // so nobody can send a huge text to scramble

// What we answer when something is wrong (English, Portuguese below).
export const ACCOUNT_ERRORS = {
  badUsername: {
    en: "Usernames have 3 to 16 letters or numbers.",
    pt: "Nomes de usuário têm de 3 a 16 letras ou números.",
  },
  badPassword: {
    en: "Passwords have at least 6 characters.",
    pt: "Senhas têm pelo menos 6 caracteres.",
  },
  usernameTaken: { en: "This username is taken.", pt: "Este nome de usuário já existe." },
  alreadyHasAccount: {
    en: "This character already has an account.",
    pt: "Este personagem já tem uma conta.",
  },
  wrongLogIn: { en: "Wrong username or password.", pt: "Nome de usuário ou senha errados." },
  tryAgain: { en: "Something went wrong. Try again.", pt: "Algo deu errado. Tente de novo." },
} satisfies Record<string, Term>;

// ---------- Checking what the player typed ----------

// Never trust the client: only plain letters (no accents) and numbers.
export function isUsername(input: unknown): input is string {
  return (
    typeof input === "string" &&
    input.length >= MIN_USERNAME_LENGTH &&
    input.length <= MAX_USERNAME_LENGTH &&
    /^[A-Za-z0-9]+$/.test(input)
  );
}

export function isPassword(input: unknown): input is string {
  return (
    typeof input === "string" &&
    input.length >= MIN_PASSWORD_LENGTH &&
    input.length <= MAX_PASSWORD_LENGTH
  );
}

// "Ana", "ANA" and "ana" are the same account, so we look names up in small letters.
export function usernameKey(username: string): string {
  return username.toLowerCase();
}

// ---------- Passwords ----------
//
// We never store a password. We store a "hash": the password scrambled with
// scrypt and a random "salt", so the same password gives a different hash for
// every account. To check a password at login, we scramble it the same way
// and compare. Nobody can turn a hash back into the password.
// Stored as one text: "scrypt$<salt>$<hash>".

const KEY_LENGTH = 64;

function scramble(password: string, salt: Buffer): Promise<Buffer> {
  // scrypt takes a little time on purpose (it makes guessing slow). It runs
  // in the background, so the game keeps running meanwhile.
  return new Promise((resolve, reject) =>
    scrypt(password, salt, KEY_LENGTH, (error, hash) => (error ? reject(error) : resolve(hash))),
  );
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scramble(password, salt);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [kind, saltHex, hashHex] = stored.split("$");
  if (kind !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  if (expected.length !== KEY_LENGTH) return false;
  const hash = await scramble(password, Buffer.from(saltHex, "hex"));
  // Compares in the same time whether the first or the last byte differs,
  // so the time it takes tells nothing about the password.
  return timingSafeEqual(hash, expected);
}

// ---------- Reading a request ----------

export type AccountRequest =
  | { ok: true; username: string; password: string }
  | { ok: false; error: Term };

// Check what the browser sent: { username, password }.
// For a new account, a bad username or password gets its own message.
// For a login, every mistake gets the same "wrong username or password",
// so nobody can find out which usernames exist.
export function readAccountRequest(input: unknown, forLogIn: boolean): AccountRequest {
  const { username, password } =
    typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {};
  if (!isUsername(username)) {
    return { ok: false, error: forLogIn ? ACCOUNT_ERRORS.wrongLogIn : ACCOUNT_ERRORS.badUsername };
  }
  if (!isPassword(password)) {
    return { ok: false, error: forLogIn ? ACCOUNT_ERRORS.wrongLogIn : ACCOUNT_ERRORS.badPassword };
  }
  return { ok: true, username, password };
}
