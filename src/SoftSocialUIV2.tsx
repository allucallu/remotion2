import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CAMERA_WAYPOINTS,
  EASINGS,
  PALETTE,
  SAFE_CENTER,
  VIDEO_CONFIG,
  getOSAtmosphere,
} from "./presets/mvConfig";
import { WorldCamera, cameraVelocityBlur } from "./rig/WorldCamera";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import { getDropRecoilShake, getMicroRgbBurst } from "./rig/beatHelpers";
import { SocialBgLayer, SocialFgLayer } from "./scenes/SocialWorldLayers";
import { Station1And2UI } from "./scenes/Station1And2UI";
import { Station3FeedUI } from "./scenes/Station3FeedUI";

/**
 * SoftSocialUIV2 — "Soft 3D Social Media UI Mograph"
 * - 1080x1920 Portrait 9:16, 60fps, 2188 frames (36.467s @ 109.96 BPM)
 * - Soft Pastel OS & Frosted Glass palette (Cloud Lavender, Milky Sky, Warm Blush Cream,
 *   Frosted White Glass, Soft Periwinkle, Soft Peach-Pink, Soft Slate Navy ink)
 * - 3 Soft UI Fonts: Plus Jakarta Sans, Nunito ExtraBold, Fraunces Soft Italic
 * - Opening Circular Iris Mask Reveal -> Stasiun 1 (3D Search Bar) -> Stasiun 2 (3D Orbiting Chat Thread)
 *   -> Z-Axis Zoom-Through 3.25x -> Stasiun 3 (3D Social Feed & Live Comment Cascade)
 * - All 8 photos in strict 1:1 dead-center face crops wrapped in 3x3 Mirrored MotionTile
 */
export const SoftSocialUIV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );
  const atmo = getOSAtmosphere(frame);
  const rgbBurst = getMicroRgbBurst(frame, velocitySpeed);
  const shake = getDropRecoilShake(frame);

  // Opening Circular Iris Mask Reveal (frames 0..38) over soft Milky Sky exterior (zero black edgeVoid!)
  const isIrisOpen = frame < 39;
  const irisRadiusPx = interpolate(frame, [0, 38], [140, 1380], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });
  const irisRingOpacity = interpolate(frame, [0, 8, 32, 38], [0.95, 0.95, 0.65, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Living Pastel OS Gradient Mesh Floor wrapped in 3x3 Mirrored MotionTile
  const g1x = 26 + Math.sin(frame * 0.015) * 14;
  const g1y = 22 + Math.cos(frame * 0.013) * 12;
  const g2x = 76 + Math.cos(frame * 0.014) * 14;
  const g2y = 76 + Math.sin(frame * 0.016) * 12;

  const bgTileTransform = `translate3d(${(shake.x * 0.45).toFixed(1)}px, ${(shake.y * 0.45).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.35).toFixed(2)}deg)`;

  const mainStage = (
    <PostProcess
      frame={frame}
      blurX={blurX}
      blurY={blurY}
      rgbBurst={rgbBurst}
    >
      {/* Living Pastel OS Frosted Mesh Floor inside 3x3 Mirrored MotionTile */}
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
              backgroundColor: atmo.baseBg,
              backgroundImage: [
                `radial-gradient(circle at ${g1x.toFixed(1)}% ${g1y.toFixed(1)}%, ${atmo.glowA} 0%, transparent 58%)`,
                `radial-gradient(circle at ${g2x.toFixed(1)}% ${g2y.toFixed(1)}%, ${atmo.glowB} 0%, transparent 60%)`,
              ].join(", "),
            }}
          />
        </MotionTile>
      </AbsoluteFill>

      {/* 3D Perspective WorldCamera (BG 0.35x DOF / Mid 1.0x preserve-3d / FG 1.8x DOF) */}
      <WorldCamera
        cam={cam}
        bgLayer={<SocialBgLayer frame={frame} cam={cam} atmo={atmo} />}
        midLayer={
          <>
            <Station1And2UI frame={frame} cam={cam} />
            <Station3FeedUI frame={frame} cam={cam} />
          </>
        }
        fgLayer={<SocialFgLayer frame={frame} cam={cam} atmo={atmo} />}
      />
    </PostProcess>
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isIrisOpen ? PALETTE.milkySky : atmo.baseBg,
        overflow: "hidden",
      }}
    >
      {/* Audio Track mounted cleanly OUTSIDE PostProcess */}
      <Audio src={staticFile(VIDEO_CONFIG.audioSrc)} />

      {/* Outer Soft Pastel OS Backdrop strictly visible around Opening Iris (f0..f38) */}
      {isIrisOpen && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${SAFE_CENTER.x}px ${SAFE_CENTER.y}px, ${PALETTE.softPeriwinkle} 0%, ${PALETTE.milkySky} 68%)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Main Stage — clipped cleanly by exact pixel Circular Iris Mask during f0..f38 */}
      <AbsoluteFill
        style={{
          clipPath: isIrisOpen
            ? `circle(${irisRadiusPx.toFixed(1)}px at ${SAFE_CENTER.x}px ${SAFE_CENTER.y}px)`
            : undefined,
        }}
      >
        {mainStage}
      </AbsoluteFill>

      {/* Frosted Specular White Aperture Ring riding the Opening Iris Mask edge */}
      {isIrisOpen && (
        <div
          style={{
            position: "absolute",
            left: SAFE_CENTER.x - irisRadiusPx,
            top: SAFE_CENTER.y - irisRadiusPx,
            width: irisRadiusPx * 2,
            height: irisRadiusPx * 2,
            borderRadius: "50%",
            border: "5px solid rgba(255, 255, 255, 0.95)",
            boxShadow:
              "0 0 38px rgba(82, 116, 226, 0.28), inset 0 0 24px rgba(255, 255, 255, 0.6)",
            opacity: irisRingOpacity,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
