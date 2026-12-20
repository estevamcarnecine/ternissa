// The account button and panel: what to show for a guest and for a student
// with an account. The server makes and checks accounts (see
// server/src/accounts.ts); this file only works out the texts.
// Pure functions only, so tests can check them without a browser.

import { TERMS, type Term } from "./terms";

// The button under the map: "Create account" for a guest, or who you are.
export function accountButtonTerm(account: string | null): Term {
  return account ? loggedInTerm(account) : TERMS.createAccount;
}

// "Logged in as Ana", with the Portuguese below.
export function loggedInTerm(account: string): Term {
  return { en: `Logged in as ${account}`, pt: `Conectado como ${account}` };
}
