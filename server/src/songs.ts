// The Listening Room: listen to a song on the old disco machine and fill
// the gaps in its lyrics. 4 original songs, from easy to very hard.
//
// The song plays line by line. When a line has gaps, the music stops and
// the student types the missing words. The server keeps the missing words
// and checks every answer; the browser only gets the lines with blanks.
//
// Only rules here, no Socket.IO, so they are easy to test. game.ts keeps
// track of who is playing which song.

import type { Term } from "./map";
import { normalize } from "./english";
import type { Stars } from "./lessons";

// ---------- The songs ----------

// One line of lyrics. In `en`, every gap is a word in [brackets]. A gap may
// accept other answers too, after a "|": [didn't|did not]. The first one is
// the word shown after you answer.
export interface SongLine {
  at: number; // when the line starts in the audio file, in seconds
  en: string;
  pt: string; // the translation, shown below the English
}

export interface Song {
  id: string; // also saved with the stars, so never change it
  title: Term;
  level: Term;
  file: string; // the audio file, in client/public/songs/
  end: number; // when the last line ends, in seconds
  lines: SongLine[];
}

// When each line starts. A number is a placeholder: one line every that many
// seconds. A list gives the real start of each line in the audio file: open
// the game with ?timing in the address, play the song, press Space at the
// start of every line, and paste the list (and the end) it shows here.
function timed(times: number | readonly number[], lines: [string, string][]): SongLine[] {
  return lines.map(([en, pt], i) => ({ at: typeof times === "number" ? i * times : times[i], en, pt }));
}

export const SONGS: readonly Song[] = [
  {
    id: "good-morning-sun",
    title: { en: "Good Morning, Sun", pt: "Bom dia, Sol" },
    level: { en: "Easy", pt: "Fácil" },
    file: "good-morning-sun.mp3",
    end: 34,
    lines: timed(4, [
      ["Good morning, sun, I [open] my eyes", "Bom dia, sol, eu abro meus olhos"],
      ["I wash my face and I feel nice", "Eu lavo meu rosto e me sinto bem"],
      ["I eat my [bread], I drink my tea", "Eu como meu pão, eu bebo meu chá"],
      ["My cat is sitting next to me", "Meu gato está sentado ao meu lado"],
      ["I take my bag, I [walk] to school", "Eu pego minha mochila, eu ando até a escola"],
      ["The sky is blue, the air is cool", "O céu está azul, o ar está fresco"],
      ["I say hello to all my [friends]", "Eu digo olá para todos os meus amigos"],
      ["A happy day that never ends", "Um dia feliz que nunca termina"],
    ]),
  },
  {
    id: "rain-on-the-library",
    title: { en: "Rain on the Library", pt: "Chuva na biblioteca" },
    level: { en: "Medium", pt: "Médio" },
    file: "rain-on-the-library.mp3",
    end: 50,
    lines: timed(4, [
      ["Yesterday it [rained] all day long", "Ontem choveu o dia todo"],
      ["I [found] a book and an old song", "Eu encontrei um livro e uma velha canção"],
      ["The windows cried, the lights were low", "As janelas choravam, as luzes estavam fracas"],
      ["I read until the clock said go", "Eu li até o relógio dizer vá"],
      ["A girl sat down and [smiled] at me", "Uma garota sentou e sorriu para mim"],
      ["She [asked] my name so quietly", "Ela perguntou meu nome bem baixinho"],
      ["We [talked] about the stars and sea", "Nós conversamos sobre as estrelas e o mar"],
      ["The rain was singing in the trees", "A chuva estava cantando nas árvores"],
      ["When the library [closed] at nine", "Quando a biblioteca fechou às nove"],
      ["We walked outside, the night was fine", "Nós saímos, a noite estava bonita"],
      ["I [forgot] my umbrella there", "Eu esqueci meu guarda-chuva lá"],
      ["But I [didn't|did not] really care", "Mas eu não me importei de verdade"],
    ]),
  },
  {
    id: "last-train-home",
    title: { en: "Last Train Home", pt: "Último trem para casa" },
    level: { en: "Hard", pt: "Difícil" },
    file: "last-train-home.mp3",
    end: 58,
    lines: timed(3.5, [
      ["I've [been] waiting here since half past ten", "Estou esperando aqui desde as dez e meia"],
      ["The board says the train has [broken] down again", "O painel diz que o trem quebrou de novo"],
      ["I've [never] felt so far from home", "Eu nunca me senti tão longe de casa"],
      ["I've [run] out of battery on my phone", "A bateria do meu celular acabou"],
      ["An old man [turns] to me and smiles", "Um senhor se vira para mim e sorri"],
      ['He says, "Don\'t [give] up, it\'s worth the while"', 'Ele diz: "Não desista, vale a pena"'],
      ['"I\'ve [missed] this train a hundred times"', '"Eu já perdi este trem cem vezes"'],
      ['"And every time I\'ve been just fine"', '"E toda vez eu fiquei bem"'],
      ["So I [sit] back and look around", "Então eu me recosto e olho em volta"],
      ["I've [figured] out what I have found", "Eu entendi o que eu encontrei"],
      ["Home is not a place you go", "Casa não é um lugar para onde você vai"],
      ["It's the [people] that you know", "São as pessoas que você conhece"],
      ["Then I hear the engine coming near", "Então eu ouço o motor chegando perto"],
      ["The last train home has [finally] got here", "O último trem para casa finalmente chegou"],
      ["I [wave] goodbye and step inside", "Eu aceno tchau e entro"],
      ["I'm going home tonight", "Eu vou para casa esta noite"],
    ]),
  },
  {
    id: "midnight-at-ternissa",
    title: { en: "Midnight at Ternissa", pt: "Meia-noite em Ternissa" },
    level: { en: "Very hard", pt: "Muito difícil" },
    file: "midnight-at-ternissa.mp3",
    end: 50,
    lines: timed(3, [
      ["It's [midnight] and the hallway's dark", "É meia-noite e o corredor está escuro"],
      ["The moon is [hanging] over the park", "A lua está pendurada sobre o parque"],
      ["I've got a [test] at eight a.m.", "Eu tenho uma prova às oito da manhã"],
      ["I'm [burning] the midnight oil again", "Estou estudando até tarde de novo"],
      ["My head is [spinning], words collide", "Minha cabeça está girando, as palavras se chocam"],
      ["I can't make [heads] or tails tonight", "Eu não consigo entender nada esta noite"],
      ["But [practice] makes perfect, so they say", "Mas a prática leva à perfeição, é o que dizem"],
      ["Rome wasn't [built] in a single day", "Roma não foi construída em um só dia"],
      ["So I'll [hit] the books and do my best", "Então vou estudar e dar o meu melhor"],
      ["And [sleep] on it before the test", "E pensar com calma antes da prova"],
      ["It's a [piece] of cake, I tell myself", "É moleza, eu digo para mim mesmo"],
      ["I put my [worries] on the shelf", "Eu deixo minhas preocupações de lado"],
      ["The clock is [ticking], I hold on tight", "O relógio está correndo, eu aguento firme"],
      ["I'll [break] a leg and get it right", "Vou arrasar e acertar"],
      ["When the sun [comes] up, I'll be fine", "Quando o sol nascer, eu vou ficar bem"],
      ["Midnight at Ternissa, one more [time]", "Meia-noite em Ternissa, mais uma vez"],
    ]),
  },
];

