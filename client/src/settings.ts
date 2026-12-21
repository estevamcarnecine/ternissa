// Settings: what the student chose in the Settings window. Two sound
// switches: "All sounds" (the music and every other sound) and "Music"
// (only the music; birds, crickets and pages keep playing). The browser
// remembers them (localStorage), so they stay after a reload.
// Plain functions only, so tests can check them without a browser.

import type { Term } from "./terms";

export interface SoundSettings {
  allSounds: boolean; // false: everything is quiet
  music: boolean; // false: no music (the other sounds may still play)
}

export const DEFAULT_SETTINGS: SoundSettings = { allSounds: true, music: true };
export const SETTINGS_STORAGE = "ternissa-settings"; // the localStorage name

// The saved text back into settings. Anything broken or missing is "on".
export function readSettings(text: string | null): SoundSettings {
  if (!text) return { ...DEFAULT_SETTINGS };
  try {
    const data: unknown = JSON.parse(text);
    if (typeof data !== "object" || data === null) return { ...DEFAULT_SETTINGS };
    const saved = data as Record<string, unknown>;
    return {
      allSounds: typeof saved.allSounds === "boolean" ? saved.allSounds : DEFAULT_SETTINGS.allSounds,
      music: typeof saved.music === "boolean" ? saved.music : DEFAULT_SETTINGS.music,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

// Settings as text, to save.
export function writeSettings(settings: SoundSettings): string {
  return JSON.stringify({ allSounds: settings.allSounds, music: settings.music });
}

// Does the music play? Only when both switches are on.
export function musicPlays(settings: SoundSettings): boolean {
  return settings.allSounds && settings.music;
}

// Do the other sounds (birds, crickets, pages) play? Only "All sounds" stops them.
export function soundsPlay(settings: SoundSettings): boolean {
  return settings.allSounds;
}

// What a switch shows: "On / Ligado" or "Off / Desligado".
export function onOffTerm(on: boolean): Term {
  return on ? { en: "On", pt: "Ligado" } : { en: "Off", pt: "Desligado" };
}
