import { Easing } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

const inter = loadInter("normal", {
  weights: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const playfairRegular = loadPlayfair("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin"],
});

const playfairItalic = loadPlayfair("italic", {
  weights: ["400", "600", "700"],
  subsets: ["latin"],
});

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const BPM = 96;
export const FRAMES_PER_BEAT = (FPS * 60) / BPM; // 18.75 frames

export const EMOTIONAL_WORDS = new Set([
  "you",
  "always",
  "break",
  "broken",
  "delicate",
  "real",
]);

export const isEmotionalWord = (raw: string): boolean => {
  const clean = raw.toLowerCase().replace(/[^a-z']/g, "");
  return EMOTIONAL_WORDS.has(clean);
};

export const theme = {
  colors: {
    obsidian: "#070608",
    obsidianSurface: "#110D11",
    wineAmbient: "#2A0D14",
    wineDeep: "#1A070C",
    ivory: "#F4EFEA",
    ivoryMuted: "rgba(244, 239, 234, 0.62)",
    ivoryDim: "rgba(244, 239, 234, 0.28)",
    crimson: "#E63946",
    crimsonGlow: "rgba(230, 57, 70, 0.55)",
    crimsonSoft: "rgba(230, 57, 70, 0.22)",
    // Light flash-invert mode (high WCAG contrast >= 4.5:1)
    invertBg: "#F2EDE7",
    invertInk: "#0A0A0A",
    invertAccent: "#B81D29",
    // Glassmorphism surfaces
    glassFill: "rgba(20, 14, 18, 0.72)",
    glassBorder: "rgba(244, 239, 234, 0.14)",
    glassHighlight: "rgba(244, 239, 234, 0.06)",
  },
  fonts: {
    sans: inter.fontFamily,
    serif: `${playfairItalic.fontFamily}, ${playfairRegular.fontFamily}, Georgia, serif`,
  },
  spring: {
    camera: { damping: 13, stiffness: 170, mass: 1 },
    smooth: { damping: 18, stiffness: 110, mass: 1 },
    snappy: { damping: 14, stiffness: 220, mass: 0.85 },
    tracking: { damping: 16, stiffness: 130, mass: 1 },
    impact: { damping: 11, stiffness: 260, mass: 0.7 },
  },
  ease: {
    premium: Easing.bezier(0.22, 1, 0.36, 1),
    whipIn: Easing.bezier(0.76, 0, 0.24, 1),
    whipOut: Easing.bezier(0.16, 1, 0.3, 1),
    exitFast: Easing.bezier(0.55, 0, 1, 0.45),
    slowInOut: Easing.bezier(0.42, 0, 0.58, 1),
    zoomPunch: Easing.bezier(0.68, 0, 0.18, 1),
  },
  safeArea: {
    top: 170,
    bottom: 360,
    left: 96,
    right: 116,
  },
} as const;
