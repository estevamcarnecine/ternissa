// All text the client shows on screen, in English with its Portuguese
// translation. Ternissa is an English-learning game: every English term is
// shown with the Portuguese right below it.
//
// Place names (Library, Garden, ...), NPC names and quests come from the server.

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
  sound: { en: "Sound", pt: "Som" }, // the button that turns music and sounds on and off
  quests: { en: "Quests", pt: "Missões" }, // the button and the title of the quest list
  notStarted: { en: "Not started", pt: "Não iniciada" },
  inProgress: { en: "In progress", pt: "Em andamento" },
  questDone: { en: "Done", pt: "Concluída" },
  chatHint: {
    en: "WASD or arrows: walk · Click: walk there · Enter: talk · Esc: back to the game · Right-click yourself: outfit",
    pt: "WASD ou setas: andar · Clique: andar até lá · Enter: falar · Esc: voltar ao jogo · Clique direito em você: roupa",
  },
  chatPlaceholder: { en: "Press Enter to talk", pt: "Aperte Enter para falar" }, // inside the empty typing field
  sayHi: { en: "Say \"hi\" in the chat!", pt: "Diga \"hi\" no chat!" }, // shown above an NPC when you are close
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
