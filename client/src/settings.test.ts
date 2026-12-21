import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, musicPlays, onOffTerm, readSettings, soundsPlay, writeSettings } from "./settings";

describe("sound settings", () => {
  it("starts with everything on", () => {
    expect(readSettings(null)).toEqual({ allSounds: true, music: true });
    expect(musicPlays(DEFAULT_SETTINGS)).toBe(true);
    expect(soundsPlay(DEFAULT_SETTINGS)).toBe(true);
  });

  it("'All sounds' off makes everything quiet, music too", () => {
    const quiet = { allSounds: false, music: true };
    expect(musicPlays(quiet)).toBe(false);
    expect(soundsPlay(quiet)).toBe(false);
  });

  it("'Music' off stops only the music", () => {
    const noMusic = { allSounds: true, music: false };
    expect(musicPlays(noMusic)).toBe(false);
    expect(soundsPlay(noMusic)).toBe(true);
  });

  it("remembers the settings as text and reads them back", () => {
    const settings = { allSounds: true, music: false };
    expect(readSettings(writeSettings(settings))).toEqual(settings);
  });

  it("turns broken or missing saved settings into 'on'", () => {
    expect(readSettings("not json")).toEqual(DEFAULT_SETTINGS);
    expect(readSettings("[]")).toEqual(DEFAULT_SETTINGS);
    expect(readSettings("null")).toEqual(DEFAULT_SETTINGS);
    expect(readSettings('{"allSounds":"no","music":false}')).toEqual({ allSounds: true, music: false });
  });

  it("shows On or Off in English and Portuguese", () => {
    expect(onOffTerm(true)).toEqual({ en: "On", pt: "Ligado" });
    expect(onOffTerm(false)).toEqual({ en: "Off", pt: "Desligado" });
  });
});
