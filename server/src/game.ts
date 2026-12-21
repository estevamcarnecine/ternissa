// The game state: who is playing, where everyone stands, their sleep points,
// their quests, lessons and songs, their gold and shopping, and the NPCs. This file does not know about Socket.IO. It only
// holds the rules, so it is easy to test. server.ts connects it to the network.
//
// Time is passed in as "now" (milliseconds), so tests can fake it.

import { BED, JUKEBOX, LESSON_BOARD, PLACES, START_POSITION, tilesOf, worldMap, type Place, type Term, type TileMap } from "./map";
import { MIN_STEP_GAP_MS, STEP_MS, tryMove, type Direction, type Position } from "./movement";
import { findNextStep } from "./pathfinding";
import { checkName, randomName, type NameCheck, type RandomFn } from "./names";
import { DEFAULT_OUTFIT, isOutfitId, type OutfitId } from "./outfits";
import { DEFAULT_COLORS, isBodyPart, isColorId, type OutfitColors } from "./colors";
import { DEFAULT_PET, isPetChoice, type PetChoice } from "./pets";
import { DEFAULT_ADDON, isAddonChoice, type AddonChoice } from "./addons";
import { buy, canUse } from "./shop";
import { cleanChatMessage } from "./chat";
import { checkSaved, toSaved, type SavedPlayer, type UncheckedSave } from "./saved";
import { isGreeting, tileDistance } from "./english";
import { HEAR_RANGE, LEAVE_RANGE, NPCS, TALK_RANGE, type NpcInfo } from "./npcs";
import { npcReply, type Conversation, type QuestProgress } from "./quests";
import {
  LESSON_RANGE,
  LESSON_XP,
  answerRun,
  exerciseKey,
  findLesson,
  goldFor,
  isAnswer,
  isUnlocked,
  questionOf,
  startRun,
  withStars,
  type LessonQuestion,
  type LessonRun,
  type LessonStars,
  type Stars,
} from "./lessons";
import {
  BOOST_MS,
  boostedXp,
  dailyLevelOf,
  dayKey,
  emptyReview,
  isChallenge,
  isCourseDone,
  isDailyLevel,
  isDailyOpen,
  startDaily,
  todayStars,
  withDailyStars,
  withWeak,
  withoutWeak,
  type Review,
} from "./review";
import { MAX_SLEEP, MISTAKE_COST, TIRED_NPC_LINE, checkSleptAt, energyAfterSleep, fullAt, tire } from "./sleep";
import { arrivalCheck, isTargetOnMap } from "./walking";
import {
  SONG_RANGE,
  SONG_XP,
  answerLine,
  findSong,
  isLineAnswer,
  lineToHear,
  songSheet,
  startSong as startSongRun,
  withSongStars,
  type SongRun,
  type SongStars,
} from "./songs";

export { START_POSITION };

const DIRECTIONS: readonly Direction[] = ["up", "down", "left", "right"];

// The server's clock ticks every 50 ms, so an auto-walk step may come a
// little early; this much early is still the normal walking speed.
const WALK_SLACK_MS = 25;

// How close a student must be to a bed to go to sleep in it: on it or next to it.
export const BED_RANGE = 1;

export interface Player {
  id: string;
  name: string;
  outfit: OutfitId; // what the character wears; everyone starts as a Traveler
  colors: OutfitColors; // the color of each part of the outfit
  pet: PetChoice; // the pet that follows them (only for looks), or "none"
  addon: AddonChoice; // the accessory they wear (only for looks), or "none"
  facing: Direction; // which way the character looks
  x: number;
  y: number;
  sleep: number; // sleep points (energy): mistakes cost some, sleeping fills them up
  maxSleep: number;
  asleep?: true; // a student sleeping in a Dormitory bed (logged out, shown with zZz)
  quests: QuestProgress; // which quests they started or finished
  xp: number; // XP from finished lessons
  lessons: LessonStars; // the best stars of each finished lesson
  gold: number; // earned in lessons, spent in the shop
  owned: string[]; // what they bought in the shop
  songs: SongStars; // the best stars of each song finished in the Listening Room
  review: Review; // the Daily Review: today's stars, the exercises they got wrong, the XP boost
}

