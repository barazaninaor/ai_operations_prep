// Encrypts private/content.js into src/content.enc.js. Usage: npm run lock -- <code>
import { webcrypto as w } from "node:crypto";
import { writeFileSync } from "node:fs";
const code = process.argv[2];
if (!code) { console.error("Usage: npm run lock -- <code>"); process.exit(1); }
const content = { ...(await import("../private/content.js")) }, t = new TextEncoder(), rounds = 1000000;
const salt = w.getRandomValues(new Uint8Array(16)), iv = w.getRandomValues(new Uint8Array(12)), b64 = (x) => Buffer.from(x).toString("base64");
const raw = await w.subtle.importKey("raw", t.encode(code), "PBKDF2", false, ["deriveKey"]);
const key = await w.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, raw, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const text = await w.subtle.encrypt({ name: "AES-GCM", iv }, key, t.encode(JSON.stringify(content)));
writeFileSync(new URL("../src/content.enc.js", import.meta.url), `export const DATA = ${JSON.stringify({ rounds, salt: b64(salt), iv: b64(iv), text: b64(text) })};\n`);
