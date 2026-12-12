import { Easing } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import beatmapRaw from "./beatmap.json";

const antonLoaded = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const caveatLoaded = loadCaveat("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const FONTS = {
  display: antonLoaded.fontFamily,
  script: caveatLoaded.fontFamily,
  mono: 'ui-monospace, "Cascadia Mono", "Consolas", monospace',
} as const;

// Archetype C — 3D UI-to-Polaroid High-Contrast 3-Color Palette
export const PALETTE = {
  cream: "#F6F3EC",
  cobalt: "#1B4DFF",
  ink: "#141828",
} as const;

export interface BeatEntry {
  sec: number;
  frame: number;
  type: "kick" | "snare";
  strength: number;
}

export interface DropEntry {
  sec: number;
  frame: number;
  energyJump: number;
}

export interface BeatmapData {
  meta: {
    audioFile: string;
    durationSec: number;
    fps: number;
    durationInFrames: number;
    bpm: number;
    beatIntervalSec: number;
  };
  drops: DropEntry[];
  beats: BeatEntry[];
}

export const BEATMAP: BeatmapData = beatmapRaw as BeatmapData;

export const VIDEO_CONFIG = {
  id: "SiTipekuMV",
  width: 1080,
  height: 1920,
  fps: BEATMAP.meta.fps,
  durationInFrames: BEATMAP.meta.durationInFrames,
  audioSrc: "assets/musik.mp3",
} as const;

// Center of TikTok/Reels 9:16 safe zone (6%..88% X, 10%..82% Y)
export const SAFE_CENTER = {
  x: 507,
  y: 870,
} as const;

export const EASINGS = {
  whip: Easing.bezier(0.85, 0, 0.15, 1),
  whipHard: Easing.bezier(0.88, 0, 0.12, 1),
  punchIn: Easing.bezier(0.16, 1, 0.3, 1),
  snapOut: Easing.bezier(0.22, 1, 0.36, 1),
  drift: Easing.bezier(0.32, 0.04, 0.68, 0.96),
} as const;

export interface PhotoSlotSpec {
  id: string;
  src: string;
  /** Individual objectPosition ("X% Y%") inspected per photo to center face inside 1:1 square */
  focalPoint: string;
  /** Individual symmetric zoom (1.0..1.4) around the centered face */
  cropZoom: number;
  /** Pure lyric caption matching the exact line in lirik.txt */
  caption: string;
  enterSec: number;
  enterFrame: number;
}

/**
 * Individually calibrated 1:1 face crops for all 5 photos.
 * Captions strictly use real song lyrics (zero extra invented text).
 */
export const PHOTO_SLOTS = {
  sebahu: {
    id: "foto1",
    src: "assets/photos/foto1.jpg",
    focalPoint: "46% 8%",
    cropZoom: 1.12,
    caption: "potongan sebahu",
    enterSec: 8.14,
    enterFrame: 488,
  },
  poniLucu: {
    id: "foto3",
    src: "assets/photos/foto3.jpg",
    focalPoint: "50% 48%",
    cropZoom: 1.02,
    caption: "poni depan lucu",
    enterSec: 11.02,
    enterFrame: 661,
  },
  maluMalu: {
    id: "foto2",
    src: "assets/photos/foto2.jpg",
    focalPoint: "50% 24%",
    cropZoom: 1.05,
    caption: "senyum malu-malu",
    enterSec: 15.98,
    enterFrame: 959,
  },
  diDepanku: {
    id: "foto4",
    src: "assets/photos/foto4.jpg",
    focalPoint: "52% 62%",
    cropZoom: 1.02,
    caption: "gadis di depanku",
    enterSec: 24.04,
    enterFrame: 1442,
  },
  siTipeku: {
    id: "foto5",
    src: "assets/photos/foto5.jpg",
    focalPoint: "49% 14%",
    cropZoom: 1.04,
    caption: "itu si tipeku",
    enterSec: 26.64,
    enterFrame: 1598,
  },
} satisfies Record<string, PhotoSlotSpec>;

export type ThemeMode = "cream" | "cobalt" | "ink";

export interface ThemeSpec {
  mode: ThemeMode;
  bg: string;
  fg: string;
  accent: string;
}

/**
 * Clean full-canvas color flips aligned to key musical turning points.
 */
