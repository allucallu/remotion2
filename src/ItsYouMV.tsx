import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  CLIP_DURATION_FRAMES,
  CLIP_END_FRAME,
  CLIP_START_FRAME,
  songSecToClipFrame,
} from "./data/lyrics";
import { AudioReactiveProvider } from "./engine/AudioReactiveContext";
import { PostProcessLayer } from "./engine/PostProcessLayer";
import { FlashInvertOverlay, type FlashWindow } from "./engine/Transitions";
import { Scene01And02Lockscreen } from "./scenes/Scene01LockscreenIntro";
import { Scene03MacroChat } from "./scenes/Scene03MacroChat";
import { Scene04DreamcoreHero } from "./scenes/Scene04DreamcoreHero";
import { Scene05SpatialParallax } from "./scenes/Scene05SpatialParallax";
import { Scene06PreChorusBreak } from "./scenes/Scene06PreChorusBreak";
import { Scene07DelicateMacro } from "./scenes/Scene07DelicateMacro";
import { Scene08Verse2Confession } from "./scenes/Scene08Verse2Confession";
import { Scene09ChorusPlayerClimax } from "./scenes/Scene09ChorusPlayerClimax";
import { theme } from "./theme";

/**
 * Exact clip frames (relative to 00:05 start) where 4-frame Chromatic Aberration
 * (RGB Split 3–6px) fires on transitions and emotional word impacts.
 */
const RGB_IMPACT_FRAMES: number[] = [
  songSecToClipFrame(13.34) + 1, // 251: "always" (Scene 2 Notification)
  songSecToClipFrame(15.0), // 300: Zoom-Through peak (Scene 2 -> 3)
  songSecToClipFrame(20.12), // 454: "you" (Scene 3 Macro Chat)
  songSecToClipFrame(20.8), // 474: Whip-Pan Left peak (Scene 3 -> 4)
  songSecToClipFrame(23.42), // 553: "always" + Flash-Invert (Scene 4)
  songSecToClipFrame(23.72), // 562: "you" climax (Scene 4)
  songSecToClipFrame(30.38), // 761: "you" Zoom-Through peak (Scene 5 -> 6)
  songSecToClipFrame(32.52), // 826: "break" (Scene 6 Pre-Chorus)
  songSecToClipFrame(34.74), // 892: "tear" (Scene 6 Pre-Chorus)
  songSecToClipFrame(40.08), // 1052: "broken" (Scene 6 Pre-Chorus)
  songSecToClipFrame(42.22), // 1117: "break" (Scene 7)
  songSecToClipFrame(47.54), // 1276: "break" (Scene 7)
  songSecToClipFrame(50.06), // 1352: "broken" (Scene 7)
  songSecToClipFrame(52.58), // 1427: "broken" (Scene 8 Verse 2)
  songSecToClipFrame(61.12), // 1684: "real" strikethrough (Scene 8 Verse 2)
  songSecToClipFrame(70.1), // 1953: "you" before Zoom-Through (Scene 8)
  songSecToClipFrame(73.42), // 2053: "ALWAYS" Whip-Pan Drop 1 (Scene 9)
  songSecToClipFrame(73.76), // 2063: "YOU" Whip-Pan Drop 1 (Scene 9)
  songSecToClipFrame(83.36), // 2351: "ALWAYS" Whip-Pan Drop 2 + Invert (Scene 9)
  songSecToClipFrame(83.8), // 2364: "YOU" Whip-Pan Drop 2 (Scene 9)
];

/**
 * Brief transition flash pulses on Zoom-Through portals & hard pre-delicate cut.
 * Dedicated contrast-safe warm off-white (#F2EDE7 / #0A0A0A) polarity inversions
 * are rendered natively inside Scenes 4, 7 ("I am delicate"), and 9 (Drop 2).
 */
const FLASH_WINDOWS: FlashWindow[] = [
  { startFrame: 301, durationFrames: 3, mode: "soft-warm" }, // Scene 2 -> 3 Zoom-Through
  { startFrame: 769, durationFrames: 3, mode: "soft-warm" }, // Scene 5 -> 6 Zoom-Through
  { startFrame: 1089, durationFrames: 2, mode: "hard-invert" }, // Scene 6 -> 7 hard cut
  { startFrame: 1981, durationFrames: 3, mode: "soft-warm" }, // Scene 8 -> 9 Chorus portal
];

