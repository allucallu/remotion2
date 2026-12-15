import { loadFont as loadBricolage } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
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
 * 3 Brand-New Original Fonts (@remotion/google-fonts — distinct from reference):
 * 1. Bricolage Grotesque (ExtraBold 800) — expressive modern editorial punch
 * 2. Oswald (Bold 700) — tall architectural display for 3D Glass Jewel Tile & Chorus
 * 3. Fraunces (Bold Italic 700) — lush romantic pop-rock contrast
 */
const bricolageFont = loadBricolage("normal", {
  weights: ["800"],
  subsets: ["latin"],
});

const oswaldFont = loadOswald("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const frauncesFont = loadFraunces("italic", {
  weights: ["700"],
  subsets: ["latin"],
});

export const FONTS = {
  display: bricolageFont.fontFamily,
  tall: oswaldFont.fontFamily,
  italic: frauncesFont.fontFamily,
} as const;

/**
 * Original Soft Botanical Sage, Champagne Apricot & Mulberry Rose-Gold Palette
 * (100% distinct from reference's cyan / yellow / neon-purple palette)
 */
export const PALETTE = {
  champagneIvory: "#FBF8F3",
  warmCream: "#FFFDF9",
  sageMist: "#CBE3D6",
  sageEdge: "#9BC7B2",
  apricotBlush: "#FBD8C4",
  apricotEdge: "#F2B89B",
  mauveRose: "#F1CEDB",
  mauveEdge: "#DF9FB8",
  mulberryDeep: "#22182A",
  mulberryMid: "#3A2847",
  roseGoldGlow: "#F4B8C8",
  champagneGold: "#FCE0C2",
  espressoInk: "#242129",
  berryInk: "#8A3F56",
  sageDeep: "#366151",
} as const;

export const VIDEO_CONFIG = {
  id: "AureliaPrismMV",
  width: 1080,
  height: 1920,
  fps: BEATMAP.meta.fps, // 60
  durationInFrames: BEATMAP.meta.durationInFrames, // 2403
  audioPath: "assets/musik.mp3",
} as const;

export const EASINGS = {
  snap: Easing.bezier(0.82, 0, 0.18, 1),
  popOut: Easing.bezier(0.18, 1, 0.32, 1),
  glide: Easing.bezier(0.45, 0, 0.55, 1),
} as const;

export const SPRING_ELASTIC = {
  mass: 0.78,
  stiffness: 210,
  damping: 14,
} as const;

/**
 * Individually calibrated 1:1 face framing for all 8 local photos
 */
export interface AureliaPhoto {
  id: string;
  src: string;
  focalPoint: string;
  cropZoom: number;
  shiftX?: number;
  shiftY?: number;
  tint: string;
}

export const PHOTOS: Record<string, AureliaPhoto> = {
  p1: {
    id: "p1",
    src: "assets/photos/foto1.jpg",
    focalPoint: "50% 18%",
    cropZoom: 1.08,
    shiftX: 0,
    shiftY: 0,
    tint: PALETTE.mauveRose,
  },
  p2: {
    id: "p2",
    src: "assets/photos/foto2.jpg",
    focalPoint: "59% 16%",
    cropZoom: 1.28,
    shiftX: -7,
    shiftY: 2,
    tint: PALETTE.apricotBlush,
  },
  p3: {
    id: "p3",
    src: "assets/photos/foto3.jpg",
    focalPoint: "50% 10%",
    cropZoom: 1.05,
    shiftX: 0,
    shiftY: 0,
    tint: PALETTE.sageMist,
  },
  p4: {
    id: "p4",
    src: "assets/photos/foto4.jpg",
    focalPoint: "48% 20%",
    cropZoom: 1.08,
    shiftX: 2,
    shiftY: 0,
    tint: PALETTE.apricotBlush,
  },
  p5: {
    id: "p5",
    src: "assets/photos/foto5.jpg",
    focalPoint: "54% 4%",
    cropZoom: 1.12,
    shiftX: -3,
    shiftY: 1,
    tint: PALETTE.mauveRose,
  },
  p6: {
    id: "p6",
    src: "assets/photos/foto6.jpg",
    focalPoint: "50% 32%",
    cropZoom: 1.14,
    shiftX: 0,
    shiftY: 0,
    tint: PALETTE.sageMist,
  },
  p7: {
    id: "p7",
    src: "assets/photos/foto7.jpg",
    focalPoint: "52% 4%",
    cropZoom: 1.1,
    shiftX: -2,
    shiftY: 0,
    tint: PALETTE.apricotBlush,
  },
  p8: {
    id: "p8",
    src: "assets/photos/foto8.jpg",
    focalPoint: "48% 2%",
    cropZoom: 1.12,
    shiftX: 2,
    shiftY: 2,
    tint: PALETTE.mauveRose,
  },
};
