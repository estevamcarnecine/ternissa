// The entry point: connects to the server, draws what the server says,
// and sends the student's requests: WASD or arrow keys to walk (hold to keep
// walking), a click on a tile to walk there, chat messages (also to talk to
// NPCs; everything said pops up as a speech balloon at the speaker's mouth),
// outfit, color, pet and add-on changes (Ctrl + click yourself), lessons (click
// the lesson board in Classroom 2 to open your trail) and the shop (spend the
// gold from lessons on new outfits, pets and add-ons), the Listening Room
// (click the disco machine, listen to a song and type the missing words), and the account panel
// (create an account for your character, log in, log out).
// The client never decides anything itself: the server even checks every
// lesson answer, and only tells us the right one after we answered.

import { io } from "socket.io-client";
// Nunito: a rounded, friendly font (free OFL license), bundled with the game.
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import { motionSettings, shouldBounce } from "./cozy";
import { ambientLevels } from "./ambience";
import { SoundEngine } from "./soundEngine";
import { TERMS, showTerm, type Term } from "./terms";
import { MusicPlayer, type MusicInfo } from "./music";
import { SETTINGS_STORAGE, musicPlays, onOffTerm, readSettings, soundsPlay, writeSettings } from "./settings";
import { canvasSize, snap } from "./screen";
import { greetAction, HI, isWithin, npcAt, type LastHi } from "./greeting";
import { CHARACTER_VIEW, PET_VIEW } from "./models";
import { findMapObjects, OBJECT_VIEW, type MapObject } from "./objects";
import { characterSprite, mapPicture, objectSprite, petSprite, sleepingBedSprite, topRow } from "./sprites";
import { frameAt, moveTo, positionAt, type Motion } from "./motion";
import { directionTo, petTileAfterOwnerUpdate } from "./petFollow";
import { bobPixels, isKnownPet, type Facing, type PartColors } from "./spriteData";
import { HeldDirections, directionForKey, nextStepTime, type Direction } from "./input";
import { JUKEBOX, LESSON_BOARD, WATER, isOpenTileKind, isOutdoorTile } from "./tileArt";
import {
  breathLift,
  butterflies,
  isBlinking,
  lookAround,
  puffAt,
  rippleAt,
  seedOf,
  startsWalking,
  treeSway,
  waterNextTo,
  PUFF_MS,
  RIPPLE_MS,
} from "./alive";
import {
  TRAIL_WIDTH,
  answerFeedback,
  instruction,
  afterAnswer,
  boostMinutesLeft,
  boostTerm,
  dailyLevel,
  builtText,
  lostStar,
  progressPercent,
  spotToShow,
  starRow,
  trailLayout,
  trailPath,
  toggleTile,
  unitSpots,
  type LessonStars,
  type DailyInfo,
  type QuestionKind,
  type ReviewInfo,
  type TrailInfo,
  type TrailOptions,
} from "./trail";
import { energyWhileSleeping, fullInTerm, isBedAt, isNextTo, mistakeCostTerm, type Position as TilePosition } from "./sleeping";
import { questNextStep, questStatus, type QuestInfo, type QuestProgress } from "./questList";
import { Balloons, wrapText, type ShownBalloon, type Speech } from "./balloons";
import { SHOP_SECTIONS, itemState, priceTerm, usable, type ShopItem } from "./shopList";
import { accountButtonTerm, loggedInTerm } from "./account";
import {
  filledLine,
  gapsIn,
  gapsTerm,
  isTimingMode,
  lineEnd,
  scoreTerm,
  songUrl,
  timingOutput,
  voiceRate,
  type SongInfo,
  type SongSheet,
} from "./listening";
import { dustMotes, litWindows, petals, sparkles, waterTiles } from "./ambient";
import {
  DAY_PART_TERMS,
  darknessOf,
  daylightAt,
  dayPartAt,
  fireflies,
  hourNow,
  lightsOf,
  pondStars,
  type Daylight,
  type Light,
} from "./daylight";

// ---------- The shapes the server sends ----------