export interface MoveResult {
  player: Player;
  moved: boolean; // false when a wall, furniture or an NPC was in the way
  turned: boolean; // true when the character now faces a new direction
}

// A chat message as everyone receives it. The name comes from the server,
// never from the client, so nobody can pretend to be someone else.
export interface ChatMessage {
  from?: string; // who said it: a player id or an NPC id (none: a note from the game)
  name: string;
  text: string;
  pt?: { name: string; text: string }; // NPCs' lines also come in Portuguese
}

// A person run by the game, as the client sees them.
export interface Npc {
  id: string;
  name: { en: string; pt: string };
  outfit: string;
  colors: OutfitColors;
  facing: Direction;
  x: number;
  y: number;
}

// What an NPC says, who hears it, and the student after it (when their
// quests or sleep points changed).
export interface TalkResult {
  messages: ChatMessage[];
  hearers: string[];
  player?: Player;
}

// What the student sees after answering a lesson question: if they were
// right, the right option, the word or sentence in both languages, and then
// the next question, or their stars and XP when the lesson is over.
export interface LessonAnswer {
  correct: boolean;
  answer: number; // which option was right (-1 when building a sentence)
  solution: Term; // the word or whole sentence, in English and Portuguese
  options: Term[]; // a word question: every option, in English and Portuguese
  done: number;
  total: number;
  stars: Stars; // the stars they would get now: 3, 2 or 1
  next?: LessonQuestion;
  finished?: { stars: Stars; best: Stars; xp: number; gold: number; boost?: number }; // boost: ms of double XP won
  tooTired?: true; // this mistake took their last sleep points: the lesson is over, nothing earned
}

// A song that just started: the lyrics with blanks and the first line to answer.
export type SongStart = ReturnType<typeof songSheet> & { line: number };

// What the student sees after typing the words of a line: which were right,
// the right words, the next line to answer (-1: none), and at the end the
// stars, XP and gold.
export interface SongLineAnswer {
  line: number;
  right: boolean[];
  words: string[];
  next: number;
  score: number; // gaps right so far
  total: number;
  finished?: { stars: Stars; best: Stars; xp: number; gold: number };
  tooTired?: true; // these mistakes took their last sleep points: the song is over, nothing earned
}

export interface SongLineResult {
  answer: SongLineAnswer;
  player?: Player; // when something changed: sleep points after mistakes, or XP, stars and gold at the end
}

export interface LessonAnswerResult {
  answer: LessonAnswer;
  player?: Player; // when something changed: sleep points after a mistake, or XP, stars and gold at the end
}

// A student who went to sleep: the sleeper everyone sees in the bed, and
// what to save (with the time they fell asleep).
export interface SleepResult {
  sleeper: Player;
  saved: SavedPlayer;
  sleptAt: number;
}

// What changed during one update, so the server knows what to tell everyone.
export interface UpdateResult {
  changedPlayers: Player[];
  woke: string[]; // ids of sleepers who are rested now and leave their bed
}

// A student sleeping in a bed while they are logged out.
interface Sleeper {
  player: Player;
  wakeAt: number; // when they are full again and leave the bed
}

// Settings for a new game. Tests change these; the real game uses the defaults.
export interface GameOptions {
  map?: TileMap;
  places?: readonly Place[];
  start?: Position; // where new students appear
  random?: RandomFn;
  npcs?: readonly NpcInfo[]; // the NPCs and where they stand
  now?: number; // the time the game starts
  openAll?: boolean; // test mode: every lesson and the Daily Review are open
}

// Never trust the client: check that the input really is one of our directions.
export function isDirection(input: unknown): input is Direction {
  return typeof input === "string" && (DIRECTIONS as readonly string[]).includes(input);
}

// A copy of a player, including their colors, quests and lessons, so code
// outside the game cannot change the game state by changing what it got back.
function copyPlayer(player: Player): Player {
  return {
    ...player,
    colors: { ...player.colors },
    quests: { ...player.quests },
    lessons: { ...player.lessons },
    owned: [...player.owned],
    songs: { ...player.songs },
    review: { ...player.review, stars: [...player.review.stars], weak: [...player.review.weak] },
  };
}

