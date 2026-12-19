// The entry point: connects to the server, draws what the server says,
// and sends the player's requests: arrow keys to move, a click on a creature
// to attack, chat messages, and outfit, color and pet changes. The client never decides
// anything itself.

import { io } from "socket.io-client";
import { TERMS, showTerm, type Term } from "./terms";
import { createMusicPlayer } from "./music";
import { characterSprite, mosslingSprite, petSprite } from "./sprites";
import { frameAt, moveTo, positionAt, type Motion } from "./motion";
import { directionTo, petTileAfterOwnerUpdate } from "./petFollow";
import { isKnownPet, type Facing, type PartColors } from "./spriteData";

// ---------- The shapes the server sends ----------

type TileMap = number[][];
type Direction = "up" | "down" | "left" | "right";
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
  kind: "depot" | "bank" | "postOffice" | "house" | "huntingZone";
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
  health: number;
  maxHealth: number;
}
interface ChatMessage {
  name: string;
  text: string;
}
interface Monster {
  id: string;
  name: string;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  alive: boolean;
}
interface InitData {
  map: TileMap;
  places: Place[];
  outfits: Outfit[];
  colors: ColorChoice[];
  pets: PetChoice[];
  music: string;
  protectionZone: Area;
  selfId: string;
  players: Player[];
  monster: Monster;
}

// Tile numbers, the same as on the server (server/src/map.ts).
const GRASS = 0;
const WALL = 1;
const FLOOR = 2;
const ROAD = 3;
const ROOF = 4;
const FENCE = 5;
const TREE = 6;

// ---------- Settings ----------

const SERVER_URL = "http://localhost:3000";
const TILE_SIZE = 48; // pixels per tile: a 16-pixel sprite drawn 3 times bigger
const PIXEL = TILE_SIZE / 16; // one sprite pixel on screen
const VIEW_WIDTH = 17; // how many tiles the camera shows across...
const VIEW_HEIGHT = 11; // ...and down

// A soft, flat palette.
const COLORS = {
  background: "#14161c",
  grass: "#86c66f",
  grassTuft: "#73b35d",
  road: "#e8d6a8",
  roadStone: "#d8c290",
  wall: "#5a6175",
  wallTop: "#727a90",
  wallLine: "#4a5063",
  floor: "#c99d6c", // wooden floor inside buildings
  floorLine: "#b88b5b",
  zoneFloor: "#f1e3bd", // light floor: the depot, our protection zone
  zoneFloorLine: "#e2d1a3",
  roof: "#d9694f",
  roofLine: "#c0563f",
  roofLight: "#e47f64",
  door: "#6b4329",
  fence: "#a8763f",
  fenceDark: "#8a5f31",
  treeTrunk: "#7a5232",
  treeTop: "#3f9a55",
  treeLight: "#5cb86b",
  shadow: "rgba(0, 0, 0, 0.18)",
  text: "#ffffff",
  textShadow: "rgba(0, 0, 0, 0.55)",
  selfName: "#ffd966", // your own name, so you can find yourself
  translation: "#ffd966", // Portuguese text, under the English
  signBackground: "rgba(24, 28, 38, 0.8)",
  healthBack: "rgba(20, 20, 26, 0.75)",
  healthFull: "#5fd16a",
  healthLow: "#e45b4f",
};

const FONT = "system-ui, -apple-system, 'Segoe UI', sans-serif";

// Which arrow key means which direction.
const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const MAX_CHAT_LINES = 50; // older lines are removed so the page stays fast

