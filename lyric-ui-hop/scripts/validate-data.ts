import fs from "node:fs";
import path from "node:path";
import type { BeatsData, KeywordRule, LyricLine, SectionType, SongMeta } from "../src/core/types";

const VALID_SECTIONS: Set<SectionType> = new Set([
  "intro", "verse", "prechorus", "chorus", "bridge", "interlude", "outro",
]);
const VALID_FORMATS = new Set(["9:16", "1:1", "4:5"]);

const rootDir = path.resolve(__dirname, "..");
const dataDir = path.join(rootDir, "data");
const errors: string[] = [];

const fail = (m: string) => errors.push(m);

// 1. song.json
const songPath = path.join(dataDir, "song.json");
if (!fs.existsSync(songPath)) {
  fail("Missing data/song.json");
} else {
  const song = JSON.parse(fs.readFileSync(songPath, "utf-8")) as SongMeta;
  if (!song.title) fail("song.json: missing title");
  if (!song.artist) fail("song.json: missing artist");
  if (!VALID_FORMATS.has(song.format)) fail(`song.json: invalid format "${song.format}"`);
  if (typeof song.offsetSec !== "number") fail("song.json: offsetSec must be a number");
  const audioFull = path.join(rootDir, "public", song.audioFile);
  if (!fs.existsSync(audioFull)) fail(`song.json: missing public/${song.audioFile}`);
}

// 2. lyrics.json
const lyricsPath = path.join(dataDir, "lyrics.json");
if (!fs.existsSync(lyricsPath)) {
  fail("Missing data/lyrics.json");
} else {
  const lyrics = JSON.parse(fs.readFileSync(lyricsPath, "utf-8")) as LyricLine[];
  if (!Array.isArray(lyrics) || lyrics.length === 0) {
    fail("lyrics.json: empty array");
  } else {
    const seen = new Set<string>();
    for (let i = 0; i < lyrics.length; i++) {
      const l = lyrics[i];
      if (!l.id) fail(`lyrics[${i}]: missing id`);
      if (seen.has(l.id)) fail(`lyrics[${i}]: duplicate id "${l.id}"`);
      seen.add(l.id);
      if (!l.text || !l.text.trim()) fail(`lyrics[${i}]: empty text`);
      if (!VALID_SECTIONS.has(l.section)) fail(`lyrics[${i}]: invalid section "${l.section}"`);
      if (!(l.start < l.end)) fail(`lyrics[${i}] (${l.id}): start >= end`);
      if (i > 0 && lyrics[i - 1].end > l.start) {
        fail(`lyrics[${i}] (${l.id}): overlaps ${lyrics[i - 1].id}`);
      }
      if (l.words) {
        for (let w = 0; w < l.words.length; w++) {
          const wd = l.words[w];
          if (!(wd.start < wd.end)) fail(`${l.id}.words[${w}]: start >= end`);
          if (wd.start < l.start - 0.001 || wd.end > l.end + 0.001) {
            fail(`${l.id}.words[${w}]: outside line range`);
          }
          if (w > 0 && l.words[w - 1].end > wd.start + 0.001) {
            fail(`${l.id}.words[${w}]: overlaps previous word`);
          }
        }
      }
    }
  }
}

// 3. beats.json
const beatsPath = path.join(dataDir, "beats.json");
if (!fs.existsSync(beatsPath)) {
  fail("Missing data/beats.json");
} else {
  const beats = JSON.parse(fs.readFileSync(beatsPath, "utf-8")) as BeatsData;
  if (!beats.bpm || beats.bpm <= 0) fail("beats.json: invalid bpm");
  if (!Array.isArray(beats.beats) || beats.beats.length === 0) fail("beats.json: empty beats");
}

// 4. keywords.json
const kwPath = path.join(dataDir, "keywords.json");
if (!fs.existsSync(kwPath)) {
  fail("Missing data/keywords.json");
} else {
  const kw = JSON.parse(fs.readFileSync(kwPath, "utf-8")) as KeywordRule[];
  if (!Array.isArray(kw) || kw.length === 0) fail("keywords.json: empty rules");
}

if (errors.length > 0) {
  console.error(`Validation FAILED (${errors.length} errors):`);
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}
console.log("Validation PASSED: song.json, lyrics.json, beats.json, and keywords.json are valid.");
