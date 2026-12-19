// The server entry point: starts Socket.IO on a port and attaches the game.
// The message handling lives in server.ts, and the rules in game.ts.

import { Server } from "socket.io";
import { Game } from "./game";
import { attachGame } from "./server";

const PORT = Number(process.env.PORT ?? 3000);

// The browser page (Vite dev server) runs on port 5173, so we allow it to connect.
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

const io = new Server(PORT, { cors: { origin: CLIENT_ORIGIN } });
attachGame(io, new Game({ now: Date.now() }));

console.log(`Ternissa server listening on port ${PORT}`);
