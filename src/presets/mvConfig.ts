import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadPlusJakartaSans } from "@remotion/google-fonts/PlusJakartaSans";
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

/**
 * Strictly 2 Clean Editorial Fonts (@remotion/google-fonts):
 * 1. Plus Jakarta Sans (SemiBold 600 & ExtraBold 800)
 * 2. Instrument Serif (Italic 400)
 */
const jakartaFont = loadPlusJakartaSans("normal", {
  weights: ["600", "800"],
  subsets: ["latin"],
});

const instrumentFont = loadInstrumentSerif("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

export const FONTS = {
  sans: jakartaFont.fontFamily,
  serifItalic: instrumentFont.fontFamily,
} as const;

/**
 * Soft Editorial Cinema Palette:
 * Warm Pearl, Soft Blush Mist, Muted Lavender Silk + High-Contrast Espresso Plum & Muted Berry
 */
export const PALETTE = {
  warmPearl: "#FAF6F2",
  blushMist: "#F5E5EA",
  lavenderSilk: "#EAE6F7",
  espressoPlum: "#2A1F2D",
  mutedBerry: "#7A3E52",
  roseHairline: "#D9A0B0",
  lavenderHairline: "#BEB4DB",
  warmCream: "#FFFDFB",
  frameBorder: "rgba(42, 31, 45, 0.08)",
  frameMat: "#FDFBF9",
} as const;

export const VIDEO_CONFIG = {
  id: "SoftEditorialCinemaMV",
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
  silky: Easing.bezier(0.76, 0, 0.24, 1),
  reveal: Easing.bezier(0.22, 1, 0.36, 1),
  dolly: Easing.bezier(0.37, 0, 0.63, 1),
} as const;

/**
 * Individually inspected 1:1 face framing for all 8 local photos
 */
export interface EditorialPhoto {
  id: string;
  src: string;
  focalPoint: string;
  cropZoom: number;
  shiftX?: number;
  shiftY?: number;
  bgTone: string;
}

export const PHOTOS: Record<string, EditorialPhoto> = {
  p1: {
    id: "p1",
    src: "assets/photos/foto1.jpg",
    focalPoint: "50% 18%",
    cropZoom: 1.08,
    shiftX: 0,
    shiftY: 0,
    bgTone: PALETTE.blushMist,
  },
  p2: {
    id: "p2",
    src: "assets/photos/foto2.jpg",
    focalPoint: "59% 16%",
    cropZoom: 1.28,
    shiftX: -7,
    shiftY: 2,
    bgTone: PALETTE.warmPearl,
  },
  p3: {
    id: "p3",
    src: "assets/photos/foto3.jpg",
    focalPoint: "50% 10%",
    cropZoom: 1.05,
    shiftX: 0,
    shiftY: 0,
    bgTone: PALETTE.lavenderSilk,
  },
  p4: {
    id: "p4",
    src: "assets/photos/foto4.jpg",
    focalPoint: "48% 20%",
    cropZoom: 1.08,
    shiftX: 2,
    shiftY: 0,
    bgTone: PALETTE.warmPearl,
  },
  p5: {
    id: "p5",
    src: "assets/photos/foto5.jpg",
    focalPoint: "54% 4%",
    cropZoom: 1.12,
    shiftX: -3,
    shiftY: 1,
    bgTone: PALETTE.blushMist,
  },
  p6: {
    id: "p6",
    src: "assets/photos/foto6.jpg",
    focalPoint: "50% 32%",
    cropZoom: 1.14,
    shiftX: 0,
    shiftY: 0,
    bgTone: PALETTE.lavenderSilk,
  },
  p7: {
    id: "p7",
    src: "assets/photos/foto7.jpg",
    focalPoint: "52% 4%",
    cropZoom: 1.1,
    shiftX: -2,
    shiftY: 0,
    bgTone: PALETTE.warmPearl,
  },
  p8: {
    id: "p8",
    src: "assets/photos/foto8.jpg",
    focalPoint: "48% 2%",
    cropZoom: 1.12,
    shiftX: 2,
    shiftY: 2,
    bgTone: PALETTE.blushMist,
  },
};

export interface ShotStation {
  id: string;
  x: number;
  y: number;
  rotZ: number;
}

/**
 * 6 Shots across World-Space coordinates (varied transitions between each shot):
 * Shot 1 -> Shot 2: Smooth Semi-3D Pan-Right
 * Shot 2 -> Shot 3A/3B: Smooth Tilt-Down (rotX 10 -> 0)
 * Shot 3B -> Shot 4: Smooth 3D Orbit-Rotate (rotY -18 -> +8)
 * Shot 4 -> Shot 5A/5B/5C: Diagonal 3-Station Gallery (Left -> Right -> Center)
 * Shot 5C -> Shot 6: Smooth Z-Zoom + Soft Warm-Blush Glow into Portrait Finale
 */
export const STATIONS: ShotStation[] = [
  { id: "shot1_intro", x: 0, y: 0, rotZ: 0 },
  { id: "shot2_typo", x: 1480, y: 0, rotZ: 0 },
  { id: "shot3a_duet_left", x: 1480, y: 1720, rotZ: 0 },
  { id: "shot3b_duet_right", x: 2680, y: 2040, rotZ: 0 },
  { id: "shot4_orbit", x: 1340, y: 3680, rotZ: 0 },
  { id: "shot5a_gal_left", x: 2480, y: 4720, rotZ: 0 },
  { id: "shot5b_gal_right", x: 3560, y: 5620, rotZ: 0 },
  { id: "shot5c_gal_center", x: 4620, y: 6520, rotZ: 0 },
];

export const STATION_BY_ID: Record<string, ShotStation> = Object.fromEntries(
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
  mode?: "silky" | "dolly";
}

/**
 * Silky Semi-3D Camera Path (ZERO jedag-jedug, ZERO harsh snaps):
 * Uses Easing.bezier(0.76, 0, 0.24, 1) between shots and gentle slow dolly drift during reads.
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // Shot 1 (00:00 - 03:50, f0..f210): Slow 3D dolly-out (scale 1.2 -> 1.0, rotY -8 -> 0)
  { frame: 0, x: 20, y: 0, scale: 1.2, rotZ: -1.5, rotX: 2, rotY: -8, mode: "dolly" },
  { frame: 186, x: 0, y: 0, scale: 1.0, rotZ: 0, rotX: 0, rotY: 0, mode: "silky" },

  // Shot 1 -> Shot 2: Smooth Semi-3D Pan-Right (f186..f216)
  { frame: 216, x: 1480, y: 0, scale: 0.98, rotZ: 0, rotX: 0, rotY: 6, mode: "dolly" },
  { frame: 552, x: 1480, y: 32, scale: 1.04, rotZ: 0, rotX: 0, rotY: -4, mode: "silky" },

  // Shot 2 -> Shot 3A: Smooth Tilt-Down (translateY, rotX 10deg -> 0deg, f552..f584)
  { frame: 584, x: 1480, y: 1720, scale: 0.99, rotZ: 0, rotX: 10, rotY: 0, mode: "dolly" },
  { frame: 766, x: 1480, y: 1736, scale: 1.03, rotZ: 0, rotX: 0, rotY: -3, mode: "silky" },

  // Shot 3A -> Shot 3B: Silky Glide Right-Down to Asymmetric Duet #2 (f766..f798)
  { frame: 798, x: 2680, y: 2040, scale: 0.99, rotZ: 0, rotX: -4, rotY: 5, mode: "dolly" },
  { frame: 992, x: 2680, y: 2055, scale: 1.04, rotZ: 0, rotX: 0, rotY: -2, mode: "silky" },

  // Shot 3B -> Shot 4: Smooth 3D Orbit-Rotate (rotY -18deg -> +8deg, f992..f1028)
  { frame: 1028, x: 1340, y: 3680, scale: 0.98, rotZ: 0, rotX: 3, rotY: -18, mode: "dolly" },
  { frame: 1412, x: 1340, y: 3680, scale: 1.05, rotZ: 0, rotX: -2, rotY: 8, mode: "silky" },

  // Shot 4 -> Shot 5A: Diagonal Gallery Station 1 (LEFT photo, f1412..f1448)
  { frame: 1448, x: 2480, y: 4720, scale: 0.99, rotZ: -1.2, rotX: 3, rotY: -7, mode: "dolly" },
  { frame: 1644, x: 2492, y: 4735, scale: 1.03, rotZ: 0, rotX: 0, rotY: 2, mode: "silky" },

  // Shot 5A -> Shot 5B: Diagonal Gallery Station 2 (RIGHT photo, f1644..f1674)
  { frame: 1674, x: 3560, y: 5620, scale: 0.99, rotZ: 1.2, rotX: -2, rotY: 7, mode: "dolly" },
  { frame: 1778, x: 3572, y: 5632, scale: 1.03, rotZ: 0, rotX: 0, rotY: -2, mode: "silky" },

  // Shot 5B -> Shot 5C: Diagonal Gallery Station 3 (CENTER photo, f1778..f1806)
  { frame: 1806, x: 4620, y: 6520, scale: 0.98, rotZ: 0, rotX: 2, rotY: -5, mode: "dolly" },
  { frame: 1894, x: 4620, y: 6520, scale: 1.06, rotZ: 0, rotX: 0, rotY: 2, mode: "silky" },

  // Shot 5C -> Shot 6 (32:00 / f1920): Smooth Z-Zoom + Soft Warm-Blush Glow into Finale
  { frame: 1924, x: 4620, y: 6520, scale: 1.48, rotZ: 0, rotX: 0, rotY: 0, mode: "dolly" },
  { frame: 2403, x: 4620, y: 6520, scale: 1.48, rotZ: 0, rotX: 0, rotY: 0, mode: "dolly" },
];
