export type VisualThemeId = "dark-editorial" | "swiss-pop";

export interface WordEvent {
  word: string;
  /** Start time in seconds relative to composition frame 0 */
  startSec: number;
  /** End time in seconds relative to composition frame 0 */
  endSec: number;
}

export interface LyricEvent {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  heroWord?: string;
  words: WordEvent[];
}

export interface CameraState {
  /** World X offset in pixels */
  x: number;
  /** World Y offset in pixels */
  y: number;
  /** World Z depth in pixels (negative dives deeper into the 2.5D stage) */
  z: number;
  /** Camera roll in degrees */
  rotateZ: number;
}

export interface CameraKeyframe extends CameraState {
  /** Time in seconds when this camera pose is reached */
  timeSec: number;
  /** Transition curve preset into this keyframe */
  ease?: "expoOut" | "expoInOut" | "smoothDive" | "hold";
}

export type SceneModuleType =
  | "lockscreen-notification"
  | "social-notes-bubble"
  | "spotify-player-card"
  | "macro-kinetic-word";

export interface WorldPose {
  x: number;
  y: number;
  z: number;
  rotateZ: number;
}

export interface SceneModule {
  id: string;
  type: SceneModuleType;
  startSec: number;
  endSec: number;
  /** 3D position and roll of this module inside the shared World Stage */
  pose: WorldPose;
  /** Indices into LYRIC_EVENTS belonging to this module */
  lyricIds: string[];
  /** Optional variant & metadata for UI storytelling modules */
  variant?: "chat" | "note" | "single" | "stack" | "climax" | "whisper";
  sender?: string;
  timestampLabel?: string;
  clockTime?: string;
  dateLabel?: string;
  subLabel?: string;
  /** Optional match-cut Z-exit scale fade threshold */
  zDiveExit?: boolean;
}

export interface ThemePalette {
  id: VisualThemeId;
  bg: string;
  fg: string;
  fgMuted: string;
  accent: string;
  glassBg: string;
  glassBorder: string;
  glassBlurPx: number;
  isDark: boolean;
}

export const DARK_EDITORIAL_THEME: ThemePalette = {
  id: "dark-editorial",
  bg: "#070709",
  fg: "#FFFFFF",
  fgMuted: "rgba(255, 255, 255, 0.54)",
  accent: "#FFFFFF",
  glassBg: "rgba(255, 255, 255, 0.08)",
  glassBorder: "rgba(255, 255, 255, 0.15)",
  glassBlurPx: 16,
  isDark: true,
};

export const SWISS_POP_THEME: ThemePalette = {
  id: "swiss-pop",
  bg: "#E5A91A",
  fg: "#0D0D0D",
  fgMuted: "rgba(13, 13, 13, 0.62)",
  accent: "#0D0D0D",
  glassBg: "#F5F5F7",
  glassBorder: "#0D0D0D",
  glassBlurPx: 0,
  isDark: false,
};
