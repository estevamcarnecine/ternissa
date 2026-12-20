import { describe, expect, it } from "vitest";
import {
  filledLine,
  gapsIn,
  gapsTerm,
  isTimingMode,
  lineEnd,
  roundTime,
  scoreTerm,
  songUrl,
  timingOutput,
  voiceRate,
  type SongSheet,
} from "./listening";
import { TERMS } from "./terms";

const sheet: SongSheet = {
  songId: "good-morning-sun",
  title: { en: "Good Morning, Sun", pt: "Bom dia, Sol" },
  level: { en: "Easy", pt: "Fácil" },
  file: "good-morning-sun.mp3",
  end: 34,
  line: 0,
  lines: [
    { at: 0, pieces: ["Good morning, sun, I ", null, " my eyes"], pt: "Bom dia, sol, eu abro meus olhos" },
    { at: 4.5, pieces: ["I wash my face and I feel nice"], pt: "Eu lavo meu rosto e me sinto bem" },
    { at: 9, pieces: [null, " and ", null], pt: "..." },
  ],
};

describe("the song player", () => {
  it("finds the audio file in the songs folder", () => {
    expect(songUrl("good-morning-sun.mp3")).toBe("/songs/good-morning-sun.mp3");
  });

  it("counts the gaps of a line", () => {
    expect(sheet.lines.map(gapsIn)).toEqual([1, 0, 2]);
  });

  it("ends a line when the next one starts, and the last one at the end of the song", () => {
    expect(lineEnd(sheet, 0)).toBe(4.5);
    expect(lineEnd(sheet, 1)).toBe(9);
    expect(lineEnd(sheet, 2)).toBe(34);
  });

  it("fills the gaps with words, or blanks when there are none", () => {
    expect(filledLine(sheet.lines[0].pieces, ["open"])).toBe("Good morning, sun, I open my eyes");
    expect(filledLine(sheet.lines[0].pieces)).toBe("Good morning, sun, I ____ my eyes");
    expect(filledLine(sheet.lines[2].pieces, ["rock"])).toBe("rock and ____");
    expect(filledLine(sheet.lines[1].pieces)).toBe("I wash my face and I feel nice");
  });

  it("reads easy songs slower and hard songs faster", () => {
    expect([0, 1, 2, 3].map(voiceRate)).toEqual([0.8, 0.9, 1, 1.1]);
    expect(voiceRate(9)).toBe(1);
  });

  it("shows gaps and scores in English and Portuguese", () => {
    expect(gapsTerm(4)).toEqual({ en: "4 gaps", pt: "4 lacunas" });
    expect(scoreTerm(3, 4)).toEqual({ en: "3 of 4 right", pt: "3 de 4 certas" });
  });
});

describe("the timing helper", () => {
  it("turns on with ?timing in the address", () => {
    expect(isTimingMode("?timing")).toBe(true);
    expect(isTimingMode("?a=1&timing")).toBe(true);
    expect(isTimingMode("")).toBe(false);
    expect(isTimingMode("?time=1")).toBe(false);
  });

  it("rounds times to one decimal", () => {
    expect(roundTime(4.26)).toBe(4.3);
    expect(roundTime(0)).toBe(0);
  });

  it("writes the times to paste into songs.ts", () => {
    expect(timingOutput([0.04, 4.26, 8.91], 34.48)).toBe("timed([0, 4.3, 8.9], [\nend: 34.5,");
  });
});

describe("the Listening Room texts", () => {
  it("are all in English and Portuguese", () => {
    const terms = [
      TERMS.songs,
      TERMS.clickToListen,
      TERMS.chooseSong,
      TERMS.play,
      TERMS.listenAndType,
      TERMS.replayLine,
      TERMS.check,
      TERMS.stopSong,
      TERMS.songComplete,
      TERMS.backToSongs,
      TERMS.loadingSong,
      TERMS.voiceMode,
      TERMS.timingHelp,
      TERMS.timingDone,
    ];
    for (const term of terms) {
      expect(term.en).not.toBe("");
      expect(term.pt).not.toBe("");
    }
  });
});
