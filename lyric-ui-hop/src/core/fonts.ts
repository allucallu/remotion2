import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadArchivoBlack } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadSpaceMono } from "@remotion/google-fonts/SpaceMono";

const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});
const anton = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const archivo = loadArchivoBlack("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const spaceMono = loadSpaceMono("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

export const FONTS = {
  ui: inter.fontFamily,
  poster: anton.fontFamily,
  posterAlt: archivo.fontFamily,
  mono: spaceMono.fontFamily,
} as const;
