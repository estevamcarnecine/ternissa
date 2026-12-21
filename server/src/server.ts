// Connects a Game to Socket.IO: turns network messages into game actions,
// and game changes into network messages. No game rules live here.
//
// Messages the server sends:
//   "init"         to a new player: the map, the named places (English + Portuguese),
//                  the outfits, colors and pets to choose from, the music (file, length
//                  and which second is playing now), the NPCs, the quests, the lesson
//                  trail (unit and lesson names), the songs of the Listening Room
//                  (titles and levels, no lyrics), the add-ons, the shop (items and
//                  prices), their own id, their secret player key, the username of
//                  their account (or null for a guest) and all players (students
//                  sleeping in a bed too, with asleep: true)
//   "playerJoined" to everyone else: the new player, or a student who just went to sleep
//   "player"       to everyone: the whole player when they move, turn, change outfit,
//                  color, pet or add-on, lose sleep points by a mistake, make progress in a quest,
//                  finish a lesson (XP, stars and gold), or buy something in the shop
//   "playerLeft"   to everyone: { id } when someone disconnects, or a sleeper leaves their bed
//   "chat"         to everyone: { from, name, text } when someone chats (from: who
//                  said it, so the client can draw a speech balloon at their mouth);
//                  NPC lines ({ from, name, text, pt }) only to players near the NPC;
//                  a note from the game ({ name, text, pt }, no "from") to one player
//   "lessonQuestion" to one player: the first question of the lesson they started
//                  (the prompt and the options, never which one is right)
//   "lessonAnswer" to one player: if their answer was right, the right option, every
//                  word or sentence in English and Portuguese, then the next question or the stars
//   "song"         to one player: the song they started, its lines with blanks (never
//                  the missing words), translations, times, and the first line to answer
//   "songLine"     to one player: which words were right, the right words, the next
//                  line to answer, and at the end the stars, XP and gold
//   "songHeard"    to one player: { line, text } the whole line, to read it aloud when
//                  there is no audio file (only lines they have reached)
//   "sleeping"     to a player who went to sleep: { sleep, fullIn } their sleep points now
//                  and in how many milliseconds they will be full (then they are disconnected)
//   "replaced"     to a player who opened the game in another tab (then they are disconnected)
//
// When connecting, the browser may send its player key ({ auth: { key } }).
// A key we saved brings the player back as they left (see database.ts).
//
// Messages the server listens for:
//   "move"         from a player: "up" | "down" | "left" | "right"
//   "walkTo"       from a player: the tile they clicked, { x, y }
//   "chat"         from a player: the message text (at most 100 characters)
//   "rename"       from a player: the name they typed. Answers (acknowledgement)
//                  { ok: true, name } or { ok: false, error } (English + Portuguese).
//   "outfit"       from a player: the id of the outfit they picked
//   "color"        from a player: { part, color }, for example { part: "legs", color: "red" }
//   "pet"          from a player: the id of the pet they picked, or "none"
//   "addon"        from a player: the id of the add-on they picked, or "none"
//   "buy"          from a player: the id of a shop item
//   "lessonStart"  from a player: the id of a lesson (they must stand next to the board)
//   "lessonAnswer" from a player: the number of the option they picked, or the
//                  numbers of the word tiles they tapped, in order (to build a sentence)
//   "dailyStart"   from a player: a level of the Daily Review (0 to 5), next to the board
//   "lessonQuit"   from a player: they closed the lesson before the end
//   "songStart"    from a player: the id of a song (they must stand next to the disco machine)
//   "songLine"     from a player: { line, words } the words typed for the line asked now
//   "songHear"     from a player: the number of a line to read aloud (no audio file)
//   "songQuit"     from a player: they stopped the song before the end
//   "sleep"        from a player: the bed they right-clicked, { x, y } (on it or next to it)
//   "createAccount" from a player: { username, password }. Links the character they
//                  play now to a new account. Answers (Socket.IO "acknowledgement")
//                  { ok: true, username } or { ok: false, error } (English + Portuguese).
//   "logIn"        from a player: { username, password }. Answers { ok: true, username,
//                  playerKey } or { ok: false, error }. The browser keeps the key and
//                  connects again, so it plays that account's character.

