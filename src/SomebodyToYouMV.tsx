import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { getWorldTheme, VIDEO_CONFIG } from "./presets/mvConfig";
import { CAMERA_WAYPOINTS } from "./presets/worldMap";
import { getImpactShake, getPeakRgbBurst } from "./rig/beatHelpers";
import { cameraVelocityBlur, WorldCamera } from "./rig/CameraRig";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import {
  WorldBgLayer,
  WorldFgLayer,
  WorldInkSpine,
} from "./scenes/WorldCanvasLayers";
import { StationsPart1 } from "./scenes/StationsPart1";
import { StationsPart2 } from "./scenes/StationsPart2";
import { StationsPart3 } from "./scenes/StationsPart3";

/**
 * SomebodyToYouMV — True World-Space Continuous Paper-Zine Canvas (5800 x 8600 px)
 * - ZERO static viewport HUD, ZERO centered slide-deck boxes
 * - 22 World-Space stations driven by 45+ WorldCamera waypoints (1060-1550px whip-pans & 3.45x-3.6x zoom-throughs)
 * - Velocity-driven directional motion blur + brief peak RGB split + 3x3 mirrored MotionTile safety
 */
export const SomebodyToYouMV: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = getWorldTheme(frame);
  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );
  const rgbBurst = getPeakRgbBurst(frame, velocitySpeed);
  const shake = getImpactShake(frame);

  // Subtle mirrored tile plate transform during high-impact kick shakes
  const tileShakeTransform = `translate3d(${(shake.x * 1.1).toFixed(2)}px, ${(shake.y * 1.1).toFixed(2)}px, 0px) rotate(${(shake.rotZ * 1.1).toFixed(2)}deg)`;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      {/* Audio sits strictly OUTSIDE PostProcess so transient RGB-split never duplicates audio */}
      <Audio src={staticFile(VIDEO_CONFIG.audioSrc)} />

      <PostProcess
        frame={frame}
        blurX={blurX}
        blurY={blurY}
        rgbBurst={rgbBurst}
        themeMode={theme.mode}
      >
        {/* Mirrored 3x3 MotionTile tactile floor guaranteeing zero black edge leaks during extreme shake/whip */}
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

        {/* True 3-Layer World-Space Waypoint Camera */}
        <WorldCamera
          cam={cam}
          bgLayer={<WorldBgLayer frame={frame} cam={cam} theme={theme} />}
          midLayer={
            <>
              <WorldInkSpine frame={frame} cam={cam} theme={theme} />
              <StationsPart1 frame={frame} cam={cam} />
              <StationsPart2 frame={frame} cam={cam} />
              <StationsPart3 frame={frame} cam={cam} />
            </>
          }
          fgLayer={<WorldFgLayer frame={frame} cam={cam} theme={theme} />}
        />
      </PostProcess>
    </AbsoluteFill>
  );
};
