import { Easing } from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import beatmapRaw from "./beatmap.json";

const montserratLoaded = loadMontserrat("normal", {
  weights: ["800", "900"],
  subsets: ["latin"],
});

const caveatLoaded = loadCaveat("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

export const FONTS = {
  display: montserratLoaded.fontFamily,
  script: caveatLoaded.fontFamily,
} as const;

// "Brutal Soft" Luminous Pastel Palette + High-Contrast Charcoal-Plum Ink
export const PALETTE = {
  pearl: "#FAF7F2",
  blush: "#F7DDE6",
  lilac: "#E6DFF8",
  sky: "#DCEEFF",
  plum: "#2A2438",
  berry: "#D95C8A",
  lavender: "#8A6FE8",
} as const;

export interface BeatEntry {
  sec: number;
  frame: number;
  type: "kick" | "snare";
  strength: number;
}

export interface DropEntry {
  sec: number;
  frame: number;
  energyJump: number;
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
  drops: DropEntry[];
  beats: BeatEntry[];
}

export const BEATMAP: BeatmapData = beatmapRaw as BeatmapData;

export const VIDEO_CONFIG = {
  id: "NonaBrutalSoftMV",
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

export interface PhotoSlotSpec {
  id: string;
  src: string;
  /** Individually inspected objectPosition ("X% Y%") to center face inside 1:1 square */
  focalPoint: string;
  /** Individual zoom (1.0..1.4) around face */
  cropZoom: number;
  /** Optional fine horizontal shift (%) when subject face sits off-center on portrait shots */
  offsetX?: number;
  /** Optional fine vertical shift (%) for dead-center face balance */
  offsetY?: number;
  caption: string;
  enterSec: number;
  enterFrame: number;
}

/**
 * Individually calibrated 1:1 face crops for all 5 photos from calon/foto1..5.jfif -> public/assets/photos/foto1..5.jpg.
 */
export const PHOTO_SLOTS = {
  penasaran: {
    id: "foto4",
    src: "assets/photos/foto4.jpg", // 736x1308: bangs + glasses ~35%Y, smirk ~45%Y -> 20%Y + 1.12 zoom
    focalPoint: "48% 20%",
    cropZoom: 1.12,
    caption: "bikin penasaran",
    enterSec: 3.56,
    enterFrame: 214,
  },
  kepikiran: {
    id: "foto1",
    src: "assets/photos/foto1.jpg", // 736x1104: glancing eyes ~36%Y, hands cupping chin ~55%Y -> 24%Y
    focalPoint: "50% 24%",
    cropZoom: 1.05,
    caption: "bikin kepikiran",
    enterSec: 6.62,
    enterFrame: 397,
  },
  tahanHati: {
    id: "foto2",
    src: "assets/photos/foto2.jpg", // 736x1104: face right-shifted ~58%X, eyes ~34%Y -> 12%Y + zoom 1.24 + offsetX -6% centers face cleanly past foreground sleeve!
    focalPoint: "58% 12%",
    cropZoom: 1.24,
    offsetX: -6,
    offsetY: 2,
    caption: "nona kaka sayang",
    enterSec: 11.9,
    enterFrame: 714,
  },
  cintaMati: {
    id: "foto5",
    src: "assets/photos/foto5.jpg", // 736x1104: bangs+eyes ~28%Y, expressive pout ~40%Y -> 4%Y + zoom 1.14 + gentle offset
    focalPoint: "52% 4%",
    cropZoom: 1.14,
    offsetX: -3,
    offsetY: 4,
    caption: "kaka cinta mati",
    enterSec: 16.9,
    enterFrame: 1014,
  },
  kakaSayang: {
    id: "foto3",
    src: "assets/photos/foto3.jpg", // 736x1307: wavy bob eyes ~25%Y, cute pout ~42%Y -> 14%Y
    focalPoint: "49% 14%",
    cropZoom: 1.04,
    caption: "nona kaka sayang",
    enterSec: 20.22,
    enterFrame: 1213,
  },
} satisfies Record<string, PhotoSlotSpec>;

export type SoftThemeMode = "pearl" | "lilac" | "sky" | "plum";

export interface SoftThemeSpec {
  mode: SoftThemeMode;
  bgBase: string;
  bgGradient: string;
  ink: string;
  accent: string;
  ribbon: string;
  bokehA: string;
  bokehB: string;
}

/**
 * Dreamy Pastel Bokeh Palettes with one dramatic Velvet-Plum contrast pre-drop ("OH MY GOD!")
 * so the 11.90s Drop bursts open into luminous pastel light!
 */
export function getSoftTheme(frame: number): SoftThemeSpec {
  // W3 "OH MY GOD!" Pre-drop contrast punch (f610..f713): Deep Charcoal-Plum Velvet
  if (frame >= 610 && frame < 714) {
    return {
      mode: "plum",
      bgBase: PALETTE.plum,
      bgGradient:
        "radial-gradient(circle at 26% 24%, #443561 0%, #2A2438 55%, #201A2C 100%)",
      ink: PALETTE.pearl,
      accent: PALETTE.blush,
      ribbon: PALETTE.berry,
      bokehA: "rgba(247, 221, 230, 0.28)",
      bokehB: "rgba(230, 223, 248, 0.24)",
    };
  }
  // W4-W5 DROP EXPLOSION (f714..f1013): Dreamy Baby Lilac + Blush Light Leak
  if (frame >= 714 && frame < 1014) {
    return {
      mode: "lilac",
      bgBase: PALETTE.lilac,
      bgGradient:
        "radial-gradient(circle at 78% 20%, #F7DDE6 0%, #E6DFF8 48%, #FAF7F2 100%)",
      ink: PALETTE.plum,
      accent: PALETTE.berry,
      ribbon: PALETTE.lavender,
      bokehA: "rgba(217, 92, 138, 0.22)",
      bokehB: "rgba(255, 255, 255, 0.65)",
    };
  }
  // W6 "Kalau Nona maju pasti" (f1014..f1208): Ethereal Dusty Sky + Lilac Mist
  if (frame >= 1014 && frame < 1209) {
    return {
      mode: "sky",
      bgBase: PALETTE.sky,
      bgGradient:
        "radial-gradient(circle at 22% 28%, #FAF7F2 0%, #DCEEFF 52%, #E6DFF8 100%)",
      ink: PALETTE.plum,
      accent: PALETTE.lavender,
      ribbon: PALETTE.berry,
      bokehA: "rgba(138, 111, 232, 0.22)",
      bokehB: "rgba(247, 221, 230, 0.55)",
    };
  }
  // Default (W0-W2 & W7-W8): Luminous Pearl Cream + Blush Pink Daylight
  return {
    mode: "pearl",
    bgBase: PALETTE.pearl,
    bgGradient:
      "radial-gradient(circle at 75% 24%, #F7DDE6 0%, #FAF7F2 54%, #E6DFF8 100%)",
    ink: PALETTE.plum,
    accent: PALETTE.berry,
    ribbon: PALETTE.berry,
    bokehA: "rgba(247, 221, 230, 0.65)",
    bokehB: "rgba(220, 238, 255, 0.6)",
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
 * 9 World-Space Stations spanning ~3400 x 5200 px continuous pastel collage world.
 * Consecutive stations sit 1150px-1450px apart for authentic aggressive Alight Motion whip-pans.
 */
export const WORLD_STATIONS: WorldStation[] = [
  { id: "w0_makin_gila",   x: 0,    y: 0,    enterFrame: 0,    exitFrame: 210,  angleDeg: -4 },
  { id: "w1_penasaran",    x: 1240, y: -320, enterFrame: 210,  exitFrame: 397,  angleDeg: 5 },
  { id: "w2_kepikiran",    x: 1240, y: 960,  enterFrame: 397,  exitFrame: 610,  angleDeg: -5 },
  { id: "w3_omg_zoom",     x: -120, y: 1280, enterFrame: 610,  exitFrame: 714,  angleDeg: 7 },
  { id: "w4_drop_tahan",   x: 1360, y: 2120, enterFrame: 714,  exitFrame: 891,  angleDeg: -5 },
  { id: "w5_sayang_pill",  x: 2720, y: 1460, enterFrame: 891,  exitFrame: 1014, angleDeg: 6 },
  { id: "w6_cinta_mati",   x: 2720, y: 2820, enterFrame: 1014, exitFrame: 1209, angleDeg: -5 },
  { id: "w7_sayang_foto3", x: 1320, y: 3260, enterFrame: 1209, exitFrame: 1332, angleDeg: 5 },
  { id: "w8_finale_trio",  x: 60,   y: 4180, enterFrame: 1332, exitFrame: 1520, angleDeg: -2 },
];

export const STATION_BY_ID: Record<string, WorldStation> = Object.fromEntries(
  WORLD_STATIONS.map((s) => [s.id, s])
);

/**
 * 22-Waypoint "Brutal Soft" WorldCamera Choreography:
 * - Razor-sharp 8-10 frame whip-pans (1240px-1480px) via Easing.bezier(0.85, 0, 0.15, 1)
 * - Aggressive Z-axis Zoom-Through (scale 0.86 -> 3.65x) on "OH MY GOD!" (f695..f713) into Drop!
 * - True 3D Orbit-Tilt (rotX/rotY) on 1:1 Polaroid photo showcases
 * - Continuous kinetic drift during every hold (zero dead frames!)
 */
export const CAMERA_WAYPOINTS: CamWaypoint[] = [
  // W0: "Kaka sini makin gila" (f0..f200) -> Whip-Pan Right +1240px
  { frame: 0,    x: -45,  y: 35,   scale: 0.90, rotZ: -10, rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 200,  x: 35,   y: -25,  scale: 1.08, rotZ: -2,  rotX: 0,   rotY: 0,   mode: "whip" },

  // W1: foto4 "Aduh sayang nga bikin penasaran" (f210..f387) -> Whip-Pan Down +1280px
  { frame: 210,  x: 1215, y: -340, scale: 0.98, rotZ: 12,  rotX: 7,   rotY: -12, mode: "drift" },
  { frame: 387,  x: 1270, y: -295, scale: 1.12, rotZ: 2,   rotX: -4,  rotY: 10,  mode: "whip" },

  // W2: Pastel Marquee + foto1 "Tiap malam nga bikin kepikiran" (f397..f600) -> Whip-Pan Left -1360px
  { frame: 397,  x: 1265, y: 940,  scale: 0.96, rotZ: -13, rotX: -6,  rotY: 12,  mode: "drift" },
  { frame: 600,  x: 1210, y: 985,  scale: 1.10, rotZ: -2,  rotX: 5,   rotY: -10, mode: "whip" },

  // W3: VELVET PLUM PRE-DROP "OH MY GOD!" (f610..f695) -> Anticipation -> Z-Zoom-Through 3.65x into DROP!
  { frame: 610,  x: -120, y: 1280, scale: 1.06, rotZ: 14,  rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 694,  x: -120, y: 1280, scale: 0.86, rotZ: 16,  rotX: 0,   rotY: 0,   mode: "whip" },
  { frame: 713,  x: -120, y: 1280, scale: 3.65, rotZ: 0,   rotX: 0,   rotY: 0,   mode: "whip" },

  // W4: DROP EXPLOSION (f714) — foto2 "Nona jangan tahan hati / nanti stenga mati" -> Diagonal Whip-Pan (+1360, -660)
  { frame: 714,  x: 1360, y: 2120, scale: 1.32, rotZ: -14, rotX: 8,   rotY: -14, mode: "drift" },
  { frame: 728,  x: 1345, y: 2110, scale: 0.98, rotZ: -5,  rotX: 5,   rotY: -9,  mode: "drift" },
  { frame: 881,  x: 1390, y: 2145, scale: 1.12, rotZ: 2,   rotX: -4,  rotY: 10,  mode: "whip" },

  // W5: "Nona kaka sayang" Glowing Pill (f891..f1004) -> Whip-Pan Down +1360px
  { frame: 891,  x: 2690, y: 1445, scale: 0.96, rotZ: 13,  rotX: 0,   rotY: 0,   mode: "drift" },
  { frame: 1004, x: 2755, y: 1485, scale: 1.14, rotZ: 3,   rotX: 0,   rotY: 0,   mode: "whip" },

  // W6: DUSTY SKY CLIMAX — foto5 "Kalau Nona maju pasti / kaka cinta mati" (f1014..f1199) -> Whip-Pan Left -1400px
  { frame: 1014, x: 2745, y: 2800, scale: 1.16, rotZ: -13, rotX: 7,   rotY: 13,  mode: "drift" },
  { frame: 1030, x: 2730, y: 2810, scale: 0.98, rotZ: -5,  rotX: 5,   rotY: 9,   mode: "drift" },
  { frame: 1199, x: 2690, y: 2845, scale: 1.12, rotZ: 2,   rotX: -5,  rotY: -10, mode: "whip" },

  // W7: BLUSH PEARL — Pastel Marquee + foto3 "Nona kaka sayang" (f1209..f1322) -> Diagonal Whip-Pan (-1260, +920)
  { frame: 1209, x: 1345, y: 3245, scale: 1.10, rotZ: 13,  rotX: -6,  rotY: -11, mode: "drift" },
  { frame: 1322, x: 1295, y: 3285, scale: 1.06, rotZ: 2,   rotX: 4,   rotY: 9,   mode: "whip" },

  // W8: FINALE 3-PHOTO PASTEL COLLAGE "Nona jangan tahan hati / nanti stenga mati" -> smooth pull-out to f1520
  { frame: 1332, x: 85,   y: 4165, scale: 1.14, rotZ: -11, rotX: 5,   rotY: -9,  mode: "drift" },
  { frame: 1415, x: 60,   y: 4180, scale: 1.00, rotZ: -2,  rotX: 2,   rotY: 3,   mode: "drift" },
  { frame: 1520, x: 15,   y: 4230, scale: 0.90, rotZ: 3,   rotX: -2,  rotY: 7,   mode: "drift" },
];
