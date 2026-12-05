import type { AllowedTransitionId, CameraMoveId, TypeAnimPreset } from "../lib/kmp";

export interface WordEvent {
  word: string;
  startSec: number;
  endSec: number;
}

export interface LyricEvent {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  heroWord: string;
  words: WordEvent[];
}

export type DarkUiSceneType =
  | "lockscreen"
  | "chat"
  | "note"
  | "player"
  | "macro-editorial";

export type SongActRole = "intro" | "intimate" | "prechorus" | "drop" | "climax";

export interface DarkEditorialScene {
  id: string;
  sceneNumber: string;
  role: SongActRole;
  type: DarkUiSceneType;
  startSec: number;
  endSec: number;
  lyricIds: string[];
  cameraMoves: CameraMoveId[];
  transitionIn?: {
    kind: AllowedTransitionId;
    dir?: "left" | "right" | "up" | "down";
    durationSec: number;
  };
  typeAnim: TypeAnimPreset;
  /** Subtle late-night glow accent intensity (0..1) */
  accentGlow: number;
  sender?: string;
  clockTime?: string;
  dateLabel?: string;
  statusTag?: string;
  subLabel?: string;
}

/**
 * Option 1: Dark Editorial + 2.5D Late-Night Social UI Theme
 * Strictly locked palette: Deep Obsidian + Luminous White + Frosted Glass + 1 emotional Crimson/Rose accent.
 */
export const DARK_THEME = {
  bg: "#070709",
  bgElevated: "#0E0E14",
  fg: "#FFFFFF",
  fgMuted: "rgba(255, 255, 255, 0.56)",
  fgDim: "rgba(255, 255, 255, 0.24)",
  accent: "#F43F5E", // emotional crimson-rose strictly for heartbreak/love keywords
  accentGlow: "rgba(244, 63, 94, 0.32)",
  whiteGlow: "rgba(255, 255, 255, 0.52)",
  glassBg: "rgba(255, 255, 255, 0.075)",
  glassBgStrong: "rgba(255, 255, 255, 0.125)",
  glassBorder: "rgba(255, 255, 255, 0.16)",
  rule: "rgba(255, 255, 255, 0.14)",
} as const;
