// The server entry point: opens the database, starts Socket.IO on a port and
// attaches the game. The message handling lives in server.ts, the rules in
// game.ts, and the saving in database.ts.

import { Server } from "socket.io";
import { Game } from "./game";
import { attachGame } from "./server";
import { openPlayerStore } from "./database";

const PORT = Number(process.env.PORT ?? 3000);

// The browser page (Vite dev server) runs on port 5173, so we allow it to connect.
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

// Where the saved players live. Delete this file to start over with nobody saved.
const DATABASE_PATH = process.env.DATABASE_PATH ?? "data/ternissa.db";

const store = openPlayerStore(DATABASE_PATH);
const io = new Server(PORT, { cors: { origin: CLIENT_ORIGIN } });
// Test mode ("npm run dev:open"): every lesson and the Daily Review are open,
// to try them quickly. Saved stars do not change.
const OPEN_ALL = process.argv.includes("--open-all");

const stopGame = attachGame(io, new Game({ now: Date.now(), openAll: OPEN_ALL }), store);

console.log(`Ternissa server listening on port ${PORT}, saving players in ${DATABASE_PATH}`);
if (OPEN_ALL) console.log("Test mode: every lesson and the Daily Review are open");

// When the server is stopped (Ctrl+C, or Docker stopping it), save everyone first.
function shutDown(): void {
  stopGame();
  store.close();
  process.exit(0);
}
process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown);
