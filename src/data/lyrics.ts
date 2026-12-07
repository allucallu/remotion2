/**
 * Frame-accurate lyric lines and word timestamps for Ali Gatie - "It's You"
 * (clip 00:05 - 01:35 => MV 0.00s - 90.00s), derived from calon/whisper-raw2.json.
 */

export interface LyricWord {
  text: string;
  /** Word start time in seconds relative to MV start (0..90s) */
  start: number;
  /** Word end time in seconds relative to MV start */
  end: number;
  /** Highlight key emotional words with expressive Caveat brush weight */
  emphasis?: boolean;
  /** Hand-drawn ink accent style for emphasized words (defaults to "underline") */
  highlight?: "underline" | "circle";
}

export interface LyricLine {
  id: string;
  /** Line visibility start time in seconds */
  start: number;
  /** Line visibility end time in seconds */
  end: number;
  /** Optional small subtitle / header above the line (e.g. song title during intro) */
  kicker?: string;
  /** Optional micro-caption below intro title */
  subcaption?: string;
  /** Words in reading order */
  words: readonly LyricWord[];
}

export const LYRIC_LINES: readonly LyricLine[] = [
  // Intro instrumental title card (fills 0-5.4s cleanly)
  {
    id: "intro-title",
    start: 0.5,
    end: 5.2,
    kicker: "ALI GATIE",
    subcaption: "00:05  —  01:35  •  SIDE A",
    words: [
      { text: "It's", start: 0.7, end: 1.4 },
      { text: "You", start: 1.2, end: 5.0, emphasis: true, highlight: "underline" },
    ],
  },

  // CHORUS 1
  {
    id: "c1-1",
    start: 5.35,
    end: 10.14,
    words: [
      { text: "It's", start: 5.44, end: 6.28 },
      { text: "you,", start: 6.28, end: 7.06, emphasis: true },
      { text: "it's", start: 7.22, end: 8.34 },
      { text: "always", start: 8.34, end: 8.7 },
      { text: "you", start: 8.7, end: 10.14, emphasis: true },
    ],
  },
  {
    id: "c1-2",
    start: 10.14,
    end: 15.9,
    words: [
      { text: "If", start: 10.14, end: 10.92 },
      { text: "I'm", start: 10.92, end: 11.26 },
      { text: "ever", start: 11.26, end: 11.86 },
      { text: "gonna", start: 11.86, end: 12.36 },
      { text: "fall", start: 12.36, end: 12.86 },
      { text: "in", start: 12.86, end: 13.22 },
      { text: "love,", start: 13.22, end: 13.6, emphasis: true },
      { text: "I", start: 13.8, end: 13.84 },
      { text: "know", start: 13.84, end: 14.08 },
      { text: "it's", start: 14.08, end: 14.5 },
      { text: "gon'", start: 14.5, end: 14.74 },
      { text: "be", start: 14.74, end: 15.12 },
      { text: "you", start: 15.12, end: 15.9, emphasis: true },
    ],
  },
  {
    id: "c1-3",
    start: 15.9,
    end: 20.2,
    words: [
      { text: "It's", start: 15.94, end: 16.36 },
      { text: "you,", start: 16.36, end: 17.68, emphasis: true },
      { text: "it's", start: 18.16, end: 18.42 },
      { text: "always", start: 18.42, end: 18.72 },
      { text: "you", start: 18.72, end: 20.2, emphasis: true },
    ],
  },
  {
    id: "c1-4",
    start: 20.2,
    end: 25.74,
    words: [
      { text: "Met", start: 20.2, end: 21.56 },
      { text: "a", start: 21.56, end: 21.84 },
      { text: "lot", start: 21.84, end: 22.2 },
      { text: "of", start: 22.2, end: 22.46 },
      { text: "people,", start: 22.46, end: 23.02 },
      { text: "but", start: 23.02, end: 23.4 },
      { text: "nobody", start: 23.4, end: 24.16, emphasis: true },
      { text: "feels", start: 24.16, end: 24.64 },
      { text: "like", start: 24.64, end: 25.38 },
      { text: "you", start: 25.38, end: 25.74, emphasis: true },
    ],
  },

  // HOOK 1
  {
    id: "h1-1",
    start: 25.74,
    end: 31.26,
    words: [
      { text: "So", start: 25.74, end: 26.3 },
      { text: "please", start: 26.3, end: 27.2 },
      { text: "don't", start: 27.2, end: 27.52 },
      { text: "break", start: 27.52, end: 27.84 },
      { text: "my", start: 27.84, end: 28.4 },
      { text: "heart,", start: 28.4, end: 28.86, emphasis: true, highlight: "circle" },
      { text: "don't", start: 29.06, end: 29.74 },
      { text: "tear", start: 29.74, end: 30.06 },
      { text: "me", start: 30.06, end: 30.76 },
      { text: "apart", start: 30.76, end: 31.26, emphasis: true },
    ],
  },
  {
    id: "h1-2",
    start: 31.26,
    end: 36.34,
    words: [
      { text: "I", start: 31.26, end: 32.12 },
      { text: "know", start: 32.12, end: 32.62 },
      { text: "how", start: 32.62, end: 33.04 },
      { text: "it", start: 33.04, end: 33.34 },
      { text: "starts,", start: 33.34, end: 33.7 },
      { text: "trust", start: 33.8, end: 34.12 },
      { text: "me,", start: 34.12, end: 34.56 },
      { text: "I've", start: 34.62, end: 35.0 },
      { text: "been", start: 35.0, end: 35.08 },
      { text: "broken", start: 35.08, end: 35.68, emphasis: true },
      { text: "before", start: 35.68, end: 36.34 },
    ],
  },
  {
    id: "h1-3",
    start: 36.34,
    end: 41.24,
    words: [
      { text: "Don't", start: 36.34, end: 37.22 },
      { text: "break", start: 37.22, end: 37.54 },
      { text: "me", start: 37.54, end: 38.12 },
      { text: "again,", start: 38.12, end: 38.74 },
      { text: "I", start: 39.04, end: 39.7 },
      { text: "am", start: 39.7, end: 40.1 },
      { text: "delicate", start: 40.1, end: 41.24, emphasis: true, highlight: "circle" },
    ],
  },
  {
    id: "h1-4",
    start: 41.24,
    end: 46.54,
    words: [
      { text: "Please", start: 41.24, end: 42.18 },
      { text: "don't", start: 42.18, end: 42.54 },
      { text: "break", start: 42.54, end: 42.84 },
      { text: "my", start: 42.84, end: 43.38 },
      { text: "heart,", start: 43.38, end: 43.74, emphasis: true },
      { text: "trust", start: 43.86, end: 44.12 },
      { text: "me,", start: 44.12, end: 44.56 },
      { text: "I've", start: 44.64, end: 44.98 },
      { text: "been", start: 44.98, end: 45.06 },
      { text: "broken", start: 45.06, end: 45.74, emphasis: true },
      { text: "before", start: 45.74, end: 46.54 },
    ],
  },

  // VERSE 1
  {
    id: "v1-1",
    start: 46.54,
    end: 53.24,
    words: [
      { text: "I've", start: 46.54, end: 47.2 },
      { text: "been", start: 47.2, end: 47.58 },
      { text: "broken,", start: 47.58, end: 48.42, emphasis: true },
      { text: "yeah,", start: 48.46, end: 49.22 },
      { text: "I", start: 49.22, end: 49.7 },
      { text: "know", start: 49.7, end: 50.06 },
      { text: "how", start: 50.06, end: 50.52 },
      { text: "it", start: 50.52, end: 50.78 },
      { text: "feels", start: 50.78, end: 51.4 },
      { text: "to", start: 51.4, end: 52.2 },
      { text: "be", start: 52.2, end: 52.7 },
      { text: "open", start: 52.7, end: 53.24, emphasis: true },
    ],
  },
  {
    id: "v1-2",
    start: 53.24,
    end: 56.58,
    words: [
      { text: "And", start: 53.24, end: 53.86 },
      { text: "then", start: 53.86, end: 54.16 },
      { text: "find", start: 54.16, end: 54.46 },
      { text: "out", start: 54.46, end: 54.82 },
      { text: "your", start: 54.82, end: 55.16 },
      { text: "love", start: 55.16, end: 55.48, emphasis: true },
      { text: "isn't", start: 55.48, end: 56.12 },
      { text: "real", start: 56.12, end: 56.58, emphasis: true },
    ],
  },
  {
    id: "v1-3",
    start: 56.58,
    end: 61.16,
    words: [
      { text: "I'm", start: 56.58, end: 57.24 },
      { text: "still", start: 57.24, end: 57.64 },
      { text: "hurtin',", start: 57.64, end: 58.2, emphasis: true },
      { text: "yeah,", start: 58.68, end: 59.08 },
      { text: "I'm", start: 59.08, end: 59.98 },
      { text: "hurtin'", start: 59.98, end: 60.4 },
      { text: "inside", start: 60.4, end: 61.16, emphasis: true },
    ],
  },
  {
    id: "v1-4",
    start: 61.16,
    end: 66.12,
    words: [
      { text: "I'm", start: 61.16, end: 62.24 },
      { text: "so", start: 62.24, end: 62.54 },
      { text: "scared", start: 62.54, end: 62.82 },
      { text: "to", start: 62.82, end: 63.3 },
      { text: "fall", start: 63.3, end: 63.58 },
      { text: "in", start: 63.58, end: 63.9 },
      { text: "love,", start: 63.9, end: 64.04 },
      { text: "but", start: 64.04, end: 64.46 },
      { text: "if", start: 64.46, end: 64.82 },
      { text: "it's", start: 64.82, end: 65.1 },
      { text: "you", start: 65.1, end: 65.42, emphasis: true },
      { text: "then", start: 65.42, end: 65.76 },
      { text: "I'll", start: 65.76, end: 66.08 },
      { text: "try", start: 66.08, end: 66.12, emphasis: true, highlight: "circle" },
    ],
  },

  // CHORUS 2
  {
    id: "c2-1",
    start: 66.12,
    end: 69.98,
    words: [
      { text: "It's", start: 66.12, end: 66.32 },
      { text: "you,", start: 66.32, end: 66.98, emphasis: true },
      { text: "it's", start: 67.9, end: 68.42 },
      { text: "always", start: 68.42, end: 68.76 },
      { text: "you", start: 68.76, end: 69.98, emphasis: true },
    ],
  },
  {
    id: "c2-2",
    start: 69.98,
    end: 75.92,
    words: [
      { text: "If", start: 69.98, end: 70.92 },
      { text: "I'm", start: 70.92, end: 71.3 },
      { text: "ever", start: 71.3, end: 71.86 },
      { text: "gonna", start: 71.86, end: 72.36 },
      { text: "fall", start: 72.36, end: 72.86 },
      { text: "in", start: 72.86, end: 73.2 },
      { text: "love,", start: 73.2, end: 73.56, emphasis: true },
      { text: "I", start: 73.86, end: 73.92 },
      { text: "know", start: 73.92, end: 74.08 },
      { text: "it's", start: 74.08, end: 74.5 },
      { text: "gon'", start: 74.5, end: 74.76 },
      { text: "be", start: 74.76, end: 75.02 },
      { text: "you", start: 75.02, end: 75.92, emphasis: true },
    ],
  },
  {
    id: "c2-3",
    start: 75.92,
    end: 80.6,
    words: [
      { text: "It's", start: 75.92, end: 76.28 },
      { text: "you,", start: 76.28, end: 77.14, emphasis: true },
      { text: "it's", start: 77.18, end: 78.36 },
      { text: "always", start: 78.36, end: 78.8 },
      { text: "you", start: 78.8, end: 80.12, emphasis: true },
    ],
  },
  {
    id: "c2-4",
    start: 80.8,
    end: 85.74,
    words: [
      { text: "Met", start: 80.98, end: 81.64 },
      { text: "a", start: 81.64, end: 81.96 },
      { text: "lot", start: 81.96, end: 82.2 },
      { text: "of", start: 82.2, end: 82.46 },
      { text: "people,", start: 82.46, end: 83.02 },
      { text: "but", start: 83.02, end: 83.42 },
      { text: "nobody", start: 83.42, end: 84.16, emphasis: true },
      { text: "feels", start: 84.16, end: 84.64 },
      { text: "like", start: 84.64, end: 85.12 },
      { text: "you", start: 85.12, end: 85.74, emphasis: true },
    ],
  },
  {
    id: "c2-5",
    start: 85.74,
    end: 90.0,
    words: [
      { text: "So", start: 85.74, end: 86.42 },
      { text: "please", start: 86.42, end: 87.2 },
      { text: "don't", start: 87.2, end: 87.54 },
      { text: "break", start: 87.54, end: 87.88 },
      { text: "my", start: 87.88, end: 88.52 },
      { text: "heart,", start: 88.52, end: 88.9, emphasis: true },
      { text: "don't", start: 89.02, end: 89.74 },
      { text: "tear", start: 89.74, end: 90.0 },
    ],
  },
];
