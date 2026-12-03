import { scryptAsync } from "@noble/hashes/scrypt.js";

export const FORMAT_VERSION = 2;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_MESSAGE_BYTES = 4096;

const KEY_SIZE = 32;
const SALT_SIZE = 16;
const NONCE_SIZE = 12;
const TAG_SIZE = 16;
const HEADER_SIZE = 1 + SALT_SIZE;
const SCRYPT_PARAMS = { N: 2 ** 15, r: 8, p: 1, dkLen: KEY_SIZE };

const VARIATION_SELECTOR = "️";
const WHITESPACE = /\s/u;

const EMOJI_RANGES = [
  [0x1f600, 0x1f64f],
  [0x1f680, 0x1f6c5],
  [0x1f910, 0x1f93a],
  [0x1f950, 0x1f970],
  [0x1f980, 0x1f99d],
];

export const EMOJI_ALPHABET = EMOJI_RANGES.flatMap(([start, end]) =>
  Array.from({ length: end - start + 1 }, (_, offset) => String.fromCodePoint(start + offset))
);

const BYTE_BY_EMOJI = new Map(EMOJI_ALPHABET.map((emoji, value) => [emoji, value]));

export class StegojiError extends Error {
  constructor(message) {
    super(message);
    this.name = "StegojiError";
  }
}

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

const bytesToEmojis = (bytes) => Array.from(bytes, (byte) => EMOJI_ALPHABET[byte]).join("");

const emojisToBytes = (text) => {
  const bytes = [];
  for (const char of text.replaceAll(VARIATION_SELECTOR, "")) {
    if (WHITESPACE.test(char)) {
      continue;
    }
    const byte = BYTE_BY_EMOJI.get(char);
    if (byte === undefined) {
      throw new StegojiError(`'${char}' is not a Stegoji emoji`);
    }
    bytes.push(byte);
  }
  return Uint8Array.from(bytes);
};

const concatBytes = (...parts) => {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
};

const deriveKey = async (password, salt, usage) => {
  const raw = await scryptAsync(encoder.encode(password), salt, SCRYPT_PARAMS);
  try {
    return await crypto.subtle.importKey("raw", raw, "AES-GCM", false, [usage]);
  } finally {
    raw.fill(0);
  }
};

export const encrypt = async (message, password) => {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new StegojiError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  const plaintext = encoder.encode(message);
  if (plaintext.length > MAX_MESSAGE_BYTES) {
    throw new StegojiError(`Message must be at most ${MAX_MESSAGE_BYTES} bytes`);
  }

  const salt = crypto.getRandomValues(new Uint8Array(SALT_SIZE));
  const nonce = crypto.getRandomValues(new Uint8Array(NONCE_SIZE));
  const header = concatBytes(Uint8Array.of(FORMAT_VERSION), salt);
  const key = await deriveKey(password, salt, "encrypt");

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: nonce, additionalData: header, tagLength: TAG_SIZE * 8 },
    key,
    plaintext
  );

  return bytesToEmojis(concatBytes(header, nonce, new Uint8Array(ciphertext)));
};

export const decrypt = async (emojis, password) => {
  const payload = emojisToBytes(emojis);
  if (payload.length < HEADER_SIZE + NONCE_SIZE + TAG_SIZE) {
    throw new StegojiError("The message is too short to be a Stegoji message");
  }

  const header = payload.subarray(0, HEADER_SIZE);
  const nonce = payload.subarray(HEADER_SIZE, HEADER_SIZE + NONCE_SIZE);
  const ciphertext = payload.subarray(HEADER_SIZE + NONCE_SIZE);

  if (header[0] !== FORMAT_VERSION) {
    throw new StegojiError("Unsupported Stegoji message version");
  }

  const key = await deriveKey(password, header.subarray(1), "decrypt");

  let plaintext;
  try {
    plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: nonce, additionalData: header, tagLength: TAG_SIZE * 8 },
      key,
      ciphertext
    );
  } catch {
    throw new StegojiError("Wrong password, or the message was changed");
  }

  try {
    return decoder.decode(plaintext);
  } catch {
    throw new StegojiError("The message is not valid text");
  }
};
