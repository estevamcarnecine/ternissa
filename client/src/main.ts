// The entry point: draws the map and the player, and listens for arrow keys.

import { worldMap, MAP_WIDTH, MAP_HEIGHT, WALL } from "./map";
import { tryMove, type Direction, type Position } from "./movement";

const TILE_SIZE = 40; // pixels per tile

const COLORS = {
  grass: "#4a8f3c",
  wall: "#6b6b75",
  player: "#e8c547",
  gridLine: "rgba(0, 0, 0, 0.15)",
};

// Which arrow key means which direction.
const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const canvas = document.getElementById("game") as HTMLCanvasElement;
canvas.width = MAP_WIDTH * TILE_SIZE;
canvas.height = MAP_HEIGHT * TILE_SIZE;
const ctx = canvas.getContext("2d")!;

let player: Position = { x: 1, y: 1 };

function draw(): void {
  // Map tiles
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      ctx.fillStyle = worldMap[y][x] === WALL ? COLORS.wall : COLORS.grass;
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

window.addEventListener("keydown", (event) => {
  const direction = KEY_TO_DIRECTION[event.key];
  if (!direction) return;
  event.preventDefault(); // stop arrow keys from scrolling the page
  if (event.repeat) return; // one tile per press, ignore holding the key
  player = tryMove(worldMap, player, direction);
  draw();
});

draw();