type TileMap = number[][];
interface Position {
  x: number;
  y: number;
}
interface Area {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
interface Place {
  id: string;
  kind: "classroom" | "library" | "cafeteria" | "hall" | "dormitory" | "garden";
  name: Term;
  area: Area;
  sign: Position;
}
interface Outfit {
  id: string;
  name: Term;
}
type BodyPart = "head" | "body" | "legs" | "boots";
interface ColorChoice {
  id: string;
  hex: string;
  name: Term;
}
interface PetChoice {
  id: string;
  name: Term;
}
interface Player {
  id: string;
  name: string;
  outfit: string;
  colors: Record<BodyPart, string>; // a color id for each part
  pet: string; // a pet id, or "none"
  addon: string; // an add-on id, or "none"
  facing: Direction;
  x: number;
  y: number;
  sleep: number; // sleep points (energy): mistakes cost some, sleeping fills them up
  maxSleep: number;
  asleep?: true; // a student sleeping in a Dormitory bed (logged out)
  quests: QuestProgress;
  xp: number; // XP from finished lessons
  lessons: LessonStars; // the best stars of each finished lesson
  gold: number; // earned in lessons, spent in the shop
  owned: string[]; // what they bought in the shop
  songs: Record<string, number>; // the best stars of each song finished in the Listening Room
  review: ReviewInfo; // the Daily Review: today's stars and the XP boost
}
// An accessory worn over the outfit, like glasses.
interface AddonChoice {
  id: string;
  name: Term;
}
// A lesson question. A word: the word in one language, the options in the
// other. A gap: the sentence with "___", its Portuguese, and the words to
// pick from. A sentence to build: the Portuguese, and the English word tiles.
// The server never says which option is right before we answer.
interface LessonQuestion {
  lessonId: string;
  kind: QuestionKind;
  prompt: string;
  hint?: string; // a gap: the whole sentence in Portuguese; a story or a question: its Portuguese
  lines?: Term[]; // a story to read: every line in English and Portuguese
  show: "en" | "pt";
  options: string[]; // the options, or the tiles of a sentence to build
  done: number;
  total: number;
  stars: number; // the stars they would get now (3, 2 or 1)
}
// After answering: the right option (-1 when building a sentence), the word
// or whole sentence in both languages, every option of a word question in
// both languages, and the next question or, at the end, the stars and XP.
interface LessonAnswer {
  correct: boolean;
  answer: number;
  solution: Term;
  options: Term[];
  done: number;
  total: number;
  stars: number; // the stars they would get now: 3, 2 or 1
  next?: LessonQuestion;
  finished?: { stars: number; best: number; xp: number; gold: number; boost?: number }; // boost: the final challenge won double XP
  tooTired?: true; // this mistake took the last sleep points: the lesson stopped, nothing earned
}
// A person run by the game, like Teacher Nilo.
interface Npc {
  id: string;
  name: Term;
  outfit: string;
  colors: Record<BodyPart, string>;
  facing: Direction;
  x: number;
  y: number;
}
interface ChatMessage {
  from?: string; // who said it: a player id or an NPC id (none: a note from the game)
  name: string;
  text: string;
  pt?: { name: string; text: string }; // NPCs' lines also come in Portuguese
}
interface InitData {
  map: TileMap;
  places: Place[];
  outfits: Outfit[];
  colors: ColorChoice[];
  pets: PetChoice[];
  music: MusicInfo;
  npcs: Npc[];
  quests: QuestInfo[];
  lessons: TrailInfo;
  daily: DailyInfo; // today's 6 levels of the Daily Review
  openAll: boolean; // test mode: every lesson and the Daily Review are open
  addons: AddonChoice[];
  shop: ShopItem[];
  songs: SongInfo[];
  selfId: string;
  playerKey: string;
  account: string | null; // your account's username, or null for a guest
  isNew: boolean; // a brand-new student: we ask for their name
  players: Player[];
}
// The server's answer to the words typed for one line of a song.
interface SongLineAnswer {
  line: number;
  right: boolean[];
  words: string[]; // the right word of each gap
  next: number; // the next line to answer, or -1
  score: number;
  total: number;
  finished?: { stars: number; best: number; xp: number; gold: number };
  tooTired?: true; // these mistakes took the last sleep points: the song stopped, nothing earned
}
// The server's answer to "createAccount" and "logIn".
type AccountReply =
  | { ok: true; username: string; playerKey?: string }
  | { ok: false; error: Term };

// ---------- Settings ----------

const SERVER_URL = "http://localhost:3000";
const TILE_SIZE = 64; // pixels per tile on screen: the 16-pixel art drawn 4 times bigger
const PIXEL = TILE_SIZE / 16; // one art pixel on screen
const TALK_RANGE = 3; // the same as on the server (server/src/npcs.ts)
const LESSON_RANGE = 1; // the same as on the server (server/src/lessons.ts)
const SONG_RANGE = 1; // the same as on the server (server/src/songs.ts)
const TIRED_AT = 30; // a sleep bar shows over students with this many sleep points or fewer

const COLORS = {
  background: "#22301f", // around the map, when the window is bigger than the university
  shadow: "rgba(40, 24, 10, 0.42)",
  shadowSoft: "rgba(40, 24, 10, 0.22)",
  balloonShadow: "rgba(60, 30, 10, 0.22)",
  noteBubble: "#e9f1ff",
  noteEdge: "#5872a8",
  dust: "#fff4d6",
  sparkle: "#ffffff",
  night: [40, 48, 92], // the blue of the night (see daylight.ts)
  firefly: "#fff6a0",
  butterflyBody: "#3b2a1c",
  puff: "#e9dcc0",
  ripple: "rgba(255, 255, 255, 0.9)",
  pondStar: "#ffffff",
  dayPill: "rgba(46, 33, 23, 0.72)",
  text: "#ffffff",
  textShadow: "rgba(0, 0, 0, 0.6)",
  selfName: "#ffd27a", // your own name, so you can find yourself
  translation: "#ffd27a", // Portuguese text, under the English
  signBoard: "#7a4f2b",
  signEdge: "#4a2e17",
  signText: "#fff3d6",
  bubble: "#fff8e6",
  bubbleEdge: "#8a5d36",
  bubbleText: "#3b2a1c",
  bubblePt: "#a35a12",
  sleepBack: "rgba(30, 20, 12, 0.75)",
  sleepFull: "#8fa8ff",
  sleepLow: "#c77dff",
  clickMark: "#fff3d6",
  messageBack: "#2e2117",
};

const FONT = "Nunito, system-ui, -apple-system, 'Segoe UI', sans-serif";
// The canvas only uses a font once it is loaded: ask for it right away.
for (const weight of [400, 600, 700]) void document.fonts?.load(`${weight} 16px Nunito`);

// Less motion for people who asked their computer for it (see cozy.ts).
const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
let gentleness = motionSettings(reduceMotion?.matches ?? false);
reduceMotion?.addEventListener?.("change", () => (gentleness = motionSettings(reduceMotion.matches)));


const stage = document.getElementById("stage") as HTMLDivElement;
const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const sleepText = document.getElementById("sleep-text") as HTMLDivElement;
const sleepFill = document.getElementById("sleep-fill") as HTMLDivElement;
const xpText = document.getElementById("xp") as HTMLDivElement;
const goldText = document.getElementById("gold") as HTMLDivElement;
const shopButton = document.getElementById("shop-button") as HTMLButtonElement;
const shopPanel = document.getElementById("shop-panel") as HTMLDivElement;
const shopGold = document.getElementById("shop-gold") as HTMLDivElement;
const shopSections = document.getElementById("shop-sections") as HTMLDivElement;
const shopClose = document.getElementById("shop-close") as HTMLButtonElement;
const addonOptions = document.getElementById("addon-options") as HTMLDivElement;
const chatForm = document.getElementById("chat-form") as HTMLFormElement;
const chatInput = document.getElementById("chat-input") as HTMLInputElement;
const outfitPanel = document.getElementById("outfit-panel") as HTMLDivElement;
const outfitTitle = document.getElementById("outfit-title") as HTMLDivElement;
const outfitOptions = document.getElementById("outfit-options") as HTMLDivElement;
const colorRows = document.getElementById("color-rows") as HTMLDivElement;
const petOptions = document.getElementById("pet-options") as HTMLDivElement;
const outfitClose = document.getElementById("outfit-close") as HTMLButtonElement;
const settingsButton = document.getElementById("settings-button") as HTMLButtonElement;
const settingsPanel = document.getElementById("settings-panel") as HTMLDivElement;
const settingsSheet = document.getElementById("settings-sheet") as HTMLFormElement;
const settingsTitle = document.getElementById("settings-title") as HTMLDivElement;
const settingsWelcome = document.getElementById("settings-welcome") as HTMLDivElement;
const settingsName = document.getElementById("settings-name") as HTMLInputElement;
const nameError = document.getElementById("name-error") as HTMLDivElement;
const nameSaved = document.getElementById("name-saved") as HTMLDivElement;
const nameSave = document.getElementById("name-save") as HTMLButtonElement;
const settingsSounds = document.getElementById("settings-sounds") as HTMLDivElement;
const allSoundsSwitch = document.getElementById("all-sounds-switch") as HTMLButtonElement;
const musicSwitch = document.getElementById("music-switch") as HTMLButtonElement;
const settingsClose = document.getElementById("settings-close") as HTMLButtonElement;
const questsButton = document.getElementById("quests-button") as HTMLButtonElement;
const questsPanel = document.getElementById("quests-panel") as HTMLDivElement;
const questsRows = document.getElementById("quests-rows") as HTMLDivElement;
const questsClose = document.getElementById("quests-close") as HTMLButtonElement;
const lessonPanel = document.getElementById("lesson-panel") as HTMLDivElement;
const trailView = document.getElementById("trail-view") as HTMLDivElement;
const trailTitle = document.getElementById("trail-title") as HTMLDivElement;
const trailXp = document.getElementById("trail-xp") as HTMLDivElement;
const trailTest = document.getElementById("trail-test") as HTMLDivElement;
const trailDaily = document.getElementById("trail-daily") as HTMLButtonElement;
const trailBox = document.getElementById("trail-path") as HTMLDivElement;
const trailClose = document.getElementById("trail-close") as HTMLButtonElement;
const lessonView = document.getElementById("lesson-view") as HTMLDivElement;
const lessonQuit = document.getElementById("lesson-quit") as HTMLButtonElement;
const lessonProgress = document.getElementById("lesson-progress-fill") as HTMLDivElement;
const lessonInstruction = document.getElementById("lesson-instruction") as HTMLDivElement;
const lessonPrompt = document.getElementById("lesson-prompt") as HTMLDivElement;
const lessonOptions = document.getElementById("lesson-options") as HTMLDivElement;
const lessonStory = document.getElementById("lesson-story") as HTMLDivElement;
const lessonBuild = document.getElementById("lesson-build") as HTMLDivElement;
const lessonLine = document.getElementById("lesson-line") as HTMLDivElement;
const lessonTiles = document.getElementById("lesson-tiles") as HTMLDivElement;
const lessonCheck = document.getElementById("lesson-check") as HTMLButtonElement;
const lessonFeedback = document.getElementById("lesson-feedback") as HTMLDivElement;
const lessonContinue = document.getElementById("lesson-continue") as HTMLButtonElement;
const lessonStars = document.getElementById("lesson-stars") as HTMLDivElement;
const listenPanel = document.getElementById("listen-panel") as HTMLDivElement;
const songsView = document.getElementById("songs-view") as HTMLDivElement;
const songListBox = document.getElementById("song-list") as HTMLDivElement;
const songsClose = document.getElementById("songs-close") as HTMLButtonElement;
const songView = document.getElementById("song-view") as HTMLDivElement;
const songStop = document.getElementById("song-stop") as HTMLButtonElement;
const songTitle = document.getElementById("song-title") as HTMLDivElement;
const songScoreBox = document.getElementById("song-score") as HTMLDivElement;
const songNote = document.getElementById("song-note") as HTMLDivElement;
const songBefore = document.getElementById("song-before") as HTMLDivElement;
const songNow = document.getElementById("song-now") as HTMLDivElement;
const songPt = document.getElementById("song-pt") as HTMLDivElement;
const songReplay = document.getElementById("song-replay") as HTMLButtonElement;
const songCheck = document.getElementById("song-check") as HTMLButtonElement;
const songContinue = document.getElementById("song-continue") as HTMLButtonElement;
const timingBox = document.getElementById("timing-box") as HTMLDivElement;
const timingText = document.getElementById("timing-output") as HTMLTextAreaElement;
const songFinishView = document.getElementById("song-finish-view") as HTMLDivElement;
const songFinishStars = document.getElementById("song-finish-stars") as HTMLDivElement;
const songFinishScore = document.getElementById("song-finish-score") as HTMLDivElement;
const songFinishGold = document.getElementById("song-finish-gold") as HTMLDivElement;
const songFinishBack = document.getElementById("song-finish-back") as HTMLButtonElement;
const tiredView = document.getElementById("tired-view") as HTMLDivElement;
const tiredBack = document.getElementById("tired-back") as HTMLButtonElement;
const songTiredView = document.getElementById("song-tired-view") as HTMLDivElement;
const songTiredBack = document.getElementById("song-tired-back") as HTMLButtonElement;
const sleepPanel = document.getElementById("sleep-panel") as HTMLDivElement;
const sleepYes = document.getElementById("sleep-yes") as HTMLButtonElement;
const sleepNo = document.getElementById("sleep-no") as HTMLButtonElement;
const sleepingScreen = document.getElementById("sleeping-screen") as HTMLDivElement;
const sleepingFill = document.getElementById("sleeping-fill") as HTMLDivElement;
const sleepingEnergy = document.getElementById("sleeping-energy") as HTMLDivElement;
const sleepingFull = document.getElementById("sleeping-full") as HTMLDivElement;
const sleepingWake = document.getElementById("sleeping-wake") as HTMLButtonElement;
const finishView = document.getElementById("finish-view") as HTMLDivElement;
const finishStars = document.getElementById("finish-stars") as HTMLDivElement;
const finishBest = document.getElementById("finish-best") as HTMLDivElement;
const finishXp = document.getElementById("finish-xp") as HTMLDivElement;
const finishBoost = document.getElementById("finish-boost") as HTMLDivElement;
const finishContinue = document.getElementById("finish-continue") as HTMLButtonElement;
showTerm(document.getElementById("chat-hint") as HTMLDivElement, TERMS.chatHint);
// The typing field's hint, in English and Portuguese on one line.
(document.getElementById("chat-input") as HTMLInputElement).placeholder =
  `${TERMS.chatPlaceholder.en} · ${TERMS.chatPlaceholder.pt}`;
showTerm(outfitTitle, TERMS.chooseOutfit);
showTerm(document.getElementById("outfit-section") as HTMLDivElement, TERMS.outfit);
showTerm(document.getElementById("colors-section") as HTMLDivElement, TERMS.colors);
showTerm(document.getElementById("pet-section") as HTMLDivElement, TERMS.pet);
showTerm(outfitClose, TERMS.close);
showTerm(settingsButton, TERMS.settings);
showTerm(document.getElementById("name-label") as HTMLDivElement, TERMS.name);
showTerm(document.getElementById("all-sounds-label") as HTMLDivElement, TERMS.allSounds);
showTerm(document.getElementById("music-label") as HTMLDivElement, TERMS.music);
showTerm(settingsClose, TERMS.close);
showTerm(questsButton, TERMS.quests);
showTerm(document.getElementById("quests-title") as HTMLDivElement, TERMS.quests);
showTerm(questsClose, TERMS.close);
showTerm(trailClose, TERMS.close);
showTerm(shopButton, TERMS.shop);
showTerm(document.getElementById("shop-title") as HTMLDivElement, TERMS.shop);
showTerm(shopClose, TERMS.close);
const accountButton = document.getElementById("account-button") as HTMLButtonElement;
const accountPanel = document.getElementById("account-panel") as HTMLDivElement;
const accountSheet = document.getElementById("account-sheet") as HTMLFormElement;
const accountGuest = document.getElementById("account-guest") as HTMLDivElement;
const accountMember = document.getElementById("account-member") as HTMLDivElement;
const accountStatus = document.getElementById("account-status") as HTMLDivElement;
const accountUsername = document.getElementById("account-username") as HTMLInputElement;
const accountPassword = document.getElementById("account-password") as HTMLInputElement;
const accountError = document.getElementById("account-error") as HTMLDivElement;
const accountCreate = document.getElementById("account-create") as HTMLButtonElement;
const accountLogin = document.getElementById("account-login") as HTMLButtonElement;
const accountLogout = document.getElementById("account-logout") as HTMLButtonElement;
const accountClose = document.getElementById("account-close") as HTMLButtonElement;
showTerm(document.getElementById("account-title") as HTMLDivElement, TERMS.account);
showTerm(document.getElementById("account-help") as HTMLDivElement, TERMS.accountHelp);
showTerm(document.getElementById("username-label") as HTMLDivElement, TERMS.username);
showTerm(document.getElementById("password-label") as HTMLDivElement, TERMS.password);
showTerm(document.getElementById("account-have") as HTMLDivElement, TERMS.haveAccount);
showTerm(document.getElementById("account-note") as HTMLDivElement, TERMS.leaveGuest);
showTerm(accountCreate, TERMS.createAccount);
showTerm(accountLogin, TERMS.logIn);
showTerm(accountLogout, TERMS.logOut);
showTerm(accountClose, TERMS.close);
showTerm(accountButton, TERMS.createAccount);
showTerm(document.getElementById("addon-section") as HTMLDivElement, TERMS.addon);
showTerm(document.getElementById("outfit-hint") as HTMLDivElement, TERMS.buyInShop);
showTerm(lessonQuit, TERMS.quitLesson);
showTerm(lessonContinue, TERMS.continue);
showTerm(lessonCheck, TERMS.check);
showTerm(document.getElementById("songs-title") as HTMLDivElement, TERMS.chooseSong);
showTerm(songsClose, TERMS.close);
showTerm(songStop, TERMS.stopSong);
showTerm(songReplay, TERMS.replayLine);
showTerm(songCheck, TERMS.check);
showTerm(songContinue, TERMS.continue);
showTerm(document.getElementById("timing-help") as HTMLDivElement, TERMS.timingDone);
showTerm(document.getElementById("song-finish-title") as HTMLDivElement, TERMS.songComplete);
showTerm(songFinishBack, TERMS.backToSongs);
for (const id of ["tired-title", "song-tired-title"]) showTerm(document.getElementById(id) as HTMLDivElement, TERMS.tooTired);
for (const id of ["tired-help", "song-tired-help"]) showTerm(document.getElementById(id) as HTMLDivElement, TERMS.tooTiredHelp);
showTerm(tiredBack, TERMS.close);
showTerm(songTiredBack, TERMS.backToSongs);
showTerm(document.getElementById("sleep-title") as HTMLDivElement, TERMS.wantToSleep);
showTerm(document.getElementById("sleep-help") as HTMLDivElement, TERMS.sleepHelp);
showTerm(sleepYes, TERMS.sleep);
showTerm(sleepNo, TERMS.notNow);
showTerm(document.getElementById("sleeping-title") as HTMLDivElement, TERMS.sleeping);
showTerm(sleepingWake, TERMS.wakeUp);
showTerm(finishContinue, TERMS.continue);
showTerm(document.getElementById("finish-title") as HTMLDivElement, TERMS.lessonComplete);

// The map fills the space it has: the canvas takes the size of its box,
// so it grows and shrinks with the window.
// The canvas gets the screen's real pixels (see screen.ts), so text stays
// sharp; the game keeps drawing in CSS pixels, the size in `view`.
const view = { width: 0, height: 0, ratio: 1 };
function fitCanvas(): void {
  view.width = stage.clientWidth;
  view.height = stage.clientHeight;
  view.ratio = window.devicePixelRatio || 1;
  const size = canvasSize(view.width, view.height, view.ratio);
  canvas.width = size.width;
  canvas.height = size.height;
}
fitCanvas();
window.addEventListener("resize", fitCanvas);

// ---------- What we know (everything comes from the server) ----------

let map: TileMap | null = null;
let mapImage: HTMLCanvasElement | null = null; // the whole map, drawn once (see tileArt.ts)
let mapObjects: MapObject[] = []; // trees, shelves, desks, beds... drawn in 3D (see objects.ts)
let lessonBoards: Position[] = []; // the easels where students open their lesson trail
let jukeboxes: Position[] = []; // the disco machines where students play songs
let songList: SongInfo[] = []; // the songs of the Listening Room (from the server)
let openSongsWhenNear = false; // we clicked the disco machine from far away and are walking there
let trail: TrailInfo | null = null; // the units and their lessons (from the server)
let daily: DailyInfo | null = null; // today's levels of the Daily Review (from the server)
let openAll = false; // the server runs in test mode: everything is open
// For the small moving touches (see ambient.ts).
let windowsWithLight: Position[] = [];
let lights: Light[] = []; // lamps, windows and the disco machine (see daylight.ts)
let darkMap: HTMLCanvasElement | null = null; // how dark each tile gets at night, one pixel per tile
const FIREFLIES = 16;
const BUTTERFLIES = 7;
// Little moments that come and go (see alive.ts): dust puffs and pond ripples.
let puffs: { x: number; y: number; at: number }[] = [];
let ripples: { x: number; y: number; at: number }[] = [];
let water: Position[] = [];
let garden: Area | null = null;
const PETALS = 14;
// What everyone is saying right now (see balloons.ts).
const balloons = new Balloons();
let places: Place[] = [];
let outfits: Outfit[] = [];
let colorList: ColorChoice[] = [];
let petList: PetChoice[] = [];
let addonList: AddonChoice[] = [];
let shopItems: ShopItem[] = []; // what the shop sells, with prices
let npcs: Npc[] = [];
let questList: QuestInfo[] = [];
let selfId: string | null = null;
const players = new Map<string, Player>(); // id -> player
let message: Term | null = TERMS.connecting; // shown instead of the map while not playing

// Only for drawing: where each character is sliding to (see motion.ts).
const motions = new Map<string, Motion>(); // player id -> motion
// Each player's pet: the tile it stands on, where it looks, and its sliding.
const pets = new Map<string, { tile: Position; facing: Facing; motion: Motion }>(); // owner id -> pet
// A small ring where you clicked, so you see where you are walking to.
let clickMark: { tile: Position; at: number } | null = null;
const CLICK_MARK_MS = 500;

// The camera: the top-left corner of the screen, in map pixels.
const camera = { x: 0, y: 0 };

// Keep our own character in the middle of the screen, but never show
// anything past the edge of the map. If the window is bigger than the
// university, the map sits in the middle.
function updateCamera(now: number): void {
  const motion = selfId ? motions.get(selfId) : undefined;
  if (!map || !motion) return;
  const pos = positionAt(motion, now);
  const follow = (center: number, mapSize: number, screenSize: number) => {
    if (mapSize <= screenSize) return snap((mapSize - screenSize) / 2, view.ratio);
    const want = center * TILE_SIZE + TILE_SIZE / 2 - screenSize / 2;
    return snap(Math.min(mapSize - screenSize, Math.max(0, want)), view.ratio); // whole real pixels keep the art sharp
  };
  camera.x = follow(pos.x, map[0].length * TILE_SIZE, view.width);
  camera.y = follow(pos.y, map.length * TILE_SIZE, view.height);
}

// Where a map tile (a fraction while sliding) appears on the screen, in pixels.
function screenX(tileX: number): number {
  return snap(tileX * TILE_SIZE - camera.x, view.ratio);
}
function screenY(tileY: number): number {
  return snap(tileY * TILE_SIZE - camera.y, view.ratio);
}

// ---------- Drawing helpers ----------

function roundedBox(x: number, y: number, width: number, height: number, radius: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

// Text with a thin dark outline, so it is readable on any tile.
function shadowText(text: string, x: number, y: number, color: string): void {
  x = snap(x, view.ratio);
  y = snap(y, view.ratio);
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.strokeStyle = COLORS.textShadow;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// A wooden sign: English on top, the Portuguese right below.
function drawSign(term: Term, centerX: number, centerY: number): void {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 18px ${FONT}`;
  const enWidth = ctx.measureText(term.en).width;
  ctx.font = `16px ${FONT}`;
  const ptWidth = ctx.measureText(term.pt).width;

  const width = Math.max(enWidth, ptWidth) + 24;
  const height = 48;
  ctx.fillStyle = COLORS.signEdge;
  roundedBox(centerX - width / 2 - 3, centerY - height / 2 - 3, width + 6, height + 6, 10);
  ctx.fillStyle = COLORS.signBoard;
  roundedBox(centerX - width / 2, centerY - height / 2, width, height, 8);

  ctx.font = `600 18px ${FONT}`;
  ctx.fillStyle = COLORS.signText;
  ctx.fillText(term.en, centerX, centerY - 9);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = COLORS.translation;
  ctx.fillText(term.pt, centerX, centerY + 11);
  ctx.textBaseline = "alphabetic";
}

// A speech bubble with English and the Portuguese below, pointing down at `bottomY`.
function drawBubble(term: Term, centerX: number, bottomY: number): void {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 15px ${FONT}`;
  const enWidth = ctx.measureText(term.en).width;
  ctx.font = `14px ${FONT}`;
  const ptWidth = ctx.measureText(term.pt).width;
  const width = Math.max(enWidth, ptWidth) + 24;
  const height = 46;
  const top = bottomY - height - 8;

  ctx.fillStyle = COLORS.bubbleEdge;
  roundedBox(centerX - width / 2 - 2, top - 2, width + 4, height + 4, 12);
  ctx.beginPath(); // the little point under the bubble
  ctx.moveTo(centerX - 8, top + height);
  ctx.lineTo(centerX, bottomY + 1);
  ctx.lineTo(centerX + 8, top + height);
  ctx.fill();
  ctx.fillStyle = COLORS.bubble;
  roundedBox(centerX - width / 2, top, width, height, 10);

  ctx.font = `600 15px ${FONT}`;
  ctx.fillStyle = COLORS.bubbleText;
  ctx.fillText(term.en, centerX, top + 15);
  ctx.font = `14px ${FONT}`;
  ctx.fillStyle = COLORS.bubblePt;
  ctx.fillText(term.pt, centerX, top + 33);
  ctx.textBaseline = "alphabetic";
}

// The whole screen shows one message (English, Portuguese below).
function drawMessage(term: Term): void {
  ctx.fillStyle = COLORS.messageBack;
  ctx.fillRect(0, 0, view.width, view.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 26px ${FONT}`;
  ctx.fillStyle = COLORS.signText;
  ctx.fillText(term.en, view.width / 2, view.height / 2 - 16);
  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = COLORS.translation;
  ctx.fillText(term.pt, view.width / 2, view.height / 2 + 16);
  ctx.textBaseline = "alphabetic";
}

// ---------- The university ----------

// A thing on the map (a tree, a desk, a bed...), standing on its tile like
// a character. Tall things reach up over the tile above.
// The picture row where a tree's leaves start to lean in the wind: the top
// of the tree moves, the trunk and the lower leaves stay.
const TREETOP_ROW = 30;

function drawObject(thing: MapObject, now: number): void {
  const sprite = objectSprite(thing.kind, thing.variant);
  const left = screenX(thing.x) + TILE_SIZE / 2 - (sprite.width * MODEL_PIXEL) / 2;
  const feet = feetY(thing.y);
  const lean = thing.kind === "tree" && gentleness.treeSway ? treeSway(now, thing.x, thing.y) : 0;
  if (lean === 0) return drawModel(sprite, left, feet, OBJECT_VIEW.footRow);
  const top = feet - OBJECT_VIEW.footRow * MODEL_PIXEL;
  const w = sprite.width;
  ctx.drawImage(sprite, 0, 0, w, TREETOP_ROW, left + lean * MODEL_PIXEL, top, w * MODEL_PIXEL, TREETOP_ROW * MODEL_PIXEL);
  const rest = sprite.height - TREETOP_ROW;
  ctx.drawImage(sprite, 0, TREETOP_ROW, w, rest, left, top + TREETOP_ROW * MODEL_PIXEL, w * MODEL_PIXEL, rest * MODEL_PIXEL);
}

// Where the top of a thing's picture is on the screen (for signs above it).
function objectTopY(thing: MapObject): number {
  const sprite = objectSprite(thing.kind, thing.variant);
  return feetY(thing.y) - (OBJECT_VIEW.footRow - topRow(sprite)) * MODEL_PIXEL;
}

// A fading ring on the tile you clicked.
function drawClickMark(now: number): void {
  if (!clickMark) return;
  const age = (now - clickMark.at) / CLICK_MARK_MS;
  if (age >= 1) {
    clickMark = null;
    return;
  }
  const centerX = screenX(clickMark.tile.x) + TILE_SIZE / 2;
  const centerY = screenY(clickMark.tile.y) + TILE_SIZE / 2;
  ctx.globalAlpha = 1 - age;
  ctx.strokeStyle = COLORS.clickMark;
  ctx.lineWidth = PIXEL;
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, 10 + age * 14, 6 + age * 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// Darker edges around the screen, so the middle feels softly lit.
let vignette: { width: number; height: number; gradient: CanvasGradient } | null = null;
function drawVignette(): void {
  if (!vignette || vignette.width !== view.width || vignette.height !== view.height) {
    const { width, height } = view;
    const gradient = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.35, width / 2, height / 2, Math.hypot(width, height) / 2);
    gradient.addColorStop(0, "rgba(30, 18, 8, 0)");
    gradient.addColorStop(1, "rgba(30, 18, 8, 0.32)");
    vignette = { width, height, gradient };
  }
  ctx.fillStyle = vignette.gradient;
  ctx.fillRect(0, 0, view.width, view.height);
}

// ---------- Characters ----------

// A thin rounded bar for sleep points: blue, turning purple when very tired.
function drawSleepBar(centerX: number, y: number, sleep: number, max: number): void {
  const width = 44;
  const share = Math.max(0, sleep / max);
  ctx.fillStyle = COLORS.sleepBack;
  roundedBox(centerX - width / 2 - 2, y - 2, width + 4, 9, 4);
  ctx.fillStyle = share > 0.15 ? COLORS.sleepFull : COLORS.sleepLow;
  if (share > 0) roundedBox(centerX - width / 2, y, width * share, 5, 3);
}

// A soft shadow on the ground, a little to the right: the light comes from the top-left.
function drawShadow(centerX: number, bottomY: number, width = 24, height = 8): void {
  softShadow(centerX + PIXEL, bottomY, width, height);
}

// A soft oval shadow on the ground: dark in the middle, fading out at the
// edge, a little to the right of whoever casts it (the light comes from the
// top-left).
function softShadow(centerX: number, centerY: number, width: number, height: number): void {
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(1, height / width);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, width);
  glow.addColorStop(0, COLORS.shadow);
  glow.addColorStop(0.55, COLORS.shadowSoft);
  glow.addColorStop(1, "rgba(40, 24, 10, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, width, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Color ids turned into paint colors (from the list the server sent).
function partColors(who: { colors: Record<BodyPart, string> }): PartColors {
  const hex = (id: string) => colorList.find((c) => c.id === id)?.hex ?? "#b4bfcc";
  return {
    head: hex(who.colors.head),
    body: hex(who.colors.body),
    legs: hex(who.colors.legs),
    boots: hex(who.colors.boots),
  };
}

// A pet: small, with a little shadow. While walking its legs move, and it
// hops a little when its feet pass each other.
function drawPet(petId: string, facing: Facing, motion: Motion, now: number): void {
  const pos = positionAt(motion, now);
  const left = screenX(pos.x);
  const frame = frameAt(motion, now);
  const feet = feetY(pos.y);
  softShadow(left + TILE_SIZE / 2 + PIXEL, feet, 16, 6);
  drawModel(petSprite(petId, facing, frame), left, feet, PET_VIEW.footRow, bobPixels(frame) * PIXEL);
}

// Characters and pets are 3D models painted with finer pixels than the map
// (2 screen pixels per pixel instead of 4), so they look round and smooth.
const MODEL_PIXEL = PIXEL / 2;
// The new characters are taller than a tile: names and balloons go this much higher.
const HEAD_LIFT = 22;
const SLEEPER_LIFT = 12; // a sleeper's head on the pillow, with a hat, is a little lower

// Where the feet of someone standing on this tile row touch the ground.
function feetY(tileY: number): number {
  return screenY(tileY) + PIXEL * 13;
}

// Draw a model picture with its feet (picture row `footRow`) on the ground at `feet`.
function drawModel(sprite: HTMLCanvasElement, left: number, feet: number, footRow: number, lift = 0): void {
  const top = feet - footRow * MODEL_PIXEL - lift;
  ctx.drawImage(sprite, left, top, sprite.width * MODEL_PIXEL, sprite.height * MODEL_PIXEL);
}

// The picture row of a character's waist: above it, the chest and head
// rise one pixel while breathing in (see alive.ts).
const WAIST_ROW = 30;

// A character standing still breathes: the top of the picture (from the
// waist up) is drawn one pixel higher, and the row at the waist stretches.
function drawBreathing(sprite: HTMLCanvasElement, left: number, feet: number, lift: 0 | 1): void {
  if (lift === 0) return drawModel(sprite, left, feet, CHARACTER_VIEW.footRow);
  const top = feet - CHARACTER_VIEW.footRow * MODEL_PIXEL;
  const w = sprite.width;
  // Rows 0..WAIST_ROW go one pixel up; the waist row is drawn again in its
  // own place below them, so there is no gap.
  const upper = WAIST_ROW + 1;
  ctx.drawImage(sprite, 0, 0, w, upper, left, top - MODEL_PIXEL, w * MODEL_PIXEL, upper * MODEL_PIXEL);
  const lower = sprite.height - WAIST_ROW;
  ctx.drawImage(sprite, 0, WAIST_ROW, w, lower, left, top + WAIST_ROW * MODEL_PIXEL, w * MODEL_PIXEL, lower * MODEL_PIXEL);
}

function drawPlayer(player: Player, motion: Motion, now: number): void {
  if (player.asleep) return drawSleeper(player);
  const pos = positionAt(motion, now);
  const left = screenX(pos.x);
  const feet = feetY(pos.y);
  drawShadow(left + TILE_SIZE / 2, feet);
  const frame = frameAt(motion, now);
  const seed = seedOf(player.id);
  const sprite = characterSprite(player.outfit, partColors(player), player.facing, frame, player.addon, isBlinking(now, seed));
  // Standing still: slow breathing. Walking: the body bobs up when the feet
  // pass each other (the shadow stays on the ground).
  if (frame === "stand") drawBreathing(sprite, left, feet, gentleness.breathing ? breathLift(now, seed) : 0);
  else drawModel(sprite, left, feet, CHARACTER_VIEW.footRow, bobPixels(frame) * PIXEL);
}

// A student sleeping in a bed: the bed drawn again with their head on the
// pillow and a blanket in the color of their shirt (see objects.ts).
function drawSleeper(player: Player): void {
  const sprite = sleepingBedSprite(player.outfit, partColors(player), player.addon);
  const left = screenX(player.x) + TILE_SIZE / 2 - (sprite.width * MODEL_PIXEL) / 2;
  drawModel(sprite, left, feetY(player.y), OBJECT_VIEW.footRow);
}

// An NPC breathes, blinks, and now and then looks around.
function drawNpc(npc: Npc, now: number): void {
  const left = screenX(npc.x);
  const feet = feetY(npc.y);
  drawShadow(left + TILE_SIZE / 2, feet);
  const seed = seedOf(npc.id);
  const facing = lookAround(npc.facing, now, seed);
  const sprite = characterSprite(npc.outfit, partColors(npc), facing, "stand", "none", isBlinking(now, seed));
  drawBreathing(sprite, left, feet, gentleness.breathing ? breathLift(now, seed) : 0);
}

// The name (and, when tired, the sleep bar) above a character. Drawn after everyone and
// every pet, so nothing ever covers a name.
function drawPlayerLabel(player: Player, motion: Motion, now: number): void {
  const pos = positionAt(motion, now);
  // Sleepers lie in bed: their name stays low.
  const top = screenY(pos.y) - PIXEL * 2 - (player.asleep ? SLEEPER_LIFT : HEAD_LIFT);
  const centerX = screenX(pos.x) + TILE_SIZE / 2;

  // Name above the head. Yours is golden.
  ctx.font = `600 16px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const color = player.id === selfId ? COLORS.selfName : COLORS.text;
  shadowText(player.name, centerX, top - 10, color);

  // A sleeper: a "zZz" floating up and down above the bed.
  if (player.asleep) {
    const bob = Math.sin(now / 500) * 3;
    ctx.font = `700 14px ${FONT}`;
    shadowText("z Z z", centerX + 18, top - 26 + bob, COLORS.sleepFull);
    return;
  }

  // The sleep bar shows only when the student is tired, to keep the screen clean.
  if (player.sleep <= TIRED_AT) drawSleepBar(centerX, top - 4, player.sleep, player.maxSleep);
}

// An NPC's name, in English with the Portuguese below. When you stand
// close, a bubble tells you how to start talking.
function drawNpcLabel(npc: Npc): void {
  const top = screenY(npc.y) - PIXEL * 2 - HEAD_LIFT;
  const centerX = screenX(npc.x) + TILE_SIZE / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `600 16px ${FONT}`;
  shadowText(npc.name.en, centerX, top - 26, COLORS.text);
  ctx.font = `14px ${FONT}`;
  shadowText(npc.name.pt, centerX, top - 9, COLORS.translation);

  const self = selfId ? players.get(selfId) : undefined;
  const near = self && Math.max(Math.abs(self.x - npc.x), Math.abs(self.y - npc.y)) <= TALK_RANGE;
  if (near && !balloons.current(npc.id, performance.now())) drawBubble(TERMS.sayHi, centerX, top - 46);
}

// Is your student standing next to a lesson board?
function isNearLessonBoard(): boolean {
  const self = selfId ? players.get(selfId) : undefined;
  return (
    !!self && lessonBoards.some((b) => Math.max(Math.abs(self.x - b.x), Math.abs(self.y - b.y)) <= LESSON_RANGE)
  );
}

// The "Lessons / Lições" sign over each board. When you stand next to it,
// a bubble tells you to click instead.
function drawLessonSigns(): void {
  const near = isNearLessonBoard();
  for (const board of lessonBoards) {
    const centerX = screenX(board.x) + TILE_SIZE / 2;
    const top = objectTopY({ ...board, kind: "easel", variant: 0 }); // the top of the easel
    if (near) drawBubble(TERMS.clickToStudy, centerX, top + 4);
    else drawSign(TERMS.lessons, centerX, top - 30);
  }
}

// Is your student standing next to a disco machine? (The server checks too.)
function isNearJukebox(): boolean {
  const self = selfId ? players.get(selfId) : undefined;
  return !!self && jukeboxes.some((m) => Math.max(Math.abs(self.x - m.x), Math.abs(self.y - m.y)) <= SONG_RANGE);
}

// The "Songs / Músicas" sign over the machine, or a bubble to click it when you are close.
function drawJukeboxSigns(): void {
  const near = isNearJukebox();
  for (const machine of jukeboxes) {
    const centerX = screenX(machine.x) + TILE_SIZE / 2;
    const top = objectTopY({ ...machine, kind: "jukebox", variant: 0 });
    if (near) drawBubble(TERMS.clickToListen, centerX, top + 4);
    else drawSign(TERMS.songs, centerX, top - 30);
  }
}

// ---------- Speech balloons ----------

const BALLOON = {
  maxWidth: 240, // longer lines wrap
  enFont: `600 15px ${FONT}`,
  ptFont: `13px ${FONT}`,
  enLine: 19,
  ptLine: 17,
  pad: 10,
  gap: 22, // from the mouth to the balloon's side
};

// A balloon beside the speaker's head, its tail pointing at the mouth.
// It goes to the right of the mouth, or to the left near the screen's edge,
// and starts past the speaker's name label (centerX ± labelHalf), so the name
// stays readable.
function drawBalloon(shown: ShownBalloon, mouthX: number, mouthY: number, centerX: number, labelHalf: number): void {
  const { speech } = shown;
  const measure = (text: string) => ctx.measureText(text).width;
  ctx.font = BALLOON.enFont;
  const enLines = wrapText(speech.en, BALLOON.maxWidth, measure);
  const enWidth = Math.max(0, ...enLines.map(measure));
  ctx.font = BALLOON.ptFont;
  const ptLines = speech.pt ? wrapText(speech.pt, BALLOON.maxWidth, measure) : [];
  const ptWidth = Math.max(0, ...ptLines.map(measure));

  const width = Math.ceil(Math.max(enWidth, ptWidth, 28)) + BALLOON.pad * 2;
  const height = BALLOON.pad * 2 + enLines.length * BALLOON.enLine + (ptLines.length ? 4 + ptLines.length * BALLOON.ptLine : 0) - 2;
  const rightStart = Math.max(mouthX + BALLOON.gap, centerX + labelHalf + 8);
  const leftEnd = Math.min(mouthX - BALLOON.gap, centerX - labelHalf - 8);
  const onRight = rightStart + width <= view.width - 6;
  const left = onRight ? rightStart : leftEnd - width;
  const top = Math.max(6, mouthY - 14 - height);
  const bottom = top + height;
  const tailX = onRight ? left + 16 : left + width - 16;
  const tipX = mouthX + (onRight ? 6 : -6);

  const shape = () => {
    ctx.beginPath();
    ctx.roundRect(left, top, width, height, 12);
    ctx.moveTo(tailX - 8, bottom - 2);
    ctx.lineTo(tipX, mouthY);
    ctx.lineTo(tailX + 8, bottom - 2);
    ctx.closePath();
  };

  ctx.save();
  ctx.globalAlpha = shown.alpha;
  // A little "pop" when it appears: it grows from the mouth.
  const scale = 0.8 + 0.2 * shown.pop;
  ctx.translate(tipX, mouthY);
  ctx.scale(scale, scale);
  ctx.translate(-tipX, -mouthY);

  ctx.translate(3, 4);
  ctx.fillStyle = COLORS.balloonShadow;
  shape();
  ctx.fill();
  ctx.translate(-3, -4);

  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.strokeStyle = speech.note ? COLORS.noteEdge : COLORS.bubbleEdge;
  shape();
  ctx.stroke();
  ctx.fillStyle = speech.note ? COLORS.noteBubble : COLORS.bubble;
  shape();
  ctx.fill();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  let y = top + BALLOON.pad;
  ctx.font = BALLOON.enFont;
  ctx.fillStyle = COLORS.bubbleText;
  for (const line of enLines) {
    ctx.fillText(line, left + BALLOON.pad, y);
    y += BALLOON.enLine;
  }
  if (ptLines.length) {
    y += 4;
    ctx.font = BALLOON.ptFont;
    ctx.fillStyle = COLORS.bubblePt;
    for (const line of ptLines) {
      ctx.fillText(line, left + BALLOON.pad, y);
      y += BALLOON.ptLine;
    }
  }
  ctx.textBaseline = "alphabetic";
  ctx.restore();
}

// Where a character's mouth is on the screen (a little to the side they look).
function mouthAt(tileX: number, tileY: number, facing: Direction): { x: number; y: number; centerX: number } {
  const top = screenY(tileY) - PIXEL * 2 - HEAD_LIFT;
  const side = facing === "left" ? -PIXEL * 2 : facing === "right" ? PIXEL * 2 : PIXEL;
  const centerX = screenX(tileX) + TILE_SIZE / 2;
  return { x: centerX + side, y: top + PIXEL * 9, centerX };
}

// Half the width of a name label, as drawLabel functions draw it.
function labelHalfWidth(lines: { text: string; font: string }[]): number {
  let widest = 0;
  for (const line of lines) {
    ctx.font = line.font;
    widest = Math.max(widest, ctx.measureText(line.text).width);
  }
  return widest / 2;
}

function drawAllBalloons(now: number): void {
  for (const npc of npcs) {
    const shown = balloons.current(npc.id, now);
    if (!shown) continue;
    const mouth = mouthAt(npc.x, npc.y, npc.facing);
    const half = labelHalfWidth([
      { text: npc.name.en, font: `600 16px ${FONT}` },
      { text: npc.name.pt, font: `14px ${FONT}` },
    ]);
    drawBalloon(shown, mouth.x, mouth.y, mouth.centerX, half);
  }
  // Yours last, so it is on top.
  const order = [...players.values()].sort((a, b) => Number(a.id === selfId) - Number(b.id === selfId));
  for (const player of order) {
    const shown = balloons.current(player.id, now);
    const motion = motions.get(player.id);
    if (!shown || !motion) continue;
    const pos = positionAt(motion, now);
    const mouth = mouthAt(pos.x, pos.y, player.facing);
    const half = labelHalfWidth([{ text: player.name, font: `600 16px ${FONT}` }]);
    drawBalloon(shown, mouth.x, mouth.y, mouth.centerX, half);
  }
}

// ---------- Small moving touches (see ambient.ts) ----------

// A tiny square, one art pixel big (or `size` pixels).
function dot(tileX: number, tileY: number, color: string, alpha: number, size = 1): void {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(screenX(tileX), screenY(tileY), PIXEL * size, PIXEL * size);
  ctx.globalAlpha = 1;
}

// Twinkles on the pond: a little white cross.
function drawSparkles(now: number): void {
  for (const s of sparkles(water, now)) {
    dot(s.x, s.y, COLORS.sparkle, s.alpha);
    dot(s.x - 1 / 16, s.y, COLORS.sparkle, s.alpha * 0.6);
    dot(s.x + 1 / 16, s.y, COLORS.sparkle, s.alpha * 0.6);
    dot(s.x, s.y - 1 / 16, COLORS.sparkle, s.alpha * 0.6);
    dot(s.x, s.y + 1 / 16, COLORS.sparkle, s.alpha * 0.6);
  }
}

// Dust in the window light, and petals over the garden. Both only in the
// daylight: they fade away as the lamps come on.
function drawFloatingThings(now: number, light: Daylight): void {
  const day = 1 - light.lamps;
  if (day <= 0) return;
  for (const mote of dustMotes(windowsWithLight, now)) dot(mote.x, mote.y, COLORS.dust, mote.alpha * day);
  if (garden) {
    for (const petal of petals(garden, PETALS, now)) {
      dot(petal.x, petal.y, petal.color, petal.alpha * day);
      dot(petal.x + 1 / 16, petal.y + 1 / 16, petal.color, petal.alpha * 0.7 * day);
    }
    // Butterflies: a dark body, wings open on both sides or closed above it.
    for (const b of butterflies(garden, BUTTERFLIES, now)) {
      if (b.open) {
        dot(b.x - 1 / 16, b.y, b.color, day);
        dot(b.x + 1 / 16, b.y, b.color, day);
      } else {
        dot(b.x, b.y - 1 / 16, b.color, day);
      }
      dot(b.x, b.y, COLORS.butterflyBody, day);
    }
  }
}

// Little dust clouds where someone took their first step, and rings on
// the pond where someone walked by. Old ones are forgotten.
function drawPuffsAndRipples(now: number): void {
  puffs = puffs.filter((p) => now - p.at < PUFF_MS);
  ripples = ripples.filter((r) => now - r.at < RIPPLE_MS);
  ctx.fillStyle = COLORS.puff;
  for (const puff of puffs) {
    for (const bit of puffAt(now - puff.at)) {
      ctx.globalAlpha = bit.alpha;
      ctx.beginPath();
      ctx.arc((puff.x + bit.dx) * TILE_SIZE - camera.x, (puff.y + bit.dy) * TILE_SIZE - camera.y, bit.size * TILE_SIZE, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = COLORS.ripple;
  ctx.lineWidth = 2;
  for (const ripple of ripples) {
    const ring = rippleAt(now - ripple.at);
    if (!ring) continue;
    ctx.globalAlpha = ring.alpha;
    ctx.beginPath();
    const r = ring.radius * TILE_SIZE;
    ctx.ellipse((ripple.x + 0.5) * TILE_SIZE - camera.x, (ripple.y + 0.5) * TILE_SIZE - camera.y, r, r * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ---------- The sounds around you (see ambience.ts) ----------

// Which room a tile is in ("library", "garden"...), if any.
function roomKindAt(x: number, y: number): string | undefined {
  return places.find((p) => x >= p.area.minX && x <= p.area.maxX && y >= p.area.minY && y <= p.area.maxY)?.kind;
}

// Twice a second: birds or crickets, loud outside and soft inside, and pages
// in the library, depending on the hour and where you stand.
let ambienceCheckedAt = -Infinity;
function updateAmbience(light: Daylight, now: number): void {
  if (now - ambienceCheckedAt < 500) return;
  ambienceCheckedAt = now;
  const self = selfId ? players.get(selfId) : undefined;
  if (!self) return;
  const outdoors = isOutdoorTile(map?.[self.y]?.[self.x]);
  sounds.setLevels(ambientLevels(light.lamps, outdoors, roomKindAt(self.x, self.y)));
}

// ---------- Day and night (see daylight.ts) ----------

// The night's darkness map: one pixel per tile, more see-through inside the
// buildings. Drawn stretched and smoothed, so the dark fades softly.
function makeDarkMap(view: { tileAt(x: number, y: number): number | undefined }, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pictureCtx = canvas.getContext("2d")!;
  const image = pictureCtx.createImageData(width, height);
  const [r, g, b] = COLORS.night;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      image.data[i] = r;
      image.data[i + 1] = g;
      image.data[i + 2] = b;
      image.data[i + 3] = Math.round(darknessOf(view, x, y) * 255);
    }
  }
  pictureCtx.putImageData(image, 0, 0);
  return canvas;
}

// A soft round glow in one color, made once and reused.
const glows = new Map<string, HTMLCanvasElement>();
function glow(color: string): HTMLCanvasElement {
  let picture = glows.get(color);
  if (!picture) {
    picture = document.createElement("canvas");
    picture.width = picture.height = 64;
    const g = picture.getContext("2d")!;
    const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.35, color + "99");
    gradient.addColorStop(1, color + "00");
    g.fillStyle = gradient;
    g.fillRect(0, 0, 64, 64);
    glows.set(color, picture);
  }
  return picture;
}

// A glow centered on a spot of the map (in tiles), radius tiles big.
function drawGlow(color: string, x: number, y: number, radius: number, alpha: number): void {
  if (alpha <= 0.01) return;
  const size = radius * 2 * TILE_SIZE;
  const left = x * TILE_SIZE - camera.x - size / 2;
  const top = y * TILE_SIZE - camera.y - size / 2;
  if (left > view.width || top > view.height || left + size < 0 || top + size < 0) return; // off the screen
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(glow(color), left, top, size, size);
}

// The light of the hour over the whole world: a soft color, the night's
// darkness, then warm lamps, glowing windows, fireflies and pond stars.
function drawDaylight(now: number, light: Daylight): void {
  const [r, g, b, a] = light.tint;
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a})`;
  ctx.fillRect(0, 0, view.width, view.height);

  if (light.dark > 0 && darkMap && map) {
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = light.dark;
    ctx.imageSmoothingEnabled = true; // soft edges between dark and less dark
    ctx.drawImage(darkMap, -camera.x, -camera.y, darkMap.width * TILE_SIZE, darkMap.height * TILE_SIZE);
    ctx.imageSmoothingEnabled = false;
  }

  if (light.lamps > 0) {
    ctx.globalCompositeOperation = "screen";
    for (const lamp of lights) {
      const flicker = gentleness.lampFlicker ? 0.93 + 0.07 * Math.sin(now / 260 + lamp.x * 3.1) : 1; // a candle-like flicker
      drawGlow(lamp.color, lamp.x, lamp.y, lamp.radius, lamp.strength * light.lamps * flicker);
    }
    if (garden) {
      for (const fly of fireflies(garden, FIREFLIES, now)) {
        drawGlow(COLORS.firefly, fly.x, fly.y, 0.35, fly.alpha * light.lamps * 0.9);
      }
    }
    for (const star of pondStars(water, now)) drawGlow(COLORS.pondStar, star.x, star.y, 0.12, star.alpha * light.lamps);
  }
  ctx.restore();
}

// The part of the day, top-left: English, the Portuguese below.
function drawDayPart(hour: number): void {
  const term = DAY_PART_TERMS[dayPartAt(hour)];
  ctx.font = `600 14px ${FONT}`;
  const enWidth = ctx.measureText(term.en).width;
  ctx.font = `12px ${FONT}`;
  const width = Math.max(enWidth, ctx.measureText(term.pt).width) + 20;
  ctx.fillStyle = COLORS.dayPill;
  roundedBox(10, 10, width, 40, 10);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 14px ${FONT}`;
  ctx.fillStyle = COLORS.text;
  ctx.fillText(term.en, 10 + width / 2, 23);
  ctx.font = `12px ${FONT}`;
  ctx.fillStyle = COLORS.translation;
  ctx.fillText(term.pt, 10 + width / 2, 39);
  ctx.textBaseline = "alphabetic";
}

// ---------- One picture of the game ----------

let lastSleepText = "";

function draw(now: number): void {
  ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
  if (!map || !mapImage || message) {
    drawMessage(message ?? TERMS.connecting);
    return;
  }
  ctx.imageSmoothingEnabled = false; // keep the pixel art sharp
  updateCamera(now);

  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, view.width, view.height);

  // The university: one big picture, made once when we joined.
  ctx.drawImage(mapImage, -camera.x, -camera.y, mapImage.width * PIXEL, mapImage.height * PIXEL);
  drawClickMark(now);
  drawSparkles(now);
  drawPuffsAndRipples(now);

  // Students, pets, NPCs and things, back to front: whoever is
  // lower on the screen is drawn last, so they appear in front.
  const things: { y: number; draw: () => void }[] = [];
  for (const player of players.values()) {
    const motion = motions.get(player.id);
    if (!motion) continue;
    // On the same row, you are drawn on top, so you can always see yourself.
    const y = positionAt(motion, now).y + (player.id === selfId ? 0.001 : 0);
    things.push({ y, draw: () => drawPlayer(player, motion, now) });

    // Their pet, if they have one. Slightly behind people on the same row.
    const pet = pets.get(player.id);
    if (pet && isKnownPet(player.pet) && !player.asleep) {
      const petY = positionAt(pet.motion, now).y - 0.01;
      things.push({ y: petY, draw: () => drawPet(player.pet, pet.facing, pet.motion, now) });
    }
  }
  for (const npc of npcs) things.push({ y: npc.y, draw: () => drawNpc(npc, now) });
  // A bed is drawn just before whoever is on its row (a sleeper covers it).
  for (const thing of mapObjects) things.push({ y: thing.y - (thing.kind === "bed" ? 0.01 : 0), draw: () => drawObject(thing, now) });
  things.sort((a, b) => a.y - b.y).forEach((thing) => thing.draw());
  const hour = hourNow(new Date(), location.search);
  const light = daylightAt(hour);
  updateAmbience(light, now);
  drawFloatingThings(now, light);
  drawDaylight(now, light);
  drawVignette();

  // Names on top of everything; yours last, so it is never hidden.
  for (const npc of npcs) drawNpcLabel(npc);
  const labelOrder = [...players.values()].sort((a, b) => Number(a.id === selfId) - Number(b.id === selfId));
  for (const player of labelOrder) {
    const motion = motions.get(player.id);
    if (motion) drawPlayerLabel(player, motion, now);
  }

  // Signs on top of everything: English name, Portuguese right below.
  for (const place of places) {
    drawSign(place.name, screenX(place.sign.x), screenY(place.sign.y));
  }
  drawLessonSigns();
  drawJukeboxSigns();

  // Speech balloons on top of everything, so you can always read them.
  drawAllBalloons(now);

  // The part of the day (morning, night...), top-left.
  drawDayPart(hour);

  // Your own sleep points under the map (only rebuilt when the number changes).
  const self = selfId ? players.get(selfId) : undefined;
  const shownSleep = self ? `: ${self.sleep} / ${self.maxSleep}` : "";
  if (shownSleep !== lastSleepText) {
    lastSleepText = shownSleep;
    if (self) showTerm(sleepText, TERMS.sleepPoints, shownSleep);
    else sleepText.replaceChildren();
    sleepFill.style.width = self ? `${(100 * self.sleep) / self.maxSleep}%` : "0%";
    sleepFill.classList.toggle("low", !!self && self.sleep <= TIRED_AT);
  }
  // And your XP next to them.
  const shownXp = self ? `: ${self.xp}` : "";
  if (shownXp !== lastXpText) {
    lastXpText = shownXp;
    if (self) showTerm(xpText, TERMS.xp, shownXp);
    else xpText.replaceChildren();
    if (self && shouldBounce(lastXp, self.xp)) bump(xpText);
    lastXp = self?.xp;
  }
  // And your gold.
  const shownGold = self ? `: ${self.gold}` : "";
  if (shownGold !== lastGoldText) {
    lastGoldText = shownGold;
    if (self) showTerm(goldText, TERMS.gold, shownGold);
    else goldText.replaceChildren();
    if (self && shouldBounce(lastGold, self.gold)) bump(goldText);
    lastGold = self?.gold;
  }
}
let lastXpText = "";
let lastGoldText = "";
let lastXp: number | undefined;
let lastGold: number | undefined;

// A little happy bounce (see "bump" in index.html). Taking the class away
// and adding it again starts the bounce over.
function bump(element: HTMLElement): void {
  element.classList.remove("bump");
  void element.offsetWidth; // let the browser notice it was taken away
  element.classList.add("bump");
}

// ---------- Walking: hold a key to keep walking ----------

const held = new HeldDirections();
let nextStepAt = 0;

// Ask the server for a step if a walking key is held and the last step is done.
// The server checks the speed too, so nobody can walk faster.
function tryStep(now: number): void {
  if (!selfId || isPanelOpen() || document.activeElement === chatInput) return;
  const direction = held.current;
  const next = nextStepTime(direction, now, nextStepAt);
  if (next === undefined || !direction) return;
  socket.emit("move", direction);
  nextStepAt = next;
}

// Draw again on every screen refresh, so sliding looks smooth. This is also
// when we check if it is time for the next step.
function frame(now: number): void {
  tryStep(now);
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- Chat ----------

// Someone said something: show it as a balloon at their mouth. NPCs say
// their lines one after another, in English with the Portuguese below.
// A note from the game (no speaker) appears above your own student.
function hearChat(chat: ChatMessage): void {
  const now = performance.now();
  if (!chat.from) {
    if (selfId) balloons.say(selfId, { en: chat.text, pt: chat.pt?.text, note: true }, now, true);
    return;
  }
  const isNpc = npcs.some((npc) => npc.id === chat.from);
  const speech: Speech = { en: chat.text, pt: chat.pt?.text };
  balloons.say(chat.from, speech, now, isNpc);
}

// ---------- Outfit panel ----------
//
// Three sections: the outfit shape, the colors of each part, and the pet.
// Every click only ASKS the server; the panel shows the change when the
// server sends your updated player back.

const BODY_PARTS: { part: BodyPart; term: Term }[] = [
  { part: "head", term: TERMS.head },
  { part: "body", term: TERMS.body },
  { part: "legs", term: TERMS.legs },
  { part: "boots", term: TERMS.boots },
];

// A copy of a character or pet picture for the panels (CSS makes it bigger, staying sharp).
function spriteCanvas(sprite: HTMLCanvasElement): HTMLCanvasElement {
  const picture = document.createElement("canvas");
  picture.width = sprite.width;
  picture.height = sprite.height;
  picture.getContext("2d")!.drawImage(sprite, 0, 0);
  return picture;
}

// A card with a picture and a name (English, Portuguese below).
function card(picture: HTMLCanvasElement | null, name: Term, selected: boolean, onPick: () => void) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "card";
  button.classList.toggle("selected", selected);
  const label = document.createElement("div");
  showTerm(label, name);
  if (picture) button.append(picture);
  else button.append(document.createElement("canvas")); // keeps "None" the same size
  button.append(label);
  button.addEventListener("click", onPick);
  return button;
}

// Draw the panel again from what the server says about you.
function renderOutfitPanel(): void {
  const self = selfId ? players.get(selfId) : undefined;
  if (!self) return;
  const colors = partColors(self);

  // Outfit shapes you may wear (free or bought), each previewed in your own colors.
  outfitOptions.replaceChildren(
    ...usable(outfits, self.owned, shopItems).map((outfit) =>
      card(
        spriteCanvas(characterSprite(outfit.id, colors, "down", "stand", self.addon)),
        outfit.name,
        self.outfit === outfit.id,
        () => socket.emit("outfit", outfit.id),
      ),
    ),
  );

  // One row of color dots for each part of the outfit.
  colorRows.replaceChildren(
    ...BODY_PARTS.map(({ part, term }) => {
      const row = document.createElement("div");
      row.className = "color-row";
      const label = document.createElement("div");
      label.className = "part-name";
      showTerm(label, term);
      const dots = colorList.map((color) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "dot";
        dot.style.background = color.hex;
        dot.title = `${color.name.en}\n${color.name.pt}`; // English, Portuguese below
        dot.classList.toggle("selected", self.colors[part] === color.id);
        dot.addEventListener("click", () => socket.emit("color", { part, color: color.id }));
        return dot;
      });
      row.append(label, ...dots);
      return row;
    }),
  );

  // Pets you may have (free or bought), plus "None".
  petOptions.replaceChildren(
    ...usable(petList, self.owned, shopItems).map((pet) =>
      card(spriteCanvas(petSprite(pet.id, "down")), pet.name, self.pet === pet.id, () =>
        socket.emit("pet", pet.id),
      ),
    ),
    card(null, TERMS.noPet, self.pet === "none", () => socket.emit("pet", "none")),
  );

  // Add-ons you bought, plus "None". Each previewed on you.
  addonOptions.replaceChildren(
    ...usable(addonList, self.owned, shopItems).map((addon) =>
      card(
        spriteCanvas(characterSprite(self.outfit, colors, "down", "stand", addon.id)),
        addon.name,
        self.addon === addon.id,
        () => socket.emit("addon", addon.id),
      ),
    ),
    card(null, TERMS.noAddon, self.addon === "none", () => socket.emit("addon", "none")),
  );
}

function openOutfitPanel(): void {
  held.clear(); // stop walking while choosing
  renderOutfitPanel();
  outfitPanel.hidden = false;
}
function closeOutfitPanel(): void {
  outfitPanel.hidden = true;
  (document.activeElement as HTMLElement | null)?.blur(); // so the walking keys move you again
}

function isPanelOpen(): boolean {
  return (
    !outfitPanel.hidden ||
    !questsPanel.hidden ||
    !lessonPanel.hidden ||
    !shopPanel.hidden ||
    !accountPanel.hidden ||
    !settingsPanel.hidden ||
    !listenPanel.hidden ||
    !sleepPanel.hidden
  );
}

outfitClose.addEventListener("click", closeOutfitPanel);
// A click on the dark area around the panel closes it too.
outfitPanel.addEventListener("click", (event) => {
  if (event.target === outfitPanel) closeOutfitPanel();
});

// ---------- Quests panel ----------
//
// The list of quests: each with its name, giver, status and what to do next.
// It only shows what the server says (your player's "quests").

function renderQuestsPanel(): void {
  const self = selfId ? players.get(selfId) : undefined;
  if (!self) return;
  questsRows.replaceChildren(
    ...questList.map((quest) => {
      const progress = self.quests[quest.id];
      const row = document.createElement("div");
      row.className = "quest";
      row.classList.toggle("done", progress === "done");
      const name = document.createElement("div");
      name.className = "quest-name";
      showTerm(name, quest.name);
      const status = document.createElement("div");
      status.className = "quest-status";
      showTerm(status, questStatus(progress));
      const top = document.createElement("div");
      top.className = "quest-top";
      top.append(name, status);
      row.append(top);
      const next = questNextStep(quest, progress);
      if (next) {
        const step = document.createElement("div");
        step.className = "quest-step";
        showTerm(step, next);
        row.append(step);
      }
      return row;
    }),
  );
}

function openQuestsPanel(): void {
  held.clear(); // stop walking while reading
  renderQuestsPanel();
  questsPanel.hidden = false;
}
function closeQuestsPanel(): void {
  questsPanel.hidden = true;
  (document.activeElement as HTMLElement | null)?.blur();
}

questsButton.addEventListener("click", () => {
  if (questsPanel.hidden) openQuestsPanel();
  else closeQuestsPanel();
});
questsClose.addEventListener("click", closeQuestsPanel);
questsPanel.addEventListener("click", (event) => {
  if (event.target === questsPanel) closeQuestsPanel();
});

// ---------- Shop panel ----------
//
// Everything the shop sells, in three sections (outfits, pets, add-ons).
// Each card shows the item, its price and a Buy button. Buying only ASKS the
// server; the card says "Owned" when the server sends your player back.

// The picture of a shop item: an outfit or add-on on you, or the pet.
function itemPicture(item: ShopItem, self: Player): HTMLCanvasElement {
  const colors = partColors(self);
  if (item.kind === "pet") return spriteCanvas(petSprite(item.id, "down"));
  if (item.kind === "outfit") return spriteCanvas(characterSprite(item.id, colors, "down", "stand"));
  return spriteCanvas(characterSprite(self.outfit, colors, "down", "stand", item.id));
}

function renderShopPanel(): void {
  const self = selfId ? players.get(selfId) : undefined;
  if (!self) return;
  showTerm(shopGold, TERMS.gold, `: ${self.gold}`);
  shopSections.replaceChildren(
    ...SHOP_SECTIONS.map((section) => {
      const box = document.createElement("div");
      const title = document.createElement("div");
      title.className = "section-title";
      showTerm(title, section.title);
      const cards = document.createElement("div");
      cards.className = "cards";
      for (const item of shopItems.filter((i) => i.kind === section.kind)) {
        const state = itemState(item, self.gold, self.owned);
        const itemCard = document.createElement("div");
        itemCard.className = `shop-item is-${state}`; // is-owned, is-buy or is-short
        const name = document.createElement("div");
        showTerm(name, item.name);
        const bottom = document.createElement("div");
        if (state === "owned") {
          bottom.className = "owned-tag";
          showTerm(bottom, TERMS.owned);
        } else {
          const price = document.createElement("div");
          price.className = "price";
          showTerm(price, priceTerm(item.price));
          const button = document.createElement("button");
          button.type = "button";
          button.className = "buy";
          showTerm(button, TERMS.buy);
          button.disabled = state === "short"; // not enough gold yet
          button.addEventListener("click", () => {
            button.disabled = true; // one click is enough; the server answers
            socket.emit("buy", item.id);
          });
          bottom.append(price, button);
        }
        itemCard.append(itemPicture(item, self), name, bottom);
        cards.append(itemCard);
      }
      box.append(title, cards);
      return box;
    }),
  );
}

function openShopPanel(): void {
  held.clear(); // stop walking while shopping
  renderShopPanel();
  shopPanel.hidden = false;
}
function closeShopPanel(): void {
  shopPanel.hidden = true;
  (document.activeElement as HTMLElement | null)?.blur();
}

shopButton.addEventListener("click", () => {
  if (shopPanel.hidden) openShopPanel();
  else closeShopPanel();
});
shopClose.addEventListener("click", closeShopPanel);
shopPanel.addEventListener("click", (event) => {
  if (event.target === shopPanel) closeShopPanel();
});

// ---------- Lesson panel ----------
//
// Three views on one sheet of paper:
//   the trail   every unit's lessons on a winding path (click one to start it)
//   a lesson    a progress bar and a question: a word with 4 answers, a
//               sentence with a gap and its answers (keys 1-4 pick), or a
//               sentence to build from word tiles (keys 1-9 tap, Enter checks)
//   the end     your stars and XP
// Every click only ASKS the server: it starts the lesson (if you stand next
// to the board and the lesson is open) and checks every answer.

let question: LessonQuestion | null = null; // the question on screen
let answered: LessonAnswer | null = null; // the server's answer to it, until Continue
let chosen: number | null = null; // the option we picked, while the server checks it
let picked: number[] = []; // building a sentence: the tiles tapped so far, in order
let checking = false; // building a sentence: we sent it, the server is checking it
let openTrailWhenNear = false; // we clicked the board from far away and are walking there
let greetWhenNear: Npc | null = null; // we clicked an NPC from far away: say hi when close
let lastHi: LastHi | null = null; // the last automatic "hi", so a double click sends one

// Say "hi" in the chat, as if typed. The server checks it and the NPC answers.
function sayHiTo(npc: Npc): void {
  socket.emit("chat", HI);
  lastHi = { npcId: npc.id, at: performance.now() };
  greetWhenNear = null;
}

function showView(view: HTMLElement): void {
  for (const other of [trailView, lessonView, finishView, tiredView]) other.hidden = other !== view;
}

// What the trail shows besides the lessons: the Daily Review and test mode.
function trailOptions(self: Player): TrailOptions {
  return { daily: daily ?? undefined, review: self.review, openAll };
}

// The icon on a Daily Review level: practice, a story, or the final challenge.
const DAILY_ICONS = { practice: "✎", story: "📖", challenge: "🏆" } as const;

// The trail: a banner for every unit, and one round button per lesson, on a
// dotted winding path. The Daily Review comes at the end.
function renderTrail(): void {
  const self = selfId ? players.get(selfId) : undefined;
  if (!trail || !self) return;
  showTerm(trailTitle, TERMS.englishLessons);
  // The XP, and the minutes of double XP left after the final challenge.
  const minutes = boostMinutesLeft(self.review?.boostUntil ?? 0, Date.now());
  const boost = minutes > 0 ? boostTerm(minutes) : null;
  const xpLine = boost ? { en: `${TERMS.xp.en}: ${self.xp} · ${boost.en}`, pt: `${TERMS.xp.pt} · ${boost.pt}` } : { en: `${TERMS.xp.en}: ${self.xp}`, pt: TERMS.xp.pt };
  showTerm(trailXp, xpLine);
  trailTest.hidden = !openAll;
  if (openAll) showTerm(trailTest, TERMS.testMode);
  trailDaily.hidden = !daily;
  showTerm(trailDaily, TERMS.dailyReview, " ↓");

  const { spots, banners, sections, height } = trailLayout(trail, self.lessons, trailOptions(self));
  trailBox.style.width = `${TRAIL_WIDTH}px`;
  trailBox.style.height = `${height}px`;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", String(TRAIL_WIDTH));
  svg.setAttribute("height", String(height));
  // One path per unit, so it does not run through the banners.
  banners.forEach((_, unit) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", trailPath(unitSpots(spots, unit)));
    svg.append(path);
  });

  const parts: Element[] = [svg];
  // A sign for every section: its level (A1, A2...) and its name.
  for (const section of sections) {
    const element = document.createElement("div");
    element.className = `trail-section${section.locked ? " locked" : ""}${section.daily ? " daily" : ""}`;
    if (section.daily) element.id = "trail-daily-sign";
    element.style.top = `${section.y}px`;
    const level = document.createElement("div");
    level.className = "trail-level";
    level.textContent = section.level;
    const name = document.createElement("div");
    showTerm(name, section.name);
    element.append(level, name);
    parts.push(element);
  }
  for (const banner of banners) {
    const element = document.createElement("div");
    element.className = banner.locked ? "trail-unit locked" : "trail-unit";
    element.style.top = `${banner.y}px`;
    showTerm(element, banner.name);
    parts.push(element);
  }
  for (const spot of spots) {
    const node = document.createElement("button");
    node.type = "button";
    node.className = `trail-node ${spot.state}`;
    node.dataset.lesson = spot.lesson.id;
    node.style.left = `${spot.x}px`;
    node.style.top = `${spot.y}px`;
    node.textContent = spot.state === "locked" ? "🔒" : spot.daily ? DAILY_ICONS[spot.daily] : String(spot.number);
    node.disabled = spot.state === "locked";
    node.title = `${spot.lesson.name.en} · ${spot.lesson.name.pt}`;
    // A lesson, or a level of the Daily Review. The server checks it is open.
    const level = dailyLevel(spot.lesson.id);
    node.addEventListener("click", () =>
      level === undefined ? socket.emit("lessonStart", spot.lesson.id) : socket.emit("dailyStart", level),
    );

    const label = document.createElement("div");
    label.className = `trail-label ${spot.state}`;
    label.style.left = `${spot.x + 48}px`;
    label.style.top = `${spot.y}px`;
    const name = document.createElement("div");
    showTerm(name, spot.lesson.name);
    label.append(name);
    if (spot.state === "done") {
      const stars = document.createElement("div");
      stars.className = "trail-stars";
      stars.textContent = starRow(spot.stars);
      label.append(stars);
    }
    parts.push(node, label);
  }
  trailBox.replaceChildren(...parts);
}

// Scroll the trail so your next lesson is in the middle of the sheet.
function scrollToNextLesson(): void {
  const self = selfId ? players.get(selfId) : undefined;
  if (!trail || !self) return;
  const spot = spotToShow(trailLayout(trail, self.lessons, trailOptions(self)).spots);
  const node = spot ? trailBox.querySelector(`[data-lesson="${spot.lesson.id}"]`) : null;
  node?.scrollIntoView({ block: "center" });
}

function openLessonPanel(): void {
  held.clear(); // stop walking while studying
  openTrailWhenNear = false;
  question = null;
  answered = null;
  renderTrail();
  showView(trailView);
  lessonPanel.hidden = false;
  scrollToNextLesson(); // after showing it: hidden things cannot scroll
}

// Closing in the middle of a lesson tells the server we quit (nothing is earned).
function closeLessonPanel(): void {
  if (question && !lessonPanel.hidden && !answered?.finished) socket.emit("lessonQuit");
  question = null;
  answered = null;
  chosen = null;
  lessonPanel.hidden = true;
  (document.activeElement as HTMLElement | null)?.blur();
}

// A word with its translation below it (the translation only after answering).
function wordBox(element: HTMLElement, word: string, translation?: string): void {
  const main = document.createElement("div");
  main.className = "word";
  main.textContent = word;
  const parts = [main];
  if (translation !== undefined) {
    const below = document.createElement("div");
    below.className = "translation";
    below.textContent = translation;
    parts.push(below);
  }
  element.replaceChildren(...parts);
}

// Draw the lesson view: the question, and after answering, the result.
// After answering, every word and sentence shows its translation below it.
function renderLesson(): void {
  if (!question) return;
  const q = question;
  const result = answered;
  lessonProgress.style.width = `${progressPercent(result ? result.done : q.done, q.total)}%`;
  lessonStars.textContent = starRow(result ? result.stars : q.stars);
  showTerm(lessonInstruction, instruction(q.kind, q.show));
  if (q.kind === "pick") {
    const other = q.show === "pt" ? "en" : "pt";
    wordBox(lessonPrompt, q.prompt, result ? result.solution[other] : undefined);
  } else if (q.kind === "gap") {
    // The sentence with its gap and its Portuguese; after answering, the whole sentence.
    wordBox(lessonPrompt, result ? result.solution.en : q.prompt, q.hint);
  } else if (q.kind === "read" || q.kind === "question") {
    // A story's title, or a question about it, with the Portuguese below.
    wordBox(lessonPrompt, q.prompt, q.hint);
  } else {
    // The Portuguese to write in English; after answering, the English with the Portuguese below.
    if (result) wordBox(lessonPrompt, result.solution.en, result.solution.pt);
    else wordBox(lessonPrompt, q.prompt);
  }
  lessonPrompt.classList.toggle("sentence", q.kind !== "pick");
  // A story: every line in English, with its Portuguese below.
  const lines = q.kind === "read" ? (q.lines ?? []) : [];
  lessonStory.hidden = lines.length === 0;
  lessonStory.replaceChildren(
    ...lines.map((line) => {
      const element = document.createElement("div");
      showTerm(element, line);
      return element;
    }),
  );

  const building = q.kind === "build";
  lessonOptions.hidden = building;
  lessonBuild.hidden = !building;
  lessonCheck.hidden = !building || result !== null;
  lessonContinue.hidden = building && result === null;
  // A story has one button: "I read it". Then its questions come.
  const reading = q.kind === "read";
  lessonOptions.classList.toggle("single", reading);
  if (reading) lessonContinue.hidden = true;
  if (building) renderTiles();
  else if (reading) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    const box = document.createElement("div");
    wordBox(box, TERMS.iReadIt.en, TERMS.iReadIt.pt);
    button.append(box);
    button.disabled = chosen !== null;
    button.addEventListener("click", () => pickOption(0));
    lessonOptions.replaceChildren(button);
  } else {
    lessonOptions.replaceChildren(
      ...q.options.map((option, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option";
        const key = document.createElement("span");
        key.className = "key";
        key.textContent = String(i + 1);
        const box = document.createElement("div");
        // After answering, each option shows its translation.
        const translation = result && q.kind === "pick" ? result.options[i][q.show] : result && q.kind === "question" ? result.options[i]?.pt : undefined;
        wordBox(box, option, translation);
        button.append(key, box);
        button.disabled = chosen !== null || result !== null;
        if (chosen === i) button.classList.add("chosen");
        if (result) {
          if (i === result.answer) button.classList.add("right");
          else if (i === chosen) button.classList.add("wrong");
          else button.classList.add("faded");
        }
        button.addEventListener("click", () => pickOption(i));
        return button;
      }),
    );
  }

  lessonFeedback.className = result ? (result.correct ? "right" : "wrong") : "";
  const rightText = result && q.kind === "pick" ? q.options[result.answer] : result?.solution.en;
  if (result) showTerm(lessonFeedback, answerFeedback(result.correct, rightText ?? ""));
  else lessonFeedback.replaceChildren();
  lessonContinue.disabled = !result;
  if (result) lessonContinue.focus();
}

// Building a sentence: your sentence on the line, and the word tiles below.
// A tile you used leaves an empty place in the bank, so nothing jumps.
function renderTiles(): void {
  if (!question) return;
  const q = question;
  const locked = answered !== null || checking;
  const tile = (i: number, onLine: boolean): HTMLButtonElement => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tile";
    button.textContent = q.options[i];
    button.disabled = locked;
    if (!onLine && picked.includes(i)) button.classList.add("used");
    if (!onLine && i < 9) button.dataset.key = String(i + 1); // its key on the keyboard
    button.addEventListener("click", () => tapTile(i));
    return button;
  };
  lessonLine.replaceChildren(...picked.map((i) => tile(i, true)));
  lessonLine.className = answered ? (answered.correct ? "right" : "wrong") : "";
  lessonLine.setAttribute("aria-label", builtText(q.options, picked));
  lessonTiles.replaceChildren(...q.options.map((_, i) => tile(i, false)));
  lessonCheck.disabled = picked.length === 0 || locked;
}

