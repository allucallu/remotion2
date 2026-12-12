import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  CAMERA_WAYPOINTS,
  getSoftTheme,
  VIDEO_CONFIG,
} from "./presets/mvConfig";
import { getDropRecoilShake, getMicroRgbBurst } from "./rig/beatHelpers";
import { cameraVelocityBlur, WorldCamera } from "./rig/WorldCamera";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import {
  SoftBezierSpine,
  SoftBgLayer,
  SoftFgLayer,
} from "./scenes/SoftWorldBackdrop";
import { SoftVerseStations } from "./scenes/SoftVerseStations";
import { SoftDropStations } from "./scenes/SoftDropStations";

/**
 * NonaBrutalSoftMV — "Brutal Soft" TikTok Mograph MV
 * - Dreamy luminous pastel bokeh & light leaks + aggressive 2.5D/3D WorldCamera choreography
 * - Zero permanent viewport HUD; 9 World-Space stations driven by 22 waypoints (1240-1480px whip-pans & 3.65x zoom-through)
 * - All 5 photos individually face-centered in 1:1 rounded glowing Polaroids with 3x3 mirrored MotionTile
 */
export const NonaBrutalSoftMV: React.FC = () => {
  const frame = useCurrentFrame();
  const theme = getSoftTheme(frame);
  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );
  const rgbBurst = getMicroRgbBurst(frame, velocitySpeed);
  const shake = getDropRecoilShake(frame);

  const bgTileTransform = `translate3d(${(shake.x * 1.1).toFixed(2)}px, ${(shake.y * 1.1).toFixed(2)}px, 0px) rotate(${(shake.rotZ * 1.1).toFixed(2)}deg)`;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bgBase }}>
      {/* Audio strictly outside PostProcess so micro-RGB burst never duplicates audio */}
      <Audio src={staticFile(VIDEO_CONFIG.audioSrc)} />

      <PostProcess
        frame={frame}
        blurX={blurX}
        blurY={blurY}
        rgbBurst={rgbBurst}
        themeMode={theme.mode}
      >
        {/* Mirrored 3x3 MotionTile luminous pastel gradient base preventing black edge leaks */}
        <MotionTile
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          transform={bgTileTransform}
          clipViewport
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              background: theme.bgGradient,
            }}
          />
        </MotionTile>

        <WorldCamera
          cam={cam}
          bgLayer={<SoftBgLayer frame={frame} cam={cam} theme={theme} />}
          midLayer={
            <>
              <SoftBezierSpine frame={frame} cam={cam} theme={theme} />
              <SoftVerseStations frame={frame} cam={cam} />
              <SoftDropStations frame={frame} cam={cam} />
            </>
          }
          fgLayer={<SoftFgLayer frame={frame} cam={cam} theme={theme} />}
        />
      </PostProcess>
    </AbsoluteFill>
  );
};
