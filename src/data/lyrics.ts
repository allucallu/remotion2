import lyricsTimestamps from "./lyrics-timestamps.json";
import { FPS } from "../theme";

/**
 * Production Cut Window: 00:05.00 -> 01:30.00 (85.00s / 2550 frames @ 30fps)
 */
export const CLIP_START_SEC = 5;
export const CLIP_END_SEC = 90;
export const CLIP_START_FRAME = CLIP_START_SEC * FPS; // 150
export const CLIP_END_FRAME = CLIP_END_SEC * FPS; // 2700
export const CLIP_DURATION_FRAMES = CLIP_END_FRAME - CLIP_START_FRAME; // 2550

export const songSecToClipFrame = (songSec: number): number =>
  Math.round((songSec - CLIP_START_SEC) * FPS);

export interface TimedWord {
  word: string;
  startSec: number;
  endSec: number;
  /** Frame index relative to the 00:05 clip start (0..2550) */
  startFrame: number;
  endFrame: number;
}

interface RawWord {
  word: string;
  start: number;
  end: number;
}

const rawWords = (lyricsTimestamps as { words: RawWord[] }).words;

export const ALL_WORDS: TimedWord[] = rawWords.map((w) => ({
  word: w.word.trim(),
  startSec: w.start,
  endSec: w.end,
  startFrame: songSecToClipFrame(w.start),
  endFrame: songSecToClipFrame(w.end),
}));

export const getWordsInRange = (
  startSec: number,
  endSec: number,
): TimedWord[] => {
  return ALL_WORDS.filter(
    (w) => w.startSec >= startSec - 0.04 && w.startSec < endSec - 0.04,
  );
};

// Scene 2 (10.44s – 15.14s): "It's you, it's always you"
export const SCENE_2_LINES: TimedWord[][] = [
  getWordsInRange(10.4, 12.15),
  getWordsInRange(12.15, 15.14),
];

// Scene 3 (15.14s – 20.94s): "If I'm ever gonna fall in love, I know it's gonna be you"
export const SCENE_3_LINES: TimedWord[][] = [
  getWordsInRange(15.1, 17.35),
  getWordsInRange(17.35, 18.75),
  getWordsInRange(18.75, 20.92),
];

// Scene 4 (20.94s – 25.20s): "It's you, it's always you"
export const SCENE_4_LINES: TimedWord[][] = [
  getWordsInRange(20.92, 22.8),
  getWordsInRange(23.1, 25.25),
];

// Scene 5 (25.20s – 30.74s): "Met a lot of people, but nobody feels like you"
export const SCENE_5_GROUPS = {
  crowd: getWordsInRange(25.18, 28.0), // "Met a lot of people,"
  nobody: getWordsInRange(28.0, 29.15), // "but nobody"
  feelsLikeYou: getWordsInRange(29.15, 30.72), // "feels like you"
};

// Scene 6 (30.74s – 41.34s): Pre-Chorus 1
export const SCENE_6_BEATS = {
  breakHeart: getWordsInRange(30.72, 34.0), // "So please don't break my heart,"
  tearApart: getWordsInRange(34.0, 36.25), // "don't tear me apart"
  howItStarts: getWordsInRange(36.25, 38.78), // "I know how it starts,"
  brokenBefore: getWordsInRange(38.78, 41.32), // "trust me, I've been broken before"
};

// Scene 7 (41.34s – 51.54s): Delicate Moment
export const SCENE_7_BEATS = {
  dontBreakAgain: getWordsInRange(41.32, 43.95), // "Don't break me again,"
  delicate: getWordsInRange(43.95, 46.22), // "I am delicate"
  pleaseBreak: getWordsInRange(46.22, 48.8), // "Please don't break my heart,"
  brokenBefore: getWordsInRange(48.8, 51.52), // "trust me, I've been broken before"
};

// Scene 8 (51.54s – 71.12s): Verse 2 Confession (2 Macro Chat Cards)
export const SCENE_8_CARD_A: TimedWord[][] = [
  getWordsInRange(51.52, 54.2), // "I've been broken, yeah"
  getWordsInRange(54.2, 56.38), // "I know how it feels"
  getWordsInRange(56.38, 58.22), // "to be open"
  getWordsInRange(58.22, 61.55), // "And then find out your love isn't real"
];

export const SCENE_8_CARD_B: TimedWord[][] = [
  getWordsInRange(61.55, 64.05), // "I'm still hurting, yeah"
  getWordsInRange(64.05, 66.15), // "I'm hurting inside"
  getWordsInRange(66.15, 69.02), // "I'm so scared to fall in love,"
  getWordsInRange(69.02, 71.11), // "but if it's you then I'll try"
];

// Scene 9 (71.12s – 90.00s): Chorus Climax (Music Player Karaoke Scroll + Whip-Pan Hero Drops)
export interface KaraokeLine {
  id: string;
  words: TimedWord[];
  startFrame: number;
  endFrame: number;
}

const closingYouWord: TimedWord = {
  word: "you",
  startSec: 89.68,
  endSec: 90.0,
  startFrame: songSecToClipFrame(89.68),
  endFrame: songSecToClipFrame(90.0),
};

export const SCENE_9_KARAOKE_LINES: KaraokeLine[] = [
  {
    id: "k1",
    words: getWordsInRange(71.15, 74.95), // "It's you, it's always you" (excludes 71.08 "try")
    startFrame: songSecToClipFrame(71.12),
    endFrame: songSecToClipFrame(74.98),
  },
  {
    id: "k2",
    words: getWordsInRange(74.95, 78.7), // "If I'm ever gonna fall in love,"
    startFrame: songSecToClipFrame(74.98),
    endFrame: songSecToClipFrame(78.8),
  },
  {
    id: "k3",
    words: getWordsInRange(78.7, 80.9), // "I know it's gonna be you"
    startFrame: songSecToClipFrame(78.8),
    endFrame: songSecToClipFrame(80.92),
  },
  {
    id: "k4",
    words: getWordsInRange(80.9, 85.2), // "It's you, it's always you"
    startFrame: songSecToClipFrame(80.92),
    endFrame: songSecToClipFrame(85.2),
  },
  {
    id: "k5",
    words: getWordsInRange(85.9, 88.0), // "Met a lot of people,"
    startFrame: songSecToClipFrame(85.98),
    endFrame: songSecToClipFrame(88.02),
  },
  {
    id: "k6",
    words: [...getWordsInRange(88.0, 90.08), closingYouWord], // "but nobody feels like you" (resolves cleanly before 01:30)
    startFrame: songSecToClipFrame(88.02),
    endFrame: songSecToClipFrame(90.0),
  },
];