// Tap a tile: from the bank onto your sentence, or from your sentence back.
function tapTile(i: number): void {
  if (!question || question.kind !== "build" || answered || checking) return;
  if (i < 0 || i >= question.options.length) return;
  picked = toggleTile(picked, i);
  renderLesson();
}

// Send your sentence to the server to check.
function checkSentence(): void {
  if (!question || question.kind !== "build" || answered || checking || picked.length === 0) return;
  checking = true;
  socket.emit("lessonAnswer", picked);
  renderLesson();
}

function showQuestion(next: LessonQuestion): void {
  question = next;
  answered = null;
  chosen = null;
  picked = [];
  checking = false;
  showView(lessonView);
  renderLesson();
}

// Ask the server if this option is right.
function pickOption(i: number): void {
  if (!question || question.kind === "build" || chosen !== null || answered) return;
  const count = question.kind === "read" ? 1 : question.options.length; // a story: only "I read it"
  if (i < 0 || i >= count) return;
  chosen = i;
  socket.emit("lessonAnswer", i);
  renderLesson();
}

// Continue: the next question, the end of the lesson, or "You're too tired!".
function continueLesson(): void {
  const result = answered;
  if (!result) return;
  const view = afterAnswer(result);
  if (view === "question" && result.next) {
    showQuestion(result.next);
    return;
  }
  if (view === "tired") {
    question = null;
    showView(tiredView);
    tiredBack.focus();
    return;
  }
  if (result.finished) {
    question = null;
    finishStars.textContent = starRow(result.finished.stars);
    finishBest.hidden = result.finished.best === result.finished.stars;
    showTerm(finishBest, TERMS.bestStars, `: ${starRow(result.finished.best)}`);
    const { xp, gold } = result.finished;
    showTerm(finishXp, { en: `+${xp} XP · +${gold} gold`, pt: `+${xp} de experiência · +${gold} de ouro` });
    finishBoost.hidden = !result.finished.boost;
    if (result.finished.boost) showTerm(finishBoost, TERMS.boostWon);
    showView(finishView);
    finishContinue.focus();
  }
}

