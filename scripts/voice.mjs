// npm run voice: records the narration of src/video-lines.js to public/voice/*.mp3 and writes the timing of every line.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { VIDEOS } from "../src/video-lines.js";

// The Windows voice misreads these words (קופון came out as kofon), so it gets them with vowel points.
const SAY = {
  קופון: "קוּפּוֹן", קופונים: "קוּפּוֹנִים", היוון: "הִוּוּן", מרווח: "מִרְוָח", המרווח: "הַמִּרְוָח", כופלים: "כּוֹפְלִים", המלוכלך: "הַמְּלוּכְלָךְ", מוסכמת: "מוּסְכֶּמֶת",
  מקולי: "מָקוֹלִי", מלווה: "מַלְוֶה", ללווה: "לַלּוֹוֶה", משתנה: "מִשְׁתַּנָּה", נדנדה: "נַדְנֵדָה", הקירוב: "הַקֵּירוּב", דולר: "דּוֹלָר", תיק: "תִּיק", נקודות: "נְקוּדּוֹת", משתלם: "מִשְׁתַּלֵּם", מחברים: "מְחַבְּרִים", הנחה: "הֲנָחָה", נייר: "נְיָר", ומחברים: "וּמְחַבְּרִים",
};
const PREFIX = { ה: "הַ", ו: "וְ", ב: "בַּ", ל: "לַ", מה: "מֵהַ" };
const spoken = (text) => text.replace(/[א-ת]+/g, (w) => {
  if (SAY[w]) return SAY[w];
  const [, p, rest] = w.match(/^(מה|[הובל])(.+)$/) ?? [];
  return SAY[rest] ? PREFIX[p] + SAY[rest] : w;
});

const GAP = 0.6, RATE = 24000, dir = mkdtempSync(join(tmpdir(), "voice-")), jobs = [], times = {};
for (const [id, v] of Object.entries(VIDEOS)) v.shots.flat().forEach(([, text], i) => jobs.push({ id, text: spoken(text), file: join(dir, `${id}-${i}.wav`) }));
writeFileSync(join(dir, "list.json"), JSON.stringify(jobs));
execFileSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "scripts/voice.ps1", "-List", join(dir, "list.json")], { stdio: "inherit" });
mkdirSync("public/voice", { recursive: true });
const pcm = (f) => execFileSync("ffmpeg", ["-v", "error", "-i", f, "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse", "-ac", "1", "-ar", String(RATE), "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
for (const id of Object.keys(VIDEOS)) {
  const parts = [], start = []; let n = 0;
  const add = (b) => { parts.push(b); n += b.length / 2; }, quiet = (s) => Buffer.alloc(Math.round(s * RATE) * 2);
  add(quiet(0.2));
  for (const j of jobs.filter((x) => x.id === id)) { start.push(+(n / RATE).toFixed(2)); add(pcm(j.file)); add(quiet(GAP)); }
  add(quiet(0.8)); times[id] = [...start, +(n / RATE).toFixed(2)];
  writeFileSync(join(dir, id + ".pcm"), Buffer.concat(parts));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "s16le", "-ar", String(RATE), "-ac", "1", "-i", join(dir, id + ".pcm"), "-af", "loudnorm=I=-17", "-ar", String(RATE), "-b:a", "40k", `public/voice/${id}.mp3`]);
}
writeFileSync("src/video-times.js", `// Written by scripts/voice.mjs: when each line starts, then the length, in seconds\nexport const TIMES = ${JSON.stringify(times, null, 1).replace(/\n\s\s+/g, " ").replace(/\n \]/g, "]")};\n`);
rmSync(dir, { recursive: true });
for (const [id, t] of Object.entries(times)) console.log(id, t.at(-1) + "s", Math.round(readFileSync(`public/voice/${id}.mp3`).length / 1024) + "KB");
