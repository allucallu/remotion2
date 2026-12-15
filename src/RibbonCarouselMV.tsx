import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  CircularIrisReveal,
  DiagonalThreeRibbonSweep,
  LetterZoomThroughMask,
  SceneCardFlip180,
  WarmPeachRadialBloomWipe,
} from "./components/GraphicTransitions";
import { PALETTE, VIDEO_CONFIG } from "./presets/mvConfig";
import { PostProcess } from "./rig/PostProcess";
import {
  Babak1RibbonPiercing,
  Babak2Semi3DPhoto,
  BabakOpening,
} from "./scenes/BabakOpeningAnd12";
import {
  Babak3KineticMarquee,
  Babak4SplitColorBeats,
  Babak5CurvedCarousel,
} from "./scenes/Babak345";

/**
 * RibbonCarouselMV — 6 Dense Editorial Babak + 5 Real Graphic Non-Slide Transitions:
 * - Opening (f0..f228) -> [T1: Circular Iris Expansion Wipe f196..f228] -> Babak 1 (f196..f584)
 * - Babak 1 -> [T2: Diagonal 3-Ribbon Sweep f564..f604] -> Babak 2 (f584..f1020)
 * - Babak 2 -> [T3: 3D 180-deg Scene Card Flip f1000..f1040] -> Babak 3 (f1020..f1436)
 * - Babak 3 -> [T4: Typography Letter Zoom-Through 1.0->14x f1414..f1452] -> Babak 4 (f1436..f1918)
 * - Babak 4 -> [T5: Soft Warm-Peach Radial Bloom Wipe f1898..f1940] -> Babak 5 Curved 3D Carousel (f1918..f2403)
 */
export const RibbonCarouselMV: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.milkIvory }}>
      {/* Audio strictly mounted once outside PostProcess */}
      <Audio src={staticFile(VIDEO_CONFIG.audioPath)} />

      <PostProcess frame={frame}>
        {/* SECTION A: Opening -> [Transition 1: Circular Iris Expansion] -> Babak 1 */}
        {frame < 584 && (
          <AbsoluteFill>
            {frame <= 228 && <BabakOpening frame={frame} />}
            <CircularIrisReveal frame={frame} startFrame={196} endFrame={228}>
              <Babak1RibbonPiercing frame={frame} />
            </CircularIrisReveal>
          </AbsoluteFill>
        )}

        {/* SECTION B: Babak 2 -> [Transition 3: 3D 180-deg Scene Card Flip] -> Babak 3 */}
        {frame >= 584 && frame < 1436 && (
          <SceneCardFlip180
            frame={frame}
            flipStart={1000}
            flipEnd={1040}
            frontScene={<Babak2Semi3DPhoto frame={frame} />}
            backScene={<Babak3KineticMarquee frame={frame} />}
          />
        )}

        {/* SECTION C: Babak 4 (Split-Color Kinetic Beats) */}
        {frame >= 1436 && frame < 1918 && (
          <Babak4SplitColorBeats frame={frame} />
        )}

        {/* SECTION D: Babak 5 (3D Curved Photo Carousel Finale) */}
        {frame >= 1918 && <Babak5CurvedCarousel frame={frame} />}

        {/* TRANSITION 2 OVERLAY: Diagonal 3-Ribbon Sweep (-22deg, 3f stagger) at ~09:50 */}
        <DiagonalThreeRibbonSweep frame={frame} startFrame={564} endFrame={604} />

        {/* TRANSITION 4 OVERLAY: Letter Zoom-Through Ink Flood Bridge at ~24:00 */}
        <LetterZoomThroughMask
          frame={frame}
          startFrame={1414}
          peakFrame={1436}
          endFrame={1454}
        />

        {/* TRANSITION 5 OVERLAY: Soft Warm-Peach Radial Bloom Wipe at ~32:00 */}
        <WarmPeachRadialBloomWipe
          frame={frame}
          startFrame={1898}
          peakFrame={1918}
          endFrame={1940}
        />
      </PostProcess>
    </AbsoluteFill>
  );
};