const canvas = document.getElementById("game") as HTMLCanvasElement;
canvas.width = VIEW_WIDTH * TILE_SIZE;
canvas.height = VIEW_HEIGHT * TILE_SIZE;
const ctx = canvas.getContext("2d")!;
const hpBox = document.getElementById("hp") as HTMLDivElement;
const chatLog = document.getElementById("chat-log") as HTMLDivElement;
const chatForm = document.getElementById("chat-form") as HTMLFormElement;
const chatInput = document.getElementById("chat-input") as HTMLInputElement;
const outfitButton = document.getElementById("outfit-button") as HTMLButtonElement;
const outfitPanel = document.getElementById("outfit-panel") as HTMLDivElement;
const outfitTitle = document.getElementById("outfit-title") as HTMLDivElement;
const outfitOptions = document.getElementById("outfit-options") as HTMLDivElement;
const colorRows = document.getElementById("color-rows") as HTMLDivElement;
const petOptions = document.getElementById("pet-options") as HTMLDivElement;
const outfitClose = document.getElementById("outfit-close") as HTMLButtonElement;
showTerm(document.getElementById("chat-hint") as HTMLDivElement, TERMS.chatHint);
showTerm(outfitButton, TERMS.outfit);
showTerm(outfitTitle, TERMS.chooseOutfit);
showTerm(document.getElementById("outfit-section") as HTMLDivElement, TERMS.outfit);
showTerm(document.getElementById("colors-section") as HTMLDivElement, TERMS.colors);
showTerm(document.getElementById("pet-section") as HTMLDivElement, TERMS.pet);
showTerm(outfitClose, TERMS.close);
const musicButton = document.getElementById("music-button") as HTMLButtonElement;
showTerm(musicButton, TERMS.music);

// ---------- What we know (everything comes from the server) ----------

let map: TileMap | null = null;
let places: Place[] = [];
let outfits: Outfit[] = [];
let colorList: ColorChoice[] = [];
let petList: PetChoice[] = [];
let zone: Area | null = null;
let selfId: string | null = null;
const players = new Map<string, Player>(); // id -> player
let monster: Monster | null = null;
let message: Term | null = TERMS.connecting; // shown instead of the map while not playing

// Only for drawing: where each character is sliding to (see motion.ts).
const motions = new Map<string, Motion>(); // player id -> motion
// Each player's pet: the tile it stands on, where it looks, and its sliding.
const pets = new Map<string, { tile: Position; facing: Facing; motion: Motion }>(); // owner id -> pet
let monsterMotion: Motion | undefined;

// The camera: the top-left corner of the screen, in map pixels.
const camera = { x: 0, y: 0 };

function isInArea(area: Area, x: number, y: number): boolean {
  return x >= area.minX && x <= area.maxX && y >= area.minY && y <= area.maxY;
}

// The same tile always gets the same "random" number, so grass tufts and
// stones stay in place instead of flickering.
function tileNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function isWall(mapX: number, mapY: number): boolean {
  return map !== null && map[mapY]?.[mapX] === WALL;
}

