import { CameraKeyframe, LyricEvent, SceneModule } from "../types/mv";

export const MV_CONFIG = {
  fps: 60,
  width: 1080,
  height: 1920,
  durationSec: 81,
  audioFile: "audio/its-you.mp3",
  trackTitle: "It's You",
  artist: "Ali Gatie",
  bpm: 95.7,
} as const;

/**
 * Word-level lyric timeline (seconds relative to 00:09 clip start).
 * Easily editable: adjust startSec/endSec or text directly.
 */
export const LYRIC_EVENTS: LyricEvent[] = [
  {
    "id": "L01",
    "startSec": 1.44,
    "endSec": 6.14,
    "text": "It's you, it's always you",
    "heroWord": "always",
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
    "heroWord": "love",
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
    "heroWord": "hurtin",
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
    "heroWord": "hurtin",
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
    "heroWord": "try",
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
    "heroWord": "fall",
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
    "heroWord": "know",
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
    "heroWord": "always",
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
 * 14 modular 2.5D Social UI & Macro Kinetic Typography scenes placed in shared 3D world space.
 * Each scene overlaps slightly with neighbors during Z-dives and whip-pans for seamless match-cuts.
 */
export const SCENE_MODULES: SceneModule[] = [
  {
    id: "S01_lockscreen",
    type: "lockscreen-notification",
    variant: "single",
    startSec: 0.0,
    endSec: 6.45,
    pose: { x: 0, y: 0, z: 0, rotateZ: 0 },
    lyricIds: ["L01"],
    sender: "Ali Gatie",
    clockTime: "02:14",
    dateLabel: "Friday, December 4",
    timestampLabel: "now",
    zDiveExit: true,
  },
  {
    id: "S02_chat_thread",
    type: "social-notes-bubble",
    variant: "chat",
    startSec: 5.75,
    endSec: 12.25,
    pose: { x: 0, y: 0, z: -1200, rotateZ: -1.5 },
    lyricIds: ["L02", "L03"],
    sender: "Ali Gatie",
    timestampLabel: "02:14 AM",
  },
  {
    id: "S03_macro_always",
    type: "macro-kinetic-word",
    variant: "climax",
    startSec: 11.75,
    endSec: 16.55,
    pose: { x: 1080, y: -180, z: -1200, rotateZ: 5 },
    lyricIds: ["L04"],
    subLabel: "IT'S YOU, IT'S",
  },
  {
    id: "S04_social_note",
    type: "social-notes-bubble",
    variant: "note",
    startSec: 16.0,
    endSec: 22.15,
    pose: { x: 1080, y: 1060, z: -1200, rotateZ: -3 },
    lyricIds: ["L05", "L06"],
    sender: "Ali Gatie",
    timestampLabel: "Shared a note",
    zDiveExit: true,
  },
  {
    id: "S05_player_card",
    type: "spotify-player-card",
    variant: "single",
    startSec: 21.45,
    endSec: 30.05,
    pose: { x: 1080, y: 1060, z: -2450, rotateZ: 0 },
    lyricIds: ["L07", "L08", "L09"],
  },
  {
    id: "S06_macro_broken",
    type: "macro-kinetic-word",
    variant: "climax",
    startSec: 29.55,
    endSec: 35.1,
    pose: { x: -40, y: 1060, z: -2450, rotateZ: -6 },
    lyricIds: ["L10", "L11"],
    zDiveExit: true,
  },
  {
    id: "S07_macro_delicate",
    type: "macro-kinetic-word",
    variant: "whisper",
    startSec: 34.55,
    endSec: 37.55,
    pose: { x: -40, y: 1060, z: -3600, rotateZ: 0 },
    lyricIds: ["L12"],
  },
  {
    id: "S08_lockscreen_stack",
    type: "lockscreen-notification",
    variant: "stack",
    startSec: 37.0,
    endSec: 42.95,
    pose: { x: -40, y: -120, z: -3600, rotateZ: 3.5 },
    lyricIds: ["L13", "L14"],
    sender: "Ali Gatie",
    clockTime: "02:15",
    dateLabel: "2 unread messages",
    timestampLabel: "1m ago",
    zDiveExit: true,
  },
  {
    id: "S09_chat_broken",
    type: "social-notes-bubble",
    variant: "chat",
    startSec: 42.25,
    endSec: 49.55,
    pose: { x: -40, y: -120, z: -4850, rotateZ: -2 },
    lyricIds: ["L15", "L16", "L17"],
    sender: "Ali Gatie",
    timestampLabel: "02:16 AM",
  },
  {
    id: "S10_macro_real",
    type: "macro-kinetic-word",
    variant: "climax",
    startSec: 49.05,
    endSec: 55.35,
    pose: { x: -1120, y: -120, z: -4850, rotateZ: 4.5 },
    lyricIds: ["L18", "L19"],
  },
  {
    id: "S11_note_scared",
    type: "social-notes-bubble",
    variant: "note",
    startSec: 54.85,
    endSec: 62.45,
    pose: { x: -1120, y: 1080, z: -4850, rotateZ: -3.5 },
    lyricIds: ["L20", "L21", "L22"],
    sender: "Ali Gatie",
    timestampLabel: "Typing...",
    zDiveExit: true,
  },
  {
    id: "S12_macro_drop",
    type: "macro-kinetic-word",
    variant: "climax",
    startSec: 61.85,
    endSec: 66.25,
    pose: { x: -1120, y: 1080, z: -6150, rotateZ: 0 },
    lyricIds: ["L23"],
    subLabel: "IT'S YOU, IT'S ALWAYS",
  },
  {
    id: "S13_player_climax",
    type: "spotify-player-card",
    variant: "climax",
    startSec: 65.75,
    endSec: 76.55,
    pose: { x: 0, y: 1080, z: -6150, rotateZ: 2.5 },
    lyricIds: ["L24", "L25", "L26"],
    zDiveExit: true,
  },
  {
    id: "S14_macro_finale",
    type: "macro-kinetic-word",
    variant: "climax",
    startSec: 75.85,
    endSec: 81.0,
    pose: { x: 0, y: 1080, z: -7400, rotateZ: 0 },
    lyricIds: ["L27", "L28"],
  },
];

/**
 * Deterministic 2.5D Camera Keyframes.
 * Drives aggressive whip-pans (high vx/vy -> directional SVG motion blur + RGB split)
 * and object-driven Z-axis match-cut dives directly through UI cards.
 */
export const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // S01 Lockscreen establish & gentle push-in
  { timeSec: 0.0,   x: 0,     y: 0,    z: 180,   rotateZ: -2.0, ease: "expoOut" },
  { timeSec: 1.4,   x: 0,     y: 0,    z: 0,     rotateZ: 0.0,  ease: "expoOut" },
  { timeSec: 5.55,  x: 0,     y: -25,  z: -140,  rotateZ: 0.8,  ease: "smoothDive" },
  // Match-cut Z-dive through notification card into S02 Chat Thread
  { timeSec: 6.20,  x: 0,     y: 0,    z: -1200, rotateZ: -1.5, ease: "expoInOut" },
  { timeSec: 11.60, x: 18,    y: -14,  z: -1270, rotateZ: -0.5, ease: "smoothDive" },
  // Aggressive whip-pan right into S03 Macro ALWAYS
  { timeSec: 12.10, x: 1080,  y: -180, z: -1200, rotateZ: 5.0,  ease: "expoOut" },
  { timeSec: 15.90, x: 1080,  y: -180, z: -1310, rotateZ: 3.5,  ease: "smoothDive" },
  // Vertical whip-pan down into S04 Social Note
  { timeSec: 16.40, x: 1080,  y: 1060, z: -1200, rotateZ: -3.0, ease: "expoOut" },
  { timeSec: 21.30, x: 1080,  y: 1045, z: -1320, rotateZ: -1.8, ease: "smoothDive" },
  // Match-cut Z-dive through note card into S05 Player Card
  { timeSec: 21.95, x: 1080,  y: 1060, z: -2450, rotateZ: 0.0,  ease: "expoInOut" },
  { timeSec: 29.40, x: 1080,  y: 1040, z: -2560, rotateZ: 1.0,  ease: "smoothDive" },
  // Fast whip-pan left into S06 Macro BROKEN
  { timeSec: 29.95, x: -40,   y: 1060, z: -2450, rotateZ: -6.0, ease: "expoOut" },
  { timeSec: 34.45, x: -40,   y: 1060, z: -2580, rotateZ: -4.0, ease: "smoothDive" },
  // Intimate Z-dive into S07 Macro DELICATE
  { timeSec: 35.15, x: -40,   y: 1060, z: -3600, rotateZ: 0.0,  ease: "expoOut" },
  { timeSec: 36.95, x: -40,   y: 1060, z: -3720, rotateZ: 0.5,  ease: "smoothDive" },
  // Whip-pan up into S08 Stacked Lockscreen Alerts
  { timeSec: 37.45, x: -40,   y: -120, z: -3600, rotateZ: 3.5,  ease: "expoOut" },
  { timeSec: 42.15, x: -40,   y: -135, z: -3730, rotateZ: 2.0,  ease: "smoothDive" },
  // Match-cut Z-dive into S09 Late-Night Chat
  { timeSec: 42.80, x: -40,   y: -120, z: -4850, rotateZ: -2.0, ease: "expoInOut" },
  { timeSec: 48.95, x: -20,   y: -135, z: -4940, rotateZ: -1.0, ease: "smoothDive" },
  // Whip-pan left into S10 Macro REAL / HURTIN
  { timeSec: 49.45, x: -1120, y: -120, z: -4850, rotateZ: 4.5,  ease: "expoOut" },
  { timeSec: 54.75, x: -1120, y: -120, z: -4980, rotateZ: 3.0,  ease: "smoothDive" },
  // Whip-pan down into S11 Vulnerability Note
  { timeSec: 55.25, x: -1120, y: 1080, z: -4850, rotateZ: -3.5, ease: "expoOut" },
  { timeSec: 61.75, x: -1120, y: 1080, z: -5040, rotateZ: -1.0, ease: "smoothDive" },
  // Explosive Climax Z-dive on 62.12s Bass Drop into S12 Macro YOU
  { timeSec: 62.30, x: -1120, y: 1080, z: -6150, rotateZ: 0.0,  ease: "expoOut" },
  { timeSec: 65.65, x: -1120, y: 1080, z: -6280, rotateZ: -1.2, ease: "smoothDive" },
  // Whip-pan right into S13 Climax Player Card
  { timeSec: 66.20, x: 0,     y: 1080, z: -6150, rotateZ: 2.5,  ease: "expoOut" },
  { timeSec: 75.75, x: 0,     y: 1060, z: -6320, rotateZ: 1.0,  ease: "smoothDive" },
  // Final Object-Driven Z-dive through Player Card into S14 Macro Finale
  { timeSec: 76.45, x: 0,     y: 1080, z: -7400, rotateZ: 0.0,  ease: "expoInOut" },
  { timeSec: 81.00, x: 0,     y: 1080, z: -7240, rotateZ: 0.0,  ease: "smoothDive" },
];
