import type { SceneKind } from "./types";

export interface SceneHierarchySpec {
  scene: SceneKind;
  lyric: number;              // primary lyric px at W=1080 (H1 >= 76)
  lyricInactive?: number;     // secondary / inactive lyric line
  accent?: number;            // inline/key accent word px (H3 <= 1.6*lyric, lyric >= 0.6*accent)
  meta: number[];             // non-lyric meta sizes (H2 <= 0.45*lyric and >= 26)
  decorativeMetaMax?: number; // decorative card title (H2 exception <= 0.65*lyric)
  lyricLabel?: number;        // folder label, CTA label, query label (H5 >= 0.9*lyric)
  isTypographyScene: boolean;
}

/**
 * PRD-REV2 Part A (H1-H6): Centralized text hierarchy table (px at W=1080).
 * Every scene reads its font sizes from this table via scaledPx().
 */
export const HIERARCHY: Record<string, SceneHierarchySpec> = {
  PlayerNowPlaying: {
    scene: "PlayerNowPlaying",
    lyric: 120,
    lyricInactive: 72,
    meta: [34, 30],
    isTypographyScene: false,
  },
  PlayerLyrics: {
    scene: "PlayerLyrics",
    lyric: 88,
    lyricInactive: 72,
    meta: [34, 30],
    isTypographyScene: false,
  },
  Messages: {
    scene: "Messages",
    lyric: 92,
    meta: [40, 30],
    isTypographyScene: false,
  },
  FileManager: {
    scene: "FileManager",
    lyric: 96,
    lyricInactive: 72,
    lyricLabel: 96,
    meta: [32, 28],
    isTypographyScene: false,
  },
  AIPrompt: {
    scene: "AIPrompt",
    lyric: 84,
    lyricLabel: 84,
    meta: [34, 30],
    isTypographyScene: false,
  },
  SearchPage: {
    scene: "SearchPage",
    lyric: 84,
    lyricLabel: 84,
    meta: [30],
    decorativeMetaMax: 54,
    isTypographyScene: false,
  },
  PosterCard: {
    scene: "PosterCard",
    lyric: 124,
    accent: 148,
    meta: [34, 30],
    isTypographyScene: true,
  },
  ExtrudeStack: {
    scene: "ExtrudeStack",
    lyric: 124,
    accent: 155,
    meta: [28],
    isTypographyScene: true,
  },
  CleanType: {
    scene: "CleanType",
    lyric: 100,
    meta: [],
    isTypographyScene: true,
  },
  WordWall: {
    scene: "WordWall",
    lyric: 130,
    meta: [],
    isTypographyScene: true,
  },
  KineticType: {
    scene: "KineticType",
    lyric: 140,
    accent: 210,
    meta: [],
    isTypographyScene: true,
  },
  Interlude: {
    scene: "Interlude",
    lyric: 84,
    meta: [34, 28],
    isTypographyScene: false,
  },
};

export function scaledPx(pxAt1080: number, stageW: number): number {
  return Math.round(pxAt1080 * (stageW / 1080));
}