export const SONG_RANGE = 1; // stand right next to the disco machine to play
export const SONG_XP = 10; // XP for every finished song (also when you play it again)
// Gold works like lessons: 5 per star (goldFor in lessons.ts).
export const MAX_ANSWER_LENGTH = 40; // a typed word, never a whole essay

export function findSong(id: unknown): Song | undefined {
  return typeof id === "string" ? SONGS.find((song) => song.id === id) : undefined;
}

// ---------- Gaps ----------

// One piece of a line as the browser sees it: a piece of text, or a gap (null).
export type LinePiece = string | null;

export interface LineGaps {
  pieces: LinePiece[]; // the line with every gap as null
  answers: string[][]; // for each gap: the words that count as right (the first is shown)
}

// Split a line into its text and its gaps: "I [eat] it" -> ["I ", null, " it"].
export function splitLine(en: string): LineGaps {
  const pieces: LinePiece[] = [];
  const answers: string[][] = [];
  let rest = en;
  for (let match = /\[([^\]]+)\]/.exec(rest); match; match = /\[([^\]]+)\]/.exec(rest)) {
    if (match.index > 0) pieces.push(rest.slice(0, match.index));
    pieces.push(null);
    answers.push(match[1].split("|"));
    rest = rest.slice(match.index + match[0].length);
  }
  if (rest) pieces.push(rest);
  return { pieces, answers };
}

// The line as it is sung, without the brackets: "I [eat] it" -> "I eat it".
export function sungLine(en: string): string {
  const { pieces, answers } = splitLine(en);
  let gap = 0;
  return pieces.map((piece) => piece ?? answers[gap++][0]).join("");
}

// Is the typed word right? Capitals, punctuation and extra spaces do not count.
export function isRightWord(typed: unknown, accepted: string[]): boolean {
  if (typeof typed !== "string" || typed.length > MAX_ANSWER_LENGTH) return false;
  const answer = normalize(typed);
  return answer !== "" && accepted.some((word) => normalize(word) === answer);
}

