import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  CAMERA_WAYPOINTS,
  getWorldTheme,
  VIDEO_CONFIG,
} from "./presets/mvConfig";
import { getImpactShake, getPeakRgbBurst } from "./rig/beatHelpers";
import { cameraVelocityBlur, WorldCamera } from "./rig/WorldCamera";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import {
  WorldBgLayer,
  WorldFgLayer,
  WorldInkSpine,
} from "./scenes/WorldBackdrop";
import { StationsIntro } from "./scenes/StationsIntro";
import { StationsChorusA } from "./scenes/StationsChorusA";
import { StationsClimax } from "./scenes/StationsClimax";

/**
 * SiTipekuMV — Archetype C (3D UI-to-Polaroid Preset) on Continuous World Canvas
 * - Zero permanent viewport HUD / zero centered slide-deck layout
 * - 3D Music Player UI -> Cobalt Iris Zoom-Through -> 5 Individually Face-Cropped 1:1 3D Polaroids
 * - 12 World-Space Stations driven by 29 WorldCamera waypoints + velocity directional motion blur
 */
export const SiTipekuMV: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = getWorldTheme(frame);
  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );
  const rgbBurst = getPeakRgbBurst(frame, velocitySpeed);
  const shake = getImpactShake(frame);

  const tileShakeTransform = `translate3d(${(shake.x * 1.1).toFixed(2)}px, ${(shake.y * 1.1).toFixed(2)}px, 0px) rotate(${(shake.rotZ * 1.1).toFixed(2)}deg)`;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      {/* Audio lives strictly outside PostProcess so transient RGB split never duplicates audio */}
      <Audio src={staticFile(VIDEO_CONFIG.audioSrc)} />

      <PostProcess
        frame={frame}
        blurX={blurX}
        blurY={blurY}
        rgbBurst={rgbBurst}
        themeMode={theme.mode}
      >
        {/* Mirrored 3x3 MotionTile tactile floor preventing black edge void during shake/whip */}
        <MotionTile
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          transform={tileShakeTransform}
          clipViewport
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: theme.bg,
            }}
          />
        </MotionTile>

        <WorldCamera
          cam={cam}
          bgLayer={<WorldBgLayer frame={frame} cam={cam} theme={theme} />}
          midLayer={
            <>
              <WorldInkSpine frame={frame} cam={cam} theme={theme} />
              <StationsIntro frame={frame} cam={cam} />
              <StationsChorusA frame={frame} cam={cam} />
              <StationsClimax frame={frame} cam={cam} />
            </>
          }
          fgLayer={<WorldFgLayer frame={frame} cam={cam} theme={theme} />}
        />
      </PostProcess>
    </AbsoluteFill>
  );
};