// Back to the trail, with the new stars.
function backToTrail(): void {
  question = null;
  answered = null;
  renderTrail();
  showView(trailView);
  scrollToNextLesson(); // a new lesson may have opened
}

trailClose.addEventListener("click", closeLessonPanel);
// Jump down to the Daily Review sign.
trailDaily.addEventListener("click", () => document.getElementById("trail-daily-sign")?.scrollIntoView({ block: "start", behavior: "smooth" }));
lessonQuit.addEventListener("click", closeLessonPanel);
lessonContinue.addEventListener("click", continueLesson);
lessonCheck.addEventListener("click", checkSentence);
finishContinue.addEventListener("click", backToTrail);
tiredBack.addEventListener("click", closeLessonPanel);
lessonPanel.addEventListener("click", (event) => {
  if (event.target === lessonPanel) closeLessonPanel();
});

// ---------- Listening Room ----------
//
// Three views on one sheet of paper:
//   the songs   the 4 songs with their level and your best stars
//   a song      the lyrics line by line; at a line with gaps the music stops
//               and you type the missing words (the server checks them)
//   the end     your stars, XP and gold
// Without an audio file in client/public/songs/, the browser's voice reads
// the lines. With ?timing in the address, the song plays from start to end
// and Space marks when each line starts (see listening.ts).

