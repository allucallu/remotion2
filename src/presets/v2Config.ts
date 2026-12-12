import { Easing } from "remotion";
import { loadFont as loadBebasNeue } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import beatmapRaw from "./beatmap.json";

const bebasLoaded = loadBebasNeue("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const playfairLoaded = loadPlayfair("italic", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const FONTS_V2 = {
  display: bebasLoaded.fontFamily,
  serif: playfairLoaded.fontFamily,
} as const;

// V2 Palette — Completely new hue family (Oat Cream, Frosted Sage, Periwinkle Mist, Soft Apricot, Deep Slate)
export const PALETTE_V2 = {
  oat: "#F7F4EE",
  sage: "#DCE8DF",
  periwinkle: "#DCE3F9",
  apricot: "#FBE6CE",
  slate: "#1E2229",
  forest: "#3A6655",
  cobaltSoft: "#4C66D6",
  terracotta: "#D47448",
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

export const VIDEO_CONFIG_V2 = {
  id: "BrutalSoftV2",
  width: 1080,
  height: 1920,
  fps: BEATMAP.meta.fps,
  durationInFrames: BEATMAP.meta.durationInFrames,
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

export interface PhotoSlotV2 {
  id: string;
  src: string;
  focalPoint: string;
  cropZoom: number;
  offsetX?: number;
  offsetY?: number;
}

/**
 * Preserved dead-center 1:1 face crops verified visually on all 5 raw photos.
 * Zero text captions inside photo tiles.
 */
export const PHOTOS_V2 = {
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
} satisfies Record<string, PhotoSlotV2>;

export type V2ThemeMode = "oat" | "sage" | "apricot" | "periwinkle" | "slate";

export interface V2ThemeSpec {
  mode: V2ThemeMode;
  bg: string;
  ink: string;
  accent: string;
  glassFill: string;
  rimGlow: string;
  strokeEcho: string;
}

/**
 * Crisp Minimalist Hard Color-Block Flips synced directly to beat drops & bar wipes.
 */
export function getV2Theme(frame: number): V2ThemeSpec {
  // W1 "Aduh sayang nga bikin penasaran" (f210..f396): Frosted Sage flip
  if (frame >= 210 && frame < 397) {
    return {
      mode: "sage",
      bg: PALETTE_V2.sage,
      ink: PALETTE_V2.slate,
      accent: PALETTE_V2.forest,
      glassFill: "rgba(255, 255, 255, 0.56)",
      rimGlow: "rgba(58, 102, 85, 0.28)",
      strokeEcho: "rgba(30, 34, 41, 0.09)",
    };
  }
  // W2 "Tiap malam nga bikin kepikiran" (f397..f609): Soft Apricot / Butter flip
  if (frame >= 397 && frame < 610) {
    return {
      mode: "apricot",
      bg: PALETTE_V2.apricot,
      ink: PALETTE_V2.slate,
      accent: PALETTE_V2.terracotta,
      glassFill: "rgba(255, 255, 255, 0.58)",
      rimGlow: "rgba(212, 116, 72, 0.30)",
      strokeEcho: "rgba(30, 34, 41, 0.085)",
    };
  }
  // W3 Pre-drop "OH MY GOD!" (f610..f713): Crisp Deep Slate contrast
  if (frame >= 610 && frame < 714) {
    return {
      mode: "slate",
      bg: PALETTE_V2.slate,
      ink: PALETTE_V2.oat,
      accent: PALETTE_V2.periwinkle,
      glassFill: "rgba(220, 227, 249, 0.14)",
      rimGlow: "rgba(220, 227, 249, 0.34)",
      strokeEcho: "rgba(247, 244, 238, 0.10)",
    };
  }
  // W4 DROP VELOCITY SHOWCASE (f714..f890): Periwinkle Mist flip!
  if (frame >= 714 && frame < 891) {
    return {
      mode: "periwinkle",
      bg: PALETTE_V2.periwinkle,
      ink: PALETTE_V2.slate,
      accent: PALETTE_V2.cobaltSoft,
      glassFill: "rgba(255, 255, 255, 0.62)",
      rimGlow: "rgba(76, 102, 214, 0.32)",
      strokeEcho: "rgba(30, 34, 41, 0.09)",
    };
  }
  // W5 Track Matte "Nona kaka sayang" (f891..f1013): Frosted Sage flip
  if (frame >= 891 && frame < 1014) {
    return {
      mode: "sage",
      bg: PALETTE_V2.sage,
      ink: PALETTE_V2.slate,
      accent: PALETTE_V2.forest,
      glassFill: "rgba(255, 255, 255, 0.58)",
      rimGlow: "rgba(58, 102, 85, 0.30)",
      strokeEcho: "rgba(30, 34, 41, 0.09)",
    };
  }
  // W6 "Kalau Nona maju pasti / kaka cinta mati" (f1014..f1208): Soft Apricot flip
  if (frame >= 1014 && frame < 1209) {
    return {
      mode: "apricot",
      bg: PALETTE_V2.apricot,
      ink: PALETTE_V2.slate,
      accent: PALETTE_V2.terracotta,
      glassFill: "rgba(255, 255, 255, 0.60)",
      rimGlow: "rgba(212, 116, 72, 0.32)",
      strokeEcho: "rgba(30, 34, 41, 0.085)",
    };
  }
  // W7 "Nona kaka sayang" Marquee + Glass Tile (f1209..f1331): Periwinkle Mist flip
  if (frame >= 1209 && frame < 1332) {
    return {
      mode: "periwinkle",
      bg: PALETTE_V2.periwinkle,
      ink: PALETTE_V2.slate,
      accent: PALETTE_V2.cobaltSoft,
      glassFill: "rgba(255, 255, 255, 0.62)",
      rimGlow: "rgba(76, 102, 214, 0.32)",
      strokeEcho: "rgba(30, 34, 41, 0.09)",
    };
  }
  // W0 Intro & W8 Finale: Clean Warm Milk / Oat Cream
  return {
    mode: "oat",
    bg: PALETTE_V2.oat,
    ink: PALETTE_V2.slate,
    accent: PALETTE_V2.forest,
    glassFill: "rgba(255, 255, 255, 0.64)",
    rimGlow: "rgba(58, 102, 85, 0.24)",
    strokeEcho: "rgba(30, 34, 41, 0.08)",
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
 * 9 World-Space Stations on a completely new vertical-zigzag architectural grid
 * (~3600 x 5600 px) — completely different path geometry from V1!
 */
export const WORLD_STATIONS_V2: WorldStation[] = [
  { id: "v2_w0_glass_ui",   x: 0,     y: 0,     enterFrame: 0,    exitFrame: 210,  angleDeg: 3 },
  { id: "v2_w1_penasaran",  x: -1280, y: -380,  enterFrame: 210,  exitFrame: 397,  angleDeg: -4 },
  { id: "v2_w2_kepikiran",  x: -1280, y: 1020,  enterFrame: 397,  exitFrame: 610,  angleDeg: 4 },
  { id: "v2_w3_omg_lens",   x: 120,   y: 1380,  enterFrame: 610,  exitFrame: 714,  angleDeg: -5 },
  { id: "v2_w4_drop_vel",   x: -1380, y: 2340,  enterFrame: 714,  exitFrame: 891,  angleDeg: 3 },
  { id: "v2_w5_trackmatte", x: -2780, y: 1720,  enterFrame: 891,  exitFrame: 1014, angleDeg: -4 },
  { id: "v2_w6_cinta_mati", x: -2780, y: 3120,  enterFrame: 1014, exitFrame: 1209, angleDeg: 4 },
  { id: "v2_w7_marquee",    x: -1360, y: 3580,  enterFrame: 1209, exitFrame: 1332, angleDeg: -3 },
  { id: "v2_w8_finale",     x: 40,    y: 4480,  enterFrame: 1332, exitFrame: 1520, angleDeg: 2 },
];

export const STATION_V2_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS_V2.map((s) => [s.id, s])
);

/**
 * 23-Waypoint 3D Orbit-Flip & Whip-Pan Choreography (radically distinct from V1):
 * - Opens with 3D-tilted Frosted Glass UI (rotX: 14, rotY: 16)
 * - Uses aggressive 3D Orbit-Flips (rotY swinging -20 <-> +20) & 1280-1500px whip-pans
 * - Z-Axis Zoom-Through (scale 0.88 -> 3.60x) at f695..f713 into Velocity 1:1 Drop!
 */
export const CAMERA_WAYPOINTS_V2: CamWaypoint[] = [
  // W0: 3D Frosted Glass Card "kaka sini / MAKIN / GIIILAAAA" -> Whip-Pan Left -1280px
  { frame: 0,    x: 45,    y: -30,  scale: 0.90, rotZ: 6,   rotX: 14,  rotY: 16,  mode: "drift" },
  { frame: 200,  x: -30,   y: 25,   scale: 1.08, rotZ: 1,   rotX: 4,   rotY: -10, mode: "whip" },

  // W1: Frosted Sage — foto3 3D Orbit-Flip "aduh sayang nga bikin penasaran" -> Whip-Pan Down +1400px
  { frame: 210,  x: -1255, y: -400, scale: 0.98, rotZ: -11, rotX: -8,  rotY: 18,  mode: "drift" },
  { frame: 387,  x: -1310, y: -355, scale: 1.12, rotZ: -2,  rotX: 6,   rotY: -14, mode: "whip" },

  // W2: Soft Apricot — Dual Marquee + foto5 + 3D Floor Echo -> Whip-Pan Right +1400px
  { frame: 397,  x: -1305, y: 1000, scale: 0.96, rotZ: 11,  rotX: 9,   rotY: -16, mode: "drift" },
  { frame: 600,  x: -1250, y: 1045, scale: 1.10, rotZ: 2,   rotX: -5,  rotY: 14,  mode: "whip" },

  // W3: Deep Slate Pre-Drop "OH MY GOD!" -> Anticipation -> Z-Zoom-Through 3.60x into DROP!
  { frame: 610,  x: 120,   y: 1380, scale: 1.04, rotZ: -12, rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 694,  x: 120,   y: 1380, scale: 0.88, rotZ: -15, rotX: 0,   rotY: 0,   mode: "whip" },
  { frame: 713,  x: 120,   y: 1380, scale: 3.60, rotZ: 0,   rotX: 0,   rotY: 0,   mode: "whip" },

  // W4: DROP VELOCITY 1:1 SHOWCASE (Periwinkle Mist) — foto1->foto4->foto2->foto3 -> Diagonal Whip-Pan (-1400, -620)
  { frame: 714,  x: -1380, y: 2340, scale: 1.32, rotZ: 12,  rotX: -9,  rotY: 16,  mode: "drift" },
  { frame: 728,  x: -1368, y: 2332, scale: 0.98, rotZ: 4,   rotX: 5,   rotY: -12, mode: "drift" },
  { frame: 881,  x: -1410, y: 2365, scale: 1.12, rotZ: -3,  rotX: -6,  rotY: 14,  mode: "whip" },

  // W5: Frosted Sage — Track Matte Clipped-Photo "SAYANG" -> Whip-Pan Down +1400px
  { frame: 891,  x: -2755, y: 1700, scale: 0.96, rotZ: -11, rotX: 0,   rotY: -12, mode: "drift" },
  { frame: 1004, x: -2810, y: 1745, scale: 1.14, rotZ: -2,  rotX: 0,   rotY: 10,  mode: "whip" },

  // W6: Soft Apricot — 3D Orbit-Flip foto4->foto1 + 3D Floor Echo "CINTA MATI" -> Whip-Pan Right +1420px
  { frame: 1014, x: -2805, y: 3100, scale: 1.12, rotZ: 11,  rotX: 10,  rotY: -18, mode: "drift" },
  { frame: 1030, x: -2790, y: 3110, scale: 0.96, rotZ: 4,   rotX: 6,   rotY: -10, mode: "drift" },
  { frame: 1199, x: -2750, y: 3130, scale: 1.05, rotZ: -2,  rotX: -5,  rotY: 14,  mode: "whip" },

  // W7: Periwinkle Mist — Dual Marquee + foto2 Squircle Glass -> Diagonal Whip-Pan (+1400, +900)
  { frame: 1209, x: -1385, y: 3560, scale: 1.10, rotZ: -10, rotX: -6,  rotY: 14,  mode: "drift" },
  { frame: 1322, x: -1335, y: 3600, scale: 1.06, rotZ: -2,  rotX: 4,   rotY: -10, mode: "whip" },

  // W8: Warm Oat Cream — 3-Tile Frosted Glass Finale + 3D Floor Echo -> wide pull-out to f1520
  { frame: 1332, x: 15,    y: 4465, scale: 1.14, rotZ: 9,   rotX: 6,   rotY: 12,  mode: "drift" },
  { frame: 1420, x: 40,    y: 4480, scale: 1.00, rotZ: 2,   rotX: 2,   rotY: -4,  mode: "drift" },
  { frame: 1520, x: 85,    y: 4525, scale: 0.90, rotZ: -3,  rotX: -2,  rotY: -8,  mode: "drift" },
];
