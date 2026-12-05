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

export type SwissUiSceneType =
  | "lockscreen"
  | "chat"
  | "note"
  | "player"
  | "macro-swiss";

export type SongSectionRole = "intro" | "verse" | "prechorus" | "chorus" | "bridge";

export type SwissSurfaceId = "mustard" | "offwhite" | "ink";

export interface SwissScene {
  id: string;
  sceneNumber: string; // e.g. "01"
  role: SongSectionRole;
  type: SwissUiSceneType;
  surface: SwissSurfaceId;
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
  waveIdle?: boolean;
  /** Optional UI storytelling metadata */
  sender?: string;
  clockTime?: string;
  dateLabel?: string;
  statusTag?: string;
  subLabel?: string;
}

export const SWISS_THEME = {
  mustard: {
    bg: "#E5A91A",
    fg: "#0D0D0D",
    fgMuted: "rgba(13, 13, 13, 0.65)",
    cardBg: "#F5F5F7",
    cardFg: "#0D0D0D",
    cardBorder: "#0D0D0D",
    accent: "#D92B2B",
    rule: "rgba(13, 13, 13, 0.28)",
  },
  offwhite: {
    bg: "#F5F5F7",
    fg: "#0D0D0D",
    fgMuted: "rgba(13, 13, 13, 0.6)",
    cardBg: "#FFFFFF",
    cardFg: "#0D0D0D",
    cardBorder: "#0D0D0D",
    accent: "#E5A91A",
    rule: "rgba(13, 13, 13, 0.22)",
  },
  ink: {
    bg: "#0D0D0D",
    fg: "#F5F5F7",
    fgMuted: "rgba(245, 245, 247, 0.58)",
    cardBg: "#F5F5F7",
    cardFg: "#0D0D0D",
    cardBorder: "#E5A91A",
    accent: "#E5A91A",
    rule: "rgba(245, 245, 247, 0.22)",
  },
} as const;
