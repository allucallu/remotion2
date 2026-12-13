import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CAMERA_WAYPOINTS,
  VIDEO_CONFIG,
  getNeoPopTheme,
} from "./presets/mvConfig";
import { WorldCamera, cameraVelocityBlur } from "./rig/WorldCamera";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import { getDropRecoilShake, getMicroRgbBurst } from "./rig/beatHelpers";
import {
  NeoPopBgLayer,
  NeoPopFgLayer,
  NeoPopMidDecor,
} from "./scenes/WorldLayers";
import { Act1Stations } from "./scenes/Act1Stations";
import { Act2Stations } from "./scenes/Act2Stations";

/**
 * NeoPopSkyMintMV — "Brutal Soft — Neo-Pop Sky & Mint Kinetic"
 * - 1080x1920 Portrait 9:16, 60fps, 2188 frames (36.467s @ 109.96 BPM)
 * - 4 Brand-New Fonts: Bricolage Grotesque 800, Syne 800, Satisfy, DM Mono 500
 * - Cool-Soft + Warm Pop Palette: Cloud Milk White, Soft Mint-Ice, Periwinkle Sky,
 *   Soft Buttercream, Soft Coral-Rose, Deep Indigo-Slate ink (zero #000000)
 * - 5 Word-by-Word Beat-Synced Typography Mechanics across 2 Acts
 * - 1:1 Face-Centered Sticker Photo Cards wrapped in 3x3 Mirrored MotionTile
 */
export const NeoPopSkyMintMV: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );
  const theme = getNeoPopTheme(frame);
  const rgbBurst = getMicroRgbBurst(frame, velocitySpeed);
  const shake = getDropRecoilShake(frame);

  const bgTileTransform = `translate3d(${(shake.x * 0.45).toFixed(1)}px, ${(shake.y * 0.45).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.35).toFixed(2)}deg)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        overflow: "hidden",
      }}
    >
      {/* Audio Track mounted OUTSIDE PostProcess so audio never doubles on RGB bursts */}
      <Audio src={staticFile(VIDEO_CONFIG.audioSrc)} />

      <PostProcess
        frame={frame}
        blurX={blurX}
        blurY={blurY}
        rgbBurst={rgbBurst}
      >
        {/* Solid Neo-Pop Color-Block Floor inside 3x3 Mirrored MotionTile */}
        <AbsoluteFill>
          <MotionTile
            width={width}
            height={height}
            transform={bgTileTransform}
            clipViewport
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: theme.bg,
                backgroundImage: `radial-gradient(circle at 28% 22%, rgba(255,255,255,0.62) 0%, ${theme.bg} 68%)`,
              }}
            />
          </MotionTile>
        </AbsoluteFill>

        {/* WorldCamera Waypoint Engine (BG 0.35x / Mid 1.0x / FG 1.8x DOF) */}
        <WorldCamera
          cam={cam}
          bgLayer={<NeoPopBgLayer frame={frame} cam={cam} theme={theme} />}
          midLayer={
            <>
              <NeoPopMidDecor frame={frame} cam={cam} theme={theme} />
              <Act1Stations frame={frame} cam={cam} />
              <Act2Stations frame={frame} cam={cam} />
            </>
          }
          fgLayer={<NeoPopFgLayer frame={frame} cam={cam} theme={theme} />}
        />
      </PostProcess>
    </AbsoluteFill>
  );
};