const ItsYouMVStage: React.FC = () => {
  const frame = useCurrentFrame();

  // Notify PostProcessLayer when scene renders in native Warm Off-White Light-Invert mode
  const isLightMode =
    (frame >= 553 && frame < 555) || // Scene 4 "always" 2f invert
    (frame >= 1170 && frame < 1237) || // Scene 7 "I am delicate" soft warm invert
    (frame >= 2351 && frame < 2353); // Scene 9 Drop 2 "ALWAYS" 2f invert

  const bloomIntensity =
    frame >= 1980 ? 1.3 : frame >= 768 && frame < 1396 ? 1.2 : 0.95;

  return (
    <PostProcessLayer
      rgbImpactFrames={RGB_IMPACT_FRAMES}
      bloomIntensity={bloomIntensity}
      isLightMode={isLightMode}
    >
      {/* Scene 3 sits beneath Scene 2's final 4 zoom-through frames (300–304) */}
      <Sequence from={300} durationInFrames={178} name="Scene03-Macro3DChat">
        <Scene03MacroChat />
      </Sequence>

      {/* Scenes 1 & 2 Continuous Shot: 00:05–00:15.14 Lockscreen -> Notification Zoom-Through */}
      <Sequence
        durationInFrames={304}
        name="Scene01-02-Lockscreen-ZoomThrough"
      >
        <Scene01And02Lockscreen />
      </Sequence>

      {/* Scene 4: 00:20.94–00:25.20 Dark Dreamcore 3D Hero + 2f Flash-Invert */}
      <Sequence from={478} durationInFrames={128} name="Scene04-DreamcoreHero">
        <Scene04DreamcoreHero />
      </Sequence>

      {/* Scene 6 sits beneath Scene 5's final 4 zoom-through frames (768–772) */}
      <Sequence
        from={768}
        durationInFrames={322}
        name="Scene06-PreChorusBreak"
      >
        <Scene06PreChorusBreak />
      </Sequence>

      {/* Scene 5: 00:25.20–00:30.74 Spatial 3D Floating Parallax */}
      <Sequence
        from={606}
        durationInFrames={166}
        name="Scene05-SpatialParallax"
      >
        <Scene05SpatialParallax />
      </Sequence>

      {/* Scene 7: 00:41.34–00:51.54 "I am delicate" Soft Flash-Invert + Micro-Boil */}
      <Sequence from={1090} durationInFrames={306} name="Scene07-DelicateMacro">
        <Scene07DelicateMacro />
      </Sequence>

      {/* Scene 9 sits beneath Scene 8's final 4 zoom-through frames (1980–1984) */}
      <Sequence
        from={1980}
        durationInFrames={570}
        name="Scene09-ChorusPlayerClimax"
      >
        <Scene09ChorusPlayerClimax />
      </Sequence>

      {/* Scene 8: 00:51.54–01:11.12 Verse 2 Macro 3D Confession Thread */}
      <Sequence
        from={1396}
        durationInFrames={588}
        name="Scene08-Verse2Confession"
      >
        <Scene08Verse2Confession />
      </Sequence>

      {/* Transition Flash Pulses */}
      <FlashInvertOverlay windows={FLASH_WINDOWS} />
    </PostProcessLayer>
  );
};

export const ItsYouMV: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.obsidian }}>
      {/* Audio trimmed cleanly to 00:05.00 – 01:30.00 with smooth 0.5s fade-in/out */}
      <Audio
        src={staticFile("musik.mp3")}
        startFrom={CLIP_START_FRAME}
        endAt={CLIP_END_FRAME}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, 15], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const fadeOut = interpolate(
            f,
            [CLIP_DURATION_FRAMES - 22, CLIP_DURATION_FRAMES],
            [1, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          return Math.min(fadeIn, fadeOut);
        }}
      />
      <AudioReactiveProvider
        audioSrc="musik.mp3"
        startFromFrame={CLIP_START_FRAME}
      >
        <ItsYouMVStage />
      </AudioReactiveProvider>
    </AbsoluteFill>
  );
};
