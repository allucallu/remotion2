import { Easing } from "remotion";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import beatmapRaw from "./beatmap.json";

// 3 Soft UI & Expressive Fonts (strictly avoiding Montserrat, Caveat, Playfair Display, Bebas Neue)
const jakartaLoaded = loadJakarta("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});

const nunitoLoaded = loadNunito("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

const frauncesLoaded = loadFraunces("italic", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const FONTS = {
  ui: jakartaLoaded.fontFamily,       // Primary Soft UI font (Search/Chat/Comment)
  display: nunitoLoaded.fontFamily,   // Rounded ExtraBold punchline highlight
  serif: frauncesLoaded.fontFamily,   // Soft romantic italic emphasis
} as const;

// Soft Pastel OS & Frosted Glass Palette (ZERO harsh #000000!)
export const PALETTE = {
  cloudLavender: "#F3F0FA",
  milkySky: "#EAF3FC",
  blushCream: "#FDF1F4",
  frostedGlass: "rgba(255, 255, 255, 0.84)",
  frostedBorder: "rgba(255, 255, 255, 0.96)",
  softPeriwinkle: "#B8CEFF",
  softPeachPink: "#FFC7D8",
  periwinkleDeep: "#5274E2",
  roseDeep: "#E1618E",
  slateNavy: "#24293D",               // Primary high-contrast soft slate ink
  mutedSlate: "#68708C",              // Secondary soft icon/meta color
  mintCheck: "#4BB89B",               // Soft double-checkmark accent
  pureWhite: "#FFFFFF",
} as const;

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
  drops: Array<{ sec: number; frame: number; energyJump: number }>;
  beats: BeatEntry[];
}

export const BEATMAP: BeatmapData = beatmapRaw as BeatmapData;

export const VIDEO_CONFIG = {
  id: "SoftSocialUIV2",
  width: 1080,
  height: 1920,
  fps: BEATMAP.meta.fps,
  durationInFrames: BEATMAP.meta.durationInFrames, // 2188 frames (36.467s @ 60fps)
  audioSrc: "assets/musik.mp3",
} as const;

// Geometric center of TikTok/Reels 9:16 safe zone (6%..88% X, 10%..82% Y)
export const SAFE_CENTER = {
  x: 507,
  y: 870,
} as const;

export const EASINGS = {
  whip: Easing.bezier(0.85, 0, 0.15, 1),   // Aggressive whip-pan S-curve
  glide: Easing.bezier(0.76, 0, 0.24, 1),  // Silky 3D orbit glide curve
  punchIn: Easing.bezier(0.16, 1, 0.3, 1),
  snapOut: Easing.bezier(0.22, 1, 0.36, 1),
} as const;

export interface PhotoSlot {
  id: string;
  src: string;
  focalPoint: string;
  cropZoom: number;
  offsetX?: number;
  offsetY?: number;
}

/**
 * Individually inspected & verified 1:1 dead-center face crops for all 8 photos.
 */
export const PHOTOS = {
  foto1: {
    id: "foto1",
    src: "assets/photos/foto1.jpg",
    focalPoint: "50% 24%",
    cropZoom: 1.05,
  },
  foto2: {
    id: "foto2",
    src: "assets/photos/foto2.jpg",
    focalPoint: "58% 12%",
    cropZoom: 1.24,
    offsetX: -6,
    offsetY: 2,
  },
  foto3: {
    id: "foto3",
    src: "assets/photos/foto3.jpg",
    focalPoint: "49% 14%",
    cropZoom: 1.04,
  },
  foto4: {
    id: "foto4",
    src: "assets/photos/foto4.jpg",
    focalPoint: "48% 20%",
    cropZoom: 1.12,
  },
  foto5: {
    id: "foto5",
    src: "assets/photos/foto5.jpg",
    focalPoint: "52% 4%",
    cropZoom: 1.14,
    offsetX: -3,
    offsetY: 4,
  },
  foto6: {
    id: "foto6",
    src: "assets/photos/foto6.jpg",
    focalPoint: "50% 31%",
    cropZoom: 1.12,
  },
  foto7: {
    id: "foto7",
    src: "assets/photos/foto7.jpg",
    focalPoint: "51% 4%",
    cropZoom: 1.05,
  },
  foto8: {
    id: "foto8",
    src: "assets/photos/foto8.jpg",
    focalPoint: "48% 5%",
    cropZoom: 1.06,
    offsetY: 3,
  },
} satisfies Record<string, PhotoSlot>;

export interface SoftOSAtmosphere {
  baseBg: string;
  glowA: string;
  glowB: string;
  accent: string;
}

/**
 * Living Soft Pastel OS Gradient Atmosphere shifting smoothly across the 3 UI Stations.
 */
export function getOSAtmosphere(frame: number): SoftOSAtmosphere {
  // Station 1: 3D Search Bar (Cloud Lavender + Milky Sky)
  if (frame < 342) {
    return {
      baseBg: PALETTE.cloudLavender,
      glowA: "#DCE4FF",
      glowB: "#FCE2EC",
      accent: PALETTE.periwinkleDeep,
    };
  }
  // Station 2: 3D Chat Thread (Milky Sky + Soft Periwinkle + Blush Cream)
  if (frame < 1110) {
    return {
      baseBg: PALETTE.milkySky,
      glowA: "#D6E6FF",
      glowB: "#FFE0EC",
      accent: PALETTE.periwinkleDeep,
    };
  }
  // Station 3A/3C: Social Feed Lavender-Sky
  if ((frame >= 1110 && frame < 1353) || (frame >= 1624 && frame < 1891)) {
    return {
      baseBg: PALETTE.cloudLavender,
      glowA: "#D4DEFF",
      glowB: "#FFDCE8",
      accent: PALETTE.roseDeep,
    };
  }
  // Station 3B/3D: Warm Blush Cream + Soft Periwinkle
  return {
    baseBg: PALETTE.blushCream,
    glowA: "#FFDDE8",
    glowB: "#DAE8FF",
    accent: PALETTE.roseDeep,
  };
}

export interface CamWaypoint {
  frame: number;
  x: number;
  y: number;
  scale: number;
  rotZ: number;
  rotX?: number;
  rotY?: number;
  mode?: "whip" | "glide";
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
 * 3 Major 3D Social UI Stations laid out in 3D World Space (~4400 x 5600 px):
 * - Station 1: 3D Search Bar (0, 0)
 * - Station 2: 3D Scrolling Chat Thread along X = 1480 (Y = 0 -> 760 -> 1520)
 * - Station 3: 3D Social Feed & Live Comments (F1..F4 across X = 2960 -> 1460 -> 0)
 */
export const WORLD_STATIONS: WorldStation[] = [
  // Station 1 (00:00 - 05:70): 3D Frosted Search Bar
  { id: "ui_search",  x: 0,    y: 0,    enterFrame: 0,    exitFrame: 342,  angleDeg: 0 },
  // Station 2 (05:70 - 18:50): 3D Scrolling Chat Thread (3 vertical clusters)
  { id: "ui_chat_1",  x: 1480, y: 0,    enterFrame: 342,  exitFrame: 570,  angleDeg: 0 },
  { id: "ui_chat_2",  x: 1480, y: 820,  enterFrame: 570,  exitFrame: 852,  angleDeg: 0 },
  { id: "ui_chat_3",  x: 1480, y: 1640, enterFrame: 852,  exitFrame: 1110, angleDeg: 0 },
  // Station 3 (18:50 - 36:47): 3D Social Feed & Live Comment Cascade (4 feed stations)
  { id: "ui_feed_1",  x: 2980, y: 1640, enterFrame: 1110, exitFrame: 1353, angleDeg: 0 },
  { id: "ui_feed_2",  x: 2980, y: 3060, enterFrame: 1353, exitFrame: 1624, angleDeg: 0 },
  { id: "ui_feed_3",  x: 1460, y: 3560, enterFrame: 1624, exitFrame: 1891, angleDeg: 0 },
  { id: "ui_feed_4",  x: 0,    y: 3960, enterFrame: 1891, exitFrame: 2188, angleDeg: 0 },
];

export const STATION_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS.map((s) => [s.id, s])
);

/**
 * 24-Waypoint Cinematic 3D Social UI Camera Choreography:
 * - True 3D perspective tilts: rotX (-16..+18 deg), rotY (-20..+20 deg), rotZ (-10..+12 deg)
 * - Station 1: 3D tilted Search Bar -> Whip-Pan Right +1480px to Chat Thread
 * - Station 2: Smooth 3D downward scrolling glide + oscillating rotY (-18 -> +17 -> -16 -> 0 deg)
 * - Transition (~18.1s..18.5s): Z-Axis Zoom-Through (scale 0.90 -> 3.25x) through Chat Photo Card!
 * - Station 3: Aggressive whip-pans (>= 1400px) & 3D orbit-tilts across 4 Social Feed cards!
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // Station 1: 3D Frosted Search Bar (rotX 16, rotY -14 -> smooth 3D orbit -> whip right)
  { frame: 0,    x: -35,  y: -25,  scale: 0.90, rotZ: -5,  rotX: 16,  rotY: -15, mode: "glide" },
  { frame: 185,  x: 10,   y: 5,    scale: 1.00, rotZ: -1,  rotX: 9,   rotY: 8,   mode: "glide" },
  { frame: 328,  x: 25,   y: 20,   scale: 1.06, rotZ: 3,   rotX: 4,   rotY: 14,  mode: "whip" },

  // Station 2A: 3D Chat Cluster 1 (foto6) — swings rotY -18 -> +8 while descending!
  { frame: 342,  x: 1480, y: -25,  scale: 0.98, rotZ: 9,   rotX: 14,  rotY: -18, mode: "glide" },
  { frame: 556,  x: 1480, y: 20,   scale: 1.02, rotZ: 2,   rotX: 6,   rotY: 10,  mode: "glide" },

  // Station 2B: 3D Chat Cluster 2 (foto7) — silky 3D glide down +820px, rotY swings +18 -> -12!
  { frame: 576,  x: 1480, y: 800,  scale: 0.98, rotZ: -8,  rotX: -12, rotY: 18,  mode: "glide" },
  { frame: 838,  x: 1480, y: 840,  scale: 1.02, rotZ: -2,  rotX: -4,  rotY: -11, mode: "glide" },

  // Station 2C: 3D Chat Cluster 3 (foto5) -> Anticipation -> Z-Axis Zoom-Through 3.25x through photo!
  { frame: 858,  x: 1480, y: 1625, scale: 0.99, rotZ: 8,   rotX: 12,  rotY: -16, mode: "glide" },
  { frame: 1076, x: 1480, y: 1645, scale: 1.03, rotZ: 3,   rotX: 4,   rotY: -4,  mode: "whip" },
  { frame: 1088, x: 1480, y: 1645, scale: 0.90, rotZ: 8,   rotX: 0,   rotY: 0,   mode: "whip" },
  { frame: 1109, x: 1480, y: 1645, scale: 3.25, rotZ: 0,   rotX: 0,   rotY: 0,   mode: "whip" },

  // Station 3A: Feed 1 (foto2 -> foto4 -> foto1) -> Whip-Pan Down +1420px
  { frame: 1110, x: 2980, y: 1640, scale: 1.18, rotZ: -10, rotX: -10, rotY: 18,  mode: "glide" },
  { frame: 1128, x: 2980, y: 1640, scale: 0.98, rotZ: -3,  rotX: -4,  rotY: 9,   mode: "glide" },
  { frame: 1341, x: 2980, y: 1660, scale: 1.04, rotZ: 3,   rotX: 6,   rotY: -12, mode: "whip" },

  // Station 3B: Feed 2 (foto3 + foto6 twin social posts) -> Diagonal Whip (-1520, +500)
  { frame: 1353, x: 2980, y: 3040, scale: 1.12, rotZ: 10,  rotX: 11,  rotY: -17, mode: "glide" },
  { frame: 1372, x: 2980, y: 3055, scale: 0.98, rotZ: 3,   rotX: 5,   rotY: -7,  mode: "glide" },
  { frame: 1612, x: 2980, y: 3075, scale: 1.04, rotZ: -3,  rotX: -5,  rotY: 11,  mode: "whip" },

  // Station 3C: Feed 3 Pantun (foto4 -> foto7 -> foto2) -> Whip-Pan Left-Down (-1460, +400)
  { frame: 1624, x: 1460, y: 3545, scale: 1.12, rotZ: -10, rotX: -9,  rotY: 17,  mode: "glide" },
  { frame: 1642, x: 1460, y: 3555, scale: 0.98, rotZ: -3,  rotX: -4,  rotY: 7,   mode: "glide" },
  { frame: 1879, x: 1460, y: 3575, scale: 1.04, rotZ: 3,   rotX: 5,   rotY: -11, mode: "whip" },

  // Station 3D: Feed 4 Grand Finale (foto1 + foto5 + foto8 waving!) -> Heroic 3D pull-out
  { frame: 1891, x: 0,    y: 3945, scale: 1.10, rotZ: 9,   rotX: 9,   rotY: -15, mode: "glide" },
  { frame: 1916, x: 0,    y: 3960, scale: 0.98, rotZ: 2,   rotX: 4,   rotY: -5,  mode: "glide" },
  { frame: 2090, x: 0,    y: 3965, scale: 1.00, rotZ: -1,  rotX: 1,   rotY: 4,   mode: "glide" },
  { frame: 2188, x: -20,  y: 3990, scale: 0.91, rotZ: -3,  rotX: -2,  rotY: 8,   mode: "glide" },
];
