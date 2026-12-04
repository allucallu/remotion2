import type { ColorwayId } from "./types";

export const THEME = {
  darkBg: "#222326",
  darkBg2: "#2c2d31",
  lightBg: "#f6f6f4",
  slateBg: "#6f7f9e",
  uiBlueStart: "#1f8bff",
  uiBlueEnd: "#0a6cff",
  folderBlueStart: "#5bb0ff",
  folderBlueEnd: "#1f74e8",
  folderPillBg: "#e6f0ff",
  coral: "#d9694f",
  posterBlue: "#5b86f0",
  extrudeFront: "#ffe36a",
  extrudeSideLight: "#f0b400",
  extrudeSideDark: "#b87a00",
  accentTeal: "#3fb7c6",
  textOnDark: "#ffffff",
  textOnDarkMuted: "rgba(255, 255, 255, 0.56)",
  textOnLight: "#16171a",
  textOnLightMuted: "#6c707a",
  bubbleIncoming: "#3a3b3f",
  chipBorder: "#e3ded6",
  flash: "#ffffff",
  markBlack: "#0e0e0e",
  markRed: "#e0302a",
  musicAccent: "#1ed760",
} as const;

export interface ColorwaySpec {
  id: ColorwayId;
  bg: string;
  extrudeFront: string;
  extrudeSideLight: string;
  extrudeSideDark: string;
  extrudeStroke: string;
  cardBg: string;
  cardText: string;
  cardMuted: string;
  accentBg: string;
  accentText: string;
  sparkleColor: string;
}

/**
 * PRD-REV2 Part B Colorways (A/B/C), alternated per moment so two consecutive
 * PosterCard / ExtrudeStack / KineticType moments never share the same colorway.
 */
export const COLORWAYS: Record<ColorwayId, ColorwaySpec> = {
  A: {
    id: "A",
    bg: "#6f7f9e",
    extrudeFront: "#ffe36a",
    extrudeSideLight: "#f0b400",
    extrudeSideDark: "#b87a00",
    extrudeStroke: "#fff6c9",
    cardBg: "#ffffff",
    cardText: "#16171a",
    cardMuted: "#6c707a",
    accentBg: THEME.posterBlue,
    accentText: "#ffffff",
    sparkleColor: "#fff4b8",
  },
  B: {
    id: "B",
    bg: "#e9e4d8",
    extrudeFront: "#e0302a",
    extrudeSideLight: "#b4201b",
    extrudeSideDark: "#7a1410",
    extrudeStroke: "#ff9b96",
    cardBg: "#141518",
    cardText: "#e9e4d8",
    cardMuted: "rgba(233, 228, 216, 0.65)",
    accentBg: THEME.posterBlue,
    accentText: "#ffffff",
    sparkleColor: "#e0302a",
  },
  C: {
    id: "C",
    bg: "#0f1a2b",
    extrudeFront: "#4fd8ff",
    extrudeSideLight: "#28a2c7",
    extrudeSideDark: "#1a6f8c",
    extrudeStroke: "#b8f1ff",
    cardBg: "#ffffff",
    cardText: "#0f1a2b",
    cardMuted: "#5b677a",
    accentBg: THEME.posterBlue,
    accentText: "#ffffff",
    sparkleColor: "#8ce8ff",
  },
};
