import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  getActTheme,
  VIDEO_CONFIG,
} from "./presets/mvConfig";
import { getImpactShake, getPeakImpactBurst } from "./rig/beatHelpers";
import { CameraRig, evaluateCamera } from "./rig/CameraRig";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import {
  EditorialBgLayer,
  EditorialFgLayer,
  EditorialSafeChrome,
  TransitionStreakOverlay,
} from "./components/EditorialBackdrop";
import { Act0Intro } from "./scenes/Act0Intro";
import { Act1ChorusDrop } from "./scenes/Act1ChorusDrop";
import { Act2ChorusMarquee } from "./scenes/Act2ChorusMarquee";
import { Act3BillionaireFlip } from "./scenes/Act3BillionaireFlip";
import { Act4ClimaxAnthem } from "./scenes/Act4ClimaxAnthem";
import { Act5Outro } from "./scenes/Act5Outro";

export const SomebodyToYouMV: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = getActTheme(frame);
  const cameraPose = evaluateCamera(frame);
  const rgbBurst = getPeakImpactBurst(frame);
  const shake = getImpactShake(frame);

  // MotionTile transform applied to the textured background surface during shake & tilt
  const bgTileTransform = `translate3d(${(shake.x * 1.15).toFixed(2)}px, ${(shake.y * 1.15).toFixed(2)}px, 0px) rotate(${(shake.rotate * 1.25).toFixed(2)}deg)`;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      {/* Audio sits OUTSIDE PostProcess so transient RGB-split layer never duplicates audio */}
      <Audio src={staticFile(VIDEO_CONFIG.audioSrc)} />

      <PostProcess
        frame={frame}
        blurX={cameraPose.blurX}
        blurY={cameraPose.blurY}
        rgbBurst={rgbBurst}
        themeMode={theme.mode}
      >
        {/* Full-bleed solid theme floor behind CameraRig guaranteeing zero black edges */}
        <AbsoluteFill style={{ backgroundColor: theme.bg }} />

        <CameraRig
          pose={cameraPose}
          bgLayer={
            <MotionTile
              width={VIDEO_CONFIG.width}
              height={VIDEO_CONFIG.height}
              transform={bgTileTransform}
            >
              <EditorialBgLayer frame={frame} theme={theme} />
            </MotionTile>
          }
          midLayer={
            <AbsoluteFill>
              <Act0Intro frame={frame} />
              <Act1ChorusDrop frame={frame} />
              <Act2ChorusMarquee frame={frame} />
              <Act3BillionaireFlip frame={frame} />
              <Act4ClimaxAnthem frame={frame} />
              <Act5Outro frame={frame} />
            </AbsoluteFill>
          }
          fgLayer={<EditorialFgLayer frame={frame} theme={theme} />}
        />

        {/* Directional Whip-Pan Speed Ribbons on Mid-Transition Frames */}
        <TransitionStreakOverlay frame={frame} />

        {/* Pinned Editorial Safe-Zone Metadata Chrome */}
        <EditorialSafeChrome frame={frame} theme={theme} />
      </PostProcess>
    </AbsoluteFill>
  );
};
