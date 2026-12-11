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
  ivory: "#F4EFE6",
  ink: "#18181E",
  vermilion: "#E6392A",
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

// 9:16 TikTok / Reels Safe Zone geometry
// Red QA box: left 6% (65px), right 12% (950px), top 10% (192px), bottom 18% (1574px)
// Inner content box keeps generous margin so beat punch (up to 1.08x) and micro-tilt never cross red lines
export const SAFE_ZONE = {
  left: 118,
  right: 896,
  top: 250,
  bottom: 1490,
  width: 778,
  height: 1240,
  centerX: 507,
  centerY: 870,
} as const;

export const EASINGS = {
  whip: Easing.bezier(0.88, 0, 0.12, 1),
  punchIn: Easing.bezier(0.16, 1, 0.3, 1),
  glide: Easing.bezier(0.25, 0.9, 0.25, 1),
  snapOut: Easing.bezier(0.22, 1, 0.36, 1),
  anticipation: Easing.bezier(0.6, -0.28, 0.74, 0.05),
} as const;

export const ACT_FRAMES = {
  introStart: 0,
  drop1: 203, // drops[0] (3.39s) -> followed by 0.949 kick at f211
  drop1Kick: 211,
  act2Start: 540, // 9.00s Chorus 2 (whip-pan f534..f546)
  act3Start: 898, // 14.96s Billionaire Dark Inversion (Z-zoom-through f884..f902)
  billionaireHit: 977, // 16.28s "billionaire"
  billionaireSlash: 1007, // 16.78s kick 0.744
  dontCareSlam: 1132, // 18.87s huge kick 0.936 "I just don't care"
  act4Start: 1199, // 19.98s Final Anthem (vertical whip-pan f1193..f1205)
  climaxPeak: 1467, // 24.45s MAX KICK OF SONG (strength 1.000) "IS SOMEBODY TO YOU"
  act5Start: 1534, // 25.56s Outro / Echo "YEAH YOU!"
  outroSnare: 1652, // 27.53s Final accent snare
  end: BEATMAP.meta.durationInFrames,
} as const;

export interface WordCue {
  text: string;
  startFrame: number;
  endFrame: number;
  emphasis?: "hero" | "script" | "pill" | "normal";
}

