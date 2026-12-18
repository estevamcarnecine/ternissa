// The entry point: connects to the server, draws what the server says,
// and sends arrow-key presses to the server as "move" requests.
// The client never moves the player itself. The server decides.

import { io } from "socket.io-client";

// The same shapes the server sends. 0 = grass, 1 = wall.
type TileMap = number[][];
interface Position {
  x: number;
  y: number;
}
type Direction = "up" | "down" | "left" | "right";

const SERVER_URL = "http://localhost:3000";
const TILE_SIZE = 40; // pixels per tile
const WALL = 1;

const COLORS = {
  grass: "#4a8f3c",
  wall: "#6b6b75",
  player: "#e8c547",
  gridLine: "rgba(0, 0, 0, 0.15)",
  text: "#e0e0e0",
};

// Which arrow key means which direction.
const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

// We know nothing until the server sends "init".
let map: TileMap | null = null;
let player: Position | null = null;

function drawMessage(text: string): void {
  canvas.width = 600;
  canvas.height = 440;
  ctx.fillStyle = COLORS.text;
  ctx.font = "20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
}

function draw(): void {
  if (!map || !player) return;

  // Map tiles
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      ctx.fillStyle = map[y][x] === WALL ? COLORS.wall : COLORS.grass;
      ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = COLORS.gridLine;
      ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }

  // Player: a smaller square in the middle of its tile
  const padding = 6;
  ctx.fillStyle = COLORS.player;
  ctx.fillRect(
    player.x * TILE_SIZE + padding,
    player.y * TILE_SIZE + padding,
    TILE_SIZE - padding * 2,
    TILE_SIZE - padding * 2,
  );
}

drawMessage("Connecting…");

const socket = io(SERVER_URL);

// The server sends the map and our start position when we connect.
socket.on("init", (data: { map: TileMap; position: Position }) => {
  map = data.map;
  player = data.position;
  canvas.width = map[0].length * TILE_SIZE;
  canvas.height = map.length * TILE_SIZE;
  draw();
});

// The server tells us our new position after each move.
socket.on("position", (position: Position) => {
  player = position;
  draw();
});

socket.on("disconnect", () => {
  map = null;
  player = null;
  drawMessage("Disconnected. Trying to reconnect…");
});

window.addEventListener("keydown", (event) => {
  const direction = KEY_TO_DIRECTION[event.key];
  if (!direction) return;
  event.preventDefault(); // stop arrow keys from scrolling the page
  if (event.repeat) return; // one tile per press, ignore holding the key
  socket.emit("move", direction); // ask the server; it decides
});