type SongPhase = "loading" | "playing" | "answering" | "checking" | "checked" | "timing";

let sheet: SongSheet | null = null; // the song being played
let songIndex = 0; // which song of the list (for the voice speed)
let lineIndex = 0; // the line playing or shown now
let askLine = -1; // the next line to answer (the server says), -1: none left
let songPhase: SongPhase = "loading";
let songScore = 0;
let songFinished: SongLineAnswer["finished"] | null = null;
let lastCheck: SongLineAnswer | null = null;
let typedWords: string[] = [];
const knownWords = new Map<number, string[]>(); // the right words of lines already answered
const heardLines = new Map<number, string>(); // whole lines from the server, for the voice
let waitingToHear: number | null = null; // the line we asked the server for, to read it aloud
let useVoice = false; // no audio file: the voice reads the lines
let timingMarks: number[] | null = null; // the timing helper's times so far
const songAudio = new Audio();
let segmentEnd = Infinity; // the audio stops here (the end of the line)
let onSegmentEnd: (() => void) | null = null;

function showSongView(view: HTMLElement): void {
  for (const other of [songsView, songView, songFinishView, songTiredView]) other.hidden = other !== view;
}

// The song list: title, level, number of gaps, your best stars and Play.
function renderSongList(): void {
  const self = selfId ? players.get(selfId) : undefined;
  songListBox.replaceChildren(
    ...songList.map((song) => {
      const card = document.createElement("div");
      card.className = "song-card";
      const name = document.createElement("div");
      name.className = "song-name";
      showTerm(name, song.title);
      const gaps = document.createElement("div");
      showTerm(gaps, gapsTerm(song.gaps));
      name.append(gaps);
      const level = document.createElement("div");
      level.className = "song-level";
      showTerm(level, song.level);
      const stars = document.createElement("div");
      stars.className = "song-stars";
      stars.textContent = starRow(self?.songs[song.id] ?? 0);
      const play = document.createElement("button");
      play.type = "button";
      play.className = "green-button";
      showTerm(play, TERMS.play);
      play.addEventListener("click", () => socket.emit("songStart", song.id));
      card.append(name, level, stars, play);
      return card;
    }),
  );
}

