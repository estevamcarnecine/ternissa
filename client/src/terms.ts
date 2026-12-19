// All text the client shows on screen, in English with its Portuguese
// translation. Ternissa is an English-learning game: every English term is
// shown with the Portuguese right below it.
//
// Place names (Bank, Depot, ...) come from the server with the map.

export interface Term {
  en: string;
  pt: string;
}

export const TERMS = {
  hitpoints: { en: "Hitpoints", pt: "Pontos de vida" },
  connecting: { en: "Connecting…", pt: "Conectando…" },
  disconnected: { en: "Disconnected. Trying to reconnect…", pt: "Desconectado. Tentando reconectar…" },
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
  music: { en: "Music", pt: "Música" },
  chatHint: {
    en: "Enter: chat · Esc: back to the game",
    pt: "Enter: conversar · Esc: voltar ao jogo",
  },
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
