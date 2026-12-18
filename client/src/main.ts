// The entry point: connects to the server, draws what the server says,
// and sends arrow-key presses to the server as "move" requests.
// The client never moves anyone itself. The server decides.

import { io } from "socket.io-client";

// The same shapes the server sends. 0 = grass, 1 = wall.
type TileMap = number[][];
type Direction = "up" | "down" | "left" | "right";
interface Player {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
}
interface ChatMessage {
  name: string;
  color: string;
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

const SERVER_URL = "http://localhost:3000";
const TILE_SIZE = 40; // pixels per tile
const WALL = 1;

const COLORS = {
  grass: "#4a8f3c",
  wall: "#6b6b75",
  gridLine: "rgba(0, 0, 0, 0.15)",
  self: "#ffffff", // outline around your own player
  text: "#e0e0e0",
  nameShadow: "rgba(0, 0, 0, 0.8)",
  monster: "#5a4630", // dark brown body
  monsterSpots: "#9bbf4a", // mossy green spots
  healthFull: "#58d65c",
  healthEmpty: "#b83a3a",
};

// Which arrow key means which direction.
const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const MAX_CHAT_LINES = 50; // older lines are removed so the page stays fast

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const chatLog = document.getElementById("chat-log") as HTMLDivElement;
const chatForm = document.getElementById("chat-form") as HTMLFormElement;
const chatInput = document.getElementById("chat-input") as HTMLInputElement;

// Everything we know comes from the server.
let map: TileMap | null = null;
let selfId: string | null = null;
const players = new Map<string, Player>(); // id -> player
let monster: Monster | null = null;

function drawMessage(text: string): void {
  canvas.width = 600;
  canvas.height = 440;
  ctx.fillStyle = COLORS.text;
  ctx.font = "20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
}

function drawPlayer(player: Player): void {
  const padding = 6;
  const left = player.x * TILE_SIZE + padding;
  const top = player.y * TILE_SIZE + padding;
  const size = TILE_SIZE - padding * 2;

  ctx.fillStyle = player.color;
  ctx.fillRect(left, top, size, size);

  // A white outline marks your own player.
  if (player.id === selfId) {
    ctx.strokeStyle = COLORS.self;
    ctx.lineWidth = 3;
    ctx.strokeRect(left, top, size, size);
    ctx.lineWidth = 1;
  }

  // Name above the square, with a dark shadow so it is readable on any tile.
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  const nameX = player.x * TILE_SIZE + TILE_SIZE / 2;
  const nameY = player.y * TILE_SIZE + 2;
  ctx.fillStyle = COLORS.nameShadow;
  ctx.fillText(player.name, nameX + 1, nameY + 1);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(player.name, nameX, nameY);
}

function draw(): void {
  if (!map) return;

  // Map tiles
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      ctx.fillStyle = map[y][x] === WALL ? COLORS.wall : COLORS.grass;
      ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = COLORS.gridLine;
      ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }

  if (monster?.alive) drawMonster(monster);

  // Other players first, then yourself on top, so you can always see yourself.
  for (const player of players.values()) {
    if (player.id !== selfId) drawPlayer(player);
  }
  const self = selfId ? players.get(selfId) : undefined;
  if (self) drawPlayer(self);
}

// The monster: a round brown body with mossy spots, and a health bar above it.
function drawMonster(m: Monster): void {
  const centerX = m.x * TILE_SIZE + TILE_SIZE / 2;
  const centerY = m.y * TILE_SIZE + TILE_SIZE / 2;

  ctx.fillStyle = COLORS.monster;
  ctx.beginPath();
  ctx.arc(centerX, centerY, TILE_SIZE / 2 - 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.monsterSpots;
  for (const [dx, dy] of [[-6, -5], [5, -7], [2, 5]]) {
    ctx.beginPath();
    ctx.arc(centerX + dx, centerY + dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Health bar: red background, green part shows how much health is left.
  const barWidth = TILE_SIZE - 8;
  const barX = m.x * TILE_SIZE + 4;
  const barY = m.y * TILE_SIZE - 2;
  ctx.fillStyle = COLORS.healthEmpty;
  ctx.fillRect(barX, barY, barWidth, 4);
  ctx.fillStyle = COLORS.healthFull;
  ctx.fillRect(barX, barY, barWidth * (m.health / m.maxHealth), 4);
}

// Add one chat line: the name in the sender's color, then the text.
// We use textContent, never innerHTML: the text is shown exactly as typed,
// so a message like "<script>…" is just letters, not code that runs.
function addChatLine(message: ChatMessage): void {
  const line = document.createElement("div");
  const name = document.createElement("span");
  name.className = "name";
  name.style.color = message.color;
  name.textContent = `${message.name}: `;
  const text = document.createElement("span");
  text.textContent = message.text;
  line.append(name, text);
  chatLog.append(line);

  while (chatLog.childElementCount > MAX_CHAT_LINES) {
    chatLog.firstElementChild!.remove();
  }
  chatLog.scrollTop = chatLog.scrollHeight; // show the newest line
}

drawMessage("Connecting…");

const socket = io(SERVER_URL);

// When we connect, the server sends the map, our id, everyone already playing
// and the monster.
socket.on("init", (data: { map: TileMap; selfId: string; players: Player[]; monster: Monster }) => {
  map = data.map;
  selfId = data.selfId;
  monster = data.monster;
  players.clear();
  for (const player of data.players) players.set(player.id, player);
  canvas.width = map[0].length * TILE_SIZE;
  canvas.height = map.length * TILE_SIZE;
  draw();
});

socket.on("playerJoined", (player: Player) => {
  players.set(player.id, player);
  draw();
});

socket.on("playerMoved", (data: { id: string; x: number; y: number }) => {
  const player = players.get(data.id);
  if (!player) return;
  player.x = data.x;
  player.y = data.y;
  draw();
});

socket.on("playerLeft", (data: { id: string }) => {
  players.delete(data.id);
  draw();
});

socket.on("chat", (message: ChatMessage) => {
  addChatLine(message);
});

// The monster moved, was hit, died or came back.
socket.on("monster", (data: Monster) => {
  monster = data;
  draw();
});

socket.on("disconnect", () => {
  map = null;
  selfId = null;
  players.clear();
  monster = null;
  drawMessage("Disconnected. Trying to reconnect…");
});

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

  // Enter jumps into the chat field.
  if (event.key === "Enter") {
    event.preventDefault();
    chatInput.focus();
    return;
  }

  // Space asks the server to attack. The server checks if you are next to the monster.
  if (event.key === " ") {
    event.preventDefault(); // stop Space from scrolling the page
    if (!event.repeat) socket.emit("attack");
    return;
  }

  const direction = KEY_TO_DIRECTION[event.key];
  if (!direction) return;
  event.preventDefault(); // stop arrow keys from scrolling the page
  if (event.repeat) return; // one tile per press, ignore holding the key
  socket.emit("move", direction); // ask the server; it decides
});