export function getWorldTheme(frame: number): ThemeSpec {
  // W3 "Potongan sebahu" (f488..f660): Cobalt
  if (frame >= 488 && frame < 661) {
    return { mode: "cobalt", bg: PALETTE.cobalt, fg: PALETTE.cream, accent: PALETTE.ink };
  }
  // W6 "Senyum malu-malu" (f959..f1117): Midnight Ink
  if (frame >= 959 && frame < 1118) {
    return { mode: "ink", bg: PALETTE.ink, fg: PALETTE.cream, accent: PALETTE.cobalt };
  }
  // W9 "Gadis di depanku" (f1442..f1597): Midnight Ink Climax
  if (frame >= 1442 && frame < 1598) {
    return { mode: "ink", bg: PALETTE.ink, fg: PALETTE.cream, accent: PALETTE.cobalt };
  }
  // W10 "Itu si tipeku" (f1598..f1862): Clean Warm Cream for the 3-Photo Finale!
  return { mode: "cream", bg: PALETTE.cream, fg: PALETTE.ink, accent: PALETTE.cobalt };
}

export interface CamWaypoint {
  frame: number;
  x: number;
  y: number;
  scale: number;
  rotZ: number;
  rotX?: number;
  rotY?: number;
  mode?: "whip" | "drift";
}

export interface WorldStation {
  id: string;
  x: number;
  y: number;
  enterFrame: number;
  exitFrame: number;
  angleDeg: number;
}

/**
 * 11 Clean World-Space Stations spanning ~5000 x 5800 px.
 * Unified W10 merges the finale into one 3-photo "Itu si tipeku" showcase (no repeated lyrics!).
 */
export const WORLD_STATIONS: WorldStation[] = [
  { id: "w0_player_ui",  x: 0,    y: 0,     enterFrame: 0,    exitFrame: 175,  angleDeg: -2 },
  { id: "w1_masuk_hati", x: 1180, y: -360,  enterFrame: 175,  exitFrame: 350,  angleDeg: 3 },
  { id: "w2_salting",    x: 1180, y: -1480, enterFrame: 350,  exitFrame: 488,  angleDeg: -4 },
  { id: "w3_sebahu",     x: 2540, y: -1480, enterFrame: 488,  exitFrame: 661,  angleDeg: 2 },
  { id: "w4_poni_lucu",  x: 3880, y: -720,  enterFrame: 661,  exitFrame: 815,  angleDeg: -3 },
  { id: "w5_gingsul",    x: 3520, y: 620,   enterFrame: 815,  exitFrame: 959,  angleDeg: 3 },
  { id: "w6_malu_malu",  x: 4880, y: 960,   enterFrame: 959,  exitFrame: 1118, angleDeg: -2 },
  { id: "w7_tolong_aku", x: 3560, y: 2060,  enterFrame: 1118, exitFrame: 1278, angleDeg: 3 },
  { id: "w8_jantungku",  x: 2160, y: 2420,  enterFrame: 1278, exitFrame: 1442, angleDeg: -3 },
  { id: "w9_di_depanku", x: 780,  y: 3480,  enterFrame: 1442, exitFrame: 1598, angleDeg: 2 },
  { id: "w10_finale_3p", x: 2220, y: 4220,  enterFrame: 1598, exitFrame: 1862, angleDeg: 0 },
];

export const STATION_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS.map((s) => [s.id, s])
);

