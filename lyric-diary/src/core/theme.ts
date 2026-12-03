import type { ThemeName } from "./types";

export interface ThemeTokens {
  name: ThemeName;
  deskBase: string;
  deskLight: string;
  deskGrain: string;
  paper: string;
  paperEdge: string;
  paperBack: string;
  ruleLine: string;
  marginLine: string;
  inkBlue: string;
  inkWet: string;
  inkBlack: string;
  inkRed: string;
  pencil: string;
  hlYellow: string;
  hlPink: string;
  hlMint: string;
  shadow: string;
  lampGlow: string;
  lampOpacity: number;
  vignetteAlpha: number;
  washi: readonly [string, string, string, string];
  stickyBg: string;
  stickyAltBg: string;
}

export const THEMES: Record<ThemeName, ThemeTokens> = {
  "cream-journal": {
    name: "cream-journal",
    deskBase: "#5b3f2a",
    deskLight: "#8a6446",
    deskGrain: "#3e2a1b",
    paper: "#f6efe0",
    paperEdge: "#e6dcc4",
    paperBack: "#e9dfc8",
    ruleLine: "rgba(159, 184, 214, 0.55)",
    marginLine: "rgba(224, 122, 122, 0.70)",
    inkBlue: "#1f3a93",
    inkWet: "#10215c",
    inkBlack: "#1c1b1a",
    inkRed: "#c8312b",
    pencil: "rgba(91, 91, 91, 0.80)",
    hlYellow: "#ffe45e",
    hlPink: "#ff9fc6",
    hlMint: "#9ee8c8",
    shadow: "rgba(30, 18, 8, 0.35)",
    lampGlow: "#ffe6b8",
    lampOpacity: 0.22,
    vignetteAlpha: 0.35,
    washi: ["#f4a6a6", "#a6d8f4", "#f4e3a6", "#b8e0b0"],
    stickyBg: "#fff1a8",
    stickyAltBg: "#ffd1dc",
  },
  "midnight-study": {
    name: "midnight-study",
    deskBase: "#14161f",
    deskLight: "#25293b",
    deskGrain: "#0b0d14",
    paper: "#ece4d0",
    paperEdge: "#d5cbb2",
    paperBack: "#ded5be",
    ruleLine: "rgba(130, 152, 184, 0.50)",
    marginLine: "rgba(205, 102, 102, 0.65)",
    inkBlue: "#0f1c4d",
    inkWet: "#070f2e",
    inkBlack: "#16161a",
    inkRed: "#b8292f",
    pencil: "rgba(74, 76, 86, 0.82)",
    hlYellow: "#f5d76e",
    hlPink: "#f497b6",
    hlMint: "#8fd9c0",
    shadow: "rgba(5, 6, 12, 0.55)",
    lampGlow: "#ffcf8a",
    lampOpacity: 0.28,
    vignetteAlpha: 0.46,
    washi: ["#d88c9a", "#8baad0", "#e6c88a", "#92b9a8"],
    stickyBg: "#f5e19c",
    stickyAltBg: "#f2bfd0",
  },
  "pastel-scrapbook": {
    name: "pastel-scrapbook",
    deskBase: "#f3d9e4",
    deskLight: "#fcebf2",
    deskGrain: "#e3becd",
    paper: "#fffaf2",
    paperEdge: "#efe5d8",
    paperBack: "#f3eadc",
    ruleLine: "rgba(180, 165, 215, 0.45)",
    marginLine: "rgba(235, 138, 175, 0.65)",
    inkBlue: "#5a3e85",
    inkWet: "#3c2661",
    inkBlack: "#2a2333",
    inkRed: "#d6456b",
    pencil: "rgba(105, 92, 120, 0.80)",
    hlYellow: "#ffea85",
    hlPink: "#ffb3d1",
    hlMint: "#d9c6ff",
    shadow: "rgba(70, 40, 60, 0.22)",
    lampGlow: "#fff4de",
    lampOpacity: 0.20,
    vignetteAlpha: 0.22,
    washi: ["#ffb8d0", "#c7b8ff", "#ffe5a3", "#b5ead7"],
    stickyBg: "#fff0b8",
    stickyAltBg: "#ffd4e8",
  },
  "kraft-craft": {
    name: "kraft-craft",
    deskBase: "#cdb792",
    deskLight: "#e0ceae",
    deskGrain: "#b09972",
    paper: "#f2e6cf",
    paperEdge: "#dccab0",
    paperBack: "#e2d4b9",
    ruleLine: "rgba(140, 124, 102, 0.45)",
    marginLine: "rgba(196, 76, 68, 0.65)",
    inkBlue: "#2b2b2b",
    inkWet: "#141414",
    inkBlack: "#1e1b18",
    inkRed: "#c0392b",
    pencil: "rgba(84, 78, 70, 0.82)",
    hlYellow: "#f5dc7f",
    hlPink: "#f0a6a6",
    hlMint: "#b5d9be",
    shadow: "rgba(42, 30, 14, 0.32)",
    lampGlow: "#ffe9c2",
    lampOpacity: 0.22,
    vignetteAlpha: 0.30,
    washi: ["#f7f3eb", "#d98276", "#c9b38c", "#a3bfa8"],
    stickyBg: "#f5e6b3",
    stickyAltBg: "#f0cbb8",
  },
};

export function getTheme(name: ThemeName): ThemeTokens {
  return THEMES[name];
}