import type { Server } from "socket.io";
import type { Game } from "./game";
import { OUTFITS } from "./outfits";
import { COLORS } from "./colors";
import { PETS } from "./pets";
import { MUSIC, musicPosition } from "./music";
import { questList } from "./quests";
import { lessonTrail } from "./lessons";
import { dailyInfo } from "./review";
import { songList } from "./songs";
import { ADDONS } from "./addons";
import { SHOP_ITEMS } from "./shop";
import type { PlayerStore } from "./database";
import { isPlayerKey, newPlayerKey, toSaved } from "./saved";
import { FULL_SLEEP_MS, TOO_TIRED, fullAt } from "./sleep";
import { ACCOUNT_ERRORS, checkPassword, hashPassword, readAccountRequest } from "./accounts";
import type { Term } from "./map";

// The answer to "createAccount" and "logIn".
type AccountReply =
  | { ok: true; username: string; playerKey?: string }
  | { ok: false; error: Term };

export const TICK_MS = 50; // the game clock runs 20 times a second

// Said only to a student at 0 sleep points who tries a lesson or a song.
const TOO_TIRED_NOTE = {
  name: "Ternissa",
  text: TOO_TIRED.en,
  pt: { name: "Ternissa", text: TOO_TIRED.pt },
};
export const SLEEP_LOGOUT_MS = 2_000; // a sleeping student is logged out by then
export const AUTOSAVE_MS = 30_000; // save everyone playing every 30 seconds

