# Ternissa

[![CI](https://github.com/estevamcarnecine/ternissa/actions/workflows/ci.yml/badge.svg)](https://github.com/estevamcarnecine/ternissa/actions/workflows/ci.yml)

A small multiplayer tile-based RPG and English-learning game with original art, names and maps, inspired by classic 2D online RPGs. Every English word in the game shows its Portuguese translation right below it.
The `server/` folder (Node.js, TypeScript, Socket.IO) runs the game and decides movement, combat and chat.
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

<!-- ![Two players moving, chatting and fighting a Mossling](docs/demo.gif) -->

## Features

- **Learn English while you play:** every place and screen text is shown in English with the Portuguese below it (Bank / Banco, Post Office / Correios, Hitpoints / Pontos de vida, ...).
- **A village:** a 30×20 world with a **Depot** (Depósito), a **Bank** (Banco), a **Post Office** (Correios), six **Houses** (Casas), roads, and a fenced **Hunting Zone** (Zona de Caça) with trees. The camera follows your character. The bank and post office can be visited; their features come later, together with player accounts.
- **Multiplayer:** every browser tab is a new player with a random name, and everyone sees everyone move in real time.
- **Pixel-art characters:** short 16×16 characters that face the way they walk and slide smoothly from tile to tile.
- **Outfits:** the **Outfit** (Roupa) button opens a panel with three shapes: **Traveler** (Viajante, a cap), **Guard** (Guarda, a helmet) and **Student** (Estudante, just hair). Everyone starts as a Traveler; the server checks the choice and shows it to all players.
- **Outfit colors:** pick one of 10 colors for the **Head** (Cabeça), **Body** (Corpo), **Legs** (Pernas) and **Boots** (Botas). Colors stay when you change outfit. Hover a color to see its name in English and Portuguese.
- **Pets:** a **Cat** (Gato), **Dog** (Cachorro) or **Bunny** (Coelho) follows you one tile behind. Everyone starts with a cat, and you can also pick **None** (Nenhum). Pets are only for looks: they don't fight or change any numbers.
- **Music:** the **Music** (Música) button plays a YouTube lo-fi live stream in a small box in the corner. Because it is live, everyone hears the same song at the same time. Click again to turn it off. To change the stream, put another video id in `server/src/music.ts`.
- **Chat:** plain text messages of up to 100 characters, shown as `Name: text`.
- **Hitpoints:** characters have 100 HP, creatures have 50 HP.
- **Combat:** stand right next to the Mossling and click it to hit it for 1–30 damage. It hits back for 1–15 once per second. A dead Mossling comes back after 5 seconds; a character at 0 HP goes back to the start with full HP.
- **Chasing:** the Mossling lives in the hunting zone and never leaves it. It hunts the nearest character inside the hunting zone within 6 steps, walking around obstacles, twice as fast as it wanders. Leave the hunting zone or get far away and it gives up.
- **Protection zone:** the sandy floor of the depot, where you start. Nobody can fight there and characters heal 5 HP every 2 seconds.
- **The server is in charge:** the browser only sends requests ("move left", "attack"). The server checks every one and decides what happens, so players cannot cheat by changing the page.

## Tech stack

| Part | Technology | What it does here |
| --- | --- | --- |
| Language | [TypeScript](https://www.typescriptlang.org/) | JavaScript with types, used for both server and client |
| Server | [Node.js](https://nodejs.org/) 24 | Runs the game |
| Networking | [Socket.IO](https://socket.io/) | Real-time messages between browser and server, over WebSockets |
| Running TypeScript | [tsx](https://tsx.is/) | Runs the server's `.ts` files directly, without a build step |
| Client build | [Vite](https://vite.dev/) | Dev server with instant reload, and production builds |
| Graphics | HTML `<canvas>` | Draws the map, players and monster as simple shapes |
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

Then open <http://localhost:5173> in your browser. Open a second tab to get a second player.

### Controls

| Key | Action |
| --- | --- |
| Arrow keys | Move one tile |
| Mouse click | Attack the Mossling when you stand right next to it, outside the protection zone |
| Outfit button | Choose your outfit, its colors and your pet |
| Music button | Turn the background music on or off |
| Enter | Start typing a chat message, then Enter again to send |
| Esc | Stop typing and go back to moving, or close the outfit panel |

## Tests

The game rules live on the server and are tested with Vitest:

```sh
cd server
npm test           # run all tests once
npm run test:watch # re-run tests every time you save a file
npm run typecheck  # check the TypeScript types
```

The client has no tests yet. `npm run build` in `client/` type-checks and builds it.

## Docker

The server can run in a Docker container. From the project folder:

```sh
docker build -t ternissa-server server
docker run --rm -p 3000:3000 ternissa-server
```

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
│   ├── index.html             The page: canvas, outfit panel and chat box
│   └── src/
│       ├── main.ts            Connects to the server, draws, camera, mouse and keyboard
│       ├── spriteData.ts      Pixel art for characters, pets and the creature, written as letters
│       ├── sprites.ts         Turns the pixel art into pictures
│       ├── motion.ts          Smooth sliding between tiles (only for looks)
│       ├── petFollow.ts       How a pet follows its owner (only for looks)
│       ├── music.ts           The YouTube music box
│       ├── terms.ts           Screen text in English + Portuguese
│       └── *.test.ts          Tests for the pixel art, the sliding, pet following and music
└── server/                    The game server (the source of truth)
    ├── Dockerfile             Recipe for the server's Docker image
    └── src/
        ├── index.ts           Starts the server on a port
        ├── server.ts          Turns network messages into game actions
        ├── game.ts            The game state: players, moves, chat, attacks
        ├── map.ts             The village map (written as text) and its places, in English + Portuguese
        ├── movement.ts        The movement rule
        ├── chat.ts            The chat rule (100 character limit)
        ├── combat.ts          Hitpoints, random damage, attack speed, healing
        ├── monster.ts         Monster rules: death, respawn, walking
        ├── pathfinding.ts     How the creature finds its way to you
        ├── names.ts           Random player names
        ├── outfits.ts         The three outfits, in English + Portuguese
        ├── colors.ts          The 10 outfit colors and the four parts you can color
        ├── pets.ts            The three pets, in English + Portuguese
        ├── music.ts           Which YouTube live stream everyone listens to
        └── *.test.ts          Tests for each file
```

## Original content

All art, names and maps in Ternissa are original. No assets are taken from any existing game.