function openListenPanel(): void {
  held.clear(); // stop walking while listening
  openSongsWhenNear = false;
  stopSong();
  renderSongList();
  showSongView(songsView);
  listenPanel.hidden = false;
}

// Closing in the middle of a song tells the server we stopped (nothing is earned).
function closeListenPanel(): void {
  stopSong();
  listenPanel.hidden = true;
  (document.activeElement as HTMLElement | null)?.blur();
}

// Stop the sound and forget the song. The background music comes back.
function stopSong(): void {
  if (sheet && (!songFinished || timingMarks)) socket.emit("songQuit");
  stopSound();
  sheet = null;
  timingMarks = null;
  music.setHushed(false);
  sounds.setHushed(false);
}

function stopSound(): void {
  onSegmentEnd = null;
  songAudio.pause();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

// The server started our song: load the audio file, or use the voice.
function beginSong(data: SongSheet): void {
  if (listenPanel.hidden) return; // we closed the panel meanwhile
  stopSound();
  sheet = data;
  songIndex = Math.max(0, songList.findIndex((song) => song.id === data.songId));
  askLine = data.line;
  lineIndex = 0;
  songScore = 0;
  songFinished = null;
  lastCheck = null;
  knownWords.clear();
  heardLines.clear();
  waitingToHear = null;
  songPhase = "loading";
  music.setHushed(true);
  sounds.setHushed(true);
  showSongView(songView);
  renderSong();

  const started = data;
  let decided = false;
  const decide = (voice: boolean) => {
    if (decided || sheet !== started) return;
    decided = true;
    useVoice = voice;
    if (!voice && isTimingMode(location.search)) startTiming();
    else playLine(0);
  };
  songAudio.onloadedmetadata = () => decide(false);
  songAudio.onerror = () => decide(true);
  songAudio.src = songUrl(data.file);
  songAudio.load();
  setTimeout(() => decide(true), 4000); // no answer from the file: use the voice
}

// Play one line: the audio from its start to the next line, or the voice.
function playSegment(index: number, done: () => void): void {
  if (!sheet) return;
  stopSound();
  const line = sheet.lines[index];
  if (useVoice) {
    const text = gapsIn(line) > 0 ? heardLines.get(index) : filledLine(line.pieces);
    if (text === undefined) {
      waitingToHear = index; // ask the server for the whole line first
      socket.emit("songHear", index);
      return;
    }
    speak(text, done);
    return;
  }
  segmentEnd = lineEnd(sheet, index);
  onSegmentEnd = done;
  songAudio.currentTime = line.at;
  songAudio.play().catch(() => {});
}

// The browser's voice reads a line, then calls done.
function speak(text: string, done: () => void): void {
  if (!("speechSynthesis" in window)) {
    setTimeout(done, 1500);
    return;
  }
  speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-US";
  voice.rate = voiceRate(songIndex);
  voice.onend = done;
  speechSynthesis.speak(voice);
}

// Stop the audio at the end of the line being played.
songAudio.addEventListener("timeupdate", () => {
  if (!onSegmentEnd || songAudio.currentTime < segmentEnd) return;
  const done = onSegmentEnd;
  onSegmentEnd = null;
  songAudio.pause();
  done();
});

function playLine(index: number): void {
  if (!sheet) return;
  if (index >= sheet.lines.length) return endSong();
  lineIndex = index;
  songPhase = "playing";
  renderSong();
  playSegment(index, () => {
    if (sheet && songPhase === "playing" && lineIndex === index) afterLine(index);
  });
}

// The line was played: answer its gaps, or go on to the next line.
function afterLine(index: number): void {
  if (index === askLine) {
    songPhase = "answering";
    typedWords = [];
    renderSong();
    (songNow.querySelector("input") as HTMLInputElement | null)?.focus();
  } else {
    playLine(index + 1);
  }
}

function replayLine(): void {
  if (sheet && (songPhase === "answering" || songPhase === "checked")) playSegment(lineIndex, () => {});
}

// Send the typed words. The server says which were right.
function checkLine(): void {
  if (!sheet || songPhase !== "answering") return;
  typedWords = [...songNow.querySelectorAll("input")].map((input) => input.value);
  songPhase = "checking";
  renderSong();
  socket.emit("songLine", { line: lineIndex, words: typedWords });
}

function continueSong(): void {
  if (songPhase !== "checked") return;
  // Too tired: the server stopped the song.
  if (lastCheck?.tooTired) {
    stopSong();
    showSongView(songTiredView);
    songTiredBack.focus();
    return;
  }
  playLine(lineIndex + 1);
}

function endSong(): void {
  stopSound();
  const finished = songFinished;
  const total = sheet ? sheet.lines.reduce((sum, line) => sum + gapsIn(line), 0) : 0;
  sheet = null;
  music.setHushed(false);
  sounds.setHushed(false);
  if (!finished) {
    openListenPanel();
    return;
  }
  songFinishStars.textContent = starRow(finished.stars);
  showTerm(songFinishScore, scoreTerm(songScore, total));
  showTerm(songFinishGold, { en: `+${finished.xp} XP · +${finished.gold} gold`, pt: `+${finished.xp} de experiência · +${finished.gold} de ouro` });
  showSongView(songFinishView);
  songFinishBack.focus();
}

// The line now: text, and for each gap a blank, a field to type in, or
// what you typed (green if right, red with the right word if wrong).
function renderSongLine(): void {
  if (!sheet) return;
  const line = sheet.lines[lineIndex];
  const parts: Node[] = [];
  let gap = 0;
  for (const piece of line.pieces) {
    if (piece !== null) {
      parts.push(document.createTextNode(piece));
      continue;
    }
    const i = gap++;
    if (songPhase === "answering") {
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = 40;
      input.autocomplete = "off";
      input.spellcheck = false;
      parts.push(input);
    } else if ((songPhase === "checked" || songPhase === "checking") && lastCheck?.line === lineIndex) {
      const typed = document.createElement("span");
      typed.className = lastCheck.right[i] ? "gap-right" : "gap-wrong";
      typed.textContent = typedWords[i] || "____";
      parts.push(typed);
      if (!lastCheck.right[i]) {
        const answer = document.createElement("span");
        answer.className = "gap-answer";
        answer.textContent = lastCheck.words[i];
        parts.push(answer);
      }
    } else if (songPhase === "checking") {
      parts.push(document.createTextNode(typedWords[i] || "____"));
    } else {
      parts.push(document.createTextNode(knownWords.get(lineIndex)?.[i] ?? "____"));
    }
  }
  songNow.replaceChildren(...parts);
}

function renderSong(): void {
  if (!sheet) return;
  const total = sheet.lines.reduce((sum, line) => sum + gapsIn(line), 0);
  showTerm(songTitle, sheet.title);
  showTerm(songScoreBox, scoreTerm(songScore, total));
  const mistakes = songPhase === "checked" && lastCheck ? lastCheck.right.filter((right) => !right).length : 0;
  const note = timingMarks
    ? TERMS.timingHelp
    : mistakes > 0
      ? mistakeCostTerm(mistakes)
    : songPhase === "loading"
      ? TERMS.loadingSong
      : useVoice
        ? TERMS.voiceMode
        : TERMS.listenAndType;
  showTerm(songNote, note);
  const before = sheet.lines[lineIndex - 1];
  songBefore.textContent = before ? filledLine(before.pieces, knownWords.get(lineIndex - 1)) : "";
  if (songPhase === "loading") songNow.textContent = "♪ ♪ ♪";
  else renderSongLine();
  songPt.textContent = songPhase === "loading" ? "" : sheet.lines[lineIndex].pt;
  songReplay.hidden = !(songPhase === "answering" || songPhase === "checked");
  songCheck.hidden = songPhase !== "answering";
  songContinue.hidden = songPhase !== "checked";
  timingBox.hidden = !timingMarks || timingText.value === "";
}

// ---------- The timing helper (open the game with ?timing) ----------

function startTiming(): void {
  timingMarks = [];
  timingText.value = "";
  songPhase = "timing";
  lineIndex = 0;
  renderSong();
  songAudio.currentTime = 0;
  songAudio.play().catch(() => {});
}

// Space: this line starts now. After the last line, Space marks the end.
function markTiming(): void {
  if (!sheet || !timingMarks) return;
  timingMarks.push(songAudio.currentTime);
  if (timingMarks.length <= sheet.lines.length - 1) {
    lineIndex = timingMarks.length;
    renderSong();
    return;
  }
  if (timingMarks.length === sheet.lines.length) {
    renderSong(); // the last line started; the next Space is the end
    return;
  }
  songAudio.pause();
  const times = timingMarks.slice(0, sheet.lines.length);
  timingText.value = timingOutput(times, timingMarks[sheet.lines.length]);
  console.log(`Times for ${sheet.songId}:\n${timingText.value}`);
  timingBox.hidden = false;
}

songsClose.addEventListener("click", closeListenPanel);
songStop.addEventListener("click", openListenPanel);
songReplay.addEventListener("click", replayLine);
songCheck.addEventListener("click", checkLine);
songContinue.addEventListener("click", continueSong);
songFinishBack.addEventListener("click", openListenPanel);
songTiredBack.addEventListener("click", openListenPanel);
listenPanel.addEventListener("click", (event) => {
  if (event.target === listenPanel) closeListenPanel();
});
// In the word fields: Enter checks, Esc stops the song.
songNow.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    checkLine();
  } else if (event.key === "Escape") {
    closeListenPanel();
  }
});

