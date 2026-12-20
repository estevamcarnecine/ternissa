import { describe, expect, it } from "vitest";
import {
  MAX_ANSWER_LENGTH,
  SONGS,
  answerLine,
  checkSongStars,
  findSong,
  gapCount,
  isLineAnswer,
  isRightWord,
  lineToHear,
  nextGapLine,
  songList,
  songSheet,
  songStars,
  splitLine,
  startSong,
  sungLine,
  withSongStars,
  type Song,
  type SongRun,
} from "./songs";

const easy = findSong("good-morning-sun")!;

// The right words of the line being asked now.
function rightWords(song: Song, run: SongRun): string[] {
  return splitLine(song.lines[run.line].en).answers.map((accepted) => accepted[0]);
}

describe("the songs", () => {
  it("has 4 songs, from easy to very hard, with 4, 8, 12 and 16 gaps", () => {
    expect(SONGS.map((song) => song.level.en)).toEqual(["Easy", "Medium", "Hard", "Very hard"]);
    expect(SONGS.map((song) => song.level.pt)).toEqual(["Fácil", "Médio", "Difícil", "Muito difícil"]);
    expect(SONGS.map((song) => song.lines.length)).toEqual([8, 12, 16, 16]);
    expect(SONGS.map(gapCount)).toEqual([4, 8, 12, 16]);
  });

  it("has every title and line in English and Portuguese", () => {
    for (const song of SONGS) {
      expect(song.title.en && song.title.pt, song.id).toBeTruthy();
      for (const line of song.lines) {
        expect(line.en.trim(), song.id).not.toBe("");
        expect(line.pt.trim(), line.en).not.toBe("");
        expect(line.pt, line.en).not.toContain("["); // gaps are only in the English
      }
    }
  });

  it("has its own id and file for every song", () => {
    expect(new Set(SONGS.map((song) => song.id)).size).toBe(SONGS.length);
    expect(new Set(SONGS.map((song) => song.file)).size).toBe(SONGS.length);
  });

  it("has lines in time order, all before the end of the song", () => {
    for (const song of SONGS) {
      song.lines.forEach((line, i) => {
        expect(Number.isFinite(line.at), `${song.id} line ${i} has a time`).toBe(true);
        if (i > 0) expect(line.at, song.id).toBeGreaterThan(song.lines[i - 1].at);
        expect(line.at, song.id).toBeLessThan(song.end);
      });
    }
  });

  it("finds songs by id, and nothing for anything else", () => {
    expect(findSong("last-train-home")?.title.en).toBe("Last Train Home");
    for (const id of ["dragons", 1, null, undefined, {}]) expect(findSong(id)).toBeUndefined();
  });
});

describe("gaps", () => {
  it("splits a line into its text and its gaps", () => {
    expect(splitLine("I eat my [bread], I drink my tea")).toEqual({
      pieces: ["I eat my ", null, ", I drink my tea"],
      answers: [["bread"]],
    });
    expect(splitLine("[Hello] there [friend]")).toEqual({ pieces: [null, " there ", null], answers: [["Hello"], ["friend"]] });
    expect(splitLine("No gaps here")).toEqual({ pieces: ["No gaps here"], answers: [] });
  });

  it("knows other answers that count as right", () => {
    expect(splitLine("But I [didn't|did not] care").answers).toEqual([["didn't", "did not"]]);
  });

  it("sings the line without the brackets", () => {
    expect(sungLine("But I [didn't|did not] really care")).toBe("But I didn't really care");
  });

  it("does not care about capitals, punctuation, spaces or the kind of apostrophe", () => {
    expect(isRightWord("bread", ["bread"])).toBe(true);
    expect(isRightWord("  Bread! ", ["bread"])).toBe(true);
    expect(isRightWord("didn’t", ["didn't", "did not"])).toBe(true);
    expect(isRightWord("did not", ["didn't", "did not"])).toBe(true);
  });

  it("refuses wrong, empty, too long or strange answers", () => {
    expect(isRightWord("brad", ["bread"])).toBe(false);
    expect(isRightWord("", ["bread"])).toBe(false);
    expect(isRightWord("!!!", ["bread"])).toBe(false);
    expect(isRightWord("bread".padEnd(MAX_ANSWER_LENGTH + 1, " "), ["bread"])).toBe(false);
    expect(isRightWord(42, ["bread"])).toBe(false);
  });

  it("finds the next line with gaps", () => {
    expect(nextGapLine(easy, 0)).toBe(0);
    expect(nextGapLine(easy, 1)).toBe(2);
    expect(nextGapLine(easy, 7)).toBe(-1);
  });
});

