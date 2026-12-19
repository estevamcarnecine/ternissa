// The entry point: connects to the server, draws what the server says,
// and sends the student's requests: WASD or arrow keys to walk (hold to keep
// walking), a click on a tile to walk there, chat messages (also to talk to
// NPCs; everything said pops up as a speech balloon at the speaker's mouth),
// and outfit, color and pet changes (right-click yourself).
// The client never decides anything itself.

import { io } from "socket.io-client";
import { TERMS, showTerm, type Term } from "./terms";
import { MusicPlayer, type MusicInfo } from "./music";
import { characterSprite, mapPicture, petSprite, shelfSprite, treeSprite } from "./sprites";
import { frameAt, moveTo, positionAt, type Motion } from "./motion";
import { directionTo, petTileAfterOwnerUpdate } from "./petFollow";
import { isKnownPet, type Facing, type PartColors } from "./spriteData";
import { HeldDirections, directionForKey, nextStepTime, type Direction } from "./input";
import { SHELF, SHELF_HEIGHT, TREE, isOpenTileKind, shelfVariant } from "./tileArt";
import { questNextStep, questStatus, type QuestInfo, type QuestProgress } from "./questList";
import { Balloons, wrapText, type ShownBalloon, type Speech } from "./balloons";
import { dustMotes, litWindows, petals, sparkles, waterTiles } from "./ambient";
import { TREE_HEIGHT } from "./tileData";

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
  facing: Direction;
  x: number;
  y: number;
  sleep: number; // sleep points: at 0 the student falls asleep
  maxSleep: number;
  quests: QuestProgress;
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
  selfId: string;
  playerKey: string;
  players: Player[];
}

// ---------- Settings ----------

const SERVER_URL = "http://localhost:3000";
const TILE_SIZE = 64; // pixels per tile on screen: the 16-pixel art drawn 4 times bigger
const PIXEL = TILE_SIZE / 16; // one art pixel on screen
const TALK_RANGE = 3; // the same as on the server (server/src/npcs.ts)
const TIRED_AT = 30; // a sleep bar shows over students with this many sleep points or fewer

const COLORS = {
  background: "#22301f", // around the map, when the window is bigger than the university
  shadow: "rgba(40, 24, 10, 0.28)",
  balloonShadow: "rgba(60, 30, 10, 0.22)",
  noteBubble: "#e9f1ff",
  noteEdge: "#5872a8",
  dust: "#fff4d6",
  sparkle: "#ffffff",
  evening: "rgba(255, 168, 92, 0.32)", // a warm golden-hour light over everything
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

const FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif";


const stage = document.getElementById("stage") as HTMLDivElement;
const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const sleepText = document.getElementById("sleep-text") as HTMLDivElement;
const sleepFill = document.getElementById("sleep-fill") as HTMLDivElement;
const chatForm = document.getElementById("chat-form") as HTMLFormElement;
const chatInput = document.getElementById("chat-input") as HTMLInputElement;
const outfitPanel = document.getElementById("outfit-panel") as HTMLDivElement;
const outfitTitle = document.getElementById("outfit-title") as HTMLDivElement;
const outfitOptions = document.getElementById("outfit-options") as HTMLDivElement;
const colorRows = document.getElementById("color-rows") as HTMLDivElement;
const petOptions = document.getElementById("pet-options") as HTMLDivElement;
const outfitClose = document.getElementById("outfit-close") as HTMLButtonElement;
const musicButton = document.getElementById("music-button") as HTMLButtonElement;
const questsButton = document.getElementById("quests-button") as HTMLButtonElement;
const questsPanel = document.getElementById("quests-panel") as HTMLDivElement;
const questsRows = document.getElementById("quests-rows") as HTMLDivElement;
const questsClose = document.getElementById("quests-close") as HTMLButtonElement;
showTerm(document.getElementById("chat-hint") as HTMLDivElement, TERMS.chatHint);
// The typing field's hint, in English and Portuguese on one line.
(document.getElementById("chat-input") as HTMLInputElement).placeholder =
  `${TERMS.chatPlaceholder.en} · ${TERMS.chatPlaceholder.pt}`;
showTerm(outfitTitle, TERMS.chooseOutfit);
showTerm(document.getElementById("outfit-section") as HTMLDivElement, TERMS.outfit);
showTerm(document.getElementById("colors-section") as HTMLDivElement, TERMS.colors);
showTerm(document.getElementById("pet-section") as HTMLDivElement, TERMS.pet);
showTerm(outfitClose, TERMS.close);
showTerm(musicButton, TERMS.sound);
showTerm(questsButton, TERMS.quests);
showTerm(document.getElementById("quests-title") as HTMLDivElement, TERMS.quests);
showTerm(questsClose, TERMS.close);

// The map fills the space it has: the canvas takes the size of its box,
// so it grows and shrinks with the window.
function fitCanvas(): void {
  canvas.width = stage.clientWidth;
  canvas.height = stage.clientHeight;
}
fitCanvas();
window.addEventListener("resize", fitCanvas);

// ---------- What we know (everything comes from the server) ----------

let map: TileMap | null = null;
let mapImage: HTMLCanvasElement | null = null; // the whole map, drawn once (see tileArt.ts)
let trees: Position[] = [];
let shelves: Position[] = []; // tall bookshelves, drawn like trees so you can stand behind them
// For the small moving touches (see ambient.ts).
let windowsWithLight: Position[] = [];
let water: Position[] = [];
let garden: Area | null = null;
const PETALS = 14;
// What everyone is saying right now (see balloons.ts).
const balloons = new Balloons();
let places: Place[] = [];
let outfits: Outfit[] = [];
let colorList: ColorChoice[] = [];
let petList: PetChoice[] = [];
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
    if (mapSize <= screenSize) return Math.round((mapSize - screenSize) / 2);
    const want = center * TILE_SIZE + TILE_SIZE / 2 - screenSize / 2;
    return Math.round(Math.min(mapSize - screenSize, Math.max(0, want))); // whole pixels keep the art sharp
  };
  camera.x = follow(pos.x, map[0].length * TILE_SIZE, canvas.width);
  camera.y = follow(pos.y, map.length * TILE_SIZE, canvas.height);
}