// ---------- Music ----------

// The song everyone hears (the server sends which one and which second, in "init").
// Browsers only allow sound after a key press or click, so it starts then.
const music = new MusicPlayer();
// The sounds around you: birds, crickets and pages (see ambience.ts).
const sounds = new SoundEngine();
window.addEventListener("keydown", () => {
  music.start();
  sounds.start();
});
window.addEventListener("pointerdown", () => {
  music.start();
  sounds.start();
});

// ---------- Settings: your name and the sound switches ----------
//
// The same window, with only the name part, greets a brand-new student.
// The sound switches are kept in this browser (see settings.ts). The name
// is checked and saved by the server.

let soundSettings = readSettings(localStorage.getItem(SETTINGS_STORAGE));
let welcoming = false; // the window greets a new student (only the name)
let nameBusy = false; // we sent a name, the server is checking it

// Play or quiet the music and the other sounds, as the switches say.
function applySoundSettings(): void {
  music.setMuted(!musicPlays(soundSettings));
  sounds.setOn(soundsPlay(soundSettings));
}
applySoundSettings();

function renderSettings(): void {
  showTerm(settingsTitle, welcoming ? TERMS.whatsYourName : TERMS.settings);
  settingsWelcome.hidden = !welcoming;
  showTerm(settingsWelcome, TERMS.welcomeHelp);
  showTerm(nameSave, welcoming ? TERMS.start : TERMS.saveName);
  nameSave.disabled = nameBusy;
  settingsSounds.hidden = welcoming;
  settingsClose.hidden = welcoming;
  showTerm(allSoundsSwitch, onOffTerm(soundSettings.allSounds));
  allSoundsSwitch.setAttribute("aria-pressed", String(soundSettings.allSounds));
  // The music can only play when "All sounds" is on.
  showTerm(musicSwitch, onOffTerm(soundSettings.music));
  musicSwitch.setAttribute("aria-pressed", String(soundSettings.music));
  musicSwitch.disabled = !soundSettings.allSounds;
}

function showNameNote(error: Term | null, saved = false): void {
  nameError.hidden = error === null;
  if (error) showTerm(nameError, error);
  nameSaved.hidden = !saved;
  if (saved) showTerm(nameSaved, TERMS.nameSaved);
}

// welcome: a brand-new student (only the name, and "Start").
function openSettingsPanel(welcome = false): void {
  held.clear(); // stop walking while choosing
  welcoming = welcome;
  const self = selfId ? players.get(selfId) : undefined;
  settingsName.value = self?.name ?? "";
  showNameNote(null);
  renderSettings();
  settingsPanel.hidden = false;
  if (welcome) {
    settingsName.focus();
    settingsName.select();
  }
}
function closeSettingsPanel(): void {
  settingsPanel.hidden = true;
  welcoming = false;
  (document.activeElement as HTMLElement | null)?.blur();
}

// Ask the server to change our name. It answers if the name is allowed.
async function saveName(): Promise<void> {
  if (nameBusy) return;
  const self = selfId ? players.get(selfId) : undefined;
  const typed = settingsName.value;
  if (welcoming && self && typed.trim() === self.name) return closeSettingsPanel(); // kept the name
  nameBusy = true;
  showNameNote(null);
  renderSettings();
  let reply: { ok: true; name: string } | { ok: false; error: Term };
  try {
    reply = await socket.timeout(10_000).emitWithAck("rename", typed);
  } catch {
    reply = { ok: false, error: TERMS.noAnswer };
  }
  nameBusy = false;
  renderSettings();
  if (!reply.ok) return showNameNote(reply.error);
  settingsName.value = reply.name;
  if (welcoming) return closeSettingsPanel();
  showNameNote(null, true);
}

settingsButton.addEventListener("click", () => {
  if (settingsPanel.hidden) openSettingsPanel();
  else closeSettingsPanel();
  settingsButton.blur(); // so the walking keys move you again
});
settingsSheet.addEventListener("submit", (event) => {
  event.preventDefault(); // Enter in the name field: save it (no page reload)
  void saveName();
});
nameSave.addEventListener("click", () => void saveName());
settingsName.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSettingsPanel();
});
settingsName.addEventListener("input", () => showNameNote(null));
allSoundsSwitch.addEventListener("click", () => {
  soundSettings = { ...soundSettings, allSounds: !soundSettings.allSounds };
  localStorage.setItem(SETTINGS_STORAGE, writeSettings(soundSettings));
  applySoundSettings();
  renderSettings();
});
musicSwitch.addEventListener("click", () => {
  soundSettings = { ...soundSettings, music: !soundSettings.music };
  localStorage.setItem(SETTINGS_STORAGE, writeSettings(soundSettings));
  applySoundSettings();
  renderSettings();
});
settingsClose.addEventListener("click", closeSettingsPanel);
settingsPanel.addEventListener("click", (event) => {
  if (event.target === settingsPanel && !welcoming) closeSettingsPanel();
});

// ---------- Talking to the server ----------

// Your secret player key: the browser keeps it, so the server knows you next
// time and brings back your looks and place. The server makes it (in "init").
const PLAYER_KEY_STORAGE = "ternissa.playerKey";

// Every time we connect (also after a reconnect), send the key we have.
const socket = io(SERVER_URL, {
  auth: (send) => send({ key: localStorage.getItem(PLAYER_KEY_STORAGE) }),
});

// True after you opened the game in another tab (that tab plays now).
let replacedByOtherTab = false;

// ---------- Account panel ----------
//
// A guest plays a character saved only in this browser. "Create account"
// links that character to a username and password; "Log in" plays an
// account's character on this browser. The server checks everything.

let account: string | null = null; // your account's username (from "init"), or null for a guest
let accountBusy = false; // waiting for the server's answer

function renderAccountPanel(): void {
  showTerm(accountButton, accountButtonTerm(account));
  accountGuest.hidden = account !== null;
  accountMember.hidden = account === null;
  if (account) showTerm(accountStatus, loggedInTerm(account));
  for (const button of [accountCreate, accountLogin, accountLogout]) button.disabled = accountBusy;
}

function showAccountError(error: Term | null): void {
  accountError.hidden = error === null;
  if (error) showTerm(accountError, error);
}

function openAccountPanel(): void {
  held.clear(); // stop walking while typing
  showAccountError(null);
  renderAccountPanel();
  accountPanel.hidden = false;
  if (!account) accountUsername.focus();
}
function closeAccountPanel(): void {
  accountPanel.hidden = true;
  accountPassword.value = ""; // never keep a password around longer than needed
  (document.activeElement as HTMLElement | null)?.blur();
}

// Connect again, so the server loads the character of the key we now keep.
function reconnect(): void {
  socket.disconnect();
  socket.connect();
}

// Ask the server to create an account or log in. It always answers; if it
// does not within 10 seconds, we say so.
async function sendAccountRequest(event: "createAccount" | "logIn"): Promise<AccountReply | null> {
  if (accountBusy) return null;
  accountBusy = true;
  showAccountError(TERMS.pleaseWait);
  renderAccountPanel();
  try {
    return await socket
      .timeout(10_000)
      .emitWithAck(event, { username: accountUsername.value.trim(), password: accountPassword.value });
  } catch {
    return { ok: false, error: TERMS.noAnswer };
  } finally {
    accountBusy = false;
    renderAccountPanel();
  }
}

accountCreate.addEventListener("click", async () => {
  const reply = await sendAccountRequest("createAccount");
  if (!reply) return;
  if (!reply.ok) return showAccountError(reply.error);
  account = reply.username;
  accountPassword.value = "";
  showAccountError(null);
  renderAccountPanel();
});

accountLogin.addEventListener("click", async () => {
  const reply = await sendAccountRequest("logIn");
  if (!reply) return;
  if (!reply.ok || !reply.playerKey) return showAccountError(reply.ok ? TERMS.noAnswer : reply.error);
  localStorage.setItem(PLAYER_KEY_STORAGE, reply.playerKey);
  closeAccountPanel();
  reconnect();
});

// Log out: forget the key, so this browser starts a new guest. The account's
// character is safe: log in again to get it back.
accountLogout.addEventListener("click", () => {
  localStorage.removeItem(PLAYER_KEY_STORAGE);
  closeAccountPanel();
  reconnect();
});

accountButton.addEventListener("click", () => {
  if (accountPanel.hidden) openAccountPanel();
  else closeAccountPanel();
});
accountClose.addEventListener("click", closeAccountPanel);
accountPanel.addEventListener("click", (event) => {
  if (event.target === accountPanel) closeAccountPanel();
});
// Enter in a field must not send the form (which would reload the page).
accountSheet.addEventListener("submit", (event) => event.preventDefault());
// Esc in a field closes the panel.
accountSheet.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeAccountPanel();
});

// Can a pet stand here? (Only for looks; the same tiles people can walk on,
// but not where an NPC stands.)
function isOpenTile(tile: Position): boolean {
  const npcThere = npcs.some((npc) => npc.x === tile.x && npc.y === tile.y);
  return isOpenTileKind(map?.[tile.y]?.[tile.x]) && !npcThere;
}

// The owner changed: move their pet along (see petFollow.ts).
function updatePet(before: Player | undefined, player: Player, now: number): void {
  const pet = pets.get(player.id);
  const tile = petTileAfterOwnerUpdate(before, player, player.facing, pet?.tile, isOpenTile);
  const facing = pet ? directionTo(pet.tile, tile, pet.facing) : player.facing;
  // Pets may slide 2 tiles, so they can cut a corner to catch up.
  pets.set(player.id, { tile, facing, motion: moveTo(pet?.motion, tile.x, tile.y, now, 2) });
}

// A player arrived or changed: remember them, slide their drawing, move their pet.
function rememberPlayer(player: Player): void {
  const now = performance.now();
  const before = players.get(player.id);
  const oldMotion = motions.get(player.id);
  players.set(player.id, player);
  motions.set(player.id, moveTo(oldMotion, player.x, player.y, now));
  // A step: dust puffs up at the first one, and the pond ripples beside it.
  if (before && !player.asleep && (before.x !== player.x || before.y !== player.y)) {
    if (gentleness.dustPuffs && startsWalking(oldMotion, now)) puffs.push({ x: before.x + 0.5, y: before.y + 13 / 16, at: now });
    const pond = waterNextTo(player, (x, y) => map?.[y]?.[x] === WATER);
    if (pond && ripples.length < 30) ripples.push({ ...pond, at: now });
  }
  updatePet(before, player, now);
  if (player.id === selfId && !outfitPanel.hidden) renderOutfitPanel();
  if (player.id === selfId && !questsPanel.hidden) renderQuestsPanel();
  if (player.id === selfId && !shopPanel.hidden) renderShopPanel();
  if (player.id === selfId && !lessonPanel.hidden && !trailView.hidden) renderTrail();
  // We clicked the lesson board from far away: open the trail when we get there.
  if (player.id === selfId && openTrailWhenNear && isNearLessonBoard()) openLessonPanel();
  // And for an NPC we clicked: say hi when close enough.
  if (player.id === selfId && greetWhenNear && isWithin(player, greetWhenNear, TALK_RANGE)) sayHiTo(greetWhenNear);
  // The same for the disco machine.
  if (player.id === selfId && openSongsWhenNear && isNearJukebox()) openListenPanel();
  // And for a bed we right-clicked.
  if (player.id === selfId && openSleepWhenNear && isNextTo(player, openSleepWhenNear)) {
    if (isFreeBedAt(openSleepWhenNear)) openSleepPanel(openSleepWhenNear);
    else openSleepWhenNear = null;
  }
  if (player.id === selfId && !listenPanel.hidden && !songsView.hidden) renderSongList();
}

