import { Easing } from "remotion";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadDancingScript } from "@remotion/google-fonts/DancingScript";
import { loadFont as loadIBMPlexMono } from "@remotion/google-fonts/IBMPlexMono";
import beatmapRaw from "./beatmap.json";

// 3 Tactile Scrapbook / Paper-Zine Fonts (zero Montserrat, Caveat, Playfair Display, Bebas Neue)
const frauncesLoaded = loadFraunces("normal", {
  weights: ["800", "900"],
  subsets: ["latin"],
});

const dancingLoaded = loadDancingScript("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const plexMonoLoaded = loadIBMPlexMono("normal", {
  weights: ["500", "600"],
  subsets: ["latin"],
});

export const FONTS = {
  headline: frauncesLoaded.fontFamily,  // Bold sculptural editorial serif (ExtraBold / Black)
  journal: dancingLoaded.fontFamily,    // Warm flowing fountain-pen journal handwriting
  mono: plexMonoLoaded.fontFamily,      // Crisp printed editorial World-Space details
} as const;

// Soft Pastel Scrapbook / Paper-Zine Palette (ZERO harsh #000000!)
export const PALETTE = {
  warmIvory: "#F6EFE4",       // Tactile cream paper base
  paperCream: "#FFFBF4",      // Bright torn-paper photo backing
  espressoCocoa: "#2D2321",   // Primary warm dark ink
  mutedCocoa: "#6E5D57",      // Editorial mono ink
  coralMarker: "#E87A6D",     // Soft Terracotta Coral guide marker & accent
  pastelSage: "#BDD6C5",      // Washi tape & Stabilo sage
  dustyLavender: "#D8CCF0",   // Washi tape & Stabilo lavender
  warmButter: "#F9E2A8",      // Washi tape & Stabilo butter yellow
  softBlush: "#F5D0C5",       // Subtle watercolor paper wash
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
  id: "PastelScrapbookZineMV",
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
  whip: Easing.bezier(0.85, 0, 0.15, 1),   // Sharp Alight Motion whip S-curve
  punchIn: Easing.bezier(0.16, 1, 0.3, 1),
  snapOut: Easing.bezier(0.22, 1, 0.36, 1),
  drift: Easing.bezier(0.32, 0.04, 0.68, 0.96),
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
 * Individually calibrated 1:1 dead-center face crops verified on all 8 photos.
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
 * 8 Scrapbook Stations spread across ONE continuous 6000x8000 px World Paper Canvas!
 * Real travel distances 1350px–1850px between consecutive stations along the coral marker path.
 */
export const WORLD_STATIONS: WorldStation[] = [
  // BABAK 1 (00:00 - 18:50): Scrapbook Journey
  { id: "z0_ditunggu",   x: 1100, y: 900,  enterFrame: 0,    exitFrame: 342,  angleDeg: -2.5 },
  { id: "z1_senyum",     x: 2560, y: 1520, enterFrame: 342,  exitFrame: 570,  angleDeg: 3 },
  { id: "z2_berjumpa",   x: 4040, y: 2380, enterFrame: 570,  exitFrame: 852,  angleDeg: -3 },
  { id: "z3_tertunda",   x: 2480, y: 3340, enterFrame: 852,  exitFrame: 1110, angleDeg: 2.5 },
  // BABAK 2 (18:50 - 36:47): Reff Pantun Climax + Track Matte Clipped-Photo Typography
  { id: "z4_ngomong",    x: 4160, y: 4480, enterFrame: 1110, exitFrame: 1353, angleDeg: -3 },
  { id: "z5_suara",      x: 2460, y: 5520, enterFrame: 1353, exitFrame: 1624, angleDeg: 2.5 },
  { id: "z6_pantun",     x: 4120, y: 6520, enterFrame: 1624, exitFrame: 1891, angleDeg: -2.5 },
  { id: "z7_finale",     x: 2480, y: 7420, enterFrame: 1891, exitFrame: 2188, angleDeg: 1.5 },
];

export const STATION_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS.map((s) => [s.id, s])
);

