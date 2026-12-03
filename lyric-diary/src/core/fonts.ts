import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadReenieBeanie } from "@remotion/google-fonts/ReenieBeanie";
import { loadFont as loadPermanentMarker } from "@remotion/google-fonts/PermanentMarker";
import { loadFont as loadHomemadeApple } from "@remotion/google-fonts/HomemadeApple";
import { loadFont as loadPatrickHand } from "@remotion/google-fonts/PatrickHand";

const caveat = loadCaveat("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});
const reenie = loadReenieBeanie("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const marker = loadPermanentMarker("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const homemade = loadHomemadeApple("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const patrick = loadPatrickHand("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

export const FONT_FAMILIES = {
  main: caveat.fontFamily,
  whisper: reenie.fontFamily,
  shout: marker.fontFamily,
  signature: homemade.fontFamily,
  label: patrick.fontFamily,
} as const;

export async function waitForAllFonts(): Promise<void> {
  await Promise.all([
    caveat.waitUntilDone(),
    reenie.waitUntilDone(),
    marker.waitUntilDone(),
    homemade.waitUntilDone(),
    patrick.waitUntilDone(),
  ]);
}