// Keep our own character in the middle of the screen, but never show
// anything past the edge of the map.
function updateCamera(now: number): void {
  const motion = selfId ? motions.get(selfId) : undefined;
  if (!map || !motion) return;
  const pos = positionAt(motion, now);
  const maxX = Math.max(0, map[0].length * TILE_SIZE - canvas.width);
  const maxY = Math.max(0, map.length * TILE_SIZE - canvas.height);
  const wantX = pos.x * TILE_SIZE + TILE_SIZE / 2 - canvas.width / 2;
  const wantY = pos.y * TILE_SIZE + TILE_SIZE / 2 - canvas.height / 2;
  // Whole pixels only, so the pixel art stays sharp.
  camera.x = Math.round(Math.min(maxX, Math.max(0, wantX)));
  camera.y = Math.round(Math.min(maxY, Math.max(0, wantY)));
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
  ctx.fillText(text, x + 1, y + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// A sign: English on top, the Portuguese right below, on a dark rounded box.
function drawSign(term: Term, centerX: number, centerY: number): void {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 13px ${FONT}`;
  const enWidth = ctx.measureText(term.en).width;
  ctx.font = `12px ${FONT}`;
  const ptWidth = ctx.measureText(term.pt).width;

  const width = Math.max(enWidth, ptWidth) + 16;
  ctx.fillStyle = COLORS.signBackground;
  roundedBox(centerX - width / 2, centerY - 18, width, 36, 8);

  ctx.font = `600 13px ${FONT}`;
  ctx.fillStyle = COLORS.text;
  ctx.fillText(term.en, centerX, centerY - 7);
  ctx.font = `12px ${FONT}`;
  ctx.fillStyle = COLORS.translation;
  ctx.fillText(term.pt, centerX, centerY + 8);
  ctx.textBaseline = "alphabetic";
}

// The whole screen shows one message (English, Portuguese below).
function drawMessage(term: Term): void {
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 18px ${FONT}`;
  ctx.fillStyle = COLORS.text;
  ctx.fillText(term.en, canvas.width / 2, canvas.height / 2 - 12);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = COLORS.translation;
  ctx.fillText(term.pt, canvas.width / 2, canvas.height / 2 + 12);
  ctx.textBaseline = "alphabetic";
}

// ---------- Tiles ----------

function drawGrass(x: number, y: number, mapX: number, mapY: number): void {
  const s = TILE_SIZE;
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(x, y, s, s);
  // Some tiles get a little tuft of grass.
  const noise = tileNoise(mapX, mapY);
  if (noise < 0.45) {
    const tx = x + 6 + Math.floor(noise * 60);
    const ty = y + 8 + Math.floor(tileNoise(mapY, mapX) * 26);
    ctx.fillStyle = COLORS.grassTuft;
    ctx.fillRect(tx, ty, PIXEL, PIXEL * 2);
    ctx.fillRect(tx + PIXEL * 2, ty - PIXEL, PIXEL, PIXEL * 3);
    ctx.fillRect(tx + PIXEL * 4, ty, PIXEL, PIXEL * 2);
  }
}

function drawTile(tile: number, mapX: number, mapY: number): void {
  const x = screenX(mapX);
  const y = screenY(mapY);
  const s = TILE_SIZE;

  switch (tile) {
    case WALL: {
      ctx.fillStyle = COLORS.wall;
      ctx.fillRect(x, y, s, s);
      // Flat, with a light top edge only where the wall meets open ground above.
      if (!isWall(mapX, mapY - 1)) {
        ctx.fillStyle = COLORS.wallTop;
        ctx.fillRect(x, y, s, PIXEL * 2);
      }
      // A darker bottom edge where the wall meets open ground below.
      if (!isWall(mapX, mapY + 1)) {
        ctx.fillStyle = COLORS.wallLine;
        ctx.fillRect(x, y + s - PIXEL * 2, s, PIXEL * 2);
      }
      break;
    }
    case FLOOR: {
      const safe = zone !== null && isInArea(zone, mapX, mapY);
      ctx.fillStyle = safe ? COLORS.zoneFloor : COLORS.floor;
      ctx.fillRect(x, y, s, s);
      // Wooden planks.
      ctx.fillStyle = safe ? COLORS.zoneFloorLine : COLORS.floorLine;
      for (let line = s / 4; line < s; line += s / 4) ctx.fillRect(x, y + line, s, 2);
      break;
    }
    case ROAD: {
      ctx.fillStyle = COLORS.road;
      ctx.fillRect(x, y, s, s);
      const noise = tileNoise(mapX, mapY);
      if (noise < 0.5) {
        ctx.fillStyle = COLORS.roadStone;
        ctx.fillRect(x + 8 + Math.floor(noise * 50), y + 10 + Math.floor(noise * 40), PIXEL * 2, PIXEL);
      }
      break;
    }
    case ROOF: {
      ctx.fillStyle = COLORS.roof;
      ctx.fillRect(x, y, s, s);
      // Rows of roof tiles, with a light edge on top of each row.
      for (let line = 0; line < s; line += s / 4) {
        ctx.fillStyle = COLORS.roofLight;
        ctx.fillRect(x, y + line, s, PIXEL);
        ctx.fillStyle = COLORS.roofLine;
        ctx.fillRect(x, y + line + s / 4 - PIXEL, s, PIXEL);
      }
      break;
    }
    case FENCE: {
      drawGrass(x, y, mapX, mapY);
      ctx.fillStyle = COLORS.fenceDark;
      ctx.fillRect(x, y + 14, s, PIXEL * 2);
      ctx.fillRect(x, y + 30, s, PIXEL * 2);
      ctx.fillStyle = COLORS.fence;
      ctx.fillRect(x + s / 2 - PIXEL * 2, y + 2, PIXEL * 4, s - 4);
      ctx.fillRect(x, y + 13, s, PIXEL);
      ctx.fillRect(x, y + 29, s, PIXEL);
      break;
    }
    case TREE: {
      drawGrass(x, y, mapX, mapY);
      ctx.fillStyle = COLORS.shadow;
      ctx.beginPath();
      ctx.ellipse(x + s / 2, y + s - 6, s / 2 - 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.treeTrunk;
      ctx.fillRect(x + s / 2 - PIXEL * 2, y + s / 2, PIXEL * 4, s / 2 - 6);
      ctx.fillStyle = COLORS.treeTop;
      ctx.beginPath();
      ctx.arc(x + s / 2, y + s / 2 - 4, s / 2 - 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.treeLight;
      ctx.beginPath();
      ctx.arc(x + s / 2 - 6, y + s / 2 - 10, s / 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case GRASS:
    default: // anything unknown is drawn as grass too
      drawGrass(x, y, mapX, mapY);
  }
}

// Each little house gets a rounded door in the middle of its bottom edge.
function drawHouseDoors(): void {
  ctx.fillStyle = COLORS.door;
  for (const place of places) {
    if (place.kind !== "house") continue;
    const middleX = (place.area.minX + place.area.maxX) / 2;
    const x = screenX(middleX) + TILE_SIZE / 2 - PIXEL * 3;
    const y = screenY(place.area.maxY) + TILE_SIZE - PIXEL * 8;
    ctx.beginPath();
    ctx.roundRect(x, y, PIXEL * 6, PIXEL * 8, [PIXEL * 3, PIXEL * 3, 0, 0]);
    ctx.fill();
  }
}

// ---------- Characters and the creature ----------

// A thin rounded bar. Green when healthy, red when low.
function drawHealthBar(centerX: number, y: number, health: number, max: number): void {
  const width = 30;
  const share = Math.max(0, health / max);
  ctx.fillStyle = COLORS.healthBack;
  roundedBox(centerX - width / 2 - 1, y - 1, width + 2, 6, 3);
  ctx.fillStyle = share > 0.3 ? COLORS.healthFull : COLORS.healthLow;
  if (share > 0) roundedBox(centerX - width / 2, y, width * share, 4, 2);
}

function drawShadow(centerX: number, bottomY: number): void {
  ctx.fillStyle = COLORS.shadow;
  ctx.beginPath();
  ctx.ellipse(centerX, bottomY, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

// A player's color ids turned into paint colors (from the list the server sent).
function partColors(player: Player): PartColors {
  const hex = (id: string) => colorList.find((c) => c.id === id)?.hex ?? "#b4bfcc";
  return {
    head: hex(player.colors.head),
    body: hex(player.colors.body),
    legs: hex(player.colors.legs),
    boots: hex(player.colors.boots),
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
  ctx.ellipse(left + TILE_SIZE / 2, top + PIXEL * 15, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(petSprite(petId, facing), left, top - hop, TILE_SIZE, TILE_SIZE);
}

function drawPlayer(player: Player, motion: Motion, now: number): void {
  const pos = positionAt(motion, now);
  const left = screenX(pos.x);
  const top = screenY(pos.y) - PIXEL * 2; // a little up, so the feet touch the tile's bottom
  const centerX = left + TILE_SIZE / 2;

  drawShadow(centerX, top + PIXEL * 15);
  const sprite = characterSprite(player.outfit, partColors(player), player.facing, frameAt(motion, now));
  ctx.drawImage(sprite, left, top, TILE_SIZE, TILE_SIZE);
}

// The name (and health bar) above a character. Drawn after everyone and
// every pet, so nothing ever covers a name.
function drawPlayerLabel(player: Player, motion: Motion, now: number): void {
  const pos = positionAt(motion, now);
  const top = screenY(pos.y) - PIXEL * 2;
  const centerX = screenX(pos.x) + TILE_SIZE / 2;

  // Name above the head. Yours is yellow.
  ctx.font = `600 12px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const color = player.id === selfId ? COLORS.selfName : COLORS.text;
  shadowText(player.name, centerX, top - 6, color);

  // The health bar shows only when hurt, to keep the screen clean.
  if (player.health < player.maxHealth) drawHealthBar(centerX, top - 2, player.health, player.maxHealth);
}

function drawMonster(m: Monster, motion: Motion, now: number): void {
  const pos = positionAt(motion, now);
  const left = screenX(pos.x);
  const top = screenY(pos.y) - PIXEL;
  const bob = Math.round(Math.sin(now / 220)) * PIXEL; // a gentle breathing bounce
  const centerX = left + TILE_SIZE / 2;

  drawShadow(centerX, top + PIXEL * 14);
  ctx.drawImage(mosslingSprite(), left, top + bob, TILE_SIZE, TILE_SIZE);
  drawHealthBar(centerX, top + PIXEL, m.health, m.maxHealth);
}

// ---------- One picture of the game ----------

let lastHpText = "";

function draw(now: number): void {
  if (!map || message) {
    drawMessage(message ?? TERMS.connecting);
    return;
  }
  ctx.imageSmoothingEnabled = false; // keep the pixel art sharp
  updateCamera(now);

  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Only the tiles the camera can see.
  const firstX = Math.floor(camera.x / TILE_SIZE);
  const firstY = Math.floor(camera.y / TILE_SIZE);
  for (let y = firstY; y <= Math.min(map.length - 1, firstY + VIEW_HEIGHT); y++) {
    for (let x = firstX; x <= Math.min(map[y].length - 1, firstX + VIEW_WIDTH); x++) {
      drawTile(map[y][x], x, y);
    }
  }
  drawHouseDoors();

  // Characters and the creature, back to front: whoever is lower on the
  // screen is drawn last, so they appear in front.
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
  if (monster?.alive && monsterMotion) {
    const m = monster;
    const motion = monsterMotion;
    things.push({ y: positionAt(motion, now).y, draw: () => drawMonster(m, motion, now) });
  }
  things.sort((a, b) => a.y - b.y).forEach((thing) => thing.draw());

  // Names on top of all characters and pets; yours last, so it is never hidden.
  const labelOrder = [...players.values()].sort((a, b) => Number(a.id === selfId) - Number(b.id === selfId));
  for (const player of labelOrder) {
    const motion = motions.get(player.id);
    if (motion) drawPlayerLabel(player, motion, now);
  }

  // Signs on top of everything: English name, Portuguese right below.
  for (const place of places) {
    drawSign(place.name, screenX(place.sign.x), screenY(place.sign.y));
  }

  // Your own hitpoints under the map (only rebuilt when the number changes).
  const self = selfId ? players.get(selfId) : undefined;
  const hpText = self ? `: ${self.health} / ${self.maxHealth}` : "";
  if (hpText !== lastHpText) {
    lastHpText = hpText;
    if (self) showTerm(hpBox, TERMS.hitpoints, hpText);
    else hpBox.replaceChildren();
  }
}

// Draw again on every screen refresh, so sliding looks smooth.
function frame(now: number): void {
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- Chat ----------

// Add one plain chat line: "Name: text".
// textContent shows the text exactly as typed, so "<script>…" is just letters.
function addChatLine(chat: ChatMessage): void {
  const line = document.createElement("div");
  line.textContent = `${chat.name}: ${chat.text}`;
  chatLog.append(line);

  while (chatLog.childElementCount > MAX_CHAT_LINES) {
    chatLog.firstElementChild!.remove();
  }
  chatLog.scrollTop = chatLog.scrollHeight; // show the newest line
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
  renderOutfitPanel();
  outfitPanel.hidden = false;
}
function closeOutfitPanel(): void {
  outfitPanel.hidden = true;
  (document.activeElement as HTMLElement | null)?.blur(); // so the arrow keys move you again
}

outfitButton.addEventListener("click", () => {
  if (outfitPanel.hidden) openOutfitPanel();
  else closeOutfitPanel();
});
outfitClose.addEventListener("click", closeOutfitPanel);

// ---------- Music ----------

// The video the server picked (sent in "init"). Music starts off,
// because browsers only allow sound after a click.
let musicVideoId: string | null = null;
let musicPlayer: HTMLIFrameElement | null = null;

musicButton.addEventListener("click", () => {
  if (musicPlayer) {
    musicPlayer.remove(); // off: remove the player box
    musicPlayer = null;
  } else if (musicVideoId) {
    musicPlayer = createMusicPlayer(musicVideoId); // on: show the box and play live
    document.body.append(musicPlayer);
  }
  musicButton.setAttribute("aria-pressed", String(musicPlayer !== null));
  musicButton.blur(); // so the arrow keys move you again
});

// ---------- Talking to the server ----------

const socket = io(SERVER_URL);

// Can a pet stand here? (Only for looks; the same tiles people can walk on.)
function isOpenTile(tile: Position): boolean {
  const kind = map?.[tile.y]?.[tile.x];
  return kind === GRASS || kind === FLOOR || kind === ROAD;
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
}

// When we connect, the server sends the map, the places, the outfits,
// colors and pets to choose from, the zone, our id, everyone already playing and the monster.
socket.on("init", (data: InitData) => {
  map = data.map;
  places = data.places;
  outfits = data.outfits;
  colorList = data.colors;
  petList = data.pets;
  musicVideoId = data.music;
  zone = data.protectionZone;
  selfId = data.selfId;
  monster = data.monster;
  monsterMotion = moveTo(undefined, data.monster.x, data.monster.y, performance.now());
  players.clear();
  motions.clear();
  pets.clear();
  for (const player of data.players) rememberPlayer(player);
  message = null;
});

socket.on("playerJoined", (player: Player) => rememberPlayer(player));

// A player moved, turned, changed outfit, colors or pet, was hit, healed or respawned:
// the server sends all of them.
socket.on("player", (player: Player) => rememberPlayer(player));

socket.on("playerLeft", (data: { id: string }) => {
  players.delete(data.id);
  motions.delete(data.id);
  pets.delete(data.id);
});

socket.on("chat", (chat: ChatMessage) => addChatLine(chat));

// The monster moved, was hit, died or came back.
socket.on("monster", (data: Monster) => {
  // A creature that comes back appears at its spawn: jump there instead of sliding.
  const cameBack = monster !== null && !monster.alive && data.alive;
  monster = data;
  monsterMotion = moveTo(cameBack ? undefined : monsterMotion, data.x, data.y, performance.now());
});

socket.on("disconnect", () => {
  map = null;
  places = [];
  zone = null;
  selfId = null;
  players.clear();
  motions.clear();
  pets.clear();
  monster = null;
  monsterMotion = undefined;
  closeOutfitPanel();
  message = TERMS.disconnected;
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

function isMonsterAt(tile: Position): boolean {
  return monster !== null && monster.alive && monster.x === tile.x && monster.y === tile.y;
}

// Clicking the creature asks the server to attack it. The server checks if
// you are next to it, outside the protection zone, and not too fast.
canvas.addEventListener("click", (event) => {
  if (monster && isMonsterAt(tileAt(event))) socket.emit("attack", monster.id);
});

// Show a hand cursor over the creature, so you know you can click it.
canvas.addEventListener("mousemove", (event) => {
  canvas.style.cursor = isMonsterAt(tileAt(event)) ? "pointer" : "default";
});

// ---------- Keyboard ----------

// Enter in the chat field sends the message. The server decides if it is allowed.
chatForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the browser from reloading the page
  const text = chatInput.value.trim();
  if (text) socket.emit("chat", text);
  chatInput.value = "";
});

// Esc leaves the chat field, so the arrow keys move your player again.
chatInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") chatInput.blur();
});

window.addEventListener("keydown", (event) => {
  // While typing a chat message, keys belong to the chat field.
  if (document.activeElement === chatInput) return;

  // Esc closes the outfit panel.
  if (event.key === "Escape" && !outfitPanel.hidden) {
    closeOutfitPanel();
    return;
  }

  // Enter jumps into the chat field.
  if (event.key === "Enter") {
    event.preventDefault();
    chatInput.focus();
    return;
  }

  const direction = KEY_TO_DIRECTION[event.key];
  if (!direction) return;
  event.preventDefault(); // stop arrow keys from scrolling the page
  if (event.repeat) return; // one tile per press, ignore holding the key
  socket.emit("move", direction); // ask the server; it decides
});
