import { loadFont as loadBaloo2 } from "@remotion/google-fonts/Baloo2";
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";

const fredoka = loadFredoka("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

const baloo = loadBaloo2("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

export const FONTS = {
  display: fredoka.fontFamily,
  chunky: baloo.fontFamily,
} as const;

/**
 * Archetype C Sweet Pastel Pop Palette (strictly per prompt — pink, peach, lavender, cream, white;
 * purple #7C5CFF or outlined white text; NO yellow except tiny sparkle accent)
 */
export const COLORS = {
  pink: "#F7A1B4",
  pinkSoft: "#FCD4DE",
  peach: "#F7B8A0",
  peachSoft: "#FDE2D4",
  lavender: "#C896FC",
  lavenderSoft: "#EFE2FB",
  cream: "#FDEBDD",
  white: "#FFFFFF",
  purple: "#7C5CFF",
  purpleShadow: "#A878F0",
  ink: "#1B1B1B",
  backingGray: "#7A7485",
  tinyAccentGold: "#FFE694", // tiny sparkle accent only
  lipRed: "#E84B6E",
} as const;

export type BgThemeKey = "pink" | "peach" | "lavender" | "cream" | "white";

export const BG_THEMES: Record<
  BgThemeKey,
  { bg: string; grid: string; accent: string }
> = {
  pink: {
    bg: "radial-gradient(circle at 50% 42%, #FFF5F8 0%, #FCD4DE 48%, #F7A1B4 100%)",
    grid: "rgba(247, 161, 180, 0.34)",
    accent: COLORS.purple,
  },
  peach: {
    bg: "radial-gradient(circle at 50% 45%, #FFF8F2 0%, #FDE2D4 48%, #F7B8A0 100%)",
    grid: "rgba(247, 184, 160, 0.36)",
    accent: COLORS.purple,
  },
  lavender: {
    bg: "radial-gradient(circle at 50% 45%, #FFFFFF 0%, #EFE2FB 48%, #C896FC 100%)",
    grid: "rgba(124, 92, 255, 0.18)",
    accent: COLORS.pink,
  },
  cream: {
    bg: "radial-gradient(circle at 50% 45%, #FFFFFF 0%, #FDEBDD 64%, #F7B8A0 100%)",
    grid: "rgba(200, 150, 252, 0.24)",
    accent: COLORS.purple,
  },
  white: {
    bg: "radial-gradient(circle at 50% 45%, #FFFFFF 0%, #FBF7FF 70%, #EFE2FB 100%)",
    grid: "rgba(124, 92, 255, 0.14)",
    accent: COLORS.pink,
  },
};
