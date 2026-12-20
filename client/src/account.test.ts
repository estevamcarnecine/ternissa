import { describe, expect, it } from "vitest";
import { accountButtonTerm, loggedInTerm } from "./account";
import { TERMS } from "./terms";

describe("the account button", () => {
  it("says Create account to a guest", () => {
    expect(accountButtonTerm(null)).toEqual(TERMS.createAccount);
    expect(TERMS.createAccount).toEqual({ en: "Create account", pt: "Criar conta" });
  });

  it("shows the username to a student with an account, in English and Portuguese", () => {
    expect(accountButtonTerm("Ana")).toEqual({ en: "Logged in as Ana", pt: "Conectado como Ana" });
    expect(loggedInTerm("Ana")).toEqual(accountButtonTerm("Ana"));
  });
});

describe("the account panel texts", () => {
  it("are all in English and Portuguese", () => {
    const terms = [
      TERMS.account,
      TERMS.createAccount,
      TERMS.logIn,
      TERMS.logOut,
      TERMS.username,
      TERMS.password,
      TERMS.accountHelp,
      TERMS.haveAccount,
      TERMS.leaveGuest,
      TERMS.pleaseWait,
      TERMS.noAnswer,
    ];
    for (const term of terms) {
      expect(term.en).not.toBe("");
      expect(term.pt).not.toBe("");
    }
  });
});
