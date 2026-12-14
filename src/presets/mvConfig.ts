import { Easing } from "remotion";
import { loadFont as loadBarlowCondensed } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import beatmapRaw from "./beatmap.json";

// 2 Pure Editorial-Cinema Fonts (ZERO script/handwritten, ZERO old fonts)
const barlowLoaded = loadBarlowCondensed("normal", {
  weights: ["800", "900"],
  subsets: ["latin"],
});

const instrumentLoaded = loadInstrumentSerif("italic", {
  weights: ["400"],
  subsets: ["latin"],
});

export const FONTS = {
  architect: barlowLoaded.fontFamily, // Architectural Black 900 display & Z-tunnels
  romance: instrumentLoaded.fontFamily, // Delicate high-fashion italic serif contrast
} as const;

// "Velvet Dusk Cinema" Palette — Dark Romantic Soft-Brutal (Luminance >= 20 so zero false edgeVoid!)
export const PALETTE = {
  velvetPlum: "#16121C",      // Primary dark velvet plum-charcoal canvas
  deepAubergine: "#221A2C",   // Secondary deep aubergine stage tone
  champagne: "#F5E6D3",       // Warm champagne cream primary ink & Act 3 bright floor
  dustyRose: "#E898A8",       // Velvet dusty rose accent & inversion panels
  periwinkleMist: "#A9B8F8",  // Soft periwinkle mist emotional accent
  velvetMid: "#30243D",       // Architectural subtle hairline / panel contrast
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
  id: "VelvetCinemaMV",
  width: 1080,
  height: 1920,
  fps: BEATMAP.meta.fps,
  durationInFrames: BEATMAP.meta.durationInFrames, // 2403 frames (40.046s @ 60fps)
  audioSrc: "assets/musik.mp3",
} as const;

// Geometric center of TikTok/Reels 9:16 safe zone (6%..88% X, 10%..82% Y)
export const SAFE_CENTER = {
  x: 507,
  y: 870,
} as const;

export const EASINGS = {
  whip: Easing.bezier(0.85, 0, 0.15, 1),   // Razor-sharp cinema whip S-curve
  whipHard: Easing.bezier(0.9, 0, 0.1, 1),
  punchIn: Easing.bezier(0.16, 1, 0.3, 1), // Instant beat impact + silky brake
  snapOut: Easing.bezier(0.22, 1, 0.36, 1),
  drift: Easing.bezier(0.32, 0.04, 0.68, 0.96),
} as const;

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
 * 10 Architectural Cinema Stations spanning a vast dark Velvet World Space (~4800 x 6800 px):
 * - Act 1 (00:00 - 17:00): C0..C3 (Split-Curtain & Slit-Mask Tracking Snap)
 * - Act 2 (17:00 - 31:85): C4..C7 (3D Z-Tunnel Echoes & Venetian Blind Slices)
 * - Act 3 (31:85 - 40:05): C8..C9 (Hard Color-Inversion Chorus Explosion & Dual Marquee)
 */
export const WORLD_STATIONS: WorldStation[] = [
  // ACT 1: Intro + Verse 2 (00:00 - 17:00)
  { id: "c0_makeup",     x: 0,     y: 0,     enterFrame: 0,    exitFrame: 362,  angleDeg: 0 },
  { id: "c1_lipstik",    x: 1380,  y: -320,  enterFrame: 362,  exitFrame: 592,  angleDeg: 0 },
  { id: "c2_lembut",     x: 1380,  y: 1120,  enterFrame: 592,  exitFrame: 790,  angleDeg: 0 },
  { id: "c3_puja",       x: -120,  y: 1580,  enterFrame: 790,  exitFrame: 1020, angleDeg: 0 },
  // ACT 2: Emotional Pre-Chorus 3D Z-Tunnels & Venetian Slices (17:00 - 31:85)
  { id: "c4_peduli",     x: 1420,  y: 2640,  enterFrame: 1020, exitFrame: 1238, angleDeg: 0 },
  { id: "c5_langit",     x: 2860,  y: 2200,  enterFrame: 1238, exitFrame: 1450, angleDeg: 0 },
  { id: "c6_mencuri",    x: 2860,  y: 3660,  enterFrame: 1450, exitFrame: 1664, angleDeg: 0 },
  { id: "c7_rinduku",    x: 1380,  y: 4460,  enterFrame: 1664, exitFrame: 1916, angleDeg: 0 },
  // ACT 3: Hard Color-Inversion Chorus Climax (31:85 - 40:05)
  { id: "c8_cantik",     x: 0,     y: 5480,  enterFrame: 1916, exitFrame: 2104, angleDeg: 0 },
  { id: "c9_segalanya",  x: 1480,  y: 6220,  enterFrame: 2104, exitFrame: 2403, angleDeg: 0 },
];

export const STATION_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS.map((s) => [s.id, s])
);

