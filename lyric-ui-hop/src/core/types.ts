export type SectionType =
  | "intro"
  | "verse"
  | "prechorus"
  | "chorus"
  | "bridge"
  | "interlude"
  | "outro";

export type SceneKind =
  | "LogoSting"
  | "PlayerNowPlaying"
  | "PlayerLyrics"
  | "Messages"
  | "FileManager"
  | "AIPrompt"
  | "SearchPage"
  | "PosterCard"
  | "Extrude3D"
  | "CleanType"
  | "WordWall"
  | "LockScreen"
  | "Notes"
  | "Terminal";

export type TransitionKind =
  | "whiteFlash"
  | "diveZoom"
  | "slideShove"
  | "windowPop"
  | "buttonFlood"
  | "sliceGlitch"
  | "blurCross"
  | "pixelStretch";

export type StageFormat = "9:16" | "1:1" | "4:5";
export type ToneKind = "dark" | "light" | "mid";

export interface LyricWord {
  text: string;
  start: number;
  end: number;
  emphasis?: boolean;
}

export interface LyricLine {
  id: string;
  text: string;
  start: number;
  end: number;
  section: SectionType;
  words?: LyricWord[];
  scene?: SceneKind;
  reply?: boolean;
  keyWord?: string;
}

export interface SongMeta {
  title: string;
  artist: string;
  handle?: string;
  audioFile: string;
  offsetSec: number;
  format: StageFormat;
  trackTitle?: string;
  trackArtist?: string;
  coverImage?: string;
  bpm?: number;
  seed?: number;
  intro: boolean;
  outro: boolean;
  enableSfx: boolean;
  debug: boolean;
  motionBlur?: boolean;
}

export interface BeatsData {
  bpm: number;
  beats: number[];
  downbeats: number[];
  energy?: { t: number; v: number }[];
}

export interface KeywordRule {
  scene: SceneKind;
  keywords: string[];
}

export interface Chunk {
  text: string;
  start: number;
  end: number;
  role: "key" | "normal" | "reply";
  words: LyricWord[];
}

export interface Moment {
  id: string;
  scene: SceneKind;
  tone: ToneKind;
  section: SectionType;
  lines: LyricLine[];
  chunks: Chunk[];
  startFrame: number;
  endFrame: number;
  keyWord?: string;
  transitionIn: {
    kind: TransitionKind;
    startFrame: number;
    durationFrames: number;
  } | null;
}
