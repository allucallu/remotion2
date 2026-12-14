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
  PALETTE,
  VIDEO_CONFIG,
} from "./presets/mvConfig";
import { WorldCamera, cameraVelocityBlur } from "./rig/WorldCamera";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import { getCinemaShake, getMicroRgbBurst } from "./rig/beatHelpers";
import { CinemaBgLayer, CinemaFgLayer } from "./scenes/CinemaWorldLayers";
import { CinemaActs } from "./scenes/CinemaActs";
import {
  ColorInversionPortalOverlay,
  SplitCurtainTransitionOverlay,
  VenetianBlindOverlay,
} from "./components/CinemaTypographyEngines";

/**
 * VelvetCinemaMV — "Soft Brutal — Velvet Cinema Split-Panel & 3D Z-Tunnel"
 * - 1080x1920 Portrait 9:16, 60fps, 2403 frames (40.046s @ 132.51 BPM)
 * - Pure typography & cinema transitions (ZERO photos, ZERO pills, ZERO stars/hearts/Bezier/UI)
 * - Dark Velvet Dusk Cinema palette (#16121C / #221A2C / #F5E6D3 / #E898A8 / #A9B8F8)
 *   inverting explosively at Chorus (~31.9s) to Warm Champagne + Dusty Rose
 * - 2 Editorial-Cinema Fonts: Barlow Condensed Black 900 + Instrument Serif Italic 400
 * - Act 1: Split-Curtain Panel Wipes + Slit-Mask Tracking Compression Snap
 * - Act 2: 6-Layer 3D Z-Tunnel Echoes + 6-Slat Venetian Blind Slices
 * - Act 3: Expanding Center Slit Inversion Portal + Dual Marquee + 1.18x Beat-Punch Recoil
 */
export const VelvetCinemaMV: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );
  const rgbBurst = getMicroRgbBurst(frame, velocitySpeed);
  const shake = getCinemaShake(frame);

  // Hard Color-Inversion at Act 3 Chorus (f1916..f2403)
  const isInvertedChorus = frame >= 1916;
  const isAubergine =
    !isInvertedChorus &&
    ((frame >= 362 && frame < 592) ||
      (frame >= 790 && frame < 1020) ||
      (frame >= 1238 && frame < 1450) ||
      (frame >= 1664 && frame < 1916));

  const floorBg = isInvertedChorus
    ? PALETTE.champagne
    : isAubergine
    ? PALETTE.deepAubergine
    : PALETTE.velvetPlum;

  const floorGrad = isInvertedChorus
    ? `radial-gradient(circle at 50% 42%, #FFF7EC 0%, ${PALETTE.champagne} 58%, ${PALETTE.dustyRose} 100%)`
    : `radial-gradient(circle at 50% 40%, #2C2138 0%, ${floorBg} 72%)`;

  const bgTileTransform = `translate3d(${(shake.x * 0.45).toFixed(1)}px, ${(shake.y * 0.45).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.35).toFixed(2)}deg)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: floorBg,
        overflow: "hidden",
      }}
    >
      {/* Audio Track mounted OUTSIDE PostProcess */}
      <Audio src={staticFile(VIDEO_CONFIG.audioSrc)} />

      <PostProcess
        frame={frame}
        blurX={blurX}
        blurY={blurY}
        rgbBurst={rgbBurst}
        isInvertedChorus={isInvertedChorus}
      >
        {/* Dynamic Velvet / Inverted Champagne Floor inside 3x3 Mirrored MotionTile */}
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
                backgroundColor: floorBg,
                backgroundImage: floorGrad,
              }}
            />
          </MotionTile>
        </AbsoluteFill>

        {/* WorldCamera 3D Stage */}
        <WorldCamera
          cam={cam}
          bgLayer={
            <CinemaBgLayer
              frame={frame}
              cam={cam}
              isInvertedChorus={isInvertedChorus}
            />
          }
          midLayer={<CinemaActs frame={frame} cam={cam} />}
          fgLayer={
            <CinemaFgLayer
              frame={frame}
              cam={cam}
              isInvertedChorus={isInvertedChorus}
            />
          }
        />

        {/* Act 1: 3-Panel Opposing Split-Curtain Transition Wipes */}
        <SplitCurtainTransitionOverlay frame={frame} />

        {/* Act 2: 6-Slat Staggered Venetian Blind Slice Transitions */}
        <VenetianBlindOverlay frame={frame} />

        {/* Act 3: Expanding Center Slit Hard Color-Inversion Portal */}
        <ColorInversionPortalOverlay frame={frame} />
      </PostProcess>
    </AbsoluteFill>
  );
};
