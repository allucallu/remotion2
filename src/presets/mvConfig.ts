import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadPlusJakartaSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSyne } from "@remotion/google-fonts/Syne";
import { Easing } from "remotion";
import beatmapRaw from "./beatmap.json";

export interface BeatEntry {
  sec: number;
  frame: number;
  type: "kick" | "snare";
  strength: number;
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
  beats: BeatEntry[];
  drops: Array<{ sec: number; frame: number; energyRatio: number }>;
  lyrics: Array<{
    text: string;
    startSec: number;
    endSec: number;
    startFrame: number;
    endFrame: number;
  }>;
}

export const BEATMAP = beatmapRaw as unknown as BeatmapData;

const syneFont = loadSyne("normal", {
  weights: ["800"],
  subsets: ["latin"],
});

const jakartaFont = loadPlusJakartaSans("normal", {
  weights: ["800"],
  subsets: ["latin"],
});

const frauncesFont = loadFraunces("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

export const FONTS = {
  syne: syneFont.fontFamily,
  jakarta: jakartaFont.fontFamily,
  fraunces: frauncesFont.fontFamily,
} as const;

/**
 * Iridescent Soft 3D — Pearl & Golden-Rose Palette
 */
export const PALETTE = {
  pearlWhite: "#FAF8FF",
  iridescentLavender: "#E4DBFF",
  warmPeachGold: "#FFE4CF",
  softRoseSky: "#F7D4E4",
  velvetIndigo: "#231E3A",
  indigoSoft: "#4B4270",
  glossWhite: "#FFFFFF",
  accentViolet: "#8C6FE8",
  accentRoseGold: "#E88DAE",
  accentSky: "#9AC2FF",
} as const;

export const VIDEO_CONFIG = {
  id: "Iridescent3DMV",
  width: 1080,
  height: 1920,
  fps: BEATMAP.meta.fps, // 60
  durationInFrames: BEATMAP.meta.durationInFrames, // 2403
  audioPath: "assets/musik.mp3",
} as const;

/**
 * TikTok / Reels 9:16 Safe Zone Center:
 * Top 10% (192px), Right 12% (x <= 950px), Bottom 18% (y <= 1574px)
 */
export const SAFE_CENTER = {
  x: 496,
  y: 896,
} as const;

export const EASINGS = {
  whip: Easing.bezier(0.88, 0, 0.12, 1),
  punchIn: Easing.bezier(0.16, 1, 0.3, 1),
  drift: Easing.bezier(0.37, 0, 0.63, 1),
} as const;

/**
 * Individually calibrated 1:1 face framing for all 8 local photos
 * (verified visually on every photo so face sits dead-center inside 1:1 square)
 */
export interface PhotoAsset {
  id: string;
  src: string;
  focalPoint: string;
  cropZoom: number;
  shiftX?: number;
  shiftY?: number;
  glowTint: string;
}

export const PHOTOS: Record<string, PhotoAsset> = {
  p1: {
    id: "p1",
    src: "assets/photos/foto1.jpg",
    focalPoint: "50% 18%",
    cropZoom: 1.08,
    shiftX: 0,
    shiftY: 0,
    glowTint: PALETTE.iridescentLavender,
  },
  p2: {
    id: "p2",
    src: "assets/photos/foto2.jpg",
    focalPoint: "59% 16%",
    cropZoom: 1.28,
    shiftX: -7,
    shiftY: 2,
    glowTint: PALETTE.warmPeachGold,
  },
  p3: {
    id: "p3",
    src: "assets/photos/foto3.jpg",
    focalPoint: "50% 10%",
    cropZoom: 1.05,
    shiftX: 0,
    shiftY: 0,
    glowTint: PALETTE.softRoseSky,
  },
  p4: {
    id: "p4",
    src: "assets/photos/foto4.jpg",
    focalPoint: "48% 20%",
    cropZoom: 1.08,
    shiftX: 2,
    shiftY: 0,
    glowTint: PALETTE.iridescentLavender,
  },
  p5: {
    id: "p5",
    src: "assets/photos/foto5.jpg",
    focalPoint: "54% 4%",
    cropZoom: 1.12,
    shiftX: -3,
    shiftY: 1,
    glowTint: PALETTE.warmPeachGold,
  },
  p6: {
    id: "p6",
    src: "assets/photos/foto6.jpg",
    focalPoint: "50% 32%",
    cropZoom: 1.14,
    shiftX: 0,
    shiftY: 0,
    glowTint: PALETTE.softRoseSky,
  },
  p7: {
    id: "p7",
    src: "assets/photos/foto7.jpg",
    focalPoint: "52% 4%",
    cropZoom: 1.1,
    shiftX: -2,
    shiftY: 0,
    glowTint: PALETTE.iridescentLavender,
  },
  p8: {
    id: "p8",
    src: "assets/photos/foto8.jpg",
    focalPoint: "48% 2%",
    cropZoom: 1.12,
    shiftX: 2,
    shiftY: 2,
    glowTint: PALETTE.warmPeachGold,
  },
};

export interface WorldStation3D {
  id: string;
  x: number;
  y: number;
  rotZ: number;
  act: 1 | 2 | 3;
}

export const STATIONS: WorldStation3D[] = [
  { id: "s0_cd_intro", x: 0, y: 0, rotZ: 0, act: 1 },
  { id: "s1_makeup_cd", x: 1680, y: -320, rotZ: -4, act: 1 },
  { id: "s2_lipstik_cd", x: 3260, y: 480, rotZ: 4, act: 1 },
  { id: "s3_lembut_cd", x: 1580, y: 1460, rotZ: -3, act: 1 },
  { id: "s4_puja_cd", x: -120, y: 2240, rotZ: 3, act: 1 },
  { id: "s5_orbit_peduli", x: 1640, y: 3480, rotZ: -4, act: 2 },
  { id: "s6_orbit_langit", x: 3320, y: 2860, rotZ: 4, act: 2 },
  { id: "s7_orbit_mencuri", x: 3320, y: 4460, rotZ: -4, act: 2 },
  { id: "s8_orbit_rinduku", x: 1640, y: 5480, rotZ: 3, act: 2 },
  { id: "s9_velocity_drop", x: 1640, y: 7280, rotZ: 0, act: 3 },
];

export const STATION_BY_ID: Record<string, WorldStation3D> = Object.fromEntries(
  STATIONS.map((s) => [s.id, s])
);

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

/**
 * Pure Alight Motion 3D Camera Choreography (ZERO 2D wipes):
 * 1. Whip-Pan (1300px-1800px in 8-10f) + Flash Bloom
 * 2. Z-Axis Zoom-Through (scale 1.0 -> 4.2x) through CD / Z-Tunnel / Photo
 * 3. 3D Orbit-Swing (rotY -35deg -> +35deg, rotX -15deg -> +18deg)
 * 4. Beat-Punch Recoil driven automatically in WorldCamera
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // === BABAK 1: 3D SPINNING CD + IRIDESCENT ACRYLIC CARDS ===
  // S0: Intro CD Orbit-Swing -> Z-Axis Zoom-Through straight through the CD center!
  { frame: 0, x: 0, y: 0, scale: 0.84, rotZ: -8, rotX: 14, rotY: -28, mode: "drift" },
  { frame: 82, x: 0, y: 0, scale: 1.04, rotZ: 2, rotX: -6, rotY: 16, mode: "drift" },
  { frame: 140, x: 0, y: 0, scale: 1.18, rotZ: 5, rotX: -10, rotY: 24, mode: "whip" },
  { frame: 154, x: 0, y: 0, scale: 4.2, rotZ: 14, rotX: 0, rotY: 0, mode: "whip" },

  // S1: Erupt out of zoom-through -> "Bukan karena MAKE UP di WAJAHMU" + CD & Acrylic Card
  { frame: 158, x: 1680, y: -320, scale: 0.78, rotZ: -9, rotX: -12, rotY: -22, mode: "whip" },
  { frame: 172, x: 1680, y: -320, scale: 1.0, rotZ: -5, rotX: 8, rotY: -12, mode: "drift" },
  { frame: 350, x: 1680, y: -320, scale: 1.08, rotZ: 2, rotX: -7, rotY: 16, mode: "whip" },

  // S2: 9-frame Whip-Pan (1750px!) + Flash Bloom -> "Atau LIPSTIK MERAH itu"
  { frame: 360, x: 3260, y: 480, scale: 0.96, rotZ: 7, rotX: 12, rotY: 24, mode: "drift" },
  { frame: 580, x: 3260, y: 480, scale: 1.08, rotZ: -2, rotX: -8, rotY: -16, mode: "whip" },

  // S3: 10-frame Diagonal Whip-Pan (1940px!) + Flash Bloom -> "Lembut HATI tutur KATA"
  { frame: 590, x: 1580, y: 1460, scale: 0.98, rotZ: -7, rotX: -12, rotY: -24, mode: "drift" },
  { frame: 778, x: 1580, y: 1460, scale: 1.1, rotZ: 3, rotX: 10, rotY: 20, mode: "whip" },

  // S4: 10-frame Whip-Pan (1870px!) + Flash Bloom -> "Terciptalah CINTA yang ku PUJA"
  { frame: 788, x: -120, y: 2240, scale: 0.96, rotZ: 6, rotX: 11, rotY: 20, mode: "drift" },
  { frame: 996, x: -120, y: 2240, scale: 1.15, rotZ: -3, rotX: -8, rotY: -18, mode: "whip" },
  // Z-Axis Zoom-Through into Babak 2 3D Photo Orbit!
  { frame: 1016, x: -120, y: 2240, scale: 4.1, rotZ: -14, rotX: 0, rotY: 0, mode: "whip" },

  // === BABAK 2: 3D FLOATING PHOTO ORBIT & Z-TUNNEL LYRICS ===
  // S5: "Tak PEDULI" — Wide 3D Orbit-Swing (-30deg -> +28deg) around floating cards
  { frame: 1020, x: 1640, y: 3480, scale: 0.78, rotZ: -10, rotX: 15, rotY: -30, mode: "whip" },
  { frame: 1034, x: 1640, y: 3480, scale: 0.98, rotZ: -6, rotX: 10, rotY: -18, mode: "drift" },
  { frame: 1218, x: 1640, y: 3480, scale: 1.14, rotZ: 6, rotX: -10, rotY: 26, mode: "whip" },
  // Zoom-through Z-Tunnel!
  { frame: 1236, x: 1640, y: 3480, scale: 4.1, rotZ: 12, rotX: 0, rotY: 0, mode: "whip" },

  // S6: "Langit MENERTAWAKANKU" — Dramatic 3D Orbit-Swing (+32deg -> -26deg)
  { frame: 1240, x: 3320, y: 2860, scale: 0.8, rotZ: 10, rotX: -14, rotY: 32, mode: "whip" },
  { frame: 1254, x: 3320, y: 2860, scale: 0.98, rotZ: 6, rotX: -8, rotY: 18, mode: "drift" },
  { frame: 1438, x: 3320, y: 2860, scale: 1.14, rotZ: -5, rotX: 12, rotY: -24, mode: "whip" },

  // S7: 10-frame Vertical Whip-Pan (1600px!) + Flash Bloom -> "Kau MENCURI" 3D Orbit
  { frame: 1448, x: 3320, y: 4460, scale: 0.96, rotZ: -8, rotX: 14, rotY: -26, mode: "drift" },
  { frame: 1642, x: 3320, y: 4460, scale: 1.16, rotZ: 6, rotX: -12, rotY: 26, mode: "whip" },
  // Zoom-through into Pre-Chorus Climax!
  { frame: 1660, x: 3320, y: 4460, scale: 4.1, rotZ: 12, rotX: 0, rotY: 0, mode: "whip" },

  // S8: "HATIKU / MIMPIKU / semua RINDUKU" -> MASSIVE 4.2x Zoom-Through into Velocity Drop!
  { frame: 1664, x: 1640, y: 5480, scale: 0.82, rotZ: -8, rotX: 12, rotY: -24, mode: "whip" },
  { frame: 1680, x: 1640, y: 5480, scale: 0.98, rotZ: -3, rotX: 6, rotY: -12, mode: "drift" },
  { frame: 1888, x: 1640, y: 5480, scale: 1.18, rotZ: 5, rotX: -10, rotY: 20, mode: "whip" },
  { frame: 1914, x: 1640, y: 5480, scale: 4.2, rotZ: 14, rotX: 0, rotY: 0, mode: "whip" },

  // === BABAK 3 (31:85 - 40:05): FULL-BLEED 1:1 SOFT VELOCITY / JJ DROP ===
  // S9: Dynamic 3D Velocity Swing synchronized with 132.51 BPM kick showcase!
  { frame: 1918, x: 1640, y: 7280, scale: 1.0, rotZ: -8, rotX: -8, rotY: -12, mode: "drift" },
  { frame: 2033, x: 1640, y: 7280, scale: 1.04, rotZ: 7, rotX: 8, rotY: 12, mode: "drift" },
  { frame: 2142, x: 1640, y: 7280, scale: 1.02, rotZ: -7, rotX: -6, rotY: -11, mode: "drift" },
  { frame: 2265, x: 1640, y: 7280, scale: 1.05, rotZ: 8, rotX: 7, rotY: 12, mode: "drift" },
  { frame: 2403, x: 1640, y: 7280, scale: 1.08, rotZ: -4, rotX: -4, rotY: -8, mode: "drift" },
];