function samePlace(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

export class Game {
  readonly map: TileMap;
  readonly places: readonly Place[];
  readonly npcs: readonly NpcInfo[];
  private readonly start: Position;
  private readonly random: RandomFn;
  private readonly lessonBoards: Position[];
  private readonly jukeboxes: Position[];
  readonly openAll: boolean;
  private players = new Map<string, Player>();
  private lastStepAt = new Map<string, number>(); // player id -> time of their last step
  private walkTargets = new Map<string, Position>(); // player id -> the tile they clicked
  private conversations = new Map<string, Conversation>(); // player id -> their talk with an NPC
  private lessonRuns = new Map<string, LessonRun>(); // player id -> the lesson they are playing
  private songRuns = new Map<string, SongRun>(); // player id -> the song they are playing
  private sleepers = new Map<string, Sleeper>(); // sleeper id -> a student sleeping in a bed
  private sleeperCount = 0; // to give every sleeper a new id

  constructor(options: GameOptions = {}) {
    this.map = options.map ?? worldMap;
    this.places = options.places ?? PLACES;
    this.npcs = options.npcs ?? NPCS;
    this.start = options.start ?? START_POSITION;
    this.random = options.random ?? Math.random;
    this.lessonBoards = tilesOf(this.map, LESSON_BOARD);
    this.jukeboxes = tilesOf(this.map, JUKEBOX);
    this.openAll = options.openAll ?? false;
  }

  // ---------- Players ----------

  // A new student joins with a random name, as a Traveler in the default
  // colors with a cat, fully rested, looking down, in the Entrance Hall.
  // A returning student brings their save: their name, looks, place, sleep
  // points, quests, XP and lesson stars come back (after a check, see saved.ts).
  // If they went to sleep, they wake up in their bed at `now`, with the sleep
  // points they got back while away (see sleep.ts).
  addPlayer(id: string, save?: UncheckedSave, now = 0): Player {
    const saved = save
      ? checkSaved(save, this.map, this.start, randomName(this.random))
      : {
          name: randomName(this.random),
          outfit: DEFAULT_OUTFIT,
          colors: { ...DEFAULT_COLORS },
          pet: DEFAULT_PET,
          addon: DEFAULT_ADDON,
          ...this.start,
          sleep: MAX_SLEEP,
          quests: {},
          xp: 0,
          lessons: {},
          gold: 0,
          owned: [],
          songs: {},
          review: emptyReview(),
        };
    const sleptAt = checkSleptAt(save?.sleptAt);
    if (sleptAt > 0) saved.sleep = energyAfterSleep(saved.sleep, sleptAt, now);
    // Nobody may appear on top of an NPC or a sleeper.
    const place = this.isBlocked(saved) ? this.start : { x: saved.x, y: saved.y };
    const player: Player = { id, ...saved, ...place, facing: "down", maxSleep: MAX_SLEEP };
    this.players.set(id, player);
    return copyPlayer(player);
  }

  // Returns true if the player was there and is now gone.
  removePlayer(id: string): boolean {
    this.lastStepAt.delete(id);
    this.walkTargets.delete(id);
    this.conversations.delete(id);
    this.lessonRuns.delete(id);
    this.songRuns.delete(id);
    return this.players.delete(id);
  }

  getPlayer(id: string): Player | undefined {
    const player = this.players.get(id);
    return player ? copyPlayer(player) : undefined;
  }

  // Everyone in the game, sleepers too. We return copies, so nobody outside
  // can change the game state by accident.
  getPlayers(): Player[] {
    return [...this.players.values(), ...[...this.sleepers.values()].map((s) => s.player)].map(copyPlayer);
  }

  // Is this student too tired to study (0 sleep points)?
  isTooTired(id: string): boolean {
    return this.players.get(id)?.sleep === 0;
  }

  // ---------- NPCs ----------

  getNpcs(): Npc[] {
    return this.npcs.map((npc) => ({
      id: npc.id,
      name: { ...npc.name },
      outfit: npc.outfit,
      colors: { ...npc.colors },
      facing: "down",
      ...npc.position,
    }));
  }

  private npcAt = (tile: Position): boolean => this.npcs.some((npc) => samePlace(npc.position, tile));

  private sleeperAt = (tile: Position): boolean =>
    [...this.sleepers.values()].some((s) => samePlace(s.player, tile));

  // Nobody can walk onto an NPC or a bed with someone sleeping in it.
  private isBlocked = (tile: Position): boolean => this.npcAt(tile) || this.sleeperAt(tile);

  // ---------- Moving ----------

  // Handle a "move" request from a player (an arrow key or WASD).
  // Returns undefined if the request is invalid (unknown player or bad input).
  // `now` is the time of the request: steps that come too fast are refused,
  // so nobody can walk faster than everyone else (see STEP_MS in movement.ts).
  // A key press also stops any walking to a clicked tile.
  handleMove(id: string, input: unknown, now: number): MoveResult | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (!isDirection(input)) return undefined;
    this.walkTargets.delete(id);
    const lastStep = this.lastStepAt.get(id);
    if (lastStep !== undefined && now - lastStep < MIN_STEP_GAP_MS) return undefined;
    this.lastStepAt.set(id, now);

    const { moved, turned } = this.step(player, input);
    return { player: copyPlayer(player), moved, turned };
  }

  // Handle a "walk to" request: the player clicked the tile { x, y }.
  // The server finds the way and walks them there in update().
  // Returns true if the click was accepted.
  handleWalkTo(id: string, input: unknown): boolean {
    if (!this.players.has(id)) return false;
    if (!isTargetOnMap(this.map, input)) return false;
    this.walkTargets.set(id, { x: input.x, y: input.y });
    return true;
  }

  // Where is this player walking to? (For tests.)
  getWalkTarget(id: string): Position | undefined {
    return this.walkTargets.get(id);
  }

  // One step (or just a turn) in a direction. The character always turns
  // toward the key pressed, even if they cannot step there.
  private step(player: Player, direction: Direction): { moved: boolean; turned: boolean } {
    const turned = player.facing !== direction;
    player.facing = direction;

    const next = tryMove(this.map, player, direction);
    // Nobody can walk onto an NPC or a sleeper. (Students can walk through each other.)
    const moved = !samePlace(next, player) && !this.isBlocked(next);
    if (!moved) return { moved, turned };

    player.x = next.x;
    player.y = next.y;

    // Walking away from an NPC ends the talk.
    const talk = this.conversations.get(player.id);
    const npc = talk && this.npcs.find((n) => n.id === talk.npcId);
    if (npc && tileDistance(player, npc.position) > LEAVE_RANGE) this.conversations.delete(player.id);

    return { moved, turned };
  }

  // ---------- Names ----------

  // Handle a "rename" request: the name the student typed (the first time
  // they play, or later in Settings). The server checks it (see checkName).
  // Returns the name and the player when it changed, or why it is not allowed.
  handleRename(id: string, input: unknown): (NameCheck & { player?: Player }) | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    const check = checkName(input);
    if (!check.ok || check.name === player.name) return check;
    player.name = check.name;
    return { ...check, player: copyPlayer(player) };
  }

  // ---------- Outfits ----------

  // Handle a "change outfit" request. Returns the player in the new outfit,
  // or undefined if the request is invalid, the outfit is the same as before,
  // or it is sold in the shop and they did not buy it.
  handleOutfit(id: string, input: unknown): Player | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (!isOutfitId(input) || !canUse(input, player.owned)) return undefined;
    if (player.outfit === input) return undefined;

    player.outfit = input;
    return copyPlayer(player);
  }

  // Handle a "change color" request: { part, color }, for example
  // { part: "boots", color: "black" }. Returns the player with the new color,
  // or undefined if the request is invalid or nothing changes.
  handleColor(id: string, input: unknown): Player | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (typeof input !== "object" || input === null) return undefined;
    const { part, color } = input as { part?: unknown; color?: unknown };
    if (!isBodyPart(part) || !isColorId(color)) return undefined;
    if (player.colors[part] === color) return undefined;

    player.colors[part] = color;
    return copyPlayer(player);
  }

  // ---------- Pets ----------

  // Handle a "change pet" request: a pet id or "none". Pets are only for
  // looks, so nothing else in the game changes. Pets from the shop must be bought first.
  handlePet(id: string, input: unknown): Player | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (!isPetChoice(input) || !canUse(input, player.owned)) return undefined;
    if (player.pet === input) return undefined;

    player.pet = input;
    return copyPlayer(player);
  }

  // ---------- Add-ons and the shop ----------

  // Handle a "change add-on" request: an add-on id or "none". Only bought
  // add-ons can be worn.
  handleAddon(id: string, input: unknown): Player | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    if (!isAddonChoice(input) || !canUse(input, player.owned)) return undefined;
    if (player.addon === input) return undefined;

    player.addon = input;
    return copyPlayer(player);
  }

  // Handle a "buy" request: the id of a shop item. The server checks the
  // item, that they do not have it yet, and their gold (see shop.ts).
  // Returns the player with less gold and the new item, or undefined if refused.
  handleBuy(id: string, input: unknown): Player | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    const purchase = buy(player.gold, player.owned, input);
    if (!purchase) return undefined;

    player.gold = purchase.gold;
    player.owned = purchase.owned;
    return copyPlayer(player);
  }

  // ---------- Chat ----------

  // Handle a "chat" request from a player.
  // Returns undefined if the sender is unknown or the message is not allowed.
  handleChat(id: string, input: unknown): ChatMessage | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;

    const text = cleanChatMessage(input);
    if (text === undefined) return undefined;

    return { from: id, name: player.name, text };
  }

  // ---------- Talking to NPCs and quests ----------

  // Which NPC is the player talking to, and on which step? (For tests.)
  getConversation(id: string): Conversation | undefined {
    return this.conversations.get(id);
  }

  // The player said something in the chat (already cleaned by handleChat).
  // If they are talking to an NPC, or say hi near one, the NPC may answer
  // (see quests.ts). Returns undefined when no NPC says anything.
  // A wrong answer costs sleep points. At 0 the NPC sends them to bed and the
  // talk is over; a student at 0 only gets that answer.
  talk(id: string, text: string): TalkResult | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;

    // A talk that is going on, unless they walked away.
    let conversation = this.conversations.get(id);
    let npc = conversation && this.npcs.find((n) => n.id === conversation!.npcId);
    if (conversation && (!npc || tileDistance(player, npc.position) > LEAVE_RANGE)) {
      this.conversations.delete(id);
      conversation = undefined;
      npc = undefined;
    }
    // No talk yet: a "hi" reaches the nearest NPC close enough.
    if (!npc) {
      if (!isGreeting(text)) return undefined;
      npc = this.npcs
        .filter((n) => tileDistance(player, n.position) <= TALK_RANGE)
        .sort((a, b) => tileDistance(player, a.position) - tileDistance(player, b.position))[0];
      if (!npc) return undefined;
    }

    const speaker = npc;
    if (player.sleep === 0) {
      this.conversations.delete(id);
      return this.npcSays(speaker, [TIRED_NPC_LINE], id);
    }

    const reply = npcReply(npc.id, conversation, player.quests, text, player.name);
    if (!reply) return undefined;
    if (reply.conversation) this.conversations.set(id, reply.conversation);
    else this.conversations.delete(id);

    let changed = false;
    let lines = reply.lines;
    if (reply.progress !== player.quests) {
      player.quests = reply.progress;
      changed = true;
    }
    if (reply.mistake) {
      player.sleep = tire(player.sleep, MISTAKE_COST);
      changed = true;
      if (player.sleep === 0) {
        this.conversations.delete(id);
        lines = [...lines, TIRED_NPC_LINE];
      }
    }

    const result = this.npcSays(speaker, lines, id);
    return changed ? { ...result, player: copyPlayer(player) } : result;
  }

  // An NPC's lines, heard by everyone near the NPC, and always by the student.
  private npcSays(speaker: NpcInfo, lines: readonly Term[], studentId: string): TalkResult {
    const hearers = [...this.players.values()]
      .filter((p) => p.id === studentId || tileDistance(p, speaker.position) <= HEAR_RANGE)
      .map((p) => p.id);
    const messages = lines.map((line) => ({
      from: speaker.id,
      name: speaker.name.en,
      text: line.en,
      pt: { name: speaker.name.pt, text: line.pt },
    }));
    return { messages, hearers };
  }

  // ---------- Lessons ----------

  // The lesson this player is playing, if any. (For tests.)
  getLessonRun(id: string): LessonRun | undefined {
    return this.lessonRuns.get(id);
  }

  // Is the player standing next to a lesson board?
  isNearLessonBoard(id: string): boolean {
    const player = this.players.get(id);
    return !!player && this.lessonBoards.some((board) => tileDistance(player, board) <= LESSON_RANGE);
  }

  // Handle a "start lesson" request. The lesson must exist, be unlocked, and
  // the student must stand next to a lesson board and have sleep points left.
  // Returns the first question (without the answer), or undefined if refused.
  // Starting a lesson replaces any lesson they were playing.
  startLesson(id: string, input: unknown): LessonQuestion | undefined {
    const player = this.players.get(id);
    if (!player) return undefined;
    const lesson = findLesson(input);
    if (!lesson || !(this.openAll || isUnlocked(lesson.id, player.lessons))) return undefined;
    if (!this.isNearLessonBoard(id) || player.sleep === 0) return undefined;

    const run = startRun(lesson, this.random);
    this.lessonRuns.set(id, run);
    return questionOf(run);
  }

  // Handle a "start Daily Review level" request: the level (0 to 5). The
  // Daily Review must be open (the last lesson finished, or the test mode),
  // the level must be open today, and the student must stand next to a
  // lesson board with sleep points left. Its questions work like a lesson's.
  startDaily(id: string, input: unknown, now: number): LessonQuestion | undefined {
    const player = this.players.get(id);
    if (!player || !isDailyLevel(input)) return undefined;
    if (!(this.openAll || isCourseDone(player.lessons))) return undefined;
    const day = dayKey(now);
    if (!isDailyOpen(input, player.review, day)) return undefined;
    if (!this.isNearLessonBoard(id) || player.sleep === 0) return undefined;

    const run = startDaily(input, player.review, day, this.random);
    if (run.queue.length === 0) return undefined;
    this.lessonRuns.set(id, run);
    return questionOf(run);
  }

  // Handle an "answer" request: the number of the option the student picked,
  // or the tiles they tapped to build a sentence.
  // Returns undefined if they are not in a lesson or the answer is not possible.
  // A wrong answer costs sleep points (and is remembered for the Daily
  // Review); at 0 the lesson stops and nothing is earned. A right answer in
  // the Daily Review makes that exercise not weak anymore. The last right
  // answer finishes it: XP (double during the boost), gold and stars (the best
  // are kept). Finishing the final challenge of the Daily Review starts the boost.
  answerLesson(id: string, input: unknown, now = 0): LessonAnswerResult | undefined {
    const player = this.players.get(id);
    const run = this.lessonRuns.get(id);
    if (!player || !run) return undefined;
    if (!isAnswer(input, run)) return undefined;

    const exercise = run.queue[0];
    const result = answerRun(run, input, this.random);
    const level = dailyLevelOf(run.lessonId);
    const key = exerciseKey(exercise);
    if (key && !result.correct) player.review = withWeak(player.review, key);
    if (key && result.correct && level !== undefined) player.review = withoutWeak(player.review, key);
    const answer: LessonAnswer = {
      correct: result.correct,
      answer: result.answer,
      solution: result.solution,
      options: result.options,
      done: result.run.done,
      total: result.run.total,
      stars: result.stars,
    };
    if (!result.correct) {
      player.sleep = tire(player.sleep, MISTAKE_COST);
      // Too tired: the lesson is over. No XP, gold or stars, and the stars
      // from earlier tries stay as they were.
      if (player.sleep === 0) {
        this.lessonRuns.delete(id);
        answer.tooTired = true;
        return { answer, player: copyPlayer(player) };
      }
    }
    if (!result.finished) {
      this.lessonRuns.set(id, result.run);
      answer.next = questionOf(result.run);
      return { answer, player: result.correct ? undefined : copyPlayer(player) };
    }

    this.lessonRuns.delete(id);
    const stars = result.stars;
    const xp = boostedXp(LESSON_XP, now, player.review.boostUntil);
    player.xp += xp;
    player.gold += goldFor(stars);
    if (level === undefined) {
      player.lessons = withStars(player.lessons, run.lessonId, stars);
      answer.finished = { stars, best: player.lessons[run.lessonId], xp, gold: goldFor(stars) };
      return { answer, player: copyPlayer(player) };
    }
    const day = dayKey(now);
    player.review = withDailyStars(player.review, day, level, stars);
    answer.finished = { stars, best: todayStars(player.review, day)[level] ?? stars, xp, gold: goldFor(stars) };
    if (isChallenge(level)) {
      player.review = { ...player.review, boostUntil: now + BOOST_MS };
      answer.finished.boost = BOOST_MS;
    }
    return { answer, player: copyPlayer(player) };
  }

  // The student closed the lesson before the end: nothing is earned.
  quitLesson(id: string): boolean {
    return this.lessonRuns.delete(id);
  }

  // ---------- The Listening Room ----------

  // The song this player is playing, if any. (For tests.)
  getSongRun(id: string): SongRun | undefined {
    return this.songRuns.get(id);
  }

  // Is the player standing next to the disco machine?
  isNearJukebox(id: string): boolean {
    const player = this.players.get(id);
    return !!player && this.jukeboxes.some((machine) => tileDistance(player, machine) <= SONG_RANGE);
  }

  // Handle a "play this song" request. The student must stand next to the
  // disco machine and have sleep points left. Returns the lyrics with blanks
  // (never the missing words) and the first line to answer, or undefined if
  // the request is not allowed.
  startSong(id: string, input: unknown): SongStart | undefined {
    const song = findSong(input);
    if (!song || !this.players.has(id) || !this.isNearJukebox(id) || this.isTooTired(id)) return undefined;
    const run = startSongRun(song);
    this.songRuns.set(id, run);
    return { ...songSheet(song), line: run.line };
  }

  // Handle the words typed for one line: { line, words }. Returns undefined
  // if they are not playing or the answer is not for the line asked now.
  // Every wrong word costs sleep points; at 0 the song stops and nothing is
  // earned. The last line finishes the song: XP, gold and stars (the best are kept).
  answerSongLine(id: string, input: unknown, now = 0): SongLineResult | undefined {
    const player = this.players.get(id);
    const run = this.songRuns.get(id);
    const song = run && findSong(run.songId);
    if (!player || !run || !song || !isLineAnswer(input, song, run)) return undefined;

    const result = answerLine(song, run, input.words);
    const answer: SongLineAnswer = {
      line: result.line,
      right: result.right,
      words: result.words,
      next: result.run.line,
      score: result.run.right,
      total: result.run.total,
    };
    const mistakes = result.right.filter((right) => !right).length;
    if (mistakes > 0) player.sleep = tire(player.sleep, mistakes * MISTAKE_COST);
    const changed = mistakes > 0 ? copyPlayer(player) : undefined;
    if (!result.finished && player.sleep === 0) {
      this.songRuns.delete(id);
      answer.tooTired = true;
      return { answer, player: changed };
    }
    if (!result.finished) {
      this.songRuns.set(id, result.run);
      return { answer, player: changed };
    }

    this.songRuns.delete(id);
    const stars = result.stars!;
    player.songs = withSongStars(player.songs, song.id, stars);
    const xp = boostedXp(SONG_XP, now, player.review.boostUntil);
    player.xp += xp;
    player.gold += goldFor(stars);
    answer.finished = { stars, best: player.songs[song.id], xp, gold: goldFor(stars) };
    return { answer, player: copyPlayer(player) };
  }

  // The whole line, to read it aloud when there is no audio file. Only for
  // lines the student has reached.
  hearSongLine(id: string, line: unknown): string | undefined {
    const run = this.songRuns.get(id);
    const song = run && findSong(run.songId);
    return run && song ? lineToHear(song, run, line) : undefined;
  }

  // The student stopped the song before the end: nothing is earned.
  quitSong(id: string): boolean {
    return this.songRuns.delete(id);
  }

  // ---------- Sleeping ----------

  // The students sleeping in beds now. (For tests.)
  getSleepers(): Player[] {
    return [...this.sleepers.values()].map((s) => copyPlayer(s.player));
  }

  // Is this a bed nobody is sleeping in, and nobody else is standing on?
  private isFreeBed(tile: Position, exceptId?: string): boolean {
    if (this.map[tile.y]?.[tile.x] !== BED) return false;
    if (this.sleeperAt(tile)) return false;
    return ![...this.players.values()].some((p) => p.id !== exceptId && samePlace(p, tile));
  }

  // Handle a "sleep" request: the bed the student right-clicked, { x, y }.
  // The bed must be free, and they must be on it or next to it. They lie down,
  // leave the game (the server logs them out), and a sleeper with a new id
  // shows in the bed until they are full again (see sleep.ts).
  // Returns undefined if the request is refused.
  goToSleep(id: string, input: unknown, now: number): SleepResult | undefined {
    const player = this.players.get(id);
    if (!player || typeof input !== "object" || input === null) return undefined;
    const { x, y } = input as { x?: unknown; y?: unknown };
    if (!Number.isInteger(x) || !Number.isInteger(y)) return undefined;
    const bed = { x: x as number, y: y as number };
    if (!this.isFreeBed(bed, id) || tileDistance(player, bed) > BED_RANGE) return undefined;

    player.x = bed.x;
    player.y = bed.y;
    player.facing = "down";
    const saved = toSaved(player);
    this.removePlayer(id); // their lesson, song and talk are over too
    const sleeper = this.addSleeper(saved, now)!;
    return { sleeper, saved, sleptAt: now };
  }

  // Put a sleeping student in their bed (also used when the server starts,
  // for students who went to sleep before). Returns the sleeper, or
  // undefined if their place is not a free bed or they are rested already.
  addSleeper(save: UncheckedSave, sleptAt: number, now = sleptAt): Player | undefined {
    const saved = checkSaved(save, this.map, this.start, randomName(this.random));
    if (!this.isFreeBed(saved) || now >= fullAt(sleptAt)) return undefined;
    this.sleeperCount++;
    const player: Player = {
      id: `sleeper-${this.sleeperCount}`,
      ...saved,
      facing: "down",
      maxSleep: MAX_SLEEP,
      asleep: true,
    };
    this.sleepers.set(player.id, { player, wakeAt: fullAt(sleptAt) });
    return copyPlayer(player);
  }

  // The student came back (or is rested): their sleeper leaves the bed.
  removeSleeper(id: string): boolean {
    return this.sleepers.delete(id);
  }

  // ---------- The game clock ----------

  // Called often by the server (every 50 ms). Walks students to the tiles
  // they clicked, and takes rested sleepers out of their beds.
  update(now: number): UpdateResult {
    const changed = new Set<Player>();
    this.walkToTargets(now, changed);
    const woke: string[] = [];
    for (const [id, sleeper] of this.sleepers) {
      if (now < sleeper.wakeAt) continue;
      this.sleepers.delete(id);
      woke.push(id);
    }
    return { changedPlayers: [...changed].map(copyPlayer), woke };
  }

  // One step toward each clicked tile, at the normal walking speed.
  private walkToTargets(now: number, changed: Set<Player>): void {
    for (const [id, target] of this.walkTargets) {
      const player = this.players.get(id);
      if (!player) continue;
      const last = this.lastStepAt.get(id);
      if (last !== undefined && now - last < STEP_MS - WALK_SLACK_MS) continue;

      const arrived = arrivalCheck(this.map, target, this.isBlocked);
      const direction = findNextStep(this.map, player, arrived, this.isBlocked);
      if (!direction) {
        this.walkTargets.delete(id); // there already, or no way there
        continue;
      }
      this.step(player, direction);
      this.lastStepAt.set(id, now);
      changed.add(player);
    }
  }
}
