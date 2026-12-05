import { DarkEditorialScene, LyricEvent } from "../types/mv";

export const MV_CONFIG = {
  fps: 60,
  width: 1080,
  height: 1920,
  durationSec: 81,
  bpm: 95.7,
  beatOffsetSec: 0.3483,
  audioFile: "audio/its-you.mp3",
  trackTitle: "It's You",
  artist: "Ali Gatie",
} as const;

export const LYRIC_EVENTS: LyricEvent[] = [
  {
    "id": "L01",
    "startSec": 1.44,
    "endSec": 6.14,
    "text": "It's you, it's always you",
    "heroWord": "you",
    "words": [
      {
        "word": "It's",
        "startSec": 1.44,
        "endSec": 2.28
      },
      {
        "word": "you,",
        "startSec": 2.28,
        "endSec": 3.06
      },
      {
        "word": "it's",
        "startSec": 3.22,
        "endSec": 4.34
      },
      {
        "word": "always",
        "startSec": 4.34,
        "endSec": 4.7
      },
      {
        "word": "you",
        "startSec": 4.7,
        "endSec": 6.14
      }
    ]
  },
  {
    "id": "L02",
    "startSec": 6.14,
    "endSec": 9.6,
    "text": "If I'm ever gonna fall in love",
    "heroWord": "love",
    "words": [
      {
        "word": "If",
        "startSec": 6.14,
        "endSec": 6.92
      },
      {
        "word": "I'm",
        "startSec": 6.92,
        "endSec": 7.26
      },
      {
        "word": "ever",
        "startSec": 7.26,
        "endSec": 7.86
      },
      {
        "word": "gonna",
        "startSec": 7.86,
        "endSec": 8.36
      },
      {
        "word": "fall",
        "startSec": 8.36,
        "endSec": 8.86
      },
      {
        "word": "in",
        "startSec": 8.86,
        "endSec": 9.22
      },
      {
        "word": "love,",
        "startSec": 9.22,
        "endSec": 9.6
      }
    ]
  },
  {
    "id": "L03",
    "startSec": 9.8,
    "endSec": 11.94,
    "text": "I know it's gon' be you",
    "heroWord": "you",
    "words": [
      {
        "word": "I",
        "startSec": 9.8,
        "endSec": 9.85
      },
      {
        "word": "know",
        "startSec": 9.84,
        "endSec": 10.08
      },
      {
        "word": "it's",
        "startSec": 10.08,
        "endSec": 10.5
      },
      {
        "word": "gonna",
        "startSec": 10.5,
        "endSec": 10.74
      },
      {
        "word": "be",
        "startSec": 10.74,
        "endSec": 11.12
      },
      {
        "word": "you",
        "startSec": 11.12,
        "endSec": 11.94
      }
    ]
  },
  {
    "id": "L04",
    "startSec": 11.94,
    "endSec": 16.2,
    "text": "It's you, it's always you",
    "heroWord": "always",
    "words": [
      {
        "word": "It's",
        "startSec": 11.94,
        "endSec": 12.36
      },
      {
        "word": "you,",
        "startSec": 12.36,
        "endSec": 13.68
      },
      {
        "word": "it's",
        "startSec": 14.16,
        "endSec": 14.42
      },
      {
        "word": "always",
        "startSec": 14.42,
        "endSec": 14.72
      },
      {
        "word": "you",
        "startSec": 14.72,
        "endSec": 16.2
      }
    ]
  },
  {
    "id": "L05",
    "startSec": 16.2,
    "endSec": 19.02,
    "text": "Met a lot of people,",
    "heroWord": "people",
    "words": [
      {
        "word": "Met",
        "startSec": 16.2,
        "endSec": 17.56
      },
      {
        "word": "a",
        "startSec": 17.56,
        "endSec": 17.84
      },
      {
        "word": "lot",
        "startSec": 17.84,
        "endSec": 18.2
      },
      {
        "word": "of",
        "startSec": 18.2,
        "endSec": 18.46
      },
      {
        "word": "people,",
        "startSec": 18.46,
        "endSec": 19.02
      }
    ]
  },
  {
    "id": "L06",
    "startSec": 19.02,
    "endSec": 21.74,
    "text": "but nobody feels like you",
    "heroWord": "nobody",
    "words": [
      {
        "word": "but",
        "startSec": 19.02,
        "endSec": 19.4
      },
      {
        "word": "nobody",
        "startSec": 19.4,
        "endSec": 20.16
      },
      {
        "word": "feels",
        "startSec": 20.16,
        "endSec": 20.64
      },
      {
        "word": "like",
        "startSec": 20.64,
        "endSec": 21.38
      },
      {
        "word": "you",
        "startSec": 21.38,
        "endSec": 21.74
      }
    ]
  },
  {
    "id": "L07",
    "startSec": 21.74,
    "endSec": 24.86,
    "text": "So, please, don't break my heart",
    "heroWord": "break",
    "words": [
      {
        "word": "So",
        "startSec": 21.74,
        "endSec": 22.3
      },
      {
        "word": "please",
        "startSec": 22.3,
        "endSec": 23.2
      },
      {
        "word": "don't",
        "startSec": 23.2,
        "endSec": 23.52
      },
      {
        "word": "break",
        "startSec": 23.52,
        "endSec": 23.84
      },
      {
        "word": "my",
        "startSec": 23.84,
        "endSec": 24.4
      },
      {
        "word": "heart,",
        "startSec": 24.4,
        "endSec": 24.86
      }
    ]
  },
  {
    "id": "L08",
    "startSec": 25.06,
    "endSec": 27.26,
    "text": "Don't tear me apart",
    "heroWord": "tear",
    "words": [
      {
        "word": "don't",
        "startSec": 25.06,
        "endSec": 25.74
      },
      {
        "word": "tear",
        "startSec": 25.74,
        "endSec": 26.06
      },
      {
        "word": "me",
        "startSec": 26.06,
        "endSec": 26.76
      },
      {
        "word": "apart",
        "startSec": 26.76,
        "endSec": 27.26
      }
    ]
  },
  {
    "id": "L09",
    "startSec": 27.26,
    "endSec": 29.7,
    "text": "I know how it starts",
    "heroWord": "starts",
    "words": [
      {
        "word": "I",
        "startSec": 27.26,
        "endSec": 28.12
      },
      {
        "word": "know",
        "startSec": 28.12,
        "endSec": 28.62
      },
      {
        "word": "how",
        "startSec": 28.62,
        "endSec": 29.04
      },
      {
        "word": "it",
        "startSec": 29.04,
        "endSec": 29.34
      },
      {
        "word": "starts,",
        "startSec": 29.34,
        "endSec": 29.7
      }
    ]
  },
  {
    "id": "L10",
    "startSec": 29.8,
    "endSec": 32.34,
    "text": "Trust me, I've been broken before",
    "heroWord": "broken",
    "words": [
      {
        "word": "trust",
        "startSec": 29.8,
        "endSec": 30.12
      },
      {
        "word": "me,",
        "startSec": 30.12,
        "endSec": 30.56
      },
      {
        "word": "I've",
        "startSec": 30.62,
        "endSec": 31.0
      },
      {
        "word": "been",
        "startSec": 31.0,
        "endSec": 31.08
      },
      {
        "word": "broken",
        "startSec": 31.08,
        "endSec": 31.68
      },
      {
        "word": "before",
        "startSec": 31.68,
        "endSec": 32.34
      }
    ]
  },
  {
    "id": "L11",
    "startSec": 32.34,
    "endSec": 34.74,
    "text": "Don't break me again",
    "heroWord": "break",
    "words": [
      {
        "word": "Don't",
        "startSec": 32.34,
        "endSec": 33.22
      },
      {
        "word": "break",
        "startSec": 33.22,
        "endSec": 33.54
      },
      {
        "word": "me",
        "startSec": 33.54,
        "endSec": 34.12
      },
      {
        "word": "again,",
        "startSec": 34.12,
        "endSec": 34.74
      }
    ]
  },
  {
    "id": "L12",
    "startSec": 35.04,
    "endSec": 37.24,
    "text": "I am delicate",
    "heroWord": "delicate",
    "words": [
      {
        "word": "I",
        "startSec": 35.04,
        "endSec": 35.7
      },
      {
        "word": "am",
        "startSec": 35.7,
        "endSec": 36.1
      },
      {
        "word": "delicate",
        "startSec": 36.1,
        "endSec": 37.24
      }
    ]
  },
  {
    "id": "L13",
    "startSec": 37.24,
    "endSec": 39.74,
    "text": "Please, don't break my heart",
    "heroWord": "break",
    "words": [
      {
        "word": "Please",
        "startSec": 37.24,
        "endSec": 38.18
      },
      {
        "word": "don't",
        "startSec": 38.18,
        "endSec": 38.54
      },
      {
        "word": "break",
        "startSec": 38.54,
        "endSec": 38.84
      },
      {
        "word": "my",
        "startSec": 38.84,
        "endSec": 39.38
      },
      {
        "word": "heart,",
        "startSec": 39.38,
        "endSec": 39.74
      }
    ]
  },
  {
    "id": "L14",
    "startSec": 39.86,
    "endSec": 42.54,
    "text": "Trust me, I've been broken before",
    "heroWord": "broken",
    "words": [
      {
        "word": "trust",
        "startSec": 39.86,
        "endSec": 40.12
      },
      {
        "word": "me,",
        "startSec": 40.12,
        "endSec": 40.56
      },
      {
        "word": "I've",
        "startSec": 40.64,
        "endSec": 40.98
      },
      {
        "word": "been",
        "startSec": 40.98,
        "endSec": 41.06
      },
      {
        "word": "broken",
        "startSec": 41.06,
        "endSec": 41.74
      },
      {
        "word": "before",
        "startSec": 41.74,
        "endSec": 42.54
      }
    ]
  },
  {
    "id": "L15",
    "startSec": 42.54,
    "endSec": 45.22,
    "text": "I've been broken, yeah",
    "heroWord": "broken",
    "words": [
      {
        "word": "I've",
        "startSec": 42.54,
        "endSec": 43.2
      },
      {
        "word": "been",
        "startSec": 43.2,
        "endSec": 43.58
      },
      {
        "word": "broken,",
        "startSec": 43.58,
        "endSec": 44.42
      },
      {
        "word": "yeah",
        "startSec": 44.46,
        "endSec": 45.22
      }
    ]
  },
  {
    "id": "L16",
    "startSec": 45.22,
    "endSec": 47.4,
    "text": "I know how it feels",
    "heroWord": "feels",
    "words": [
      {
        "word": "I",
        "startSec": 45.22,
        "endSec": 45.7
      },
      {
        "word": "know",
        "startSec": 45.7,
        "endSec": 46.06
      },
      {
        "word": "how",
        "startSec": 46.06,
        "endSec": 46.52
      },
      {
        "word": "it",
        "startSec": 46.52,
        "endSec": 46.78
      },
      {
        "word": "feels",
        "startSec": 46.78,
        "endSec": 47.4
      }
    ]
  },
  {
    "id": "L17",
    "startSec": 47.4,
    "endSec": 49.24,
    "text": "To be open",
    "heroWord": "open",
    "words": [
      {
        "word": "to",
        "startSec": 47.4,
        "endSec": 48.2
      },
      {
        "word": "be",
        "startSec": 48.2,
        "endSec": 48.7
      },
      {
        "word": "open",
        "startSec": 48.7,
        "endSec": 49.24
      }
    ]
  },
  {
    "id": "L18",
    "startSec": 49.24,
    "endSec": 52.58,
    "text": "And then find out your love isn't real",
    "heroWord": "real",
    "words": [
      {
        "word": "And",
        "startSec": 49.24,
        "endSec": 49.86
      },
      {
        "word": "then",
        "startSec": 49.86,
        "endSec": 50.16
      },
      {
        "word": "find",
        "startSec": 50.16,
        "endSec": 50.46
      },
      {
        "word": "out",
        "startSec": 50.46,
        "endSec": 50.82
      },
      {
        "word": "your",
        "startSec": 50.82,
        "endSec": 51.16
      },
      {
        "word": "love",
        "startSec": 51.16,
        "endSec": 51.48
      },
      {
        "word": "isn't",
        "startSec": 51.48,
        "endSec": 52.12
      },
      {
        "word": "real",
        "startSec": 52.12,
        "endSec": 52.58
      }
    ]
  },
  {
    "id": "L19",
    "startSec": 52.58,
    "endSec": 55.08,
    "text": "I'm still hurtin', yeah",
    "heroWord": "hurtin',",
    "words": [
      {
        "word": "I'm",
        "startSec": 52.58,
        "endSec": 53.24
      },
      {
        "word": "still",
        "startSec": 53.24,
        "endSec": 53.64
      },
      {
        "word": "hurting,",
        "startSec": 53.64,
        "endSec": 54.2
      },
      {
        "word": "yeah",
        "startSec": 54.68,
        "endSec": 55.08
      }
    ]
  },
  {
    "id": "L20",
    "startSec": 55.08,
    "endSec": 57.16,
    "text": "I'm hurtin' inside",
    "heroWord": "inside",
    "words": [
      {
        "word": "I'm",
        "startSec": 55.08,
        "endSec": 55.98
      },
      {
        "word": "hurting",
        "startSec": 55.98,
        "endSec": 56.4
      },
      {
        "word": "inside",
        "startSec": 56.4,
        "endSec": 57.16
      }
    ]
  },
  {
    "id": "L21",
    "startSec": 57.16,
    "endSec": 60.04,
    "text": "I'm so scared to fall in love",
    "heroWord": "scared",
    "words": [
      {
        "word": "I'm",
        "startSec": 57.16,
        "endSec": 58.24
      },
      {
        "word": "so",
        "startSec": 58.24,
        "endSec": 58.54
      },
      {
        "word": "scared",
        "startSec": 58.54,
        "endSec": 58.82
      },
      {
        "word": "to",
        "startSec": 58.82,
        "endSec": 59.3
      },
      {
        "word": "fall",
        "startSec": 59.3,
        "endSec": 59.58
      },
      {
        "word": "in",
        "startSec": 59.58,
        "endSec": 59.9
      },
      {
        "word": "love,",
        "startSec": 59.9,
        "endSec": 60.04
      }
    ]
  },
  {
    "id": "L22",
    "startSec": 60.04,
    "endSec": 62.12,
    "text": "But if it's you then I'll try",
    "heroWord": "you",
    "words": [
      {
        "word": "but",
        "startSec": 60.04,
        "endSec": 60.46
      },
      {
        "word": "if",
        "startSec": 60.46,
        "endSec": 60.82
      },
      {
        "word": "it's",
        "startSec": 60.82,
        "endSec": 61.1
      },
      {
        "word": "you",
        "startSec": 61.1,
        "endSec": 61.42
      },
      {
        "word": "then",
        "startSec": 61.42,
        "endSec": 61.76
      },
      {
        "word": "I'll",
        "startSec": 61.76,
        "endSec": 62.08
      },
      {
        "word": "try",
        "startSec": 62.08,
        "endSec": 62.13
      }
    ]
  },
  {
    "id": "L23",
    "startSec": 62.12,
    "endSec": 65.98,
    "text": "It's you, it's always you",
    "heroWord": "always",
    "words": [
      {
        "word": "It's",
        "startSec": 62.12,
        "endSec": 62.32
      },
      {
        "word": "you,",
        "startSec": 62.32,
        "endSec": 62.98
      },
      {
        "word": "it's",
        "startSec": 63.9,
        "endSec": 64.42
      },
      {
        "word": "always",
        "startSec": 64.42,
        "endSec": 64.76
      },
      {
        "word": "you",
        "startSec": 64.76,
        "endSec": 65.98
      }
    ]
  },
  {
    "id": "L24",
    "startSec": 65.98,
    "endSec": 69.56,
    "text": "If I'm ever gonna fall in love,",
    "heroWord": "love",
    "words": [
      {
        "word": "If",
        "startSec": 65.98,
        "endSec": 66.92
      },
      {
        "word": "I'm",
        "startSec": 66.92,
        "endSec": 67.3
      },
      {
        "word": "ever",
        "startSec": 67.3,
        "endSec": 67.86
      },
      {
        "word": "gonna",
        "startSec": 67.86,
        "endSec": 68.36
      },
      {
        "word": "fall",
        "startSec": 68.36,
        "endSec": 68.86
      },
      {
        "word": "in",
        "startSec": 68.86,
        "endSec": 69.2
      },
      {
        "word": "love,",
        "startSec": 69.2,
        "endSec": 69.56
      }
    ]
  },
  {
    "id": "L25",
    "startSec": 69.86,
    "endSec": 71.92,
    "text": "I know it's gon' be you",
    "heroWord": "you",
    "words": [
      {
        "word": "I",
        "startSec": 69.86,
        "endSec": 69.91
      },
      {
        "word": "know",
        "startSec": 69.86,
        "endSec": 70.08
      },
      {
        "word": "it's",
        "startSec": 70.08,
        "endSec": 70.5
      },
      {
        "word": "gonna",
        "startSec": 70.5,
        "endSec": 70.76
      },
      {
        "word": "be",
        "startSec": 70.76,
        "endSec": 71.02
      },
      {
        "word": "you",
        "startSec": 71.02,
        "endSec": 71.92
      }
    ]
  },
  {
    "id": "L26",
    "startSec": 71.92,
    "endSec": 76.12,
    "text": "It's you, it's always you",
    "heroWord": "you",
    "words": [
      {
        "word": "It's",
        "startSec": 71.92,
        "endSec": 72.28
      },
      {
        "word": "you,",
        "startSec": 72.28,
        "endSec": 73.14
      },
      {
        "word": "it's",
        "startSec": 73.18,
        "endSec": 74.36
      },
      {
        "word": "always",
        "startSec": 74.36,
        "endSec": 74.8
      },
      {
        "word": "you",
        "startSec": 74.8,
        "endSec": 76.12
      }
    ]
  },
  {
    "id": "L27",
    "startSec": 76.98,
    "endSec": 79.02,
    "text": "Met a lot of people,",
    "heroWord": "people",
    "words": [
      {
        "word": "Met",
        "startSec": 76.98,
        "endSec": 77.64
      },
      {
        "word": "a",
        "startSec": 77.64,
        "endSec": 77.96
      },
      {
        "word": "lot",
        "startSec": 77.96,
        "endSec": 78.2
      },
      {
        "word": "of",
        "startSec": 78.2,
        "endSec": 78.46
      },
      {
        "word": "people,",
        "startSec": 78.46,
        "endSec": 79.02
      }
    ]
  },
  {
    "id": "L28",
    "startSec": 79.02,
    "endSec": 81.0,
    "text": "but nobody feels like you",
    "heroWord": "nobody",
    "words": [
      {
        "word": "but",
        "startSec": 79.02,
        "endSec": 79.42
      },
      {
        "word": "nobody",
        "startSec": 79.42,
        "endSec": 80.16
      },
      {
        "word": "feels",
        "startSec": 80.16,
        "endSec": 80.64
      },
      {
        "word": "like",
        "startSec": 80.64,
        "endSec": 81.0
      }
    ]
  }
];