// How many gaps a song has.
export function gapCount(song: Song): number {
  return song.lines.reduce((sum, line) => sum + splitLine(line.en).answers.length, 0);
}

// The index of the first line with a gap at `from` or after it, or -1.
export function nextGapLine(song: Song, from: number): number {
  for (let i = Math.max(0, from); i < song.lines.length; i++) {
    if (splitLine(song.lines[i].en).answers.length > 0) return i;
  }
  return -1;
}

// ---------- Stars ----------

// 3 stars with every gap right, 2 with at least 80% right, 1 with less.
export function songStars(right: number, total: number): Stars {
  if (right >= total) return 3;
  return right / total >= 0.8 ? 2 : 1;
}

// The best stars of each song played to the end. No entry: never finished.
export type SongStars = Record<string, Stars>;

// Keep the best stars: playing again never takes stars away.
export function withSongStars(stars: SongStars, songId: string, earned: Stars): SongStars {
  const best = Math.max(stars[songId] ?? 0, earned) as Stars;
  return { ...stars, [songId]: best };
}

// Never trust saved data blindly: keep only songs that exist, with 1 to 3 stars.
export function checkSongStars(input: unknown): SongStars {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return {};
  const stars: SongStars = {};
  for (const song of SONGS) {
    if (!Object.hasOwn(input, song.id)) continue; // only the save's own fields
    const value = (input as Record<string, unknown>)[song.id];
    if (value === 1 || value === 2 || value === 3) stars[song.id] = value;
  }
  return stars;
}

// ---------- One song being played ----------

export interface SongRun {
  songId: string;
  line: number; // the next line with gaps to answer, or -1 when all are answered
  right: number; // gaps answered right
  total: number; // gaps in the song
}

export function startSong(song: Song): SongRun {
  return { songId: song.id, line: nextGapLine(song, 0), right: 0, total: gapCount(song) };
}

// What the browser gets when a song starts: the lines with blanks, and the
// translations. Lines without gaps come whole; the missing words never do.
export function songSheet(song: Song) {
  return {
    songId: song.id,
    title: song.title,
    level: song.level,
    file: song.file,
    end: song.end,
    lines: song.lines.map((line) => ({ at: line.at, pieces: splitLine(line.en).pieces, pt: line.pt })),
  };
}

export interface LineResult {
  line: number;
  right: boolean[]; // for each gap: was it right?
  words: string[]; // the right word of each gap, shown after answering
  run: SongRun; // the song after this answer
  finished: boolean; // true when this was the last line with gaps
  stars?: Stars; // when finished
}

// Never trust the client: the answers must be for the line being asked now,
// one short text per gap.
export function isLineAnswer(input: unknown, song: Song, run: SongRun): input is { line: number; words: string[] } {
  if (typeof input !== "object" || input === null) return false;
  const { line, words } = input as Record<string, unknown>;
  if (line !== run.line || run.line < 0) return false;
  const gaps = splitLine(song.lines[run.line].en).answers.length;
  return (
    Array.isArray(words) &&
    words.length === gaps &&
    words.every((word) => typeof word === "string" && word.length <= MAX_ANSWER_LENGTH)
  );
}

// Check the words typed for the line being asked now, and move on to the
// next line with gaps. A wrong word is not asked again: the song goes on.
export function answerLine(song: Song, run: SongRun, words: string[]): LineResult {
  const { answers } = splitLine(song.lines[run.line].en);
  const right = answers.map((accepted, i) => isRightWord(words[i], accepted));
  const next: SongRun = {
    ...run,
    line: nextGapLine(song, run.line + 1),
    right: run.right + right.filter(Boolean).length,
  };
  const finished = next.line === -1;
  return {
    line: run.line,
    right,
    words: answers.map((accepted) => accepted[0]),
    run: next,
    finished,
    stars: finished ? songStars(next.right, next.total) : undefined,
  };
}

// The whole line as it is sung, to read it aloud when there is no audio file.
// Only for lines the student has reached, so nobody can read ahead.
export function lineToHear(song: Song, run: SongRun, line: unknown): string | undefined {
  if (!Number.isInteger(line) || (line as number) < 0 || (line as number) >= song.lines.length) return undefined;
  const reached = run.line === -1 ? song.lines.length - 1 : run.line;
  if ((line as number) > reached) return undefined;
  return sungLine(song.lines[line as number].en);
}

// What the browser needs for the song list (no lyrics).
export function songList() {
  return SONGS.map((song) => ({ id: song.id, title: song.title, level: song.level, gaps: gapCount(song) }));
}
