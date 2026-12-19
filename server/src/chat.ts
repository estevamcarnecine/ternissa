// The chat rule: is a message allowed, and what text do we actually send?

export const MAX_CHAT_LENGTH = 100;

// Count characters the way a person would. JavaScript's .length counts some
// emoji (like 🙂) as 2, but spreading the text into a list counts them as 1.
export function countCharacters(text: string): number {
  return [...text].length;
}

// Returns the cleaned message, or undefined if the message is not allowed.
// Never trust the client: the input could be anything, not just text.
export function cleanChatMessage(input: unknown): string | undefined {
  if (typeof input !== "string") return undefined;

  const text = input.trim();
  if (text.length === 0) return undefined;
  if (countCharacters(text) > MAX_CHAT_LENGTH) return undefined;

  return text;
}