/**
 * 14 Dark Editorial + 2.5D Late-Night Social UI scenes (00:09 - 01:30).
 * Act 1 (00:09-01:11): Stripped-back acoustic intimacy (calm transitions & breathing camera).
 * Act 2 (01:11-01:30): Bass & beat drop (zoomThrough, beatPunch, whipPan, luminous rose/white climax).
 */
export const DARK_SCENES: DarkEditorialScene[] = [
  {
    id: "S01_lockscreen",
    sceneNumber: "01",
    role: "intro",
    type: "lockscreen",
    startSec: 0.0,
    endSec: 6.14,
    lyricIds: ["L01"],
    cameraMoves: ["pushIn", "drift"],
    typeAnim: "blur",
    accentGlow: 0.25,
    sender: "Ali Gatie",
    clockTime: "02:14",
    dateLabel: "Friday, December 4",
    statusTag: "now",
  },
  {
    id: "S02_chat",
    sceneNumber: "02",
    role: "intimate",
    type: "chat",
    startSec: 6.14,
    endSec: 11.94,
    lyricIds: ["L02", "L03"],
    cameraMoves: ["pullOut", "drift"],
    transitionIn: { kind: "zoomThrough", durationSec: 0.48 },
    typeAnim: "typewriter",
    accentGlow: 0.22,
    sender: "Ali Gatie",
    statusTag: "02:14 AM",
  },
  {
    id: "S03_macro_always",
    sceneNumber: "03",
    role: "intimate",
    type: "macro-editorial",
    startSec: 11.94,
    endSec: 16.2,
    lyricIds: ["L04"],
    cameraMoves: ["pushIn", "drift"],
    transitionIn: { kind: "dissolve", durationSec: 0.5 },
    typeAnim: "blur",
    accentGlow: 0.42,
    subLabel: "IT'S YOU, IT'S",
  },
  {
    id: "S04_note_people",
    sceneNumber: "04",
    role: "intimate",
    type: "note",
    startSec: 16.2,
    endSec: 21.74,
    lyricIds: ["L05", "L06"],
    cameraMoves: ["drift", "handheld"],
    transitionIn: { kind: "maskWipe", dir: "up", durationSec: 0.44 },
    typeAnim: "typewriter",
    accentGlow: 0.28,
    sender: "Ali Gatie",
    statusTag: "Shared a late-night note",
  },
  {
    id: "S05_player_heart",
    sceneNumber: "05",
    role: "intimate",
    type: "player",
    startSec: 21.74,
    endSec: 29.7,
    lyricIds: ["L07", "L08", "L09"],
    cameraMoves: ["pushIn", "drift"],
    transitionIn: { kind: "zoomThrough", durationSec: 0.46 },
    typeAnim: "rise",
    accentGlow: 0.36,
    statusTag: "NOW PLAYING",
  },
  {
    id: "S06_macro_broken",
    sceneNumber: "06",
    role: "prechorus",
    type: "macro-editorial",
    startSec: 29.7,
    endSec: 34.74,
    lyricIds: ["L10", "L11"],
    cameraMoves: ["pushIn", "roll"],
    transitionIn: { kind: "slide", dir: "left", durationSec: 0.42 },
    typeAnim: "rise",
    accentGlow: 0.48,
  },
  {
    id: "S07_macro_delicate",
    sceneNumber: "07",
    role: "intimate",
    type: "macro-editorial",
    startSec: 34.74,
    endSec: 37.24,
    lyricIds: ["L12"],
    cameraMoves: ["pullOut", "drift"],
    transitionIn: { kind: "circleIris", durationSec: 0.46 },
    typeAnim: "fillRise",
    accentGlow: 0.55,
    subLabel: "I AM",
  },
  {
    id: "S08_lockscreen_stack",
    sceneNumber: "08",
    role: "prechorus",
    type: "lockscreen",
    startSec: 37.24,
    endSec: 42.54,
    lyricIds: ["L13", "L14"],
    cameraMoves: ["pushIn", "drift"],
    transitionIn: { kind: "dissolve", durationSec: 0.48 },
    typeAnim: "rise",
    accentGlow: 0.38,
    sender: "Ali Gatie",
    clockTime: "02:15",
    dateLabel: "2 unread messages",
    statusTag: "1m ago",
  },
  {
    id: "S09_chat_open",
    sceneNumber: "09",
    role: "intimate",
    type: "chat",
    startSec: 42.54,
    endSec: 49.24,
    lyricIds: ["L15", "L16", "L17"],
    cameraMoves: ["pullOut", "drift"],
    transitionIn: { kind: "zoomThrough", durationSec: 0.46 },
    typeAnim: "typewriter",
    accentGlow: 0.3,
    sender: "Ali Gatie",
    statusTag: "02:16 AM",
  },
  {
    id: "S10_macro_real",
    sceneNumber: "10",
    role: "prechorus",
    type: "macro-editorial",
    startSec: 49.24,
    endSec: 55.08,
    lyricIds: ["L18", "L19"],
    cameraMoves: ["pushIn", "roll"],
    transitionIn: { kind: "splitOpen", dir: "up", durationSec: 0.44 },
    typeAnim: "blur",
    accentGlow: 0.45,
  },
  {
    id: "S11_note_scared",
    sceneNumber: "11",
    role: "prechorus",
    type: "note",
    startSec: 55.08,
    endSec: 62.12,
    lyricIds: ["L20", "L21", "L22"],
    cameraMoves: ["pushIn", "handheld"],
    transitionIn: { kind: "maskWipe", dir: "left", durationSec: 0.42 },
    typeAnim: "typewriter",
    accentGlow: 0.4,
    sender: "Ali Gatie",
    statusTag: "Typing...",
  },
  {
    id: "S12_drop_always",
    sceneNumber: "12",
    role: "drop",
    type: "macro-editorial",
    startSec: 62.12,
    endSec: 65.98,
    lyricIds: ["L23"],
    cameraMoves: ["snapZoom", "beatPunch"],
    transitionIn: { kind: "zoomThrough", durationSec: 0.38 },
    typeAnim: "velocityReveal",
    accentGlow: 0.85,
    subLabel: "IT'S YOU, IT'S",
  },
  {
    id: "S13_climax_player",
    sceneNumber: "13",
    role: "climax",
    type: "player",
    startSec: 65.98,
    endSec: 76.5,
    lyricIds: ["L24", "L25", "L26"],
    cameraMoves: ["orbit", "beatPunch"],
    transitionIn: { kind: "whipPan", dir: "left", durationSec: 0.36 },
    typeAnim: "rise",
    accentGlow: 0.72,
    statusTag: "CHORUS • LIVE LYRICS",
  },
  {
    id: "S14_climax_finale",
    sceneNumber: "14",
    role: "climax",
    type: "macro-editorial",
    startSec: 76.5,
    endSec: 81.0,
    lyricIds: ["L27", "L28"],
    cameraMoves: ["pullOut", "beatPunch"],
    transitionIn: { kind: "splitOpen", dir: "left", durationSec: 0.42 },
    typeAnim: "velocityReveal",
    accentGlow: 0.65,
  },
];
