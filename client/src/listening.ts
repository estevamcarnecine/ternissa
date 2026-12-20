// The Listening Room: what to show and when, for the disco machine game.
// The server sends the songs (in "init") and, when a song starts, its lines
// with blanks (never the missing words). It checks every answer. This file
// only works out texts, times and the timing helper's output.
// Pure functions only, so tests can check them without a browser.

import type { Term } from "./terms";

// What the server sends in "init": the song list, without lyrics.
export interface SongInfo {
  id: string;
  title: Term;
  level: Term;
  gaps: number;
}

// A piece of a line: text, or a gap (null).
export type LinePiece = string | null;

export interface SheetLine {
  at: number; // when the line starts in the audio file, in seconds
  pieces: LinePiece[];
  pt: string; // the translation
}

// What the server sends when a song starts.
export interface SongSheet {
  songId: string;
  title: Term;
  level: Term;
  file: string;
  end: number; // when the last line ends, in seconds
  line: number; // the first line to answer
  lines: SheetLine[];
}

// Where the audio files live (client/public/songs/).
export function songUrl(file: string): string {
  return `/songs/${file}`;
}

// How many gaps a line has.
export function gapsIn(line: SheetLine): number {
  return line.pieces.filter((piece) => piece === null).length;
}

// When a line ends: when the next one starts, or at the end of the song.
export function lineEnd(sheet: SongSheet, index: number): number {
  return sheet.lines[index + 1]?.at ?? sheet.end;
}

// The line with words in its gaps (the right words, after answering).
// A gap without a word shows as a blank.
export function filledLine(pieces: LinePiece[], words: string[] = []): string {
  let gap = 0;
  return pieces.map((piece) => piece ?? (words[gap++] || "____")).join("");
}

// Without an audio file, the browser's voice reads the lines: slower for
// easy songs, faster for the hard ones.
export function voiceRate(songIndex: number): number {
  return [0.8, 0.9, 1, 1.1][songIndex] ?? 1;
}

// "4 gaps" under each song in the list.
export function gapsTerm(gaps: number): Term {
  return { en: `${gaps} gaps`, pt: `${gaps} lacunas` };
}

// "3 of 4 right" during and after a song.
export function scoreTerm(score: number, total: number): Term {
  return { en: `${score} of ${total} right`, pt: `${score} de ${total} certas` };
}

// ---------- The timing helper ----------
//
// Open the game with ?timing in the address. Play a song and press Space when
// each line starts, and once more when the song ends. The helper then shows
// the times to paste into server/src/songs.ts.

export function isTimingMode(search: string): boolean {
  return new URLSearchParams(search).has("timing");
}

// Seconds with one decimal: 4.26 -> 4.3.
export function roundTime(seconds: number): number {
  return Math.round(seconds * 10) / 10;
}

// What to paste into songs.ts: the start of every line, and the end.
export function timingOutput(times: number[], end: number): string {
  return `timed([${times.map(roundTime).join(", ")}], [\nend: ${roundTime(end)},`;
}