/**
 * 26-Waypoint Velvet Cinema Camera Choreography (60fps, 2403 frames @ 132.51 BPM):
 * - Real 1300px..1650px whip-pans with Easing.bezier(0.85, 0, 0.15, 1)
 * - Continuous kinetic drift inside every hold (zero static frames > 0.35s!)
 * - Forward Z-Tunnel fly-through zoom surges on "PEDULI" (c4) and "MENCURI" (c6)
 * - Aggressive Portal Zoom-Burst right at f1908..f1924 into bright Champagne/Rose Chorus!
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // C0 (0..362): Intro + "Bukan karena MAKE UP di WAJAHMU" -> Whip Right (+1380, -320)
  { frame: 0,    x: -50,   y: -30,  scale: 0.90, rotZ: -5,  rotX: 4,   rotY: -6,  mode: "drift" },
  { frame: 158,  x: 0,     y: 0,    scale: 1.00, rotZ: -1,  rotX: 0,   rotY: 4,   mode: "drift" },
  { frame: 350,  x: 40,    y: 25,   scale: 1.08, rotZ: 3,   rotX: -2,  rotY: 8,   mode: "whip" },

  // C1 (362..592): "Atau LIPSTIK MERAH itu (di bibirmu)" -> Whip Down (+1440 Y)
  { frame: 362,  x: 1355,  y: -340, scale: 0.97, rotZ: 10,  rotX: -4,  rotY: 12,  mode: "drift" },
  { frame: 580,  x: 1405,  y: -295, scale: 1.07, rotZ: 2,   rotX: 3,   rotY: -8,  mode: "whip" },

  // C2 (592..790): "Lembut HATI tutur KATA" -> Whip Left-Down (-1500, +460)
  { frame: 592,  x: 1400,  y: 1100, scale: 0.97, rotZ: -10, rotX: 5,   rotY: -12, mode: "drift" },
  { frame: 778,  x: 1355,  y: 1140, scale: 1.07, rotZ: -2,  rotX: -3,  rotY: 9,   mode: "whip" },

  // C3 (790..1020): "Terciptalah CINTA yang ku PUJA" -> Whip into Act 2 (+1540, +1060)
  { frame: 790,  x: -95,   y: 1560, scale: 0.96, rotZ: 11,  rotX: -4,  rotY: 12,  mode: "drift" },
  { frame: 1008, x: -145,  y: 1605, scale: 1.09, rotZ: 2,   rotX: 2,   rotY: -8,  mode: "whip" },

  // C4 (1020..1238): ACT 2 Z-TUNNEL #1 "Tak PEDULIIII" — relentless forward tunnel surge!
  { frame: 1020, x: 1420,  y: 2640, scale: 0.90, rotZ: -8,  rotX: 6,   rotY: -8,  mode: "drift" },
  { frame: 1226, x: 1420,  y: 2640, scale: 1.24, rotZ: 4,   rotX: -4,  rotY: 8,   mode: "whip" },

  // C5 (1238..1450): Venetian Slice -> "Langit MENERTAWAKANKU" -> Whip Down (+1460 Y)
  { frame: 1238, x: 2840,  y: 2180, scale: 0.96, rotZ: 11,  rotX: -5,  rotY: 12,  mode: "drift" },
  { frame: 1438, x: 2885,  y: 2225, scale: 1.09, rotZ: 2,   rotX: 3,   rotY: -9,  mode: "whip" },

  // C6 (1450..1664): ACT 2 Z-TUNNEL #2 "Kau MENCURIIII" — relentless forward tunnel surge!
  { frame: 1450, x: 2860,  y: 3660, scale: 0.90, rotZ: 9,   rotX: -6,  rotY: 10,  mode: "drift" },
  { frame: 1652, x: 2860,  y: 3660, scale: 1.25, rotZ: -4,  rotX: 4,   rotY: -8,  mode: "whip" },

  // C7 (1664..1916): Venetian Slice -> "HATIKU MIMPIKU semua RINDUKU" -> Anticipation -> Portal Zoom!
  { frame: 1664, x: 1405,  y: 4440, scale: 0.97, rotZ: -11, rotX: 4,   rotY: -10, mode: "drift" },
  { frame: 1888, x: 1380,  y: 4460, scale: 1.06, rotZ: -2,  rotX: 0,   rotY: 0,   mode: "whip" },
  { frame: 1904, x: 1380,  y: 4460, scale: 0.88, rotZ: -9,  rotX: 0,   rotY: 0,   mode: "whip" },
  { frame: 1915, x: 1380,  y: 4460, scale: 2.60, rotZ: 0,   rotX: 0,   rotY: 0,   mode: "whip" },

  // C8 (1916..2104): ACT 3 HARD COLOR-INVERSION CHORUS "Karena kamu CANTIK" -> Whip (+1480, +740)
  { frame: 1916, x: 0,     y: 5480, scale: 1.22, rotZ: 12,  rotX: -5,  rotY: 12,  mode: "drift" },
  { frame: 1934, x: 0,     y: 5480, scale: 0.99, rotZ: 3,   rotX: -2,  rotY: 5,   mode: "drift" },
  { frame: 2092, x: 35,    y: 5505, scale: 1.08, rotZ: -3,  rotX: 3,   rotY: -8,  mode: "whip" },

  // C9 (2104..2403): ACT 3 FINALE "Kan ku BERI SEGALANYA apa yang ku PUNYA" -> Heroic pull-out
  { frame: 2104, x: 1460,  y: 6200, scale: 1.16, rotZ: -11, rotX: 5,   rotY: -11, mode: "drift" },
  { frame: 2124, x: 1475,  y: 6212, scale: 0.99, rotZ: -3,  rotX: 2,   rotY: -4,  mode: "drift" },
  { frame: 2300, x: 1480,  y: 6220, scale: 1.04, rotZ: 1,   rotX: 0,   rotY: 4,   mode: "drift" },
  { frame: 2403, x: 1510,  y: 6250, scale: 0.93, rotZ: 4,   rotX: -2,  rotY: 8,   mode: "drift" },
];
