# CLAUDE.md

Rules for working on this project. Read them before every task.

## What this project is

A small multiplayer tile-based RPG inspired by classic 2D online RPGs.

- All art, names, characters, items and maps must be **original**.
- **Never copy assets** (images, sprites, sounds, music, maps, names or text) from any existing game.

## English learning

Ternissa is an English-learning game and an MMORPG at the same time. Players are Portuguese speakers learning English.

- **Every English term shown in the game has its Portuguese translation right below it.** Example: the "Bank" sign shows "Banco" on the line under it.
- Store every visible name or label as a pair `{ en, pt }` (see `Term` in `server/src/map.ts` and `client/src/terms.ts`), never as a single English string.
- Player accounts that save progress are planned. Keep player data easy to save later.

## Project layout

This is a monorepo with two folders:

- `server/` — Node.js + TypeScript + Socket.IO. Runs the game.
- `client/` — Vite + TypeScript + HTML canvas. Draws the game and sends player input.

## The server is the source of truth

- The server decides **positions, movement, combat and chat**.
- The client only sends **requests** (for example "I want to move left") and draws what the server says.
- Never trust values sent by the client. The server must check every request (is the tile walkable, is the target in range, is the message allowed, and so on).

## Tests

- Every rule of the game logic gets a **Vitest** test.
- Keep game logic in plain functions that do not depend on Socket.IO, so it is easy to test.
- Run the tests after every change and report the result.

## How to work with me

1. **Before changing code:** explain your plan in short steps and **wait for my OK**. Do not change files until I say yes.
2. **After changing code:** explain every file you touched in simple words. I am learning, so say what the file does and why you changed it.
3. **Never commit or push.** I do that myself.
