import { randomInt } from 'node:crypto';

// No 0/O or 1/I/L, so a code can be read out and typed at the gate.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export function newCode() {
  const chars = Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]);
  return chars.join('').match(/.{4}/g).join('-');
}

// Accepts "abcd efgh jkmn", "ABCDEFGHJKMN" or "ABCD-EFGH-JKMN".
export function normalizeCode(input) {
  const clean = String(input ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return clean.match(/.{1,4}/g)?.join('-') ?? '';
}
