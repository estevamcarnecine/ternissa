// All text the client shows on screen, in English with its Portuguese
// translation. Ternissa is an English-learning game: every English term is
// shown with the Portuguese right below it.
//
// Place names (Library, Garden, ...), NPC names, quests and lesson names come
// from the server.

export interface Term {
  en: string;
  pt: string;
}

export const TERMS = {
  sleepPoints: { en: "Sleep points", pt: "Pontos de sono" },
  connecting: { en: "Connecting…", pt: "Conectando…" },
  disconnected: { en: "Disconnected. Trying to reconnect…", pt: "Desconectado. Tentando reconectar…" },
  otherTab: { en: "You opened the game in another tab.", pt: "Você abriu o jogo em outra aba." },
  outfit: { en: "Outfit", pt: "Roupa" },
  chooseOutfit: { en: "Choose your outfit", pt: "Escolha sua roupa" },
  colors: { en: "Colors", pt: "Cores" },
  head: { en: "Head", pt: "Cabeça" },
  body: { en: "Body", pt: "Corpo" },
  legs: { en: "Legs", pt: "Pernas" },
  boots: { en: "Boots", pt: "Botas" },
  pet: { en: "Pet", pt: "Mascote" },
  noPet: { en: "None", pt: "Nenhum" },
  close: { en: "Close", pt: "Fechar" },
  // The Settings window (also asks a new student for their name).
  settings: { en: "Settings", pt: "Configurações" },
  whatsYourName: { en: "What's your name?", pt: "Qual é o seu nome?" },
  welcomeHelp: {
    en: "Welcome to Ternissa University! Keep this name or type your own. You can change it later in Settings.",
    pt: "Bem-vindo à Universidade Ternissa! Fique com este nome ou digite o seu. Você pode mudar depois em Configurações.",
  },
  name: { en: "Name", pt: "Nome" },
  saveName: { en: "Save name", pt: "Salvar nome" },
  start: { en: "Start", pt: "Começar" },
  nameSaved: { en: "Name saved!", pt: "Nome salvo!" },
  allSounds: { en: "All sounds", pt: "Todos os sons" },
  music: { en: "Music", pt: "Música" },
  quests: { en: "Quests", pt: "Missões" }, // the button and the title of the quest list
  notStarted: { en: "Not started", pt: "Não iniciada" },
  inProgress: { en: "In progress", pt: "Em andamento" },
  questDone: { en: "Done", pt: "Concluída" },
  chatHint: {
    en: "WASD or arrows: walk · Click: walk there · Enter: talk · Esc: back to the game · Ctrl + click yourself: outfit",
    pt: "WASD ou setas: andar · Clique: andar até lá · Enter: falar · Esc: voltar ao jogo · Ctrl + clique em você: roupa",
  },
  chatPlaceholder: { en: "Press Enter to talk", pt: "Aperte Enter para falar" }, // inside the empty typing field
  sayHi: { en: "Click to say hi!", pt: "Clique para dizer oi!" }, // shown above an NPC when you are close
  lessons: { en: "Lessons", pt: "Lições" }, // the sign over the lesson board
  clickToStudy: { en: "Click to study!", pt: "Clique para estudar!" }, // above the board when you are close
  // The Listening Room (see listening.ts)
  songs: { en: "Songs", pt: "Músicas" }, // the sign over the disco machine
  clickToListen: { en: "Click to listen!", pt: "Clique para ouvir!" }, // above the machine when you are close
  chooseSong: { en: "Choose a song", pt: "Escolha uma música" },
  play: { en: "Play", pt: "Tocar" },
  listenAndType: { en: "Listen and type the missing words", pt: "Ouça e escreva as palavras que faltam" },
  replayLine: { en: "Replay line", pt: "Repetir linha" },
  check: { en: "Check", pt: "Verificar" },
  stopSong: { en: "Stop", pt: "Parar" },
  songComplete: { en: "Song complete!", pt: "Música concluída!" },
  backToSongs: { en: "Back to songs", pt: "Voltar às músicas" },
  loadingSong: { en: "Loading the song…", pt: "Carregando a música…" },
  voiceMode: {
    en: "No song file yet: a voice reads the lyrics.",
    pt: "Ainda não há o arquivo da música: uma voz lê a letra.",
  },
  timingHelp: {
    en: "Timing: press Space when each line starts, and once more when the song ends.",
    pt: "Tempo: aperte Espaço quando cada linha começar, e mais uma vez quando a música acabar.",
  },
  timingDone: { en: "Paste these times into server/src/songs.ts", pt: "Cole estes tempos em server/src/songs.ts" },
  englishLessons: { en: "English lessons", pt: "Lições de inglês" }, // the title of the lesson trail
  xp: { en: "XP", pt: "Experiência" }, // shown as "XP: 40"
  pickEnglish: { en: "Pick the English word", pt: "Escolha a palavra em inglês" },
  pickPortuguese: { en: "Pick the Portuguese word", pt: "Escolha a palavra em português" },
  completeSentence: { en: "Complete the sentence", pt: "Complete a frase" },
  writeInEnglish: { en: "Write this in English", pt: "Escreva isto em inglês" },
  // The Daily Review: 6 new levels every day, after the last lesson of the course.
  dailyReview: { en: "Daily Review", pt: "Revisão diária" },
  todaysLevels: { en: "Today's levels", pt: "Níveis de hoje" },
  readStory: { en: "Read the story", pt: "Leia a história" },
  answerQuestion: { en: "Answer the question", pt: "Responda à pergunta" },
  iReadIt: { en: "I read it", pt: "Eu li" },
  boostWon: { en: "Double XP for 15 minutes!", pt: "XP em dobro por 15 minutos!" },
  testMode: { en: "Test mode: everything is open", pt: "Modo de teste: tudo está aberto" },
  correct: { en: "Correct!", pt: "Correto!" },
  continue: { en: "Continue", pt: "Continuar" },
  quitLesson: { en: "Quit", pt: "Sair" },
  lessonComplete: { en: "Lesson complete!", pt: "Lição concluída!" },
  // Too tired: a mistake took the last sleep points, so the lesson or song stopped.
  tooTired: { en: "You're too tired!", pt: "Você está cansado demais!" },
  tooTiredHelp: {
    en: "Every mistake costs sleep points. Sleep in a Dormitory bed to fill them up again.",
    pt: "Cada erro custa pontos de sono. Durma em uma cama do dormitório para enchê-los de novo.",
  },
  // Right-clicking a Dormitory bed.
  wantToSleep: { en: "Do you want to sleep?", pt: "Você quer dormir?" },
  sleepHelp: {
    en: "Sleeping logs you out. Your energy fills up again in 30 minutes.",
    pt: "Ao dormir, você sai do jogo. Sua energia enche de novo em 30 minutos.",
  },
  sleep: { en: "Sleep", pt: "Dormir" },
  notNow: { en: "Not now", pt: "Agora não" },
  // The sleeping screen.
  sleeping: { en: "Sleeping…", pt: "Dormindo…" },
  wakeUp: { en: "Wake up", pt: "Acordar" },
  rested: { en: "You are fully rested!", pt: "Você descansou totalmente!" },
  bestStars: { en: "Best", pt: "Melhor" }, // shown as "Best: ★★★" after playing a lesson again
  gold: { en: "Gold", pt: "Ouro" }, // shown as "Gold: 45"
  shop: { en: "Shop", pt: "Loja" }, // the button and the title of the shop
  buy: { en: "Buy", pt: "Comprar" },
  owned: { en: "Owned", pt: "Comprado" },
  outfits: { en: "Outfits", pt: "Roupas" },
  pets: { en: "Pets", pt: "Mascotes" },
  addons: { en: "Add-ons", pt: "Acessórios" },
  addon: { en: "Add-on", pt: "Acessório" }, // the section in the outfit panel
  noAddon: { en: "None", pt: "Nenhum" },
  buyInShop: { en: "Earn gold in lessons, then buy more in the Shop!", pt: "Ganhe ouro nas lições e compre mais na Loja!" },
  // The account panel (see account.ts)
  account: { en: "Account", pt: "Conta" }, // the title of the account panel
  createAccount: { en: "Create account", pt: "Criar conta" },
  logIn: { en: "Log in", pt: "Entrar" },
  logOut: { en: "Log out", pt: "Sair" },
  username: { en: "Username", pt: "Nome de usuário" },
  password: { en: "Password", pt: "Senha" },
  accountHelp: {
    en: "Save your character and play it on any computer.",
    pt: "Salve seu personagem e jogue em qualquer computador.",
  },
  haveAccount: { en: "Already have an account?", pt: "Já tem uma conta?" },
  leaveGuest: {
    en: "Logging in leaves this guest character behind.",
    pt: "Ao entrar, este personagem convidado fica para trás.",
  },
  pleaseWait: { en: "Please wait…", pt: "Aguarde…" },
  noAnswer: { en: "The server did not answer. Try again.", pt: "O servidor não respondeu. Tente de novo." },
} satisfies Record<string, Term>;

// Fill a page element with a term: English on one line, Portuguese right below.
// `extra` is added after the English (for example ": 85 / 100").
export function showTerm(element: HTMLElement, term: Term, extra = ""): void {
  const en = document.createElement("div");
  en.className = "en";
  en.textContent = term.en + extra;
  const pt = document.createElement("div");
  pt.className = "pt";
  pt.textContent = term.pt;
  element.replaceChildren(en, pt);
}