// Where a map tile (a fraction while sliding) appears on the screen, in pixels.
function screenX(tileX: number): number {
  return Math.round(tileX * TILE_SIZE - camera.x);
}
function screenY(tileY: number): number {
  return Math.round(tileY * TILE_SIZE - camera.y);
}

// ---------- Drawing helpers ----------

function roundedBox(x: number, y: number, width: number, height: number, radius: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

// Text with a soft dark shadow, so it is readable on any tile.
function shadowText(text: string, x: number, y: number, color: string): void {
  ctx.fillStyle = COLORS.textShadow;
  ctx.fillText(text, x + 1, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// A wooden sign: English on top, the Portuguese right below.
function drawSign(term: Term, centerX: number, centerY: number): void {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 17px ${FONT}`;
  const enWidth = ctx.measureText(term.en).width;
  ctx.font = `15px ${FONT}`;
  const ptWidth = ctx.measureText(term.pt).width;

  const width = Math.max(enWidth, ptWidth) + 24;
  const height = 48;
  ctx.fillStyle = COLORS.signEdge;
  roundedBox(centerX - width / 2 - 3, centerY - height / 2 - 3, width + 6, height + 6, 10);
  ctx.fillStyle = COLORS.signBoard;
  roundedBox(centerX - width / 2, centerY - height / 2, width, height, 8);

  ctx.font = `700 17px ${FONT}`;
  ctx.fillStyle = COLORS.signText;
  ctx.fillText(term.en, centerX, centerY - 9);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = COLORS.translation;
  ctx.fillText(term.pt, centerX, centerY + 11);
  ctx.textBaseline = "alphabetic";
}

// A speech bubble with English and the Portuguese below, pointing down at `bottomY`.
function drawBubble(term: Term, centerX: number, bottomY: number): void {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 15px ${FONT}`;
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

  ctx.font = `700 15px ${FONT}`;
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
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 26px ${FONT}`;
  ctx.fillStyle = COLORS.signText;
  ctx.fillText(term.en, canvas.width / 2, canvas.height / 2 - 16);
  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = COLORS.translation;
  ctx.fillText(term.pt, canvas.width / 2, canvas.height / 2 + 16);
  ctx.textBaseline = "alphabetic";
}

// ---------- The university ----------

// A tree is taller than its tile: the leaves reach up over the tile above.
function drawTree(tree: Position): void {
  const height = TREE_HEIGHT * PIXEL;
  ctx.drawImage(treeSprite(), screenX(tree.x), screenY(tree.y) + TILE_SIZE - height, TILE_SIZE, height);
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

// A bookshelf is taller than its tile too.
function drawShelf(shelf: Position): void {
  const height = SHELF_HEIGHT * PIXEL;
  const sprite = shelfSprite(shelfVariant(shelf.x, shelf.y));
  ctx.drawImage(sprite, screenX(shelf.x), screenY(shelf.y) + TILE_SIZE - height, TILE_SIZE, height);
}

// Darker edges around the screen, so the middle feels softly lit.
let vignette: { width: number; height: number; gradient: CanvasGradient } | null = null;
function drawVignette(): void {
  if (!vignette || vignette.width !== canvas.width || vignette.height !== canvas.height) {
    const { width, height } = canvas;
    const gradient = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.35, width / 2, height / 2, Math.hypot(width, height) / 2);
    gradient.addColorStop(0, "rgba(30, 18, 8, 0)");
    gradient.addColorStop(1, "rgba(30, 18, 8, 0.32)");
    vignette = { width, height, gradient };
  }
  ctx.fillStyle = vignette.gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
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
function drawShadow(centerX: number, bottomY: number): void {
  ctx.fillStyle = COLORS.shadow;
  ctx.beginPath();
  ctx.ellipse(centerX + PIXEL, bottomY, 19, 6, 0, 0, Math.PI * 2);
  ctx.fill();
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

// A pet: small, with a little shadow. It hops while walking.
function drawPet(petId: string, facing: Facing, motion: Motion, now: number): void {
  const pos = positionAt(motion, now);
  const left = screenX(pos.x);
  const hop = frameAt(motion, now) === "stand" ? 0 : PIXEL;
  const top = screenY(pos.y) - PIXEL * 2;
  ctx.fillStyle = COLORS.shadow;
  ctx.beginPath();
  ctx.ellipse(left + TILE_SIZE / 2 + PIXEL, top + PIXEL * 15, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(petSprite(petId, facing), left, top - hop, TILE_SIZE, TILE_SIZE);
}

function drawPlayer(player: Player, motion: Motion, now: number): void {
  const pos = positionAt(motion, now);
  const left = screenX(pos.x);
  const top = screenY(pos.y) - PIXEL * 2; // a little up, so the feet touch the tile's bottom
  drawShadow(left + TILE_SIZE / 2, top + PIXEL * 15);
  const sprite = characterSprite(player.outfit, partColors(player), player.facing, frameAt(motion, now));
  ctx.drawImage(sprite, left, top, TILE_SIZE, TILE_SIZE);
}

function drawNpc(npc: Npc): void {
  const left = screenX(npc.x);
  const top = screenY(npc.y) - PIXEL * 2;
  drawShadow(left + TILE_SIZE / 2, top + PIXEL * 15);
  ctx.drawImage(characterSprite(npc.outfit, partColors(npc), npc.facing, "stand"), left, top, TILE_SIZE, TILE_SIZE);
}

// The name (and, when tired, the sleep bar) above a character. Drawn after everyone and
// every pet, so nothing ever covers a name.
function drawPlayerLabel(player: Player, motion: Motion, now: number): void {
  const pos = positionAt(motion, now);
  const top = screenY(pos.y) - PIXEL * 2;
  const centerX = screenX(pos.x) + TILE_SIZE / 2;

  // Name above the head. Yours is golden.
  ctx.font = `700 16px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const color = player.id === selfId ? COLORS.selfName : COLORS.text;
  shadowText(player.name, centerX, top - 10, color);

  // The sleep bar shows only when the student is tired, to keep the screen clean.
  if (player.sleep <= TIRED_AT) drawSleepBar(centerX, top - 4, player.sleep, player.maxSleep);
}

// An NPC's name, in English with the Portuguese below. When you stand
// close, a bubble tells you how to start talking.
function drawNpcLabel(npc: Npc): void {
  const top = screenY(npc.y) - PIXEL * 2;
  const centerX = screenX(npc.x) + TILE_SIZE / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 16px ${FONT}`;
  shadowText(npc.name.en, centerX, top - 26, COLORS.text);
  ctx.font = `14px ${FONT}`;
  shadowText(npc.name.pt, centerX, top - 9, COLORS.translation);

  const self = selfId ? players.get(selfId) : undefined;
  const near = self && Math.max(Math.abs(self.x - npc.x), Math.abs(self.y - npc.y)) <= TALK_RANGE;
  if (near && !balloons.current(npc.id, performance.now())) drawBubble(TERMS.sayHi, centerX, top - 46);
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
  const onRight = rightStart + width <= canvas.width - 6;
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
  const top = screenY(tileY) - PIXEL * 2;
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
      { text: npc.name.en, font: `700 16px ${FONT}` },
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
    const half = labelHalfWidth([{ text: player.name, font: `700 16px ${FONT}` }]);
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

// Dust in the window light, and petals over the garden.
function drawFloatingThings(now: number): void {
  for (const mote of dustMotes(windowsWithLight, now)) dot(mote.x, mote.y, COLORS.dust, mote.alpha);
  if (garden) {
    for (const petal of petals(garden, PETALS, now)) {
      dot(petal.x, petal.y, petal.color, petal.alpha);
      dot(petal.x + 1 / 16, petal.y + 1 / 16, petal.color, petal.alpha * 0.7);
    }
  }
}

// A soft warm light over the world, like the end of a sunny afternoon.
function drawEveningLight(): void {
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = COLORS.evening;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "source-over";
}

// ---------- One picture of the game ----------

let lastSleepText = "";

function draw(now: number): void {
  if (!map || !mapImage || message) {
    drawMessage(message ?? TERMS.connecting);
    return;
  }
  ctx.imageSmoothingEnabled = false; // keep the pixel art sharp
  updateCamera(now);

  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // The university: one big picture, made once when we joined.
  ctx.drawImage(mapImage, -camera.x, -camera.y, mapImage.width * PIXEL, mapImage.height * PIXEL);
  drawClickMark(now);
  drawSparkles(now);

  // Students, pets, NPCs and trees, back to front: whoever is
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
    if (pet && isKnownPet(player.pet)) {
      const petY = positionAt(pet.motion, now).y - 0.01;
      things.push({ y: petY, draw: () => drawPet(player.pet, pet.facing, pet.motion, now) });
    }
  }
  for (const npc of npcs) things.push({ y: npc.y, draw: () => drawNpc(npc) });
  for (const tree of trees) things.push({ y: tree.y, draw: () => drawTree(tree) });
  for (const shelf of shelves) things.push({ y: shelf.y, draw: () => drawShelf(shelf) });
  things.sort((a, b) => a.y - b.y).forEach((thing) => thing.draw());
  drawFloatingThings(now);
  drawEveningLight();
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

  // Speech balloons on top of everything, so you can always read them.
  drawAllBalloons(now);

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

// A canvas showing a 16 x 16 sprite (CSS makes it bigger, staying sharp).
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

  // Outfit shapes, each previewed in your own colors.
  outfitOptions.replaceChildren(
    ...outfits.map((outfit) =>
      card(
        spriteCanvas(characterSprite(outfit.id, colors, "down", "stand")),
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

  // Pets, plus "None".
  petOptions.replaceChildren(
    ...petList.map((pet) =>
      card(spriteCanvas(petSprite(pet.id, "down")), pet.name, self.pet === pet.id, () =>
        socket.emit("pet", pet.id),
      ),
    ),
    card(null, TERMS.noPet, self.pet === "none", () => socket.emit("pet", "none")),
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
  return !outfitPanel.hidden || !questsPanel.hidden;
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

// ---------- Music ----------

// The song everyone hears (the server sends which one and which second, in "init").
// Browsers only allow sound after a key press or click, so it starts then.
const music = new MusicPlayer();
window.addEventListener("keydown", () => music.start());
window.addEventListener("pointerdown", () => music.start());

// The Sound button turns the music (and later the sounds) off and back on.
musicButton.addEventListener("click", () => {
  const on = music.toggleMuted();
  musicButton.setAttribute("aria-pressed", String(on));
  musicButton.blur(); // so the walking keys move you again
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
  players.set(player.id, player);
  motions.set(player.id, moveTo(motions.get(player.id), player.x, player.y, now));
  updatePet(before, player, now);
  if (player.id === selfId && !outfitPanel.hidden) renderOutfitPanel();
  if (player.id === selfId && !questsPanel.hidden) renderQuestsPanel();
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
  water = waterTiles(view, width, height);
  const gardenPlace = data.places.find((p) => p.kind === "garden");
  garden = gardenPlace ? gardenPlace.area : null;
  trees = [];
  shelves = [];
  data.map.forEach((row, y) =>
    row.forEach((tile, x) => {
      if (tile === TREE) trees.push({ x, y });
      if (tile === SHELF) shelves.push({ x, y });
    }),
  );
  places = data.places;
  outfits = data.outfits;
  colorList = data.colors;
  petList = data.pets;
  npcs = data.npcs;
  questList = data.quests;
  music.setMusic(data.music);
  selfId = data.selfId;
  localStorage.setItem(PLAYER_KEY_STORAGE, data.playerKey);
  players.clear();
  motions.clear();
  pets.clear();
  for (const player of data.players) rememberPlayer(player);
  message = null;
});

socket.on("playerJoined", (player: Player) => rememberPlayer(player));

// A student moved, turned, changed outfit, colors or pet, got tired, rested,
// fell asleep or moved on in a quest: the server sends all of them.
socket.on("player", (player: Player) => rememberPlayer(player));

socket.on("playerLeft", (data: { id: string }) => {
  players.delete(data.id);
  motions.delete(data.id);
  pets.delete(data.id);
  balloons.forget(data.id);
});

socket.on("chat", (chat: ChatMessage) => hearChat(chat));

socket.on("disconnect", () => {
  map = null;
  mapImage = null;
  trees = [];
  shelves = [];
  places = [];
  npcs = [];
  questList = [];
  selfId = null;
  players.clear();
  motions.clear();
  pets.clear();
  balloons.clear();
  windowsWithLight = [];
  water = [];
  garden = null;
  clickMark = null;
  held.clear();
  closeOutfitPanel();
  closeQuestsPanel();
  message = replacedByOtherTab ? TERMS.otherTab : TERMS.disconnected;
});

// You opened the game in another tab. The server disconnects this tab and it
// does not reconnect, so the two tabs do not keep taking over from each other.
socket.on("replaced", () => {
  replacedByOtherTab = true;
});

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

// Clicking a tile asks the server to walk you there. The server checks the
// tile and finds the way around walls and furniture.
canvas.addEventListener("click", (event) => {
  if (!map || !selfId) return;
  const tile = tileAt(event);
  if (tile.x < 0 || tile.y < 0 || tile.y >= map.length || tile.x >= map[0].length) return;
  socket.emit("walkTo", tile);
  clickMark = { tile, at: performance.now() };
});

// Right-clicking yourself opens the outfit panel. The browser's own
// right-click menu never shows on the map.
canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  if (isSelfAt(tileAt(event))) openOutfitPanel();
});

// Show a hand cursor over yourself, so you know you can right-click.
canvas.addEventListener("mousemove", (event) => {
  canvas.style.cursor = isSelfAt(tileAt(event)) ? "pointer" : "default";
});

// ---------- Keyboard ----------

// Enter in the chat field sends the message. The server decides if it is allowed.
chatForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the browser from reloading the page
  const text = chatInput.value.trim();
  if (text) socket.emit("chat", text);
  chatInput.value = "";
});

// Esc leaves the chat field, so the walking keys move your student again.
chatInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") chatInput.blur();
});
// Typing in the chat stops any walking.
chatInput.addEventListener("focus", () => held.clear());

window.addEventListener("keydown", (event) => {
  // While typing a chat message, keys belong to the chat field.
  if (document.activeElement === chatInput) return;

  // Esc closes the outfit and quest panels.
  if (event.key === "Escape" && isPanelOpen()) {
    closeOutfitPanel();
    closeQuestsPanel();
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
