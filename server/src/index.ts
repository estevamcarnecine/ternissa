// The server entry point: connects the Game to the network with Socket.IO.
// All rules live in game.ts. This file only passes messages back and forth.

import { Server } from "socket.io";
import { Game } from "./game";

const PORT = Number(process.env.PORT ?? 3000);

// The browser page (Vite dev server) runs on port 5173, so we allow it to connect.
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

const game = new Game();
const io = new Server(PORT, { cors: { origin: CLIENT_ORIGIN } });

io.on("connection", (socket) => {
  const position = game.addPlayer(socket.id);
  console.log(`player ${socket.id} joined`);

  // Tell the new player what the map looks like and where they are.
  socket.emit("init", { map: game.map, position });

  // The client asks to move. The server decides the result.
  socket.on("move", (direction: unknown) => {
    const newPosition = game.handleMove(socket.id, direction);
    if (newPosition) socket.emit("position", newPosition);
  });

  socket.on("disconnect", () => {
    game.removePlayer(socket.id);
    console.log(`player ${socket.id} left`);
  });
});

console.log(`Ternissa server listening on port ${PORT}`);
