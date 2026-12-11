import { Easing } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import beatmapRaw from "./beatmap.json";

const antonLoaded = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const caveatLoaded = loadCaveat("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const FONTS = {
  display: antonLoaded.fontFamily,
  script: caveatLoaded.fontFamily,
  mono: 'ui-monospace, "Cascadia Mono", "Consolas", monospace',
} as const;

export const PALETTE = {
  ivory: "#ECE7DC",
  ink: "#141417",
  vermilion: "#D92B2B",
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
  id: "SomebodyToYouMV",
  width: 1080,
  height: 1920,
  fps: BEATMAP.meta.fps,
  durationInFrames: BEATMAP.meta.durationInFrames,
  audioSrc: "assets/musik.mp3",
} as const;

// Geometric center of TikTok 9:16 safe zone (6% left..88% right, 10% top..82% bottom)
// WorldCamera projects (cam.x, cam.y) directly onto (SAFE_CENTER.x, SAFE_CENTER.y)
export const SAFE_CENTER = {
  x: 507,
  y: 870,
} as const;

export const EASINGS = {
  whip: Easing.bezier(0.85, 0, 0.15, 1),
  whipHard: Easing.bezier(0.9, 0, 0.1, 1),
  punchIn: Easing.bezier(0.16, 1, 0.3, 1),
  snapOut: Easing.bezier(0.22, 1, 0.36, 1),
  drift: Easing.bezier(0.35, 0.05, 0.65, 0.95),
} as const;

export type ThemeMode = "ivory" | "ink" | "vermilion";

export interface ThemeSpec {
  mode: ThemeMode;
  bg: string;
  fg: string;
  accent: string;
}

/**
 * Full-canvas color-block flips locked strictly to kick / drop downbeats.
 */
export function getWorldTheme(frame: number): ThemeSpec {
  // Drop 1 Explosion (f203..f270): Vermilion Red takeover
  if (frame >= 203 && frame < 271) {
    return { mode: "vermilion", bg: PALETTE.vermilion, fg: PALETTE.ivory, accent: PALETTE.ink };
  }
  // Chorus 1 Payoff "SOMEBODY TO YOU" (f451..f539): Deep Obsidian flip
  if (frame >= 451 && frame < 540) {
    return { mode: "ink", bg: PALETTE.ink, fg: PALETTE.ivory, accent: PALETTE.vermilion };
  }
  // Chorus 2 "YEAH, YEAH" punch (f710..f775): Vermilion block flip
  if (frame >= 710 && frame < 776) {
    return { mode: "vermilion", bg: PALETTE.vermilion, fg: PALETTE.ivory, accent: PALETTE.ink };
  }
  // Billionaire Bridge (f898..f1131): Deep Obsidian dark inversion
  if (frame >= 898 && frame < 1132) {
    return { mode: "ink", bg: PALETTE.ink, fg: PALETTE.ivory, accent: PALETTE.vermilion };
  }
  // "I JUST DON'T CARE." Slam (f1132..f1198): Vermilion block explosion
  if (frame >= 1132 && frame < 1199) {
    return { mode: "vermilion", bg: PALETTE.vermilion, fg: PALETTE.ivory, accent: PALETTE.ink };
  }
  // Pre-Climax "YEAH, YEAH" Riser (f1378..f1462): Obsidian tension drop
  if (frame >= 1378 && frame < 1463) {
    return { mode: "ink", bg: PALETTE.ink, fg: PALETTE.ivory, accent: PALETTE.vermilion };
  }
  // SONG MAX PEAK CLIMAX (f1463..f1555, peak kick 1.000 at f1467): Full Vermilion Climax
  if (frame >= 1463 && frame < 1556) {
    return { mode: "vermilion", bg: PALETTE.vermilion, fg: PALETTE.ivory, accent: PALETTE.ink };
  }
  // Tactile Paper-Zine Warm Ivory default
  return { mode: "ivory", bg: PALETTE.ivory, fg: PALETTE.ink, accent: PALETTE.vermilion };
}
