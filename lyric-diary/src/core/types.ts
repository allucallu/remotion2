export type SectionType =
  | "intro"
  | "verse"
  | "prechorus"
  | "chorus"
  | "bridge"
  | "interlude"
  | "outro";

export type LineStyle = "normal" | "emphasis" | "whisper" | "shout" | "echo";

export type DoodleKind =
  | "heart"
  | "star"
  | "note"
  | "arrow"
  | "spiral"
  | "sparkle"
  | "lightning"
  | "flower";

export type ThemeName =
  | "cream-journal"
  | "midnight-study"
  | "pastel-scrapbook"
  | "kraft-craft";

export type PaperTemplate =
  | "lined"
  | "dotgrid"
  | "torn-spiral"
  | "kraft"
  | "index-card"
  | "sticky";

export type TransitionType =
  | "pageFlip"
  | "tearOff"
  | "stickyNoteSlap"
  | "crumpleToss"
  | "washiSwipe"
  | "deskPan"
  | "polaroidDrop"
  | "inkBloom"
  | "scribbleWipe";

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
  style?: LineStyle;
  correction?: { wrong: string; right: string };
  doodle?: DoodleKind;
}

export interface SongMeta {
  title: string;
  artist: string;
  handle?: string;
  audioFile: string;
  offsetSec: number;
  theme: ThemeName;
  bpm?: number;
  showPen: boolean;
  enableSfx: boolean;
  debug: boolean;
}

export interface BeatsData {
  bpm: number;
  beats: number[];
  downbeats: number[];
  energy?: { t: number; v: number }[];
}
