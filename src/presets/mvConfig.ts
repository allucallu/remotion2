import { loadFont as loadBarlowCondensed } from "@remotion/google-fonts/BarlowCondensed";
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

const barlowFont = loadBarlowCondensed("normal", {
  weights: ["900"],
  subsets: ["latin"],
});

const jakartaFont = loadPlusJakartaSans("normal", {
  weights: ["800"],
  subsets: ["latin"],
});

const instrumentFont = loadInstrumentSerif("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

export const FONTS = {
  condensed: barlowFont.fontFamily,
  sans: jakartaFont.fontFamily,
  serifItalic: instrumentFont.fontFamily,
} as const;

/**
 * High-Contrast Soft Color-Block Palette (rotates across all 6 Babak so zero monotony)
 */
export const PALETTE = {
  milkIvory: "#FAF7F2",
  dustyRose: "#F3C6D3",
  pastelPeriwinkle: "#D4DDF9",
  warmPeachCream: "#FCE5D0",
  espressoPlum: "#271D2B",
  pureWarmCream: "#FFFDFB",
  roseDeep: "#B85E78",
  periwinkleDeep: "#576AB0",
  peachDeep: "#B87A54",
} as const;

export const VIDEO_CONFIG = {
  id: "RibbonCarouselMV",
  width: 1080,
  height: 1920,
  fps: BEATMAP.meta.fps, // 60
  durationInFrames: BEATMAP.meta.durationInFrames, // 2403
  audioPath: "assets/musik.mp3",
} as const;

export const EASINGS = {
  flow: Easing.bezier(0.78, 0, 0.22, 1),
  slam: Easing.bezier(0.18, 1, 0.32, 1),
  zoomThrough: Easing.bezier(0.85, 0, 0.15, 1),
} as const;

export const SPRING_SOFT = {
  mass: 0.8,
  stiffness: 180,
  damping: 16,
} as const;

/**
 * Individually calibrated 1:1 face framing for all 8 local photos
 */
export interface CarouselPhotoItem {
  id: string;
  src: string;
  focalPoint: string;
  cropZoom: number;
  shiftX?: number;
  shiftY?: number;
  accentBg: string;
}

export const PHOTOS: Record<string, CarouselPhotoItem> = {
  p1: {
    id: "p1",
    src: "assets/photos/foto1.jpg",
    focalPoint: "50% 18%",
    cropZoom: 1.08,
    shiftX: 0,
    shiftY: 0,
    accentBg: PALETTE.dustyRose,
  },
  p2: {
    id: "p2",
    src: "assets/photos/foto2.jpg",
    focalPoint: "59% 16%",
    cropZoom: 1.28,
    shiftX: -7,
    shiftY: 2,
    accentBg: PALETTE.warmPeachCream,
  },
  p3: {
    id: "p3",
    src: "assets/photos/foto3.jpg",
    focalPoint: "50% 10%",
    cropZoom: 1.05,
    shiftX: 0,
    shiftY: 0,
    accentBg: PALETTE.pastelPeriwinkle,
  },
  p4: {
    id: "p4",
    src: "assets/photos/foto4.jpg",
    focalPoint: "48% 20%",
    cropZoom: 1.08,
    shiftX: 2,
    shiftY: 0,
    accentBg: PALETTE.warmPeachCream,
  },
  p5: {
    id: "p5",
    src: "assets/photos/foto5.jpg",
    focalPoint: "54% 4%",
    cropZoom: 1.12,
    shiftX: -3,
    shiftY: 1,
    accentBg: PALETTE.dustyRose,
  },
  p6: {
    id: "p6",
    src: "assets/photos/foto6.jpg",
    focalPoint: "50% 32%",
    cropZoom: 1.14,
    shiftX: 0,
    shiftY: 0,
    accentBg: PALETTE.pastelPeriwinkle,
  },
  p7: {
    id: "p7",
    src: "assets/photos/foto7.jpg",
    focalPoint: "52% 4%",
    cropZoom: 1.1,
    shiftX: -2,
    shiftY: 0,
    accentBg: PALETTE.warmPeachCream,
  },
  p8: {
    id: "p8",
    src: "assets/photos/foto8.jpg",
    focalPoint: "48% 2%",
    cropZoom: 1.12,
    shiftX: 2,
    shiftY: 2,
    accentBg: PALETTE.dustyRose,
  },
};

export const ALL_PHOTOS_ORDERED: CarouselPhotoItem[] = [
  PHOTOS.p1,
  PHOTOS.p6,
  PHOTOS.p3,
  PHOTOS.p8,
  PHOTOS.p2,
  PHOTOS.p5,
  PHOTOS.p4,
  PHOTOS.p7,
];
