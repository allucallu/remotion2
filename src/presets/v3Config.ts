import { Easing } from "remotion";
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadPacifico } from "@remotion/google-fonts/Pacifico";
import { loadFont as loadQuicksand } from "@remotion/google-fonts/Quicksand";
import beatmapRaw from "./beatmap.json";

// 4 Soft, Sweet & Dreamy Fonts (strictly avoiding Montserrat, Caveat, Playfair Display, Bebas Neue)
const fredokaLoaded = loadFredoka("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const frauncesLoaded = loadFraunces("italic", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const pacificoLoaded = loadPacifico("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const quicksandLoaded = loadQuicksand("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const FONTS_V3 = {
  rounded: fredokaLoaded.fontFamily,    // Bulat & empuk (Display utama)
  romantic: frauncesLoaded.fontFamily,  // Soft romantic italic serif (Puitis & hangat)
  script: pacificoLoaded.fontFamily,    // Sweet flowing cream script (Aksen manis)
  airy: quicksandLoaded.fontFamily,     // Airy tracked rounded sans (Micro-accent & marquee)
} as const;

// Cotton-Candy Dreamy Warm Pastel Palette (ZERO harsh #000000!)
export const PALETTE_V3 = {
  strawberryMilk: "#FFF6F8",
  warmVanilla: "#FFFBF2",
  cottonBlush: "#FFD6E7",
  peachSorbet: "#FFE3CC",
  babyLavender: "#EAE0FF",
  butterCream: "#FFF0B8",
  berryCocoa: "#4A2E3B",     // Primary warm soft dark ink
  dustyPlum: "#644459",      // Secondary soft plum ink
  roseSweet: "#E26D9A",      // Warm strawberry rose accent
  peachHoney: "#E48367",     // Warm peach coral accent
  lavenderSweet: "#9271D4",  // Dreamy lavender accent
  milkWhite: "#FFFDFB",      // Soft creamy card white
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

export const VIDEO_CONFIG_V3 = {
  id: "SweetDreamV3",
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

export const EASINGS_V3 = {
  silky: Easing.bezier(0.76, 0, 0.24, 1),   // Silky creamy transition curve
  dreamyIn: Easing.bezier(0.18, 0.96, 0.3, 1),
  gentleOut: Easing.bezier(0.25, 0.92, 0.35, 1),
  float: Easing.bezier(0.36, 0.06, 0.64, 0.94),
} as const;

export const BOUNCY_SPRING = {
  mass: 0.7,
  stiffness: 185,
  damping: 12,
} as const;

export interface PhotoSlotV3 {
  id: string;
  src: string;
  focalPoint: string;
  cropZoom: number;
  offsetX?: number;
  offsetY?: number;
}

/**
 * Individually calibrated 1:1 dead-center face crops verified visually on all 5 photos.
 * Zero captions inside frames.
 */
export const PHOTOS_V3 = {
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
} satisfies Record<string, PhotoSlotV3>;

export interface DreamyMood {
  baseBg: string;
  orbA: string;
  orbB: string;
  orbC: string;
  ribbonPrimary: string;
  ribbonSecondary: string;
  accent: string;
}

/**
 * Smooth living cotton-candy pastel atmospheres shifting gently across stations.
 */
export function getDreamyMood(frame: number): DreamyMood {
  // W0 Intro: Strawberry Milk + Cotton Blush + Butter Cream
  if (frame < 210) {
    return {
      baseBg: PALETTE_V3.strawberryMilk,
      orbA: PALETTE_V3.cottonBlush,
      orbB: PALETTE_V3.butterCream,
      orbC: PALETTE_V3.peachSorbet,
      ribbonPrimary: "#F5A8C7",
      ribbonSecondary: "#F9CDA8",
      accent: PALETTE_V3.roseSweet,
    };
  }
  // W1 "aduh sayang": Peach Sorbet + Warm Vanilla + Cotton Blush
  if (frame < 397) {
    return {
      baseBg: PALETTE_V3.warmVanilla,
      orbA: PALETTE_V3.peachSorbet,
      orbB: PALETTE_V3.cottonBlush,
      orbC: PALETTE_V3.butterCream,
      ribbonPrimary: "#F7B59D",
      ribbonSecondary: "#F6B7D2",
      accent: PALETTE_V3.peachHoney,
    };
  }
  // W2 "tiap malam": Baby Lavender + Strawberry Milk + Cotton Blush
  if (frame < 610) {
    return {
      baseBg: "#FAF6FF",
      orbA: PALETTE_V3.babyLavender,
      orbB: PALETTE_V3.cottonBlush,
      orbC: PALETTE_V3.peachSorbet,
      ribbonPrimary: "#C7B2F8",
      ribbonSecondary: "#F7B7D4",
      accent: PALETTE_V3.lavenderSweet,
    };
  }
  // W3 "Oh my god!" Dream Cloud Glow: Warm Butter Cream + Peach Sorbet + Cotton Blush
  if (frame < 714) {
    return {
      baseBg: PALETTE_V3.warmVanilla,
      orbA: PALETTE_V3.butterCream,
      orbB: PALETTE_V3.cottonBlush,
      orbC: PALETTE_V3.peachSorbet,
      ribbonPrimary: "#F8B2CB",
      ribbonSecondary: "#F7D98A",
      accent: PALETTE_V3.roseSweet,
    };
  }
  // W4 Chorus Bloom: Cotton Blush + Peach Sorbet + Baby Lavender
  if (frame < 891) {
    return {
      baseBg: PALETTE_V3.strawberryMilk,
      orbA: PALETTE_V3.cottonBlush,
      orbB: PALETTE_V3.peachSorbet,
      orbC: PALETTE_V3.babyLavender,
      ribbonPrimary: "#F299BE",
      ribbonSecondary: "#C5B0F7",
      accent: PALETTE_V3.roseSweet,
    };
  }
  // W5 Poetic "Nona kaka sayang": Warm Butter-Vanilla + Baby Lavender + Cotton Blush
  if (frame < 1014) {
    return {
      baseBg: PALETTE_V3.warmVanilla,
      orbA: PALETTE_V3.butterCream,
      orbB: PALETTE_V3.babyLavender,
      orbC: PALETTE_V3.cottonBlush,
      ribbonPrimary: "#C4AEF7",
      ribbonSecondary: "#F7B99D",
      accent: PALETTE_V3.lavenderSweet,
    };
  }
  // W6 "Kalau Nona maju pasti": Peach Sorbet + Cotton Blush + Butter Cream
  if (frame < 1209) {
    return {
      baseBg: "#FFF8F3",
      orbA: PALETTE_V3.peachSorbet,
      orbB: PALETTE_V3.cottonBlush,
      orbC: PALETTE_V3.butterCream,
      ribbonPrimary: "#F6AC95",
      ribbonSecondary: "#F5AECB",
      accent: PALETTE_V3.peachHoney,
    };
  }
  // W7 "Nona kaka sayang" Ribbon: Baby Lavender + Cotton Blush + Warm Vanilla
  if (frame < 1332) {
    return {
      baseBg: "#FBF7FF",
      orbA: PALETTE_V3.babyLavender,
      orbB: PALETTE_V3.cottonBlush,
      orbC: PALETTE_V3.butterCream,
      ribbonPrimary: "#C2ABF6",
      ribbonSecondary: "#F6B0CD",
      accent: PALETTE_V3.lavenderSweet,
    };
  }
  // W8 Sweet 3-Photo Bouquet Finale: Strawberry Milk + Cotton Blush + Butter Cream + Peach
  return {
    baseBg: PALETTE_V3.strawberryMilk,
    orbA: PALETTE_V3.cottonBlush,
    orbB: PALETTE_V3.butterCream,
    orbC: PALETTE_V3.babyLavender,
    ribbonPrimary: "#F39EC1",
    ribbonSecondary: "#F8C39E",
    accent: PALETTE_V3.roseSweet,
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
  mode?: "silky" | "float";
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
 * 9 Dreamy World-Space Stations laid out along a graceful sweeping S-curve ribbon
 * (~3800 x 5100 px) — real travel distances 880px..1320px between stations!
 */
export const WORLD_STATIONS_V3: WorldStation[] = [
  { id: "v3_w0_gila",       x: 0,     y: 0,     enterFrame: 0,    exitFrame: 210,  angleDeg: -2 },
  { id: "v3_w1_penasaran",  x: 1080,  y: 440,   enterFrame: 210,  exitFrame: 397,  angleDeg: 3 },
  { id: "v3_w2_kepikiran",  x: 2120,  y: 920,   enterFrame: 397,  exitFrame: 610,  angleDeg: -3 },
  { id: "v3_w3_omg_cloud",  x: 1120,  y: 1760,  enterFrame: 610,  exitFrame: 714,  angleDeg: 2 },
  { id: "v3_w4_chorus_1",   x: 2240,  y: 2540,  enterFrame: 714,  exitFrame: 891,  angleDeg: -2.5 },
  { id: "v3_w5_sayang",     x: 1140,  y: 3180,  enterFrame: 891,  exitFrame: 1014, angleDeg: 2.5 },
  { id: "v3_w6_cinta_mati", x: 60,    y: 3820,  enterFrame: 1014, exitFrame: 1209, angleDeg: -2.5 },
  { id: "v3_w7_ribbon",     x: 1180,  y: 4420,  enterFrame: 1209, exitFrame: 1332, angleDeg: 2 },
  { id: "v3_w8_bouquet",    x: 2260,  y: 4920,  enterFrame: 1332, exitFrame: 1520, angleDeg: -1.5 },
];

export const STATION_V3_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS_V3.map((s) => [s.id, s])
);

/**
 * 21-Waypoint Silky-Bouncy Camera Choreography:
 * - Graceful S-curve sweeps >= 900px between stations using Easing.bezier(0.76, 0, 0.24, 1)
 * - Sweet tilts rotZ -9 deg to +10 deg, gentle 3D sway rotX/rotY
 * - Soft Dream Cloud Zoom-Through (scale 0.92 -> 2.45x) into the chorus at f690..f714
 */
export const CAMERA_WAYPOINTS_V3: CamWaypoint[] = [
  // W0: "kaka sini makin giiilaaaa" -> Silky glide right-down (+1080, +440)
  { frame: 0,    x: -50,   y: -40,  scale: 0.90, rotZ: -6,  rotX: 4,  rotY: -6, mode: "float" },
  { frame: 196,  x: 35,    y: 20,   scale: 1.06, rotZ: -1,  rotX: -2, rotY: 5,  mode: "silky" },

  // W1: "aduh sayang nga bikin penasaran" + foto1 -> Silky glide (+1040, +480)
  { frame: 212,  x: 1055,  y: 420,  scale: 0.97, rotZ: 8,   rotX: 5,  rotY: 8,  mode: "float" },
  { frame: 383,  x: 1105,  y: 460,  scale: 1.06, rotZ: 2,   rotX: -3, rotY: -6, mode: "silky" },

  // W2: "tiap malam nga bikin kepikiran" + foto4 -> Silky sweep (-1000, +840)
  { frame: 399,  x: 2095,  y: 900,  scale: 0.96, rotZ: -9,  rotX: -4, rotY: -8, mode: "float" },
  { frame: 596,  x: 2145,  y: 940,  scale: 1.05, rotZ: -2,  rotX: 3,  rotY: 6,  mode: "silky" },

  // W3: "Oh my god!" Dream Cloud -> Gentle pull-back 0.92 -> Soft Zoom-Through 2.45x!
  { frame: 612,  x: 1120,  y: 1760, scale: 1.02, rotZ: 9,   rotX: 0,  rotY: 0,  mode: "float" },
  { frame: 690,  x: 1120,  y: 1760, scale: 0.92, rotZ: 11,  rotX: 0,  rotY: 0,  mode: "silky" },
  { frame: 713,  x: 1120,  y: 1760, scale: 2.45, rotZ: 0,   rotX: 0,  rotY: 0,  mode: "silky" },

  // W4: Chorus Bloom (foto2 -> foto5) -> Silky sweep (-1100, +640)
  { frame: 715,  x: 2225,  y: 2530, scale: 1.14, rotZ: -8,  rotX: 4,  rotY: 7,  mode: "float" },
  { frame: 734,  x: 2235,  y: 2538, scale: 0.98, rotZ: -3,  rotX: 2,  rotY: -5, mode: "float" },
  { frame: 877,  x: 2265,  y: 2558, scale: 1.06, rotZ: 2,   rotX: -2, rotY: 6,  mode: "silky" },

  // W5: Poetic "Nona kaka sayang" -> Silky sweep (-1080, +640)
  { frame: 893,  x: 1160,  y: 3165, scale: 0.96, rotZ: 9,   rotX: 0,  rotY: -6, mode: "float" },
  { frame: 1000, x: 1120,  y: 3195, scale: 1.08, rotZ: 2,   rotX: 0,  rotY: 6,  mode: "silky" },

  // W6: "Kalau Nona maju pasti kaka cinta mati" + foto3 -> Silky sweep (+1120, +600)
  { frame: 1016, x: 85,    y: 3805, scale: 0.96, rotZ: -9,  rotX: 4,  rotY: 8,  mode: "float" },
  { frame: 1195, x: 35,    y: 3835, scale: 1.05, rotZ: -2,  rotX: -3, rotY: -6, mode: "silky" },

  // W7: "Nona kaka sayang" Pastel Ribbon + foto4 -> Silky sweep (+1080, +500)
  { frame: 1211, x: 1160,  y: 4405, scale: 0.97, rotZ: 8,   rotX: -3, rotY: -7, mode: "float" },
  { frame: 1318, x: 1200,  y: 4435, scale: 1.06, rotZ: 2,   rotX: 2,  rotY: 5,  mode: "silky" },

  // W8: Sweet 3-Photo Bouquet Finale (foto2, foto1, foto5) -> Gentle dreamy pull-out to f1520
  { frame: 1334, x: 2240,  y: 4908, scale: 1.08, rotZ: -7,  rotX: 3,  rotY: 6,  mode: "float" },
  { frame: 1425, x: 2260,  y: 4920, scale: 0.99, rotZ: -2,  rotX: 1,  rotY: -3, mode: "float" },
  { frame: 1520, x: 2295,  y: 4950, scale: 0.91, rotZ: 2,   rotX: -2, rotY: -6, mode: "float" },
];