// Starts the game on this Socket.IO server, saving players in `store`.
// Returns a function that saves everyone and stops the clocks
// (used when the server shuts down, and by tests).
export function attachGame(io: Server, game: Game, store: PlayerStore): () => void {
  const keyOf = new Map<string, string>(); // socket id -> player key
  const socketOf = new Map<string, string>(); // player key -> socket id
  const sleeperOf = new Map<string, string>(); // player key -> the id of their sleeper in a bed
  // Sockets busy checking a password: one try at a time each, so nobody can
  // send thousands of guesses at once.
  const checking = new Set<string>();

  function save(socketId: string): void {
    const key = keyOf.get(socketId);
    const player = game.getPlayer(socketId);
    if (key && player) store.save(key, toSaved(player), Date.now());
  }

  function saveEveryone(): void {
    for (const socketId of keyOf.keys()) save(socketId);
  }

  // A player leaves: save them, take them out of the game, tell everyone.
  function leave(socketId: string): void {
    const key = keyOf.get(socketId);
    save(socketId);
    keyOf.delete(socketId);
    if (key && socketOf.get(key) === socketId) socketOf.delete(key);
    const player = game.getPlayer(socketId);
    if (game.removePlayer(socketId)) {
      io.emit("playerLeft", { id: socketId });
      console.log(`${player?.name} (${socketId}) left`);
    }
  }

  const autosave = setInterval(saveEveryone, AUTOSAVE_MS);

  // Students who went to sleep before the server started go back to their beds.
  const startedAt = Date.now();
  for (const { key, save: sleeperSave, sleptAt } of store.sleepers(startedAt - FULL_SLEEP_MS)) {
    const sleeper = game.addSleeper(sleeperSave, sleptAt, startedAt);
    if (sleeper) sleeperOf.set(key, sleeper.id);
  }

  function wakeSleeper(key: string): void {
    const sleeperId = sleeperOf.get(key);
    if (!sleeperId) return;
    sleeperOf.delete(key);
    if (game.removeSleeper(sleeperId)) io.emit("playerLeft", { id: sleeperId });
  }

  // The music clock starts with the server (see music.ts).
  const musicStartedAt = Date.now();

  // The game clock: walks students to the tiles they clicked, and takes
  // rested sleepers out of their beds.
  const clock = setInterval(() => {
    const result = game.update(Date.now());
    for (const player of result.changedPlayers) io.emit("player", player);
    for (const id of result.woke) {
      io.emit("playerLeft", { id });
      for (const [key, sleeperId] of sleeperOf) if (sleeperId === id) sleeperOf.delete(key);
    }
  }, TICK_MS);

  io.on("connection", (socket) => {
    // Who is this? Only a key that looks like ours counts.
    const sentKey: unknown = socket.handshake.auth?.key;
    let key = isPlayerKey(sentKey) ? sentKey : undefined;

    // Already playing in another tab? The new tab takes over: the old one is
    // saved first, so nothing is lost, and then disconnected.
    const oldSocketId = key ? socketOf.get(key) : undefined;
    if (oldSocketId) {
      leave(oldSocketId);
      const oldSocket = io.sockets.sockets.get(oldSocketId);
      oldSocket?.emit("replaced");
      oldSocket?.disconnect(true);
    }

    // Load the save. A key we never saved (made up, or from an old database)
    // gets a brand-new player with a brand-new key.
    const saved = key ? store.load(key) : undefined;
    if (!saved) key = newPlayerKey();
    const playerKey = key as string;
    keyOf.set(socket.id, playerKey);
    socketOf.set(playerKey, socket.id);

    // Back from sleeping: they leave the bed and wake up in it, rested.
    wakeSleeper(playerKey);
    const player = game.addPlayer(socket.id, saved, Date.now());
    store.save(playerKey, toSaved(player), Date.now()); // so the key works next time
    console.log(`${player.name} (${socket.id}) joined${saved ? " (welcome back)" : ""}`);

    socket.emit("init", {
      map: game.map,
      places: game.places,
      outfits: OUTFITS,
      colors: COLORS,
      pets: PETS,
      music: {
        ...MUSIC,
        position: musicPosition(musicStartedAt, Date.now(), MUSIC.durationSeconds),
      },
      npcs: game.getNpcs(),
      quests: questList(),
      lessons: lessonTrail(),
      daily: dailyInfo(Date.now()), // today's Daily Review levels
      openAll: game.openAll, // test mode: every lesson and the Daily Review are open
      songs: songList(),
      addons: ADDONS,
      shop: SHOP_ITEMS,
      selfId: socket.id,
      playerKey, // the browser keeps this secret and sends it next time
      isNew: !saved, // a brand-new student: the client asks for their name
      account: store.accountOf(playerKey) ?? null, // null: a guest, saved only in this browser
      players: game.getPlayers(),
    });
    socket.broadcast.emit("playerJoined", player);

    // The client asks to move. The server decides the result.
    socket.on("move", (direction: unknown) => {
      const result = game.handleMove(socket.id, direction, Date.now());
      if (result && (result.moved || result.turned)) io.emit("player", result.player);
    });

    // The client clicked a tile. The server finds the way and walks there.
    socket.on("walkTo", (tile: unknown) => {
      game.handleWalkTo(socket.id, tile);
    });

    // The client asks to say something. The server checks it and adds the name.
    socket.on("chat", (text: unknown) => {
      const message = game.handleChat(socket.id, text);
      if (!message) return;
      io.emit("chat", message);

      // An NPC may answer. Only players near the NPC hear it.
      const talk = game.talk(socket.id, message.text);
      if (!talk) return;
      for (const hearer of talk.hearers) for (const line of talk.messages) io.to(hearer).emit("chat", line);
      if (talk.player) io.emit("player", talk.player); // their quests or sleep points changed
    });

    // The client typed a name. The server checks it, saves it and tells everyone.
    socket.on("rename", (input: unknown, reply: unknown) => {
      const result = game.handleRename(socket.id, input);
      if (!result) return;
      if (result.ok && result.player) {
        io.emit("player", result.player);
        save(socket.id);
      }
      if (typeof reply === "function") reply(result.ok ? { ok: true, name: result.name } : { ok: false, error: result.error });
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

    // The client picked an add-on (only for looks, and only one they bought).
    socket.on("addon", (addonId: unknown) => {
      const changed = game.handleAddon(socket.id, addonId);
      if (changed) io.emit("player", changed);
    });

    // The client wants to buy something. The server checks the item and the gold.
    socket.on("buy", (itemId: unknown) => {
      const changed = game.handleBuy(socket.id, itemId);
      if (changed) io.emit("player", changed);
    });

    // The client asks to start a lesson. The server checks the lesson is open
    // and that the student stands next to the lesson board.
    socket.on("lessonStart", (lessonId: unknown) => {
      const question = game.startLesson(socket.id, lessonId);
      if (question) socket.emit("lessonQuestion", question);
      else if (game.isTooTired(socket.id)) socket.emit("chat", TOO_TIRED_NOTE);
    });

    // The client picked an option. The server says if it was right.
    socket.on("lessonAnswer", (choice: unknown) => {
      const result = game.answerLesson(socket.id, choice, Date.now());
      if (!result) return;
      socket.emit("lessonAnswer", result.answer);
      if (result.player) io.emit("player", result.player); // their sleep points, or XP, stars and gold changed
    });

    // The client asks to start a level of the Daily Review (0 to 5). The server
    // checks it is open today; then it works like a lesson.
    socket.on("dailyStart", (level: unknown) => {
      const question = game.startDaily(socket.id, level, Date.now());
      if (question) socket.emit("lessonQuestion", question);
      else if (game.isTooTired(socket.id)) socket.emit("chat", TOO_TIRED_NOTE);
    });

    socket.on("lessonQuit", () => game.quitLesson(socket.id));

    // The client asks to play a song. The server checks the song exists and
    // that the student stands next to the disco machine.
    socket.on("songStart", (songId: unknown) => {
      const song = game.startSong(socket.id, songId);
      if (song) socket.emit("song", song);
      else if (game.isTooTired(socket.id)) socket.emit("chat", TOO_TIRED_NOTE);
    });

    // The client typed the words of a line. The server says which were right.
    socket.on("songLine", (input: unknown) => {
      const result = game.answerSongLine(socket.id, input, Date.now());
      if (!result) return;
      socket.emit("songLine", result.answer);
      if (result.player) io.emit("player", result.player); // their sleep points, or XP, gold and song stars changed
    });

    // No audio file: the client asks for a whole line to read it aloud.
    socket.on("songHear", (line: unknown) => {
      const text = game.hearSongLine(socket.id, line);
      if (text !== undefined) socket.emit("songHeard", { line, text });
    });

    socket.on("songQuit", () => game.quitSong(socket.id));

    // The client wants to sleep in a bed. The server checks the bed, saves the
    // student asleep, shows the sleeper to everyone and logs them out.
    socket.on("sleep", (bed: unknown) => {
      const key = keyOf.get(socket.id);
      if (!key) return;
      const now = Date.now();
      const result = game.goToSleep(socket.id, bed, now);
      if (!result) return;
      store.save(key, result.saved, now, result.sleptAt);
      keyOf.delete(socket.id);
      socketOf.delete(key);
      sleeperOf.set(key, result.sleeper.id);
      io.emit("playerLeft", { id: socket.id });
      io.emit("playerJoined", result.sleeper);
      socket.emit("sleeping", { sleep: result.saved.sleep, fullIn: fullAt(result.sleptAt) - now });
      // The browser disconnects when it gets "sleeping"; if it does not, we do.
      setTimeout(() => socket.disconnect(true), SLEEP_LOGOUT_MS).unref();
      console.log(`${result.saved.name} (${socket.id}) went to sleep`);
    });

    // The client wants an account for the character it plays now.
    socket.on("createAccount", async (input: unknown, reply: unknown) => {
      if (typeof reply !== "function") return;
      const answer = (result: AccountReply) => reply(result);
      if (checking.has(socket.id)) return answer({ ok: false, error: ACCOUNT_ERRORS.tryAgain });

      const request = readAccountRequest(input, false);
      if (!request.ok) return answer(request);
      const key = keyOf.get(socket.id);
      if (!key) return answer({ ok: false, error: ACCOUNT_ERRORS.tryAgain });
      if (store.accountOf(key)) return answer({ ok: false, error: ACCOUNT_ERRORS.alreadyHasAccount });
      if (store.findAccount(request.username)) return answer({ ok: false, error: ACCOUNT_ERRORS.usernameTaken });

      checking.add(socket.id);
      try {
        const passwordHash = await hashPassword(request.password);
        if (keyOf.get(socket.id) !== key) return; // they left while we were working
        save(socket.id); // so the account starts with the character as it is now
        if (!store.createAccount(request.username, passwordHash, key, Date.now())) {
          // Someone else got there first, or this character got an account meanwhile.
          const error = store.accountOf(key) ? ACCOUNT_ERRORS.alreadyHasAccount : ACCOUNT_ERRORS.usernameTaken;
          return answer({ ok: false, error });
        }
        console.log(`${game.getPlayer(socket.id)?.name} (${socket.id}) created the account ${request.username}`);
        answer({ ok: true, username: request.username });
      } finally {
        checking.delete(socket.id);
      }
    });

    // The client wants to play an account's character. We only send the key
    // back; the browser connects again with it (see "connection" above).
    socket.on("logIn", async (input: unknown, reply: unknown) => {
      if (typeof reply !== "function") return;
      const answer = (result: AccountReply) => reply(result);
      if (checking.has(socket.id)) return answer({ ok: false, error: ACCOUNT_ERRORS.tryAgain });

      const request = readAccountRequest(input, true);
      if (!request.ok) return answer(request);

      checking.add(socket.id);
      try {
        const account = store.findAccount(request.username);
        // No such account: still scramble the password, so a wrong username
        // takes as long as a wrong password and tells nothing.
        const right = account
          ? await checkPassword(request.password, account.passwordHash)
          : (await hashPassword(request.password), false);
        if (!account || !right) return answer({ ok: false, error: ACCOUNT_ERRORS.wrongLogIn });
        answer({ ok: true, username: account.username, playerKey: account.playerKey });
      } finally {
        checking.delete(socket.id);
      }
    });

    socket.on("disconnect", () => leave(socket.id));
  });

  return () => {
    saveEveryone();
    clearInterval(clock);
    clearInterval(autosave);
  };
}