// Reconciled canonical lyrics (calon/lirik.txt) with exact Whisper word timestamps (calon/timestamp.json)
// converted deterministically via Math.round(sec * 60)
export const LYRIC_CUES = {
  chorus1Line1: [
    { text: "ALL", startFrame: 205, endFrame: 226, emphasis: "hero" },
    { text: "I", startFrame: 226, endFrame: 234, emphasis: "normal" },
    { text: "WANNA", startFrame: 234, endFrame: 251, emphasis: "hero" },
    { text: "BE", startFrame: 251, endFrame: 271, emphasis: "hero" },
  ] as WordCue[],
  chorus1Line2: [
    { text: "yeah", startFrame: 271, endFrame: 278, emphasis: "script" },
    { text: "ALL", startFrame: 275, endFrame: 289, emphasis: "normal" },
    { text: "I", startFrame: 289, endFrame: 302, emphasis: "normal" },
    { text: "EVER", startFrame: 302, endFrame: 314, emphasis: "hero" },
    { text: "WANNA", startFrame: 314, endFrame: 336, emphasis: "normal" },
    { text: "BE", startFrame: 336, endFrame: 373, emphasis: "hero" },
  ] as WordCue[],
  chorus1Yeahs: [
    { text: "YEAH,", startFrame: 374, endFrame: 408, emphasis: "pill" },
    { text: "YEAH", startFrame: 408, endFrame: 440, emphasis: "pill" },
  ] as WordCue[],
  chorus1Payoff: [
    { text: "is", startFrame: 444, endFrame: 451, emphasis: "script" },
    { text: "SOMEBODY", startFrame: 451, endFrame: 482, emphasis: "hero" },
    { text: "to", startFrame: 482, endFrame: 510, emphasis: "script" },
    { text: "YOU", startFrame: 510, endFrame: 540, emphasis: "hero" },
  ] as WordCue[],

  chorus2Line1: [
    { text: "ALL", startFrame: 540, endFrame: 565, emphasis: "hero" },
    { text: "I", startFrame: 565, endFrame: 569, emphasis: "normal" },
    { text: "WANNA", startFrame: 569, endFrame: 587, emphasis: "hero" },
    { text: "BE", startFrame: 587, endFrame: 606, emphasis: "hero" },
  ] as WordCue[],
  chorus2Line2: [
    { text: "yeah", startFrame: 606, endFrame: 615, emphasis: "script" },
    { text: "ALL", startFrame: 612, endFrame: 631, emphasis: "normal" },
    { text: "I", startFrame: 631, endFrame: 637, emphasis: "normal" },
    { text: "EVER", startFrame: 637, endFrame: 655, emphasis: "hero" },
    { text: "WANNA", startFrame: 655, endFrame: 672, emphasis: "normal" },
    { text: "BE", startFrame: 672, endFrame: 706, emphasis: "hero" },
  ] as WordCue[],
  chorus2Yeahs: [
    { text: "YEAH,", startFrame: 710, endFrame: 744, emphasis: "pill" },
    { text: "YEAH", startFrame: 744, endFrame: 774, emphasis: "pill" },
  ] as WordCue[],
  chorus2Payoff: [
    { text: "is", startFrame: 776, endFrame: 796, emphasis: "script" },
    { text: "SOMEBODY", startFrame: 796, endFrame: 818, emphasis: "hero" },
    { text: "to", startFrame: 818, endFrame: 850, emphasis: "script" },
    { text: "YOU", startFrame: 850, endFrame: 888, emphasis: "hero" },
  ] as WordCue[],

  bridgeLine1: [
    { text: "EVERYBODY'S", startFrame: 898, endFrame: 934, emphasis: "hero" },
    { text: "TRYING", startFrame: 934, endFrame: 946, emphasis: "normal" },
    { text: "TO", startFrame: 940, endFrame: 952, emphasis: "normal" },
    { text: "BE", startFrame: 952, endFrame: 972, emphasis: "normal" },
    { text: "A", startFrame: 972, endFrame: 977, emphasis: "normal" },
    { text: "BILLIONAIRE", startFrame: 977, endFrame: 1045, emphasis: "hero" },
  ] as WordCue[],
  bridgeLine2: [
    { text: "but", startFrame: 1050, endFrame: 1057, emphasis: "script" },
    { text: "EVERY", startFrame: 1057, endFrame: 1076, emphasis: "normal" },
    { text: "TIME", startFrame: 1076, endFrame: 1090, emphasis: "hero" },
    { text: "I", startFrame: 1090, endFrame: 1094, emphasis: "normal" },
    { text: "LOOK", startFrame: 1094, endFrame: 1108, emphasis: "hero" },
    { text: "AT", startFrame: 1108, endFrame: 1118, emphasis: "normal" },
    { text: "YOU", startFrame: 1118, endFrame: 1128, emphasis: "hero" },
  ] as WordCue[],
  bridgeSlam: [
    { text: "I", startFrame: 1128, endFrame: 1134, emphasis: "normal" },
    { text: "JUST", startFrame: 1132, endFrame: 1159, emphasis: "hero" },
    { text: "DON'T", startFrame: 1159, endFrame: 1183, emphasis: "hero" },
    { text: "CARE.", startFrame: 1183, endFrame: 1198, emphasis: "hero" },
  ] as WordCue[],

  climaxLine1: [
    { text: "'Cause", startFrame: 1199, endFrame: 1220, emphasis: "script" },
    { text: "ALL", startFrame: 1220, endFrame: 1232, emphasis: "hero" },
    { text: "I", startFrame: 1232, endFrame: 1237, emphasis: "normal" },
    { text: "WANNA", startFrame: 1237, endFrame: 1256, emphasis: "hero" },
    { text: "BE", startFrame: 1256, endFrame: 1277, emphasis: "hero" },
  ] as WordCue[],
  climaxLine2: [
    { text: "yeah", startFrame: 1277, endFrame: 1283, emphasis: "script" },
    { text: "ALL", startFrame: 1283, endFrame: 1300, emphasis: "normal" },
    { text: "I", startFrame: 1300, endFrame: 1308, emphasis: "normal" },
    { text: "EVER", startFrame: 1308, endFrame: 1322, emphasis: "hero" },
    { text: "WANNA", startFrame: 1322, endFrame: 1342, emphasis: "normal" },
    { text: "BE", startFrame: 1342, endFrame: 1375, emphasis: "hero" },
  ] as WordCue[],
  climaxYeahs: [
    { text: "YEAH,", startFrame: 1378, endFrame: 1416, emphasis: "pill" },
    { text: "YEAH", startFrame: 1416, endFrame: 1445, emphasis: "pill" },
  ] as WordCue[],
  climaxPayoff: [
    { text: "is", startFrame: 1447, endFrame: 1463, emphasis: "script" },
    { text: "SOMEBODY", startFrame: 1463, endFrame: 1487, emphasis: "hero" },
    { text: "to", startFrame: 1487, endFrame: 1518, emphasis: "script" },
    { text: "YOU", startFrame: 1518, endFrame: 1538, emphasis: "hero" },
  ] as WordCue[],
} as const;

export type ThemeMode = "ivory" | "ink" | "vermilion";

export function getActTheme(frame: number): {
  mode: ThemeMode;
  bg: string;
  fg: string;
  accent: string;
} {
  // Brief vermilion impact flash right on Drop 1 (f203..f210)
  if (frame >= ACT_FRAMES.drop1 && frame < ACT_FRAMES.drop1 + 8) {
    return {
      mode: "vermilion",
      bg: PALETTE.vermilion,
      fg: PALETTE.ivory,
      accent: PALETTE.ink,
    };
  }
  // Dark Ink Inversion for Act 3 ("Billionaire / I Just Don't Care")
  if (frame >= ACT_FRAMES.act3Start && frame < ACT_FRAMES.act4Start) {
    return {
      mode: "ink",
      bg: PALETTE.ink,
      fg: PALETTE.ivory,
      accent: PALETTE.vermilion,
    };
  }
  // Full Vermilion Color-Block Climax at Song Max Kick (f1463..f1534)
  if (frame >= ACT_FRAMES.climaxPeak - 4 && frame < ACT_FRAMES.act5Start) {
    return {
      mode: "vermilion",
      bg: PALETTE.vermilion,
      fg: PALETTE.ivory,
      accent: PALETTE.ink,
    };
  }
  // Signature Tactile Paper-Zine Warm Ivory
  return {
    mode: "ivory",
    bg: PALETTE.ivory,
    fg: PALETTE.ink,
    accent: PALETTE.vermilion,
  };
}