/**
 * Refined 26-Waypoint Continuous WorldCamera Choreography:
 * - Real World-Space travel (1120px-1550px whip-pans + 2 smooth Z-axis zoom-throughs 3.5x)
 * - Calmer, silkier rotation angles (-8..+9 deg) and smooth organic glides without harsh JJ jolts
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // W0: 3D Music Player UI "Di kepala / kata antri" (f0..f163) -> Whip-Pan Right +1180px
  { frame: 0,    x: -35,  y: 30,    scale: 0.92, rotZ: -5,  rotX: 11,  rotY: -12, mode: "drift" },
  { frame: 163,  x: 30,   y: -20,   scale: 1.04, rotZ: -1,  rotX: 4,   rotY: 6,   mode: "whip" },

  // W1: "Masuk hati" (f175..f338) -> Whip-Pan Up -1120px
  { frame: 175,  x: 1155, y: -340,  scale: 0.98, rotZ: 7,   rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 338,  x: 1205, y: -385,  scale: 1.10, rotZ: 2,   rotX: 0,   rotY: 0,   mode: "whip" },

  // W2: "Malah salting sendiri" (f350..f470) -> Smooth Z-Axis Zoom-Through 3.50x into Chorus Polaroids
  { frame: 350,  x: 1160, y: -1465, scale: 0.96, rotZ: -8,  rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 468,  x: 1180, y: -1480, scale: 0.92, rotZ: -10, rotX: 0,   rotY: 0,   mode: "whip" },
  { frame: 487,  x: 1180, y: -1480, scale: 3.50, rotZ: -2,  rotX: 0,   rotY: 0,   mode: "whip" },

  // W3: COBALT — Polaroid 01 (foto1) "Potongan sebahu" (f488..f648) -> Diagonal Whip-Pan (+1340, +760)
  { frame: 488,  x: 2540, y: -1480, scale: 1.18, rotZ: 8,   rotX: -5,  rotY: 10,  mode: "drift" },
  { frame: 506,  x: 2525, y: -1472, scale: 0.98, rotZ: 3,   rotX: 4,   rotY: -7,  mode: "drift" },
  { frame: 648,  x: 2565, y: -1490, scale: 1.07, rotZ: -1,  rotX: -3,  rotY: 7,   mode: "whip" },

  // W4: CREAM — Polaroid 02 (foto3) "Poni depan lucu" (f661..f802) -> Whip-Pan Down +1340px
  { frame: 661,  x: 3860, y: -740,  scale: 0.96, rotZ: -7,  rotX: 5,   rotY: -9,  mode: "drift" },
  { frame: 802,  x: 3905, y: -700,  scale: 1.07, rotZ: -2,  rotX: -4,  rotY: 8,   mode: "whip" },

  // W5: KINETIC MARQUEE — "Gigi gingsul satu" (f815..f946) -> Whip-Pan Right +1360px
  { frame: 815,  x: 3495, y: 605,   scale: 0.97, rotZ: 8,   rotX: 3,   rotY: -7,  mode: "drift" },
  { frame: 946,  x: 3545, y: 638,   scale: 1.08, rotZ: 1,   rotX: -3,  rotY: 7,   mode: "whip" },

  // W6: MIDNIGHT INK — Polaroid 03 (foto2) "Senyum malu-malu" (f959..f1105) -> Diagonal Whip-Pan (-1320, +1100)
  { frame: 959,  x: 4858, y: 945,   scale: 0.96, rotZ: -7,  rotX: 6,   rotY: 10,  mode: "drift" },
  { frame: 1105, x: 4905, y: 978,   scale: 1.07, rotZ: -1,  rotX: -4,  rotY: -8,  mode: "whip" },

  // W7: CREAM — "Tuhan tolong aku" (f1118..f1265) -> Whip-Pan Left -1400px
  { frame: 1118, x: 3585, y: 2045,  scale: 0.96, rotZ: 7,   rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 1265, x: 3535, y: 2078,  scale: 1.09, rotZ: 1,   rotX: 0,   rotY: 0,   mode: "whip" },

  // W8: "Tenangkan jantungku" (f1278..f1422) -> Smooth Z-Axis Zoom-Through 3.55x into Climax
  { frame: 1278, x: 2185, y: 2405,  scale: 0.96, rotZ: -8,  rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 1418, x: 2160, y: 2420,  scale: 0.90, rotZ: -10, rotX: 0,   rotY: 0,   mode: "whip" },
  { frame: 1441, x: 2160, y: 2420,  scale: 3.55, rotZ: -2,  rotX: 0,   rotY: 0,   mode: "whip" },

  // W9: MIDNIGHT INK CLIMAX — Polaroid 04 (foto4) "Gadis di depanku" (f1442..f1585) -> Diagonal Whip-Pan (+1440, +740)
  { frame: 1442, x: 780,  y: 3480,  scale: 1.18, rotZ: 8,   rotX: 6,   rotY: -10, mode: "drift" },
  { frame: 1460, x: 768,  y: 3472,  scale: 0.98, rotZ: 3,   rotX: 4,   rotY: -7,  mode: "drift" },
  { frame: 1585, x: 805,  y: 3498,  scale: 1.08, rotZ: -2,  rotX: -4,  rotY: 8,   mode: "whip" },

  // W10: UNIFIED 3-PHOTO FINALE — "Itu si tipeku" (foto1, foto5 hero, foto3) with smooth wide glide to f1862
  { frame: 1598, x: 2185, y: 4205,  scale: 1.08, rotZ: -6,  rotX: 5,   rotY: -8,  mode: "drift" },
  { frame: 1730, x: 2220, y: 4220,  scale: 1.02, rotZ: 0,   rotX: 2,   rotY: 3,   mode: "drift" },
  { frame: 1862, x: 2265, y: 4255,  scale: 0.92, rotZ: 3,   rotX: -2,  rotY: 6,   mode: "drift" },
];
