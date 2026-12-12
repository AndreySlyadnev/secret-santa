import { randomBytes, randomInt } from "crypto";

// Алфавит без похожих символов (нет 0/O, 1/l/I).
const SLUG_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

/** Криптостойкий случайный токен (по умолчанию 24 байта → 32 символа base64url). */
export function generateToken(bytes = 24): string {
  return randomBytes(bytes).toString("base64url");
}

/** Короткий человекочитаемый идентификатор группы (по умолчанию 6 символов). */
export function generateSlug(length = 6): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += SLUG_ALPHABET[randomInt(SLUG_ALPHABET.length)];
  }
  return out;
}
