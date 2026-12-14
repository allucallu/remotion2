import { loadFont as loadBarlowCondensed } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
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
  weights: ["800", "900"],
  subsets: ["latin"],
});

const instrumentFont = loadInstrumentSerif("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

export const FONTS = {
  architect: barlowFont.fontFamily,
  romance: instrumentFont.fontFamily,
} as const;

/**
 * Soft Luxury Porcelain & Silk Rose Palette (100% Bright & Warm, NO dark mode)
 */
export const PALETTE = {
  porcelain: "#F7F4F1",
  porcelainPure: "#FCFBF9",
  silkSand: "#EAE0D5",
  dustyRose: "#ECC3CC",
  dustyRoseDeep: "#C97C8E",
  periwinkleMist: "#D6DFF2",
  periwinkleDeep: "#7E93C4",
  mochaPlum: "#33282E",
  mochaSoft: "#6D5B65",
} as const;

export const VIDEO_CONFIG = {
  id: "PorcelainEditorialMV",
  width: 1080,
  height: 1920,
  fps: BEATMAP.meta.fps, // 60
  durationInFrames: BEATMAP.meta.durationInFrames, // 2403
  audioPath: "assets/musik.mp3",
} as const;

/**
 * TikTok / Reels 9:16 Safe Zone Center:
 * Top 10% (192px), Right 12% (130px -> x <= 950px), Bottom 18% (346px -> y <= 1574px)
 */
export const SAFE_CENTER = {
  x: 496,
  y: 896,
} as const;

export const EASINGS = {
  whip: Easing.bezier(0.85, 0, 0.15, 1),
  punchIn: Easing.bezier(0.16, 1, 0.3, 1),
  drift: Easing.bezier(0.37, 0, 0.63, 1),
} as const;

/**
 * Individually inspected 1:1 face framing for all 8 local photos in public/assets/photos/
 * Every photo uses aspectRatio: '1 / 1', overflow: 'hidden', objectFit: 'cover'
 * plus individual focalPoint (objectPosition), cropZoom, and fine shiftX/shiftY.
 */
export interface EditorialPhotoItem {
  id: string;
  src: string;
  focalPoint: string;
  cropZoom: number;
  shiftX?: number;
  shiftY?: number;
  toneBg: string;
}

export const PHOTOS: Record<string, EditorialPhotoItem> = {
  p1: {
    id: "p1",
    src: "assets/photos/foto1.jpg",
    focalPoint: "50% 18%",
    cropZoom: 1.08,
    shiftX: 0,
    shiftY: 0,
    toneBg: PALETTE.silkSand,
  },
  p2: {
    id: "p2",
    src: "assets/photos/foto2.jpg",
    focalPoint: "59% 16%",
    cropZoom: 1.28,
    shiftX: -7,
    shiftY: 2,
    toneBg: PALETTE.dustyRose,
  },
  p3: {
    id: "p3",
    src: "assets/photos/foto3.jpg",
    focalPoint: "50% 10%",
    cropZoom: 1.05,
    shiftX: 0,
    shiftY: 0,
    toneBg: PALETTE.periwinkleMist,
  },
  p4: {
    id: "p4",
    src: "assets/photos/foto4.jpg",
    focalPoint: "48% 20%",
    cropZoom: 1.08,
    shiftX: 2,
    shiftY: 0,
    toneBg: PALETTE.silkSand,
  },
  p5: {
    id: "p5",
    src: "assets/photos/foto5.jpg",
    focalPoint: "54% 4%",
    cropZoom: 1.12,
    shiftX: -3,
    shiftY: 1,
    toneBg: PALETTE.dustyRose,
  },
  p6: {
    id: "p6",
    src: "assets/photos/foto6.jpg",
    focalPoint: "50% 32%",
    cropZoom: 1.14,
    shiftX: 0,
    shiftY: 0,
    toneBg: PALETTE.periwinkleMist,
  },
  p7: {
    id: "p7",
    src: "assets/photos/foto7.jpg",
    focalPoint: "52% 4%",
    cropZoom: 1.1,
    shiftX: -2,
    shiftY: 0,
    toneBg: PALETTE.silkSand,
  },
  p8: {
    id: "p8",
    src: "assets/photos/foto8.jpg",
    focalPoint: "48% 2%",
    cropZoom: 1.12,
    shiftX: 2,
    shiftY: 2,
    toneBg: PALETTE.dustyRose,
  },
};

export interface EditorialStation {
  id: string;
  x: number;
  y: number;
  rotZ: number;
  act: 1 | 2 | 3;
}

export const STATIONS: EditorialStation[] = [
  { id: "e0_intro", x: 0, y: 0, rotZ: 0, act: 1 },
  { id: "e1_makeup", x: 1380, y: -260, rotZ: -5, act: 1 },
  { id: "e2_lipstik", x: 2660, y: 460, rotZ: 5, act: 1 },
  { id: "e3_lembut", x: 1340, y: 1220, rotZ: -4, act: 1 },
  { id: "e4_puja", x: -160, y: 1780, rotZ: 4, act: 1 },
  { id: "e5_peduli", x: 1440, y: 2820, rotZ: -5, act: 2 },
  { id: "e6_langit", x: 2880, y: 2360, rotZ: 5, act: 2 },
  { id: "e7_mencuri", x: 2880, y: 3820, rotZ: -4, act: 2 },
  { id: "e8_rinduku", x: 1380, y: 4620, rotZ: 3, act: 2 },
  { id: "e9_cantik", x: 1380, y: 6040, rotZ: -3, act: 3 },
  { id: "e10_segalanya", x: 2840, y: 6460, rotZ: 3, act: 3 },
];

export const STATION_BY_ID: Record<string, EditorialStation> =
  Object.fromEntries(STATIONS.map((s) => [s.id, s]));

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
 * 28 World-Space Camera Waypoints:
 * - >= 900px-1650px real travel between stations
 * - Sharp whip-pan Easing.bezier(0.85, 0, 0.15, 1) transitions
 * - Continuous kinetic drift during lyric reads (zero static frames > 0.35s)
 * - Z-Axis Zoom-Through (scale 1.0 -> 2.85x) into Act 3 Expanding Slit Portal
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // E0: Intro Curtain Reveal + Photo 1 (f0..f148)
  { frame: 0, x: 0, y: 160, scale: 1.22, rotZ: -7, rotX: 6, mode: "whip" },
  { frame: 26, x: 0, y: 0, scale: 1.0, rotZ: -1.5, rotX: 2, mode: "drift" },
  { frame: 146, x: 55, y: -38, scale: 1.07, rotZ: 2.0, rotX: 0, mode: "whip" },

  // E1: "Bukan karena MAKE UP di WAJAHMU" + Photo 2 (f160..f352)
  { frame: 162, x: 1380, y: -260, scale: 0.96, rotZ: -6.5, mode: "drift" },
  { frame: 256, x: 1380, y: -260, scale: 1.04, rotZ: -3.0, mode: "drift" },
  { frame: 348, x: 1440, y: -230, scale: 1.12, rotZ: -1.5, mode: "whip" },

  // E2: "Atau LIPSTIK MERAH itu" + Photo 3 (f366..f580)
  { frame: 368, x: 2660, y: 460, scale: 0.96, rotZ: 6.5, mode: "drift" },
  { frame: 482, x: 2660, y: 460, scale: 1.03, rotZ: 3.5, mode: "drift" },
  { frame: 578, x: 2610, y: 505, scale: 1.11, rotZ: 2.0, mode: "whip" },

  // E3: "Lembut HATI tutur KATA" (f596..f778)
  { frame: 598, x: 1340, y: 1220, scale: 0.98, rotZ: -5.5, mode: "drift" },
  { frame: 776, x: 1295, y: 1260, scale: 1.1, rotZ: -1.5, mode: "whip" },

  // E4: "Terciptalah CINTA yang ku PUJA" + Photo 4 (f794..f1008)
  { frame: 796, x: -160, y: 1780, scale: 0.95, rotZ: 5.5, mode: "drift" },
  { frame: 912, x: -160, y: 1780, scale: 1.03, rotZ: 2.5, mode: "drift" },
  { frame: 1006, x: -115, y: 1830, scale: 1.14, rotZ: 0.5, mode: "whip" },

  // === ACT 2: VENETIAN BLIND PHOTO SLICES & 3D Z-TUNNEL ===
  // E5: "Tak PEDULI" + Photo 5 Venetian Blind (f1024..f1232)
  { frame: 1026, x: 1440, y: 2820, scale: 0.95, rotZ: -6.5, rotX: 7, mode: "drift" },
  { frame: 1206, x: 1440, y: 2820, scale: 1.14, rotZ: -2.0, rotX: 2, mode: "whip" },
  { frame: 1232, x: 1510, y: 2820, scale: 2.35, rotZ: -10, rotX: 0, mode: "whip" },

  // E6: "Langit MENERTAWAKANKU" 3D Z-Tunnel (f1248..f1442)
  { frame: 1250, x: 2880, y: 2360, scale: 0.96, rotZ: 6.5, rotY: -6, mode: "drift" },
  { frame: 1418, x: 2880, y: 2360, scale: 1.12, rotZ: 2.5, rotY: 4, mode: "whip" },
  { frame: 1442, x: 2880, y: 2430, scale: 2.3, rotZ: 10, rotY: 0, mode: "whip" },

  // E7: "Kau MENCURI" + Photo 6 Venetian Blind (f1458..f1658)
  { frame: 1460, x: 2880, y: 3820, scale: 0.95, rotZ: -5.5, rotX: -6, mode: "drift" },
  { frame: 1632, x: 2880, y: 3820, scale: 1.14, rotZ: -1.5, rotX: -1, mode: "whip" },
  { frame: 1658, x: 2820, y: 3880, scale: 2.28, rotZ: -11, rotX: 0, mode: "whip" },

  // E8: "HATIKU / MIMPIKU / semua RINDUKU" + Photo 7 -> Z-Zoom Portal (f1674..f1916)
  { frame: 1676, x: 1380, y: 4620, scale: 0.95, rotZ: 4.5, mode: "drift" },
  { frame: 1872, x: 1380, y: 4620, scale: 1.12, rotZ: 0.5, mode: "whip" },
  { frame: 1916, x: 1380, y: 4620, scale: 2.85, rotZ: -12, mode: "whip" },

  // === ACT 3: EXPANDING SLIT PORTAL + 1:1 VELOCITY SHOWCASE ===
  // E9: "Karena kamu CANTIK" + Velocity Showcase (f1922..f2104)
  { frame: 1924, x: 1380, y: 6040, scale: 0.96, rotZ: -4.5, mode: "drift" },
  { frame: 2096, x: 1410, y: 6040, scale: 1.07, rotZ: -1.0, mode: "whip" },

  // E10: "Kan ku BERI SEGALANYA apa yang ku PUNYA" + Finale Velocity Showcase (f2114..f2403)
  { frame: 2116, x: 2840, y: 6460, scale: 0.96, rotZ: 4.5, mode: "drift" },
  { frame: 2308, x: 2840, y: 6460, scale: 1.05, rotZ: 1.5, mode: "drift" },
  { frame: 2403, x: 2860, y: 6440, scale: 1.14, rotZ: -1.5, mode: "drift" },
];
