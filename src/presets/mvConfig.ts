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
  whipHard: Easing.bezier(0.9, 0, 0.1, 1),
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
  caption: string;
  enterSec: number;
  enterFrame: number;
}

/**
 * Individually calibrated 1:1 face crops for all 5 photos from calon/foto1..5.jfif -> public/assets/photos/foto1..5.jpg.
 * Each focalPoint was visually measured from the raw image dimensions so eyes/face sit dead-center in 1:1.
 */
export const PHOTO_SLOTS = {
  sebahu: {
    id: "foto1",
    src: "assets/photos/foto1.jpg", // 736x1308: eyes ~27%Y, smile ~33%Y, hands ~42%Y -> 8%Y centers face & removes bottom watermark
    focalPoint: "46% 8%",
    cropZoom: 1.12,
    caption: "potongan sebahu ~",
    enterSec: 8.14,
    enterFrame: 488,
  },
  poniLucu: {
    id: "foto3",
    src: "assets/photos/foto3.jpg", // 736x1370: wink eyes ~41%Y, smile ~61%Y -> 48%Y centers face symmetrically
    focalPoint: "50% 48%",
    cropZoom: 1.02,
    caption: "poni depan lucu ★",
    enterSec: 11.02,
    enterFrame: 661,
  },
  maluMalu: {
    id: "foto2",
    src: "assets/photos/foto2.jpg", // 736x1104: glancing eyes ~36%Y, blushing cheeks & hands ~45%Y -> 24%Y centers face + hands
    focalPoint: "50% 24%",
    cropZoom: 1.05,
    caption: "senyum malu-malu",
    enterSec: 15.98,
    enterFrame: 959,
  },
  diDepanku: {
    id: "foto4",
    src: "assets/photos/foto4.jpg", // 680x1212: direct gaze ~48%Y, playful hand & lips ~66%Y -> 62%Y centers face
    focalPoint: "52% 62%",
    cropZoom: 1.02,
    caption: "gadis di depanku",
    enterSec: 24.04,
    enterFrame: 1442,
  },
  siTipeku: {
    id: "foto5",
    src: "assets/photos/foto5.jpg", // 720x1284: sparkly eyes ~25%Y, cute pout ~42%Y -> 14%Y centers bangs + eyes + pout symmetrically
    focalPoint: "49% 14%",
    cropZoom: 1.04,
    caption: "itu si tipeku ♥",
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
 * Sharp full-canvas color-block flips synced strictly to vocal/beat turning points.
 */
export function getWorldTheme(frame: number): ThemeSpec {
  // W3 "Potongan sebahu" (f488..f660): Vibrant Cobalt burst out of iris zoom-through
  if (frame >= 488 && frame < 661) {
    return { mode: "cobalt", bg: PALETTE.cobalt, fg: PALETTE.cream, accent: PALETTE.ink };
  }
  // W6 "Senyum malu-malu" (f959..f1117): Intimate Midnight Ink spotlight for foto2
  if (frame >= 959 && frame < 1118) {
    return { mode: "ink", bg: PALETTE.ink, fg: PALETTE.cream, accent: PALETTE.cobalt };
  }
  // W9 "Gadis di depanku" (f1442..f1597): Midnight Ink explosion right after MAX KICK 1.000 (f1423)
  if (frame >= 1442 && frame < 1598) {
    return { mode: "ink", bg: PALETTE.ink, fg: PALETTE.cream, accent: PALETTE.cobalt };
  }
  // W10 "Itu si tipeku" (f1598..f1744): Full Electric Cobalt Anthem Climax for foto5
  if (frame >= 1598 && frame < 1745) {
    return { mode: "cobalt", bg: PALETTE.cobalt, fg: PALETTE.cream, accent: PALETTE.ink };
  }
  // Warm Milk Cream default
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
  tag: string;
}

/**
 * 12 World-Space Stations spanning ~5200 x 6400 px continuous canvas.
 * Zero stations sit stacked on (0,0); consecutive stations are 1120px-1550px apart.
 */
export const WORLD_STATIONS: WorldStation[] = [
  { id: "w0_player_ui",  x: 0,    y: 0,     enterFrame: 0,    exitFrame: 180,  angleDeg: -4,  tag: "TRACK // 01" },
  { id: "w1_masuk_hati", x: 1180, y: -360,  enterFrame: 180,  exitFrame: 350,  angleDeg: 8,   tag: "92 BPM" },
  { id: "w2_salting",    x: 1180, y: -1480, enterFrame: 350,  exitFrame: 488,  angleDeg: -9,  tag: "IRIS >>>" },
  { id: "w3_sebahu",     x: 2540, y: -1480, enterFrame: 488,  exitFrame: 661,  angleDeg: 5,   tag: "POLAROID 01" },
  { id: "w4_poni_lucu",  x: 3880, y: -720,  enterFrame: 661,  exitFrame: 815,  angleDeg: -7,  tag: "POLAROID 02" },
  { id: "w5_gingsul",    x: 3520, y: 620,   enterFrame: 815,  exitFrame: 959,  angleDeg: 8,   tag: "MARQUEE" },
  { id: "w6_malu_malu",  x: 4880, y: 960,   enterFrame: 959,  exitFrame: 1118, angleDeg: -6,  tag: "POLAROID 03" },
  { id: "w7_tolong_aku", x: 3560, y: 2060,  enterFrame: 1118, exitFrame: 1278, angleDeg: 9,   tag: "RIBBON" },
  { id: "w8_jantungku",  x: 2160, y: 2420,  enterFrame: 1278, exitFrame: 1442, angleDeg: -8,  tag: "MAX PEAK" },
  { id: "w9_di_depanku", x: 780,  y: 3480,  enterFrame: 1442, exitFrame: 1598, angleDeg: 5,   tag: "POLAROID 04" },
  { id: "w10_si_tipeku", x: 2180, y: 4180,  enterFrame: 1598, exitFrame: 1745, angleDeg: -6,  tag: "POLAROID 05" },
  { id: "w11_finale",    x: 3520, y: 4820,  enterFrame: 1745, exitFrame: 1862, angleDeg: 3,   tag: "SIDE A // FIN" },
];

export const STATION_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS.map((s) => [s.id, s])
);

/**
 * 29-Waypoint Continuous WorldCamera Choreography:
 * - Inter-station whip-pans travel 1120px-1550px in 9-12 frames via Easing.bezier(0.85, 0, 0.15, 1)
 * - Two Z-Axis Zoom-Throughs (scale 3.55x at f487 into Chorus Polaroids; 3.60x at f1441 right after MAX KICK f1423!)
 * - 3D Orbit-Tilt (rotX/rotY) on 3D Music Player UI & Polaroid stations
 * - Continuous real drift (45-95px + 6-14% scale + 4-10 deg) during every hold (zero dead frames!)
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // W0: 3D Music Player UI "Di kepala / kata antri" (f0..f170) -> Whip-Pan Right +1180px into W1
  { frame: 0,    x: -45,  y: 40,    scale: 0.90, rotZ: -7,  rotX: 14,  rotY: -16, mode: "drift" },
  { frame: 170,  x: 35,   y: -25,   scale: 1.06, rotZ: -1,  rotX: 6,   rotY: 8,   mode: "whip" },

  // W1: "masuk hati" Ribbon Piercing (f180..f340) -> Whip-Pan Up -1120px into W2
  { frame: 180,  x: 1145, y: -335,  scale: 0.98, rotZ: 13,  rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 340,  x: 1215, y: -395,  scale: 1.15, rotZ: 4,   rotX: 0,   rotY: 0,   mode: "whip" },

  // W2: "Malah salting sendiri" (f350..f472) -> Anticipation Pullback -> Z-Axis Zoom-Through 3.55x into Chorus!
  { frame: 350,  x: 1150, y: -1460, scale: 0.96, rotZ: -14, rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 468,  x: 1180, y: -1480, scale: 0.88, rotZ: -16, rotX: 0,   rotY: 0,   mode: "whip" },
  { frame: 487,  x: 1180, y: -1480, scale: 3.55, rotZ: -2,  rotX: 0,   rotY: 0,   mode: "whip" },

  // W3: COBALT FLIP — Polaroid 01 (foto1.jpg) "Potongan sebahu" (f488..f650) -> Diagonal Whip-Pan (+1340, +760)
  { frame: 488,  x: 2540, y: -1480, scale: 1.32, rotZ: 14,  rotX: -8,  rotY: 14,  mode: "drift" },
  { frame: 504,  x: 2520, y: -1470, scale: 0.98, rotZ: 6,   rotX: 6,   rotY: -10, mode: "drift" },
  { frame: 650,  x: 2575, y: -1495, scale: 1.10, rotZ: -2,  rotX: -4,  rotY: 10,  mode: "whip" },

  // W4: CREAM FLIP — Polaroid 02 (foto3.jpg) "Poni depan lucu" (f661..f804) -> Whip-Pan Down +1340px
  { frame: 661,  x: 3855, y: -745,  scale: 0.96, rotZ: -13, rotX: 8,   rotY: -13, mode: "drift" },
  { frame: 804,  x: 3915, y: -695,  scale: 1.10, rotZ: -3,  rotX: -5,  rotY: 11,  mode: "whip" },

  // W5: KINETIC MARQUEE 210% "Gigi gingsul satu" (f815..f948) -> Whip-Pan Right +1360px
  { frame: 815,  x: 3490, y: 600,   scale: 0.98, rotZ: 14,  rotX: 4,   rotY: -10, mode: "drift" },
  { frame: 948,  x: 3555, y: 645,   scale: 1.14, rotZ: 2,   rotX: -4,  rotY: 10,  mode: "whip" },

  // W6: MIDNIGHT INK FLIP — Polaroid 03 (foto2.jpg) "Senyum malu-malu" (f959..f1107) -> Diagonal Whip-Pan (-1320, +1100)
  { frame: 959,  x: 4850, y: 940,   scale: 0.96, rotZ: -13, rotX: 9,   rotY: 14,  mode: "drift" },
  { frame: 1107, x: 4915, y: 985,   scale: 1.10, rotZ: -2,  rotX: -6,  rotY: -12, mode: "whip" },

  // W7: CREAM FLIP — Ribbon Piercing "Tuhan tolong aku" (f1118..f1267) -> Whip-Pan Left -1400px
  { frame: 1118, x: 3590, y: 2040,  scale: 0.96, rotZ: 14,  rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 1267, x: 3525, y: 2085,  scale: 1.14, rotZ: 3,   rotX: 0,   rotY: 0,   mode: "whip" },

  // W8: "Tenangkan jantungku" (f1278..f1422) -> MAX KICK f1423 Anticipation -> Z-Axis Zoom-Through 3.60x!
  { frame: 1278, x: 2190, y: 2400,  scale: 0.96, rotZ: -14, rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 1418, x: 2160, y: 2420,  scale: 0.86, rotZ: -18, rotX: 0,   rotY: 0,   mode: "whip" },
  { frame: 1441, x: 2160, y: 2420,  scale: 3.60, rotZ: -2,  rotX: 0,   rotY: 0,   mode: "whip" },

  // W9: MIDNIGHT INK CLIMAX — Polaroid 04 (foto4.jpg) "Gadis di depanku" (f1442..f1587) -> Diagonal Whip-Pan (+1400, +700)
  { frame: 1442, x: 780,  y: 3480,  scale: 1.34, rotZ: 15,  rotX: 10,  rotY: -14, mode: "drift" },
  { frame: 1458, x: 765,  y: 3470,  scale: 0.98, rotZ: 5,   rotX: 6,   rotY: -10, mode: "drift" },
  { frame: 1587, x: 810,  y: 3505,  scale: 1.12, rotZ: -3,  rotX: -5,  rotY: 12,  mode: "whip" },

  // W10: COBALT ANTHEM CLIMAX — Polaroid 05 (foto5.jpg) "Itu si tipeku" + 3D Floor Echo (f1598..f1734) -> Whip-Pan (+1340, +640)
  { frame: 1598, x: 2150, y: 4165,  scale: 1.18, rotZ: -14, rotX: 8,   rotY: 12,  mode: "drift" },
  { frame: 1614, x: 2165, y: 4175,  scale: 0.98, rotZ: -5,  rotX: 5,   rotY: 8,   mode: "drift" },
  { frame: 1734, x: 2215, y: 4205,  scale: 1.12, rotZ: 3,   rotX: -4,  rotY: -10, mode: "whip" },

  // W11: FINALE ORBIT GALLERY (foto1, foto3, foto5) + continuous pull-out drift to f1862
  { frame: 1745, x: 3500, y: 4800,  scale: 1.10, rotZ: 11,  rotX: 6,   rotY: -10, mode: "drift" },
  { frame: 1862, x: 3580, y: 4870,  scale: 0.88, rotZ: -2,  rotX: -2,  rotY: 8,   mode: "drift" },
];