/**
 * 25-Waypoint Continuous Paper-Zine Camera Choreography (60fps, 2188 frames):
 * - Chases the tip of the continuous Soft Terracotta Coral marker line (evolvePath)
 * - Real 1350px..1950px sweeps, rotZ -14 deg to +15 deg, Easing.bezier(0.85, 0, 0.15, 1)
 * - Zoom-Out & Rapid Whip Transition (scale 0.85 -> 2.45 -> 1.14) right into Act 2 at f1085..f1110!
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // Z0 (0..342): "Yang ditunggu / kini telah DATANG!" -> Whip Right-Down (+1460, +620)
  { frame: 0,    x: 1050, y: 860,  scale: 0.90, rotZ: -8,  mode: "drift" },
  { frame: 185,  x: 1100, y: 900,  scale: 1.01, rotZ: -2,  mode: "drift" },
  { frame: 328,  x: 1140, y: 925,  scale: 1.07, rotZ: 3,   mode: "whip" },

  // Z1 (342..570): foto6 torn-paper "Yang menunggu / lagi senyum-senyum" -> Whip (+1480, +860)
  { frame: 342,  x: 2530, y: 1500, scale: 0.98, rotZ: 12,  mode: "drift" },
  { frame: 556,  x: 2590, y: 1545, scale: 1.05, rotZ: 2,   mode: "whip" },

  // Z2 (570..852): foto7 torn-paper "Sebenarnya hati / tak sabar berjumpa" -> Whip Left-Down (-1560, +960)
  { frame: 570,  x: 4010, y: 2355, scale: 0.97, rotZ: -13, mode: "drift" },
  { frame: 838,  x: 4065, y: 2405, scale: 1.05, rotZ: -2,  mode: "whip" },

  // Z3 (852..1110): foto5 torn-paper "Namun ada sesuatu / yang buat tertunda" -> Zoom-Out (0.85) + Aggressive Whip into Act 2!
  { frame: 852,  x: 2510, y: 3320, scale: 0.98, rotZ: 13,  mode: "drift" },
  { frame: 1072, x: 2480, y: 3340, scale: 1.03, rotZ: 3,   mode: "whip" },
  { frame: 1090, x: 2480, y: 3340, scale: 0.85, rotZ: 14,  mode: "whip" },
  { frame: 1106, x: 3350, y: 3920, scale: 1.85, rotZ: -6,  mode: "whip" },

  // Z4 (1110..1353): ACT 2 TRACK MATTE "NGOMONG" + foto2 & foto4 -> Whip Left-Down (-1700, +1040)
  { frame: 1110, x: 4160, y: 4480, scale: 1.18, rotZ: -12, mode: "drift" },
  { frame: 1126, x: 4150, y: 4475, scale: 0.99, rotZ: -4,  mode: "drift" },
  { frame: 1339, x: 4185, y: 4500, scale: 1.05, rotZ: 2,   mode: "whip" },

  // Z5 (1353..1624): Twin foto3 & foto6 + TRACK MATTE "SUARA!" -> Whip Right-Down (+1660, +1000)
  { frame: 1353, x: 2485, y: 5500, scale: 1.12, rotZ: 13,  mode: "drift" },
  { frame: 1370, x: 2470, y: 5510, scale: 0.98, rotZ: 3,   mode: "drift" },
  { frame: 1610, x: 2440, y: 5540, scale: 1.05, rotZ: -2,  mode: "whip" },

  // Z6 (1624..1891): PANTUN SPREAD (foto4, foto7, foto2) -> Whip Left-Down (-1640, +900)
  { frame: 1624, x: 4145, y: 6500, scale: 1.14, rotZ: -13, mode: "drift" },
  { frame: 1642, x: 4130, y: 6512, scale: 0.98, rotZ: -3,  mode: "drift" },
  { frame: 1877, x: 4100, y: 6540, scale: 1.05, rotZ: 3,   mode: "whip" },

  // Z7 (1891..2188): GRAND SCRAPBOOK FINALE (foto1, foto5, foto8 + TRACK MATTE "LAGI!") -> Heroic pull-out
  { frame: 1891, x: 2510, y: 7400, scale: 1.12, rotZ: 11,  mode: "drift" },
  { frame: 1916, x: 2490, y: 7415, scale: 0.98, rotZ: 2,   mode: "drift" },
  { frame: 2085, x: 2480, y: 7420, scale: 1.00, rotZ: -1,  mode: "drift" },
  { frame: 2188, x: 2450, y: 7445, scale: 0.91, rotZ: -3,  mode: "drift" },
];