// When we connect, the server sends the map, the places, the outfits,
// colors and pets to choose from, the music, the NPCs, the quests, our id
// and everyone already playing.
socket.on("init", (data: InitData) => {
  map = data.map;
  // Each room gets its own floor and decorations (see tileArt.ts).
  const roomAt = (x: number, y: number) =>
    data.places.find((p) => x >= p.area.minX && x <= p.area.maxX && y >= p.area.minY && y <= p.area.maxY);
  const view = { tileAt: (x: number, y: number) => data.map[y]?.[x], roomAt };
  const width = data.map[0].length;
  const height = data.map.length;
  mapImage = mapPicture(width, height, view);
  windowsWithLight = litWindows(view, width, height);
  lights = lightsOf(view, width, height);
  darkMap = makeDarkMap(view, width, height);
  water = waterTiles(view, width, height);
  const gardenPlace = data.places.find((p) => p.kind === "garden");
  garden = gardenPlace ? gardenPlace.area : null;
  mapObjects = findMapObjects(view.tileAt, width, height);
  lessonBoards = [];
  jukeboxes = [];
  data.map.forEach((row, y) =>
    row.forEach((tile, x) => {
      if (tile === LESSON_BOARD) lessonBoards.push({ x, y });
      if (tile === JUKEBOX) jukeboxes.push({ x, y });
    }),
  );
  trail = data.lessons;
  daily = data.daily;
  openAll = data.openAll;
  places = data.places;
  outfits = data.outfits;
  colorList = data.colors;
  petList = data.pets;
  addonList = data.addons;
  shopItems = data.shop;
  songList = data.songs;
  npcs = data.npcs;
  questList = data.quests;
  music.setMusic(data.music);
  selfId = data.selfId;
  localStorage.setItem(PLAYER_KEY_STORAGE, data.playerKey);
  account = data.account;
  renderAccountPanel();
  players.clear();
  motions.clear();
  pets.clear();
  for (const player of data.players) rememberPlayer(player);
  message = null;
  if (data.isNew) openSettingsPanel(true); // a brand-new student: what's your name?
});

socket.on("playerJoined", (player: Player) => rememberPlayer(player));

// A student moved, turned, changed outfit, colors or pet, lost sleep points
// by a mistake or moved on in a quest: the server sends all of them.
socket.on("player", (player: Player) => rememberPlayer(player));

socket.on("playerLeft", (data: { id: string }) => {
  players.delete(data.id);
  motions.delete(data.id);
  pets.delete(data.id);
  balloons.forget(data.id);
});

socket.on("chat", (chat: ChatMessage) => hearChat(chat));

// The server started our lesson: here is the first question.
socket.on("lessonQuestion", (next: LessonQuestion) => {
  if (lessonPanel.hidden) return; // we closed the panel meanwhile
  showQuestion(next);
});

// The server checked our answer.
socket.on("lessonAnswer", (result: LessonAnswer) => {
  if (!question) return;
  // A story was read: go straight to its first question (nothing to check).
  if (question.kind === "read" && result.next) {
    showQuestion(result.next);
    return;
  }
  const starsBefore = question.stars;
  answered = result;
  renderLesson();
  // A mistake broke a star: shake the stars (restart the animation).
  if (lostStar(starsBefore, result.stars)) {
    lessonStars.classList.remove("shake");
    void lessonStars.offsetWidth; // makes the browser notice the class was removed
    lessonStars.classList.add("shake");
  }
});

// The server started our song: the lyrics with blanks.
socket.on("song", (data: SongSheet) => beginSong(data));

// The server checked the words of a line.
socket.on("songLine", (result: SongLineAnswer) => {
  if (!sheet || result.line !== lineIndex) return;
  lastCheck = result;
  knownWords.set(result.line, result.words);
  songScore = result.score;
  askLine = result.next;
  if (result.finished) songFinished = result.finished;
  songPhase = "checked";
  renderSong();
  songContinue.focus();
});

// No audio file: the server sent a whole line, and the voice reads it.
socket.on("songHeard", (data: { line: number; text: string }) => {
  if (!sheet) return;
  heardLines.set(data.line, data.text);
  if (waitingToHear === data.line) {
    waitingToHear = null;
    const index = data.line;
    speak(data.text, () => {
      if (sheet && songPhase === "playing" && lineIndex === index) afterLine(index);
    });
  }
});

socket.on("disconnect", () => {
  map = null;
  mapImage = null;
  mapObjects = [];
  lessonBoards = [];
  trail = null;
  daily = null;
  openAll = false;
  openTrailWhenNear = false;
  greetWhenNear = null;
  lastHi = null;
  places = [];
  npcs = [];
  questList = [];
  selfId = null;
  players.clear();
  motions.clear();
  pets.clear();
  balloons.clear();
  windowsWithLight = [];
  lights = [];
  darkMap = null;
  water = [];
  puffs = [];
  ripples = [];
  garden = null;
  clickMark = null;
  held.clear();
  closeOutfitPanel();
  closeQuestsPanel();
  closeShopPanel();
  closeLessonPanel();
  closeAccountPanel();
  closeListenPanel();
  closeSleepPanel();
  openSleepWhenNear = null;
  jukeboxes = [];
  songList = [];
  openSongsWhenNear = false;
  message = sleepingUntil !== null ? TERMS.sleeping : replacedByOtherTab ? TERMS.otherTab : TERMS.disconnected;
});

// You opened the game in another tab. The server disconnects this tab and it
// does not reconnect, so the two tabs do not keep taking over from each other.
socket.on("replaced", () => {
  replacedByOtherTab = true;
});

// ---------- Sleeping ----------
//
// Right-click a Dormitory bed you stand on or next to: "Do you want to
// sleep?". Sleeping logs you out; your character sleeps in the bed (others
// see "z Z z") and your sleep points fill up in 30 minutes. Wake up connects
// again. The server checks the bed and decides the sleep points.

let sleepBed: TilePosition | null = null; // the bed the sleep dialog is about
let openSleepWhenNear: TilePosition | null = null; // we right-clicked a bed far away and are walking there
let sleepingUntil: number | null = null; // while asleep: when we will be full (performance.now() time)
let sleepingFrom = 0; // our sleep points when we went to bed
let sleepingTimer: number | undefined;

function isSleeperAt(tile: TilePosition): boolean {
  return [...players.values()].some((p) => p.asleep && p.x === tile.x && p.y === tile.y);
}

function isFreeBedAt(tile: TilePosition): boolean {
  return !!map && isBedAt(map, tile) && !isSleeperAt(tile);
}

function openSleepPanel(bed: TilePosition): void {
  held.clear(); // stop walking
  openSleepWhenNear = null;
  sleepBed = bed;
  sleepPanel.hidden = false;
  sleepYes.focus();
}

function closeSleepPanel(): void {
  sleepPanel.hidden = true;
  sleepBed = null;
  (document.activeElement as HTMLElement | null)?.blur();
}

function goToSleep(): void {
  if (sleepBed) socket.emit("sleep", sleepBed);
  closeSleepPanel();
}

// The sleep points filling up, and the time until full.
function renderSleepingScreen(): void {
  if (sleepingUntil === null) return;
  const left = sleepingUntil - performance.now();
  const energy = energyWhileSleeping(sleepingFrom, left);
  sleepingFill.style.width = `${energy}%`;
  showTerm(sleepingEnergy, TERMS.sleepPoints, `: ${energy} / 100`);
  showTerm(sleepingFull, fullInTerm(left) ?? TERMS.rested);
}

function wakeUp(): void {
  if (sleepingUntil === null) return;
  sleepingUntil = null;
  window.clearInterval(sleepingTimer);
  sleepingScreen.hidden = true;
  socket.connect(); // the server wakes us up in our bed
}

// The server put us to bed: we leave the game and show the sleeping screen.
socket.on("sleeping", (data: { sleep: number; fullIn: number }) => {
  sleepingFrom = data.sleep;
  sleepingUntil = performance.now() + data.fullIn;
  socket.disconnect();
  sleepingScreen.hidden = false;
  renderSleepingScreen();
  window.clearInterval(sleepingTimer);
  sleepingTimer = window.setInterval(renderSleepingScreen, 1000);
  sleepingWake.focus();
});

sleepYes.addEventListener("click", goToSleep);
sleepNo.addEventListener("click", closeSleepPanel);
sleepPanel.addEventListener("click", (event) => {
  if (event.target === sleepPanel) closeSleepPanel();
});
sleepingWake.addEventListener("click", wakeUp);

// ---------- Mouse ----------

// Which map tile is under the mouse? (Screen position plus the camera.)
function tileAt(event: MouseEvent): Position {
  const rect = canvas.getBoundingClientRect();
  return {
    x: Math.floor((event.clientX - rect.left + camera.x) / TILE_SIZE),
    y: Math.floor((event.clientY - rect.top + camera.y) / TILE_SIZE),
  };
}

function isSelfAt(tile: Position): boolean {
  const self = selfId ? players.get(selfId) : undefined;
  return self !== undefined && self.x === tile.x && self.y === tile.y;
}

function isLessonBoardAt(tile: Position): boolean {
  return lessonBoards.some((b) => b.x === tile.x && b.y === tile.y);
}

function isJukeboxAt(tile: Position): boolean {
  return jukeboxes.some((m) => m.x === tile.x && m.y === tile.y);
}

// Clicking a tile asks the server to walk you there. The server checks the
// tile and finds the way around walls and furniture.
// Clicking the lesson board opens your trail (after walking up to it).
// Ctrl + click on yourself opens the outfit panel.
canvas.addEventListener("click", (event) => {
  if (!map || !selfId) return;
  const tile = tileAt(event);
  if (tile.x < 0 || tile.y < 0 || tile.y >= map.length || tile.x >= map[0].length) return;
  if ((event.ctrlKey || event.metaKey) && isSelfAt(tile)) {
    openOutfitPanel();
    return;
  }
  if (isLessonBoardAt(tile) && isNearLessonBoard()) {
    openLessonPanel();
    return;
  }
  if (isJukeboxAt(tile) && isNearJukebox()) {
    openListenPanel();
    return;
  }
  // Clicking an NPC says hi (after walking up to them when far).
  const npc = npcAt(npcs, tile);
  const self = players.get(selfId);
  if (npc && self) {
    const action = greetAction(self, npc, TALK_RANGE, lastHi, performance.now());
    if (action === "sayHi") sayHiTo(npc);
    if (action !== "walk") return;
  }
  greetWhenNear = npc ?? null;
  openTrailWhenNear = isLessonBoardAt(tile);
  openSongsWhenNear = isJukeboxAt(tile);
  openSleepWhenNear = null;
  socket.emit("walkTo", tile);
  clickMark = { tile, at: performance.now() };
});

// Right-clicking a free bed asks if you want to sleep (after walking up to
// it). The browser's own right-click menu never shows on the map. On a Mac,
// Ctrl + click arrives here as a right-click: on yourself it opens the outfit panel.
canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  const tile = tileAt(event);
  if (event.ctrlKey && isSelfAt(tile)) {
    openOutfitPanel();
    return;
  }
  const self = selfId ? players.get(selfId) : undefined;
  if (!self || !isFreeBedAt(tile)) return;
  if (isNextTo(self, tile)) {
    openSleepPanel(tile);
    return;
  }
  openTrailWhenNear = false;
  openSongsWhenNear = false;
  greetWhenNear = null;
  openSleepWhenNear = tile;
  socket.emit("walkTo", tile);
  clickMark = { tile, at: performance.now() };
});

// Show a hand cursor over things you can click (yourself: Ctrl + click).
canvas.addEventListener("mousemove", (event) => {
  const tile = tileAt(event);
  canvas.style.cursor =
    isSelfAt(tile) || isLessonBoardAt(tile) || isJukeboxAt(tile) || isFreeBedAt(tile) || npcAt(npcs, tile)
      ? "pointer" : "default";
});

// ---------- Keyboard ----------

// Enter in the chat field sends the message (the server decides if it is
// allowed) and leaves the chat, so the walking keys move your student again.
// Enter in an empty field just leaves the chat.
chatForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the browser from reloading the page
  const text = chatInput.value.trim();
  if (text) socket.emit("chat", text);
  chatInput.value = "";
  chatInput.blur();
});

// Esc leaves the chat field, so the walking keys move your student again.
chatInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") chatInput.blur();
});
// Typing in the chat stops any walking.
chatInput.addEventListener("focus", () => held.clear());

window.addEventListener("keydown", (event) => {
  // While typing (a chat message, a username or a password), keys belong to the field.
  if (document.activeElement instanceof HTMLInputElement) return;

  // Asleep: Enter wakes you up; nothing else works.
  if (sleepingUntil !== null) {
    if (event.key === "Enter") {
      event.preventDefault();
      wakeUp();
    }
    return;
  }

  // Esc closes the outfit, quest, shop, lesson, account and listening panels.
  if (event.key === "Escape" && isPanelOpen()) {
    closeOutfitPanel();
    closeQuestsPanel();
    closeShopPanel();
    closeLessonPanel();
    closeAccountPanel();
    closeSettingsPanel();
    closeListenPanel();
    closeSleepPanel();
    return;
  }

  // In the Listening Room: Space marks a line (timing helper), Enter continues.
  if (!listenPanel.hidden) {
    if (event.key === " " && timingMarks) {
      event.preventDefault();
      markTiming();
    } else if (event.key === "Enter" && songPhase === "checked" && !songView.hidden) {
      event.preventDefault();
      continueSong();
    } else if (event.key === "Enter" && (!songFinishView.hidden || !songTiredView.hidden)) {
      event.preventDefault();
      openListenPanel();
    }
    return;
  }

  // The sleep dialog: Enter means Sleep.
  if (!sleepPanel.hidden) {
    if (event.key === "Enter") {
      event.preventDefault();
      goToSleep();
    }
    return;
  }

  // In a lesson: keys 1 to 9 pick an answer (or tap a word tile), Backspace
  // takes the last word back, Enter checks the sentence or continues.
  if (!lessonPanel.hidden) {
    const building = !lessonView.hidden && question?.kind === "build";
    if (!lessonView.hidden && /^[1-9]$/.test(event.key)) {
      if (building) tapTile(Number(event.key) - 1);
      else pickOption(Number(event.key) - 1);
    }
    if (building && event.key === "Backspace" && picked.length > 0) {
      event.preventDefault();
      tapTile(picked[picked.length - 1]);
    }
    if (event.key === "Enter" && building && !answered) {
      event.preventDefault();
      checkSentence();
    } else if (event.key === "Enter" && !lessonView.hidden && question?.kind === "read" && !answered) {
      event.preventDefault();
      pickOption(0); // "I read it"
    } else if (event.key === "Enter" && !lessonView.hidden && answered) {
      event.preventDefault();
      continueLesson();
    } else if (event.key === "Enter" && !finishView.hidden) {
      event.preventDefault();
      backToTrail();
    } else if (event.key === "Enter" && !tiredView.hidden) {
      event.preventDefault();
      closeLessonPanel();
    }
    return;
  }

  // Enter jumps into the chat field.
  if (event.key === "Enter") {
    event.preventDefault();
    chatInput.focus();
    return;
  }

  if (event.ctrlKey || event.altKey || event.metaKey) return; // leave shortcuts like Ctrl+S alone
  const direction = directionForKey(event.key);
  if (!direction) return;
  event.preventDefault(); // stop arrow keys from scrolling the page
  if (event.repeat) return; // the key is still held: the walking loop takes care of it
  openTrailWhenNear = false; // walking somewhere else
  openSleepWhenNear = null;
  greetWhenNear = null;
  held.press(direction);
  tryStep(performance.now()); // a quick tap still takes one step
});

window.addEventListener("keyup", (event) => {
  const direction = directionForKey(event.key);
  if (direction) held.release(direction);
});

// Leaving the window (for example Alt+Tab) lets go of every key, so you do
// not keep walking when the key is released somewhere else.
window.addEventListener("blur", () => held.clear());
