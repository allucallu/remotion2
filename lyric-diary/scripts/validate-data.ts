import fs from "node:fs";
import path from "node:path";
import type { BeatsData, LyricLine, SectionType, SongMeta } from "../src/core/types";

const VALID_SECTIONS: Set<SectionType> = new Set([
  "intro",
  "verse",
  "prechorus",
  "chorus",
  "bridge",
  "interlude",
  "outro",
]);

const VALID_THEMES = new Set([
  "cream-journal",
  "midnight-study",
  "pastel-scrapbook",
  "kraft-craft",
]);

const rootDir = path.resolve(__dirname, "..");
const dataDir = path.join(rootDir, "data");

const errors: string[] = [];

function fail(msg: string) {
  errors.push(msg);
}

// 1. Validate song.json
const songPath = path.join(dataDir, "song.json");
if (!fs.existsSync(songPath)) {
  fail("Missing data/song.json");
} else {
  const song = JSON.parse(fs.readFileSync(songPath, "utf-8")) as SongMeta;
  if (!song.title || typeof song.title !== "string") fail("song.json: title is required");
  if (!song.artist || typeof song.artist !== "string") fail("song.json: artist is required");
  if (!VALID_THEMES.has(song.theme)) fail(`song.json: invalid theme "${song.theme}"`);
  if (typeof song.offsetSec !== "number") fail("song.json: offsetSec must be a number");
  const audioFull = path.join(rootDir, "public", song.audioFile);
  if (!fs.existsSync(audioFull)) fail(`song.json: audioFile not found at public/${song.audioFile}`);
}

// 2. Validate lyrics.json
const lyricsPath = path.join(dataDir, "lyrics.json");
if (!fs.existsSync(lyricsPath)) {
  fail("Missing data/lyrics.json");
} else {
  const lyrics = JSON.parse(fs.readFileSync(lyricsPath, "utf-8")) as LyricLine[];
  if (!Array.isArray(lyrics) || lyrics.length === 0) {
    fail("lyrics.json: must be a non-empty array");
  } else {
    const seenIds = new Set<string>();
    for (let i = 0; i < lyrics.length; i++) {
      const line = lyrics[i];
      if (!line.id) fail(`lyrics[${i}]: missing id`);
      if (seenIds.has(line.id)) fail(`lyrics[${i}]: duplicate id "${line.id}"`);
      seenIds.add(line.id);

      if (!line.text || !line.text.trim()) fail(`lyrics[${i}] (${line.id}): empty text`);
      if (!VALID_SECTIONS.has(line.section)) fail(`lyrics[${i}] (${line.id}): invalid section "${line.section}"`);
      if (!(line.start < line.end)) fail(`lyrics[${i}] (${line.id}): start (${line.start}) must be < end (${line.end})`);

      if (i > 0) {
        const prev = lyrics[i - 1];
        if (prev.end > line.start) {
          fail(`lyrics[${i}] (${line.id}): overlaps previous line ${prev.id} (${prev.end} > ${line.start})`);
        }
      }

      if (line.words && line.words.length > 0) {
        for (let w = 0; w < line.words.length; w++) {
          const word = line.words[w];
          if (!(word.start < word.end)) {
            fail(`lyrics[${i}].words[${w}] (${line.id} "${word.text}"): start >= end (${word.start} >= ${word.end})`);
          }
          if (word.start < line.start - 0.001 || word.end > line.end + 0.001) {
            fail(`lyrics[${i}].words[${w}] (${line.id} "${word.text}"): [${word.start}, ${word.end}] outside line [${line.start}, ${line.end}]`);
          }
          if (w > 0 && line.words[w - 1].end > word.start + 0.001) {
            fail(`lyrics[${i}].words[${w}] (${line.id} "${word.text}"): overlaps previous word`);
          }
        }
      }
    }
  }
}

// 3. Validate beats.json
const beatsPath = path.join(dataDir, "beats.json");
if (!fs.existsSync(beatsPath)) {
  fail("Missing data/beats.json");
} else {
  const beats = JSON.parse(fs.readFileSync(beatsPath, "utf-8")) as BeatsData;
  if (typeof beats.bpm !== "number" || beats.bpm <= 0) fail("beats.json: invalid bpm");
  if (!Array.isArray(beats.beats) || beats.beats.length === 0) fail("beats.json: empty beats[]");
  if (!Array.isArray(beats.downbeats) || beats.downbeats.length === 0) fail("beats.json: empty downbeats[]");
}

if (errors.length > 0) {
  console.error(`Validation FAILED (${errors.length} errors):`);
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log("Validation PASSED: song.json, lyrics.json, and beats.json are valid.");
