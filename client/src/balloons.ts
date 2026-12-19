// Speech balloons: when someone talks, a balloon pops up next to their mouth.
// This file only decides WHAT each balloon shows and WHEN (and how to wrap
// long lines); main.ts draws them. Pure code, so tests can check it.

// One line someone says. NPCs' lines also come in Portuguese (shown below).
// A note is a message from the game itself (like "You fell asleep!").
export interface Speech {
  en: string;
  pt?: string;
  note?: boolean;
}

// The balloon to draw now: what it says, how visible it is (0 to 1) and how
// far its "pop" is (0 just appeared, 1 full size).
export interface ShownBalloon {
  speech: Speech;
  alpha: number;
  pop: number;
}

const FADE_IN_MS = 150;
const FADE_OUT_MS = 350;
const MIN_SHOW_MS = 2500;
const MAX_SHOW_MS = 9000;

// Longer lines stay longer, so there is time to read them (and the Portuguese).
export function readingTime(speech: Speech): number {
  const letters = speech.en.length + (speech.pt ? speech.pt.length / 2 : 0);
  return Math.min(MAX_SHOW_MS, Math.max(MIN_SHOW_MS, 1200 + letters * 70));
}

interface Planned {
  speech: Speech;
  start: number;
  end: number;
}

export class Balloons {
  private plans = new Map<string, Planned[]>(); // speaker id -> their lines, in order

  // `id` says `speech` at time `now`. With `wait`, the line waits for the
  // speaker's earlier lines to finish (an NPC saying several lines in a row);
  // without it, it replaces them (a student typing a new message).
  say(id: string, speech: Speech, now: number, wait = false): void {
    const earlier = (this.plans.get(id) ?? []).filter((line) => line.end > now);
    const kept = wait ? earlier : [];
    const start = kept.length > 0 ? kept[kept.length - 1].end : now;
    kept.push({ speech, start, end: start + readingTime(speech) });
    this.plans.set(id, kept);
  }

  // The balloon `id` shows at time `now`, if any.
  current(id: string, now: number): ShownBalloon | undefined {
    const lines = this.plans.get(id);
    if (!lines) return undefined;
    while (lines.length > 0 && lines[0].end <= now) lines.shift();
    if (lines.length === 0) {
      this.plans.delete(id);
      return undefined;
    }
    const line = lines[0];
    if (now < line.start) return undefined;
    const alpha = Math.max(0, Math.min(1, (now - line.start) / FADE_IN_MS, (line.end - now) / FADE_OUT_MS));
    const pop = Math.min(1, (now - line.start) / FADE_IN_MS);
    return { speech: line.speech, alpha, pop };
  }

  forget(id: string): void {
    this.plans.delete(id);
  }

  clear(): void {
    this.plans.clear();
  }
}

// Break `text` into lines no wider than `maxWidth`. `measure` says how wide
// a piece of text is (the canvas does this in the game). A word too long for
// one line is cut into pieces.
export function wrapText(text: string, maxWidth: number, measure: (text: string) => number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    let piece = word;
    // A very long word: cut it until the rest fits.
    while (measure(piece) > maxWidth) {
      if (line) {
        lines.push(line);
        line = "";
      }
      let cut = piece.length - 1;
      while (cut > 1 && measure(piece.slice(0, cut)) > maxWidth) cut--;
      lines.push(piece.slice(0, cut));
      piece = piece.slice(cut);
    }
    const joined = line ? `${line} ${piece}` : piece;
    if (measure(joined) <= maxWidth) {
      line = joined;
    } else {
      lines.push(line);
      line = piece;
    }
  }
  if (line) lines.push(line);
  return lines;
}