describe("stars", () => {
  it("gives 3 stars with every gap right, 2 with 80% or more, 1 with less", () => {
    expect(songStars(4, 4)).toBe(3);
    expect(songStars(8, 10)).toBe(2);
    expect(songStars(7, 10)).toBe(1);
    expect(songStars(0, 4)).toBe(1);
  });

  it("keeps the best stars when a song is played again", () => {
    expect(withSongStars({}, "good-morning-sun", 2)).toEqual({ "good-morning-sun": 2 });
    expect(withSongStars({ "good-morning-sun": 3 }, "good-morning-sun", 1)).toEqual({ "good-morning-sun": 3 });
  });

  it("keeps only saved songs that exist, with 1 to 3 stars", () => {
    expect(checkSongStars({ "good-morning-sun": 3, "last-train-home": 5, dragons: 2, "rain-on-the-library": "2" })).toEqual({
      "good-morning-sun": 3,
    });
    for (const bad of [undefined, null, "all", [3], 7]) expect(checkSongStars(bad)).toEqual({});
  });
});

describe("playing a song", () => {
  it("starts at the first line with gaps", () => {
    expect(startSong(easy)).toEqual({ songId: "good-morning-sun", line: 0, right: 0, total: 4 });
  });

  it("gives the browser the lines with blanks and translations, but never the missing words", () => {
    const sheet = songSheet(easy);
    expect(sheet.lines[0]).toEqual({ at: 0, pieces: ["Good morning, sun, I ", null, " my eyes"], pt: "Bom dia, sol, eu abro meus olhos" });
    expect(sheet.lines[1].pieces).toEqual(["I wash my face and I feel nice"]);
    const text = JSON.stringify(sheet);
    for (const word of ["open", "bread", "walk", "friends"]) expect(text).not.toContain(`"${word}`);
    for (const line of sheet.lines) for (const piece of line.pieces) expect(piece ?? "").not.toContain("[");
  });

  it("checks the words of a line and moves on to the next line with gaps", () => {
    const run = startSong(easy);
    const result = answerLine(easy, run, ["OPEN"]);
    expect(result).toMatchObject({ line: 0, right: [true], words: ["open"], finished: false });
    expect(result.run).toEqual({ songId: "good-morning-sun", line: 2, right: 1, total: 4 });
  });

  it("goes on after a wrong word, and shows the right one", () => {
    const result = answerLine(easy, startSong(easy), ["close"]);
    expect(result).toMatchObject({ right: [false], words: ["open"] });
    expect(result.run).toMatchObject({ line: 2, right: 0 });
  });

  it("ends after the last line with gaps, with stars", () => {
    let run = startSong(easy);
    let result;
    for (let i = 0; i < 4; i++) {
      result = answerLine(easy, run, i === 0 ? ["nope"] : rightWords(easy, run));
      run = result.run;
    }
    expect(result).toMatchObject({ finished: true, stars: 1 }); // 3 of 4 is 75%
    expect(run).toMatchObject({ line: -1, right: 3, total: 4 });
  });

  it("gives 3 stars for a perfect song", () => {
    for (const song of SONGS) {
      let run = startSong(song);
      let result;
      while (run.line !== -1) {
        result = answerLine(song, run, rightWords(song, run));
        run = result.run;
      }
      expect(result, song.id).toMatchObject({ finished: true, stars: 3 });
    }
  });

  it("only accepts answers for the line asked now, one short text per gap", () => {
    const run = startSong(easy);
    expect(isLineAnswer({ line: 0, words: ["open"] }, easy, run)).toBe(true);
    expect(isLineAnswer({ line: 2, words: ["bread"] }, easy, run)).toBe(false); // not this line yet
    expect(isLineAnswer({ line: 0, words: [] }, easy, run)).toBe(false);
    expect(isLineAnswer({ line: 0, words: ["open", "extra"] }, easy, run)).toBe(false);
    expect(isLineAnswer({ line: 0, words: [7] }, easy, run)).toBe(false);
    expect(isLineAnswer({ line: 0, words: ["x".repeat(MAX_ANSWER_LENGTH + 1)] }, easy, run)).toBe(false);
    for (const bad of [null, "open", { line: 0 }, { words: ["open"] }]) expect(isLineAnswer(bad, easy, run)).toBe(false);
    expect(isLineAnswer({ line: -1, words: [] }, easy, { ...run, line: -1 })).toBe(false);
  });

  it("reads aloud only lines the student has reached", () => {
    const run = { ...startSong(easy), line: 2 };
    expect(lineToHear(easy, run, 1)).toBe("I wash my face and I feel nice");
    expect(lineToHear(easy, run, 2)).toBe("I eat my bread, I drink my tea");
    expect(lineToHear(easy, run, 3)).toBeUndefined(); // not there yet
    expect(lineToHear(easy, { ...run, line: -1 }, 7)).toBe("A happy day that never ends");
    for (const bad of [-1, 8, 1.5, "1", null]) expect(lineToHear(easy, run, bad)).toBeUndefined();
  });

  it("lists the songs without their lyrics", () => {
    const list = songList();
    expect(list[0]).toEqual({
      id: "good-morning-sun",
      title: { en: "Good Morning, Sun", pt: "Bom dia, Sol" },
      level: { en: "Easy", pt: "Fácil" },
      gaps: 4,
    });
    expect(JSON.stringify(list)).not.toContain("bread");
  });
});
