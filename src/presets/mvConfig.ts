import { Easing } from "remotion";
import { loadFont as loadBricolage } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadSyne } from "@remotion/google-fonts/Syne";
import { loadFont as loadSatisfy } from "@remotion/google-fonts/Satisfy";
import { loadFont as loadDMMono } from "@remotion/google-fonts/DMMono";
import beatmapRaw from "./beatmap.json";

// 4 Brand-New Neo-Pop Fonts (strictly avoiding Montserrat, Caveat, Playfair Display, Bebas Neue, Fredoka)
const bricolageLoaded = loadBricolage("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

const syneLoaded = loadSyne("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

const satisfyLoaded = loadSatisfy("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const dmMonoLoaded = loadDMMono("normal", {
  weights: ["500"],
  subsets: ["latin"],
});

export const FONTS = {
  display: bricolageLoaded.fontFamily, // Display tegas & berkarakter (ExtraBold 800)
  punch: syneLoaded.fontFamily,        // Punchline raksasa & marquee (ExtraBold 800)
  script: satisfyLoaded.fontFamily,    // Handwritten halus untuk kata sambung emosional
  mono: dmMonoLoaded.fontFamily,       // Micro-detail editorial di World Space
} as const;

// Fresh Cool-Soft + Warm Pop Palette (Zero pure #000000, distinct from V1–V3)
export const PALETTE = {
  cloudMilk: "#F4F8FB",
  mintIce: "#DFF3EC",
  periwinkleSky: "#CFE2FF",
  buttercream: "#FFF2C6",
  coralRose: "#FF9EB5",
  indigoSlate: "#1E2749",     // Primary deep indigo-slate ink (high contrast, soft)
  skyCobalt: "#3F6AE0",       // Cool sky accent
  mintDeep: "#1B8E73",        // Crisp mint accent
  coralDeep: "#E05A7E",       // Legible warm coral accent for light backgrounds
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
  id: "NeoPopSkyMintMV",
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
  whip: Easing.bezier(0.85, 0, 0.15, 1),
  whipHard: Easing.bezier(0.9, 0, 0.1, 1),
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
 * Individually calibrated 1:1 dead-center face crops verified on all 5 photos.
 * Zero captions inside photo frames.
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

export type ThemeKey = "cloud" | "mint" | "sky" | "butter";

export interface NeoPopTheme {
  key: ThemeKey;
  bg: string;
  accent: string;
  secondaryBg: string;
  ribbonColor: string;
  gridColor: string;
  strokeEcho: string;
}

/**
 * Crisp Neo-Pop Hard Color-Block Flips synced to Act changes & major beat kicks:
 * - Act 1 (f0..f1110): Cloud Milk White <-> Soft Mint-Ice
 * - Act 2 (f1110..f2188): Periwinkle Sky <-> Soft Buttercream <-> Soft Mint-Ice <-> Cloud Milk
 */
export function getNeoPopTheme(frame: number): NeoPopTheme {
  // S1 (f342..f570): Soft Mint-Ice
  if (frame >= 342 && frame < 570) {
    return {
      key: "mint",
      bg: PALETTE.mintIce,
      accent: PALETTE.mintDeep,
      secondaryBg: PALETTE.buttercream,
      ribbonColor: PALETTE.skyCobalt,
      gridColor: "rgba(30, 39, 73, 0.055)",
      strokeEcho: "rgba(30, 39, 73, 0.085)",
    };
  }
  // S3 (f852..f1110): Soft Mint-Ice Pre-Drop Build
  if (frame >= 852 && frame < 1110) {
    return {
      key: "mint",
      bg: PALETTE.mintIce,
      accent: PALETTE.coralDeep,
      secondaryBg: PALETTE.periwinkleSky,
      ribbonColor: PALETTE.coralRose,
      gridColor: "rgba(30, 39, 73, 0.055)",
      strokeEcho: "rgba(30, 39, 73, 0.085)",
    };
  }
  // S4 (f1110..f1353): ACT 2 DROP — Periwinkle Sky Hard Flip!
  if (frame >= 1110 && frame < 1353) {
    return {
      key: "sky",
      bg: PALETTE.periwinkleSky,
      accent: PALETTE.skyCobalt,
      secondaryBg: PALETTE.coralRose,
      ribbonColor: PALETTE.indigoSlate,
      gridColor: "rgba(30, 39, 73, 0.065)",
      strokeEcho: "rgba(30, 39, 73, 0.095)",
    };
  }
  // S5 (f1353..f1624): Soft Buttercream Hard Flip!
  if (frame >= 1353 && frame < 1624) {
    return {
      key: "butter",
      bg: PALETTE.buttercream,
      accent: PALETTE.coralDeep,
      secondaryBg: PALETTE.mintIce,
      ribbonColor: PALETTE.skyCobalt,
      gridColor: "rgba(30, 39, 73, 0.055)",
      strokeEcho: "rgba(30, 39, 73, 0.085)",
    };
  }
  // S6a (f1624..f1768): Pantun Part 1 — Soft Mint-Ice
  if (frame >= 1624 && frame < 1768) {
    return {
      key: "mint",
      bg: PALETTE.mintIce,
      accent: PALETTE.mintDeep,
      secondaryBg: PALETTE.coralRose,
      ribbonColor: PALETTE.coralRose,
      gridColor: "rgba(30, 39, 73, 0.06)",
      strokeEcho: "rgba(30, 39, 73, 0.09)",
    };
  }
  // S6b (f1768..f1891): Pantun Part 2 — Periwinkle Sky
  if (frame >= 1768 && frame < 1891) {
    return {
      key: "sky",
      bg: PALETTE.periwinkleSky,
      accent: PALETTE.skyCobalt,
      secondaryBg: PALETTE.buttercream,
      ribbonColor: PALETTE.coralRose,
      gridColor: "rgba(30, 39, 73, 0.065)",
      strokeEcho: "rgba(30, 39, 73, 0.095)",
    };
  }
  // S7a (f1891..f2030): Pantun Finale Part 1 — Soft Buttercream
  if (frame >= 1891 && frame < 2030) {
    return {
      key: "butter",
      bg: PALETTE.buttercream,
      accent: PALETTE.coralDeep,
      secondaryBg: PALETTE.periwinkleSky,
      ribbonColor: PALETTE.mintDeep,
      gridColor: "rgba(30, 39, 73, 0.06)",
      strokeEcho: "rgba(30, 39, 73, 0.09)",
    };
  }
  // S0 (f0..f342), S2 (f570..f852), S7b Finale (f2030..f2188): Clean Cloud Milk White
  return {
    key: "cloud",
    bg: PALETTE.cloudMilk,
    accent: PALETTE.skyCobalt,
    secondaryBg: PALETTE.mintIce,
    ribbonColor: PALETTE.coralRose,
    gridColor: "rgba(30, 39, 73, 0.05)",
    strokeEcho: "rgba(30, 39, 73, 0.08)",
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
 * 8 World-Space Stations across a sprawling Neo-Pop coordinate field (~4400 x 6200 px)
 * with real camera travel >= 950px..1500px between stations.
 */
export const WORLD_STATIONS: WorldStation[] = [
  // ACT 1 (00:00 - 18:50): Playful Sky & Mint Verse
  { id: "s0_ditunggu",   x: 0,     y: 0,     enterFrame: 0,    exitFrame: 342,  angleDeg: -2 },
  { id: "s1_senyum",     x: 1320,  y: -360,  enterFrame: 342,  exitFrame: 570,  angleDeg: 3 },
  { id: "s2_berjumpa",   x: 1320,  y: 1080,  enterFrame: 570,  exitFrame: 852,  angleDeg: -3 },
  { id: "s3_tertunda",   x: -140,  y: 1520,  enterFrame: 852,  exitFrame: 1110, angleDeg: 2.5 },
  // ACT 2 (18:50 - 36:47): Reff Pantun Drop & Velocity 1:1 Showcase
  { id: "s4_bulan",      x: 1280,  y: 2660,  enterFrame: 1110, exitFrame: 1353, angleDeg: -3 },
  { id: "s5_berdendang", x: 2680,  y: 2220,  enterFrame: 1353, exitFrame: 1624, angleDeg: 3 },
  { id: "s6_pantun",     x: 2680,  y: 3680,  enterFrame: 1624, exitFrame: 1891, angleDeg: -2.5 },
  { id: "s7_finale",     x: 1240,  y: 4420,  enterFrame: 1891, exitFrame: 2188, angleDeg: 1.5 },
];

export const STATION_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS.map((s) => [s.id, s])
);

/**
 * 24-Waypoint Kinetic Camera Choreography (60fps, 2188 frames):
 * - Real 1100px–1500px whip-pans with Easing.bezier(0.85, 0, 0.15, 1)
 * - rotZ swings -12 deg to +14 deg + subtle 3D orbit tilts
 * - Z-Axis Zoom-Through (scale 0.90 -> 3.15x) across f1084..f1109 right into Act 2 Drop!
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // S0 (0..342): Masked Baseline Slam-Up "Yang ditunggu kini telah datang" -> Whip-Pan Right (+1320, -360)
  { frame: 0,    x: -55,   y: -35,  scale: 0.92, rotZ: -7,  rotX: 5,  rotY: -8,  mode: "drift" },
  { frame: 180,  x: 10,    y: 5,    scale: 1.02, rotZ: -2,  rotX: -2, rotY: 6,   mode: "drift" },
  { frame: 330,  x: 40,    y: 25,   scale: 1.08, rotZ: 2,   rotX: 2,  rotY: 10,  mode: "whip" },

  // S1 (342..570): Beat-Snap Stagger Grid + foto1 3D Spin -> Whip-Pan Down (+1440 Y)
  { frame: 342,  x: 1290,  y: -380, scale: 0.98, rotZ: 12,  rotX: -6, rotY: 14,  mode: "drift" },
  { frame: 558,  x: 1350,  y: -335, scale: 1.07, rotZ: 3,   rotX: 4,  rotY: -10, mode: "whip" },

  // S2 (570..852): 3D Flip-In per Word + foto3 3D Spin -> Whip-Pan Left-Down (-1460, +440)
  { frame: 570,  x: 1345,  y: 1060, scale: 0.96, rotZ: -11, rotX: 7,  rotY: -14, mode: "drift" },
  { frame: 840,  x: 1295,  y: 1105, scale: 1.07, rotZ: -2,  rotX: -4, rotY: 10,  mode: "whip" },

  // S3 (852..1110): Active-Word Pop & Recede + foto5 3D Spin -> Anticipation (f1084) -> Z-Zoom-Through 3.15x (f1109)!
  { frame: 852,  x: -115,  y: 1500, scale: 0.98, rotZ: 11,  rotX: -5, rotY: 12,  mode: "drift" },
  { frame: 1078, x: -140,  y: 1520, scale: 1.04, rotZ: 4,   rotX: 0,  rotY: 0,   mode: "whip" },
  { frame: 1088, x: -140,  y: 1520, scale: 0.90, rotZ: 10,  rotX: 0,  rotY: 0,   mode: "whip" },
  { frame: 1109, x: -140,  y: 1520, scale: 3.15, rotZ: 0,   rotX: 0,  rotY: 0,   mode: "whip" },

  // S4 (1110..1353): ACT 2 DROP! Periwinkle Sky + Ribbon-Split Cascade + Velocity foto2->foto4->foto1 -> Whip-Pan Right-Up (+1400, -440)
  { frame: 1110, x: 1280,  y: 2660, scale: 1.24, rotZ: -12, rotX: 6,  rotY: -14, mode: "drift" },
  { frame: 1126, x: 1265,  y: 2650, scale: 0.98, rotZ: -4,  rotX: 2,  rotY: -6,  mode: "drift" },
  { frame: 1341, x: 1310,  y: 2680, scale: 1.08, rotZ: 3,   rotX: -4, rotY: 12,  mode: "whip" },

  // S5 (1353..1624): Soft Buttercream + Slam-Up & 3D Flip + Velocity foto5->foto3 -> Whip-Pan Down (+1460 Y)
  { frame: 1353, x: 2655,  y: 2200, scale: 1.12, rotZ: 13,  rotX: -6, rotY: 14,  mode: "drift" },
  { frame: 1370, x: 2665,  y: 2210, scale: 0.98, rotZ: 4,   rotX: -2, rotY: 6,   mode: "drift" },
  { frame: 1612, x: 2705,  y: 2245, scale: 1.07, rotZ: -2,  rotX: 4,  rotY: -10, mode: "whip" },

  // S6 (1624..1891): PANTUN DROP! Mint -> Sky + Stagger Grid & Ribbon Cascade + Velocity foto4->foto2->foto1 -> Diagonal Whip (-1440, +740)
  { frame: 1624, x: 2705,  y: 3660, scale: 1.14, rotZ: -11, rotX: 6,  rotY: -14, mode: "drift" },
  { frame: 1642, x: 2690,  y: 3670, scale: 0.98, rotZ: -3,  rotX: 2,  rotY: -5,  mode: "drift" },
  { frame: 1879, x: 2655,  y: 3705, scale: 1.07, rotZ: 3,   rotX: -4, rotY: 12,  mode: "whip" },

  // S7 (1891..2188): PANTUN FINALE! Buttercream -> Cloud Milk + Active-Word Pop + 3-Card Trio Showcase -> wide heroic pull-out
  { frame: 1891, x: 1265,  y: 4405, scale: 1.12, rotZ: 10,  rotX: 4,  rotY: 10,  mode: "drift" },
  { frame: 1914, x: 1250,  y: 4415, scale: 0.98, rotZ: 3,   rotX: 2,  rotY: 4,   mode: "drift" },
  { frame: 2080, x: 1240,  y: 4425, scale: 1.01, rotZ: -1,  rotX: 0,  rotY: -4,  mode: "drift" },
  { frame: 2188, x: 1200,  y: 4455, scale: 0.92, rotZ: -4,  rotX: -2, rotY: -8,  mode: "drift" },
];
