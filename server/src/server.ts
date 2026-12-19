// Connects a Game to Socket.IO: turns network messages into game actions,
// and game changes into network messages. No game rules live here.
//
// Messages the server sends:
//   "init"         to a new player: the map, the named places (English + Portuguese),
//                  the outfits, colors and pets to choose from, the music video id,
//                  the protection zone, their own id, all players and the monster
//   "playerJoined" to everyone else: the new player
//   "player"       to everyone: the whole player when they move, turn, change outfit,
//                  color or pet,
//                  get hit, heal or respawn
//   "playerLeft"   to everyone: { id } when someone disconnects
//   "chat"         to everyone: { name, text } when someone chats
//   "monster"      to everyone: the whole monster when it moves, is hit, dies or respawns
//
// Messages the server listens for:
//   "move"         from a player: "up" | "down" | "left" | "right"
//   "chat"         from a player: the message text (at most 100 characters)
//   "attack"       from a player: the id of the creature they clicked
//   "outfit"       from a player: the id of the outfit they picked
//   "color"        from a player: { part, color }, for example { part: "legs", color: "red" }
//   "pet"          from a player: the id of the pet they picked, or "none"

import type { Server } from "socket.io";
import type { Game } from "./game";
import { OUTFITS } from "./outfits";
import { COLORS } from "./colors";
import { PETS } from "./pets";
import { MUSIC_VIDEO_ID } from "./music";

export const TICK_MS = 100; // the game clock runs 10 times a second

// Starts the game on this Socket.IO server.
// Returns a function that stops the game clock (used by tests).
export function attachGame(io: Server, game: Game): () => void {
  // The game clock: lets the monster walk, fight and respawn, and heals players.
  const clock = setInterval(() => {
    const result = game.update(Date.now());
    if (result.monsterChanged) io.emit("monster", game.getMonster());
    for (const player of result.changedPlayers) io.emit("player", player);
  }, TICK_MS);

  io.on("connection", (socket) => {
    const player = game.addPlayer(socket.id);
    console.log(`${player.name} (${socket.id}) joined`);

    socket.emit("init", {
      map: game.map,
      places: game.places,
      outfits: OUTFITS,
      colors: COLORS,
      pets: PETS,
      music: MUSIC_VIDEO_ID,
      protectionZone: game.protectionZone,
      selfId: socket.id,
      players: game.getPlayers(),
      monster: game.getMonster(),
    });
    socket.broadcast.emit("playerJoined", player);

    // The client asks to move. The server decides the result.
    socket.on("move", (direction: unknown) => {
      const result = game.handleMove(socket.id, direction);
      if (result && (result.moved || result.turned)) io.emit("player", result.player);
    });

    // The client asks to say something. The server checks it and adds the name.
    socket.on("chat", (text: unknown) => {
      const message = game.handleChat(socket.id, text);
      if (message) io.emit("chat", message);
    });

    // The client clicked a creature. The server checks the zone, distance and
    // cooldown, and rolls the damage.
    socket.on("attack", (targetId: unknown) => {
      const monster = game.handleAttack(socket.id, targetId, Date.now());
      if (monster) io.emit("monster", monster);
    });

    // The client picked an outfit. The server checks it is one of ours.
    socket.on("outfit", (outfitId: unknown) => {
      const changed = game.handleOutfit(socket.id, outfitId);
      if (changed) io.emit("player", changed);
    });

    // The client picked a color for one part of the outfit.
    socket.on("color", (input: unknown) => {
      const changed = game.handleColor(socket.id, input);
      if (changed) io.emit("player", changed);
    });

    // The client picked a pet (only for looks).
    socket.on("pet", (petId: unknown) => {
      const changed = game.handlePet(socket.id, petId);
      if (changed) io.emit("player", changed);
    });

    socket.on("disconnect", () => {
      if (game.removePlayer(socket.id)) {
        io.emit("playerLeft", { id: socket.id });
        console.log(`${player.name} (${socket.id}) left`);
      }
    });
  });

  return () => clearInterval(clock);
}
