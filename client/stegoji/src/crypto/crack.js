import { decrypt, StegojiError } from "./stegoji";

export const COMMON_PASSWORDS = [
  "password", "123456", "123456789", "12345678", "qwerty", "abc123",
  "password1", "111111", "123123", "iloveyou", "admin", "welcome",
  "monkey", "letmein", "dragon", "sunshine", "princess", "football",
  "charlie", "aa123456", "donald", "qwerty123", "password123", "trustno1",
  "whatever", "superman", "batman", "master", "shadow", "michael",
  "ninja123", "baseball", "starwars", "computer", "hunter2", "secret123",
];

export async function crackPassword(emojis, passwords, { onProgress, signal } = {}) {
  const total = passwords.length;

  for (let index = 0; index < total; index += 1) {
    if (signal?.aborted) {
      return { status: "cancelled", tried: index };
    }

    const password = passwords[index];
    try {
      const message = await decrypt(emojis, password);
      onProgress?.(index + 1, total, password);
      return { status: "found", password, message, tried: index + 1 };
    } catch (error) {
      if (!(error instanceof StegojiError)) {
        throw error;
      }
      if (error.message !== "Wrong password, or the message was changed") {
        return { status: "invalid", reason: error.message };
      }
    }

    onProgress?.(index + 1, total, password);
  }

  return { status: "exhausted", tried: total };
}

export function parseWordlist(text) {
  const seen = new Set();
  for (const line of text.split("\n")) {
    const word = line.trim();
    if (word) {
      seen.add(word);
    }
  }
  return [...seen];
}
