# Ternissa

[![CI](https://github.com/estevamcarnecine/ternissa/actions/workflows/ci.yml/badge.svg)](https://github.com/estevamcarnecine/ternissa/actions/workflows/ci.yml)

A small multiplayer tile-based game for learning English, set in **Ternissa University**. Every player is a student: walk around the campus, chat in English with other students, do quests with the university staff, and follow a Duolingo-like lesson trail that pays gold to spend in the shop. Every English word in the game shows its Portuguese translation right below it. Original art, names and maps, inspired by classic 2D online RPGs.
The `server/` folder (Node.js, TypeScript, Socket.IO) runs the game and decides movement, sleep points, quests, lessons, gold, the shop and chat.
The `client/` folder (Vite, TypeScript, canvas) draws the world and sends player input to the server.

## Demo

<!--
  To add the demo GIF:
  1. Start the game (see "How to run") and open two browser tabs side by side.
  2. Record a few seconds with a screen recorder that saves GIFs
     (for example ScreenToGif on Windows, or Kap on macOS).
  3. Save it as docs/demo.gif (keep it under about 10 MB).
  4. Delete the "coming soon" line below and remove the comment marks around the image line.
-->

_GIF coming soon._

<!-- ![Two students walking and chatting at Ternissa University](docs/demo.gif) -->

## Features

- **Learn English while you play:** every place and screen text is shown in English with the Portuguese below it (Library / Biblioteca, Garden / Jardim, Sleep points / Pontos de sono, ...).
- **The university:** a 36×26 campus with **Classroom 1** and **Classroom 2** (Sala de aula 1 e 2), a **Library** (Biblioteca), a **Cafeteria** (Refeitório), the **Entrance Hall** (Hall de entrada), a **Dormitory** (Dormitório) and a fenced **Garden** (Jardim) outside with paths, flower beds, a pond and trees. Original cozy pixel art: desks, chalkboards, bookshelves, cafeteria tables, beds, stone hallways, wooden floors and trees you can stand behind. The map fills the browser window and the camera follows you. New students appear in Classroom 2, right next to the lesson board.
- **Multiplayer:** every browser is a new student, and everyone sees everyone move in real time. Students can walk through each other, but not through the staff.
- **Walking:** hold **W A S D** or an **arrow key** to keep walking, 4 tiles a second. Or **click a tile** and your student walks there by the shortest way, around walls and furniture (click furniture or a person and you stop right next to it). The server checks the speed and finds the way, so nobody can walk faster.
- **Sleep points (energy):** every student has 100 sleep points (Pontos de sono). Only **mistakes** make you tired: every wrong answer in a lesson, every wrong word in a song and every "Not quite" from an NPC costs **10 points**. Walking and time cost nothing. At 0 you are **too tired** (Você está cansado demais!): the lesson, song or quest stops, nothing is earned, and new ones are refused until you sleep. You can still walk and chat. A small bar shows over students who are tired.
- **Sleeping:** right-click a **Dormitory bed** you stand on or next to (or one far away, and you walk there first): **Do you want to sleep? / Você quer dormir?** Sleeping logs you out. Your character sleeps in the bed with a floating "z Z z" for everyone to see, and nobody can walk onto that bed. Your sleep points fill up while you are away: full after **30 minutes** (half of what was missing after 15). A sleeping screen shows the points filling up and the time left; **Wake up / Acordar** brings you back in your bed. Closing the browser without sleeping gives nothing back.
- **Quests:** three staff members give a quest each. Stand close and say **hi** in the chat to start, answer in English in the chat, and say **bye** or walk away to stop (you can continue later). They accept many correct ways, ignore capitals and punctuation, and give a hint with an example when an answer is wrong. Everyone near them sees what they say, in English with the Portuguese below.
  - **First Class** (Primeira aula), **Teacher Nilo** in Classroom 1: How are you? What's your name? Where are you from? How old are you? What do you like to do?
  - **Words in the Library** (Palavras na biblioteca), **Librarian Ivy** in the Library: say five things in English (book, table, chair, window, door), then take a book to Teacher Nilo and say hi to him.
  - **Lunch Time** (Hora do almoço), **Cook Bruno** in the Cafeteria: order food and a drink politely ("I'd like a sandwich, please").
  - Finished quests can be practiced again. The **Quests** (Missões) button lists every quest: not started, in progress or done, and what to do next.
- **Lessons:** a Duolingo-like trail. Click the **lesson board** (an easel under the "Lessons / Lições" sign in Classroom 2) to walk up to it and open your trail: sections with their level (like **Section 1: First steps · A1**), units under banners, and lessons on a winding path. **Section 1 (A1)** has 9 units: Hello!, About me, Where is it?, At the restaurant, Family and friends, Jobs, Clothes and colors, My day and Free time. **Section 2: Out and about (A2)** has Studies and places, Routines and feelings, and Travel and small talk. **Section 3: Stories and plans (A2+)** has People and online life, Stories and memories (the past), and Opinions and plans (comparing, the future). **Section 4: Trips and surprises (B1)** has Holidays (past review, "Who with?" questions, the hotel) and Incidents ("I was walking", "It was stolen", the doctor). **Section 5: At work (B1)** has Technology and the office (phrasal verbs like "log in" and "turn it off", "I have to"), Shopping ("try it on", online shopping, complaints) and Business and communication (meetings, emails, phone calls, "I was going to", "Could you…?"). **Section 6: Everyday life (B1)** has 14 units: Traveling alone, Chores, Job interviews, Meetings and teamwork, Old friends, Health and wellness, Social media and new ideas, Love and relationships, Sleeping habits, The arts, Movies, Politics, Fears and The whole family (with should, if-sentences, already/yet, for/since, used to, said/told, the passive, who/which/where and so/such). **Section 7: The wider world (B1+)** has 10 units: Taking care of the car, Traffic, Career goals, Tourism, Fame, Nature and the environment, Sports, Crime and the news, History and Wishes (with must/allowed to, might, have something done, the future continuous, past perfect, the passive with being/been, too much/too many, as…as and I wish / if only). **Section 8: Speaking your mind (B2)** has 9 units: Risks and rules, The good old days, Motivation and goals, Rumors and gossip, Telling what happened, The story of music, Disagreeing politely, Planning ahead and Drawing conclusions (with should have, supposed to, would for old habits, be used to, so that, despite/although, tag questions, the third conditional, the past perfect continuous, the future perfect and must be / must have). Some sentences can be built in two right orders, like "Turn off the computer" and "Turn the computer off": both count. A lesson has three kinds of exercise: **pick the word** (in the other language), **complete the sentence** (pick the word for the gap) and **build the sentence** (tap the English words in order to write the Portuguese sentence). Finishing a lesson opens the next one, also across units and sections; a lesson you finished always stays open.
- **Daily Review:** after the last lesson of Section 8, the trail ends with the **Daily Review / Revisão diária** (a purple sign; the button at the top of the trail jumps to it). Every day it has 6 new levels, played in order: **Practice 1**, a **story**, **Practice 2**, another story, **Practice 3** and the **Final challenge**. Practice levels bring back the exercises you got wrong before (the server remembers them, and forgets one when you get it right here). A story is 6 short lines to read (English with Portuguese below), then 3 questions about it; the two stories change every day. The final challenge has harder sentences from Sections 5 to 8. Every level pays like a lesson, and finishing the final challenge gives **double XP for 15 minutes** (lessons and songs), shown at the top of the trail. A new day starts the 6 levels again.
  - Each lesson asks its words first (a Portuguese word to match with its English word, or the other way round, picking one of 4 answers: click it, or press 1 to 4), then its gap sentences, then its sentences to build. After answering, every word and sentence shows its translation below it. Wrong answers come back at the end of the lesson.
  - Stars are a score shown at the top: **3 stars** with no mistakes, 2 with one, 1 with two or more (they shake when one goes). A lesson never fails; each mistake costs 10 sleep points instead (shown as "−10 sleep points").
  - Finishing a lesson gives **10 XP**, the **stars** and **5 gold per star**, and opens the next lesson. Lessons can be played again for more stars and gold; the best stars are kept. Your XP and gold show in the bottom bar.
  - The server holds the words, checks every answer and never sends the right answer before you answer. You must stand next to the board to start a lesson.
- **Shop:** the **Shop** (Loja) button opens the shop, where you spend gold on new outfits, pets and add-ons: **Artist** (Artista, a beret, 40), **Graduate** (Formando, a graduation cap, 80), **Fox** (Raposa, 50), **Owl** (Coruja, 70), **Glasses** (Óculos, 20), **Scarf** (Cachecol, 25), **Backpack** (Mochila, 35) and **Flower crown** (Coroa de flores, 45). The server checks the gold and gives the item; you can only wear what you bought. Everything else (the first three outfits and pets, and all colors) is free.
- **Pixel-art characters:** short 16×16 characters that face the way they walk and slide smoothly from tile to tile.
- **Your name:** the first time you play, **What's your name? / Qual é o seu nome?** asks for your name. It starts with a random invented name: keep it or type your own, then press **Start / Começar**. A name has 2 to 16 letters (accents too, like "João") or numbers, with spaces between words; the server checks it and tells everyone. Change it any time in **Settings**.
- **Settings** (Configurações), the button under the map: your **Name** (Nome), and two sound switches: **All sounds** (Todos os sons) turns the music and every other sound off or on; **Music** (Música) turns only the music off, so the birds, crickets and pages keep playing. The browser remembers the switches.
- **Outfits:** **hold Ctrl and click your character** to open a panel with three free shapes: **Traveler** (Viajante, a cap), **Guard** (Guarda, a helmet) and **Student** (Estudante, just hair), plus the ones you bought. Everyone starts as a Traveler; the server checks the choice and shows it to all players.
- **Add-ons:** wear one accessory you bought over your outfit (glasses, scarf, backpack or flower crown), or **None** (Nenhum). Pick it in the outfit panel. Only for looks.
- **Outfit colors:** pick one of 10 colors for the **Head** (Cabeça), **Body** (Corpo), **Legs** (Pernas) and **Boots** (Botas). Colors stay when you change outfit. Hover a color to see its name in English and Portuguese.
- **Pets:** a **Cat** (Gato), **Dog** (Cachorro) or **Bunny** (Coelho), or a pet you bought, follows you one tile behind. Everyone starts with a cat, and you can also pick **None** (Nenhum). Pets are only for looks.
- **Saved players:** the game remembers you in this browser. Your name, outfit, colors, pet, where you stood, your sleep points (and when you went to sleep), your quests, your XP, your lesson stars, your gold, what you bought and your add-on are saved in a database, and come back next time. If you open the game in a second tab, the new tab takes over and the old one says so.
- **Accounts:** you play right away as a guest, saved only in this browser. Click **Create account** (Criar conta) under the map and pick a username (3 to 16 letters or numbers) and a password (at least 6 characters): the character you are playing now is linked to it, with its name, looks, gold, lessons and quests. Then click **Log in** (Entrar) in any browser or computer to play that character, and **Log out** (Sair) to leave it. The username is only for logging in; your character keeps its own name.
  - Passwords are never stored: the server keeps them scrambled (scrypt with a random salt). A wrong password and a username that does not exist get the same answer, so nobody can find out which usernames exist.
  - When the game is online, serve it over **HTTPS**, so passwords are not sent as plain text.
- **Listening Room:** a new room in the east wing (Sala de escuta), with a dance floor and an old disco machine under a "Songs / Músicas" sign. Click the machine to walk up to it and pick one of 4 original songs: **Good Morning, Sun** (Easy, 4 gaps), **Rain on the Library** (Medium, 8), **Last Train Home** (Hard, 12) and **Midnight at Ternissa** (Very hard, 16).
  - The lyrics show line by line, with the Portuguese below. At a line with gaps the music stops: type the missing words and press Enter (**Replay line** plays it again). Capitals and punctuation do not count. A wrong word shows the right one, and the song goes on.
  - All gaps right gives 3 stars, 80% or more 2 stars, less 1 star; plus 10 XP and 5 gold per star. The best stars are saved.
  - The server keeps the missing words and checks every answer; the browser only gets the lines with blanks.
- **Music:** a lo-fi song plays in the background and loops. The server keeps the music clock, so everyone hears the same part of the song at the same time. It starts at your first key press or click (browsers block sound before that). Turn it off in **Settings**.
- **Speech balloons:** type a message of up to 100 characters and it pops up in a balloon at your student's mouth. Staff answer in balloons too, in English with the Portuguese below, one line after another. There is no chat log: talk to the people around you.
- **Cozy art:** a little 3D look with light from the top-left, a warm golden-hour light, a different floor in each room (a rug in the library, checkered tiles in the cafeteria, a carpet in the dormitory), clocks, framed pictures, wall lamps, menu boards and curtains, lily pads on the pond, and small moving touches: dust in the window light, petals drifting over the garden, and sparkles on the water.
- **The server is in charge:** the browser only sends requests ("move left", "walk to this tile", "chat", "this is my answer", "buy the fox"). The server checks every one and decides what happens, so players cannot cheat by changing the page.

## Tech stack

| Part | Technology | What it does here |
| --- | --- | --- |
| Language | [TypeScript](https://www.typescriptlang.org/) | JavaScript with types, used for both server and client |
| Server | [Node.js](https://nodejs.org/) 24 | Runs the game |
| Networking | [Socket.IO](https://socket.io/) | Real-time messages between browser and server, over WebSockets |
| Running TypeScript | [tsx](https://tsx.is/) | Runs the server's `.ts` files directly, without a build step |
| Client build | [Vite](https://vite.dev/) | Dev server with instant reload, and production builds |
| Graphics | HTML `<canvas>` | Draws the map, students, pets and NPCs as pixel art made in code |
| Tests | [Vitest](https://vitest.dev/) | Tests every game rule |
| Container | [Docker](https://www.docker.com/) | Packages the server so it runs the same anywhere |
| CI | [GitHub Actions](https://docs.github.com/actions) | Runs the type checks, tests and Docker build on every push |

## How to run

You need **Node.js 24** ([download](https://nodejs.org/)). Check it with `node -v`.

Open **two terminals** in the project folder.

**Terminal 1: the server**

```sh
cd server
npm install
npm run dev
```

**Terminal 2: the client**

```sh
cd client
npm install
npm run dev
```

**Test mode:** start the server with `npm run dev:open` instead of `npm run dev` to open every lesson and the Daily Review without finishing the course. The trail then shows a red "Test mode / Modo de teste" note. Use it only for testing.

Then open <http://localhost:5173> in your browser. To get a second player, open the game in a private (incognito) window or another browser. A second tab in the same browser is the same player, so it takes over from the first tab.

### The database

Saved players and accounts live in one SQLite file, `server/data/ternissa.db` (SQLite is built into Node 24, nothing to install). It is made the first time the server starts, and git ignores it. To start over with nobody saved and no accounts, stop the server and delete the file. To keep it somewhere else, set `DATABASE_PATH`, for example `DATABASE_PATH=/tmp/test.db npm run dev`.

### The music file

The song is too big for git, so it is not in the repository. Put it at `client/public/music/lofi.m4a`. To make it from a video file with [ffmpeg](https://ffmpeg.org/):

```sh
ffmpeg -i music.mp4 -vn -c:a copy -movflags +faststart client/public/music/lofi.m4a
```

If you use another song, write its length in seconds in `server/src/music.ts`. The game works without the file, just with no music.

### The Listening Room songs

The 4 songs are original: their lyrics are in `server/src/songs.ts` (the words in [brackets] are the gaps; sing them without the brackets). Make the music with an AI music tool and save each file in `client/public/songs/` with the name in `songs.ts` (for example `good-morning-sun.mp3`). Git ignores that folder.

Until a file is there, the browser's voice reads the lines, so the game works without it.

Each line needs the second it starts in the audio file. Open <http://localhost:5173/?timing>, click the disco machine and play a song: press **Space** when each line starts, and once more when the song ends. The game shows the times (also in the browser console); paste them into that song in `server/src/songs.ts`, in place of the number in `timed(4, [` (or `3.5`, `3`) and the `end:` number.

### Controls

| Key | Action |
| --- | --- |
| W A S D or arrow keys | Walk (hold to keep walking) |
| Mouse click | Walk to that tile |
| Ctrl + click yourself | Choose your outfit, its colors, your pet and your add-on |
| Quests button | See your quests and what to do next |
| Shop button | Spend your gold on new outfits, pets and add-ons |
| Click the lesson board | Open your lesson trail (1 to 4 pick an answer; building a sentence, 1 to 9 tap a word, Backspace takes it back, Enter checks; Enter continues) |
| Settings button | Change your name; turn all sounds, or only the music, off or on |
| Enter | Start typing, then Enter again to say it in a balloon and go back to walking (Enter with nothing typed, or Esc, also leaves the chat; say "hi" near a staff member to start a quest) |
| Esc | Stop typing and go back to moving, or close a panel |

## Tests

The game rules live on the server and are tested with Vitest:

```sh
cd server
npm test           # run all tests once
npm run test:watch # re-run tests every time you save a file
npm run typecheck  # check the TypeScript types
```

The client has tests too: `npx vitest run` in `client/`. `npm run build` there type-checks and builds it.

## Docker

The server can run in a Docker container. From the project folder:

```sh
docker build -t ternissa-server server
docker run --rm -p 3000:3000 -v ternissa-data:/app/data ternissa-server
```

`-v ternissa-data:/app/data` keeps the database in a Docker volume called `ternissa-data`, so saved players survive when the container stops.

Then start the client as usual (`npm run dev` in `client/`) and open <http://localhost:5173>.

Settings you can change with `-e NAME=value`:

| Setting | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3000` | The port the server listens on |
| `CLIENT_ORIGIN` | `http://localhost:5173` | The web address allowed to connect to the server |

## Project structure

```text
ternissa/
├── .github/workflows/ci.yml   GitHub Actions: tests on every push
├── .nvmrc                     The Node.js version (24), used by CI
├── client/                    The browser game
│   ├── index.html             The page: canvas, outfit, quest, shop and lesson panels, and the typing field
│   └── src/
│       ├── main.ts            Connects to the server, draws, camera, mouse and keyboard
│       ├── model3d.ts         The small 3D painter: turns 3D shapes into pixel art
│       ├── models.ts          The 3D characters and pets (their shapes)
│       ├── objects.ts         The 3D things on the map: trees, shelves, desks, beds, fences...
│       ├── spriteData.ts      Shared drawing bits: directions, walking steps, colors, pet colors
│       ├── sprites.ts         Turns the 3D models into pictures (also the whole map, once)
│       ├── tileArt.ts         The university art: the color of every pixel of every tile
│       ├── daylight.ts        Day and night from your clock: light, lamps, fireflies, pond stars
│       ├── alive.ts           Gentle motion: breathing, blinking, swaying trees, butterflies
│       ├── ambience.ts        The sounds around you: what plays, how loud (rules)
│       ├── soundEngine.ts     Makes those sounds with code (no sound files)
│       ├── cozy.ts            Small page rules: bouncing rewards, calmer motion
│       ├── greeting.ts        Clicking an NPC says "hi" for you
│       ├── screen.ts          Sharp drawing on any screen
│       ├── input.ts           Holding W A S D or arrow keys to walk
│       ├── questList.ts       The text of the Quests list (status and next step)
│       ├── account.ts         The account button text (Create account, or Logged in as …)
│       ├── shopList.ts        The shop on screen: what you may wear, Buy or Owned, prices
│       ├── trail.ts           The lesson trail: done, next and locked lessons, the path, lesson texts, the Daily Review
│       ├── sleeping.ts        Sleep on screen: beds you can sleep in, the sleeping screen, mistake costs
│       ├── listening.ts       The Listening Room on screen: line times, gaps, voice speed, the timing helper
│       ├── balloons.ts        Speech balloons: what they say, how long they stay, wrapping lines
│       ├── ambient.ts         Small moving touches: dust, petals and pond sparkles
│       ├── motion.ts          Smooth sliding between tiles (only for looks)
│       ├── petFollow.ts       How a pet follows its owner (only for looks)
│       ├── music.ts           Plays the music on time with the server's clock
│       ├── settings.ts        The Settings sound switches: what plays, and remembering them in the browser
│       ├── terms.ts           Screen text in English + Portuguese
│       └── *.test.ts          Tests for each file
└── server/                    The game server (the source of truth)
    ├── Dockerfile             Recipe for the server's Docker image
    └── src/
        ├── index.ts           Opens the database and starts the server on a port
        ├── server.ts          Turns network messages into game actions
        ├── game.ts            The game state: students, moves, click-to-walk, sleep, talking to NPCs, lessons, buying
        ├── map.ts             The university map (written as text) and its places, in English + Portuguese
        ├── movement.ts        The movement rule and the walking speed
        ├── walking.ts         Click-to-walk rules: is the click on the map, when have you arrived
        ├── pathfinding.ts     Finding the shortest way to the tile you clicked
        ├── sleep.ts           Sleep points: mistakes cost energy, sleeping fills it up in 30 minutes
        ├── npcs.ts            The university staff and where they stand
        ├── quests.ts          The three quests, answer checking and quest progress
        ├── shop.ts            The shop: items, prices, buying, and what you may wear
        ├── addons.ts          The four add-ons, in English + Portuguese
        ├── course.ts          The English course: sections, units, lessons, words and sentences
        ├── lessons.ts         The lesson rules: exercises, answer checking, stars, XP and gold
        ├── stories.ts         The short stories of the Daily Review, with their questions
        ├── review.ts          The Daily Review rules: the 6 levels of a day, wrong exercises, the XP boost
        ├── songs.ts           The Listening Room: the 4 songs, gaps, answer checking and stars
        ├── english.ts         Reading English answers: short forms, greetings, goodbyes
        ├── chat.ts            The chat rule (100 character limit)
        ├── names.ts           Random student names, and the rule for names players choose
        ├── outfits.ts         The five outfits, in English + Portuguese
        ├── colors.ts          The 10 outfit colors and the four parts you can color
        ├── pets.ts            The five pets, in English + Portuguese
        ├── music.ts           The song and the music clock
        ├── saved.ts           What is saved about a student, the player key, and checking a save
        ├── database.ts        The SQLite database where students and accounts are saved
        ├── accounts.ts        Accounts: username and password rules, scrambling and checking passwords
        └── *.test.ts          Tests for each file
```

## Original content

All art, names and maps in Ternissa are original. No assets are taken from any existing game.

Music: "Chill Morning" mix by [Settle](https://settle.fm), used with permission.
