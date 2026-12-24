import { DATA } from "./content.enc.js";

// Filled after the right code is entered. The readable text is in private/, which is not in git.
export const C = { CALC: "https://barazaninaor.github.io/ai_operations/" };
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function open(code) {
  const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: bytes(DATA.salt), iterations: DATA.rounds }, raw, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const out = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(DATA.iv) }, key, bytes(DATA.text));
  Object.assign(C, JSON.parse(new TextDecoder().decode(out)));
  return true;
}
