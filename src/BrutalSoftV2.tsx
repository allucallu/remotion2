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
  CAMERA_WAYPOINTS_V2,
  EASINGS,
  PALETTE_V2,
  SAFE_CENTER,
  VIDEO_CONFIG_V2,
  getV2Theme,
} from "./presets/v2Config";
import { WorldCamera, cameraVelocityBlur } from "./rig/WorldCamera";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import { getDropRecoilShake, getMicroRgbBurst } from "./rig/beatHelpers";
import {
  PastelBarWipeOverlay,
  V2BgLayer,
  V2FgLayer,
} from "./scenes/V2WorldLayers";
import { V2VerseStations } from "./scenes/V2VerseStations";
import { V2DropStations } from "./scenes/V2DropStations";

/**
 * BrutalSoftV2 — "Soft Frosted Glass + Minimalist Kinetic Punch" (Archetype B/C/E Blend)
 * - 1080x1920 Portrait 9:16, 60fps, 1520 frames (25.339s)
 * - Opens via Circular Iris Mask Reveal (clip-path: circle()) onto a 3D Frosted Glass Card
 * - Hard pastel color-block flips (Oat Cream / Frosted Sage / Soft Apricot / Deep Slate / Periwinkle Mist)
 * - Vertical & Diagonal Pastel Bar Wipes, 3D rotateY Orbit-Flips, Track Matte Clipped-Photo Text,
 *   Dual-Band Kinetic Marquee, 3D Perspective Floor Echo, and Velocity 1:1 Drop Showcase
 * - Zero permanent HUD, 100% deterministic Remotion motion, MotionTile 3x3 mirrored edges
 */
export const BrutalSoftV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS_V2
  );
  const theme = getV2Theme(frame);
  const rgbBurst = getMicroRgbBurst(frame, velocitySpeed);
  const shake = getDropRecoilShake(frame);

  // Subtle backdrop transform wrapped in 3x3 mirrored MotionTile so edges never leak
  const bgTileTransform = `translate3d(${(shake.x * 0.45).toFixed(1)}px, ${(shake.y * 0.45).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.35).toFixed(2)}deg)`;

  // Opening Circular Iris Mask Reveal (frames 0..38) over soft Frosted Sage exterior (never black!)
  const isIrisOpen = frame < 39;
  const irisRadiusPx = interpolate(frame, [0, 38], [130, 1380], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });
  const irisRingOpacity = interpolate(frame, [0, 6, 32, 38], [0.95, 0.95, 0.7, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Crisp soft pastel gradient tint behind each color-block floor (keeps surfaces tactile, never flat)
  const floorGradient =
    theme.mode === "slate"
      ? `radial-gradient(circle at 50% 44%, #2B3140 0%, ${PALETTE_V2.slate} 74%)`
      : `radial-gradient(circle at 30% 24%, rgba(255,255,255,0.62) 0%, ${theme.bg} 66%)`;

  const mainStage = (
    <PostProcess
      frame={frame}
      blurX={blurX}
      blurY={blurY}
      rgbBurst={rgbBurst}
      themeMode={theme.mode}
    >
      {/* Solid Dynamic Color-Block Floor inside 3x3 Mirrored MotionTile */}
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
              backgroundImage: floorGradient,
            }}
          />
        </MotionTile>
      </AbsoluteFill>

      {/* WorldCamera Waypoint Engine (BG 0.35x / Mid 1.0x / FG 1.8x DOF) */}
      <WorldCamera
        cam={cam}
        bgLayer={<V2BgLayer frame={frame} cam={cam} theme={theme} />}
        midLayer={
          <>
            <V2VerseStations frame={frame} cam={cam} />
            <V2DropStations frame={frame} cam={cam} />
          </>
        }
        fgLayer={<V2FgLayer frame={frame} cam={cam} theme={theme} />}
      />

      {/* Staggered 3-Strip Vertical & Diagonal Pastel Bar Wipe Transitions */}
      <PastelBarWipeOverlay frame={frame} />
    </PostProcess>
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isIrisOpen ? PALETTE_V2.sage : theme.bg,
        overflow: "hidden",
      }}
    >
      {/* Audio Track mounted OUTSIDE PostProcess so audio never double-renders during RGB bursts */}
      <Audio src={staticFile(VIDEO_CONFIG_V2.audioSrc)} />

      {/* Outer Frosted Sage Architectural Backdrop visible strictly around Opening Iris (f0..f38) */}
      {isIrisOpen && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${SAFE_CENTER.x}px ${SAFE_CENTER.y}px, ${PALETTE_V2.periwinkle} 0%, ${PALETTE_V2.sage} 68%)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Main Stage — clipped by exact pixel Circular Iris Mask during f0..f38 */}
      <AbsoluteFill
        style={{
          clipPath: isIrisOpen
            ? `circle(${irisRadiusPx.toFixed(1)}px at ${SAFE_CENTER.x}px ${SAFE_CENTER.y}px)`
            : undefined,
        }}
      >
        {mainStage}
      </AbsoluteFill>

      {/* Crisp Frosted Specular Rim Ring riding the Opening Iris Mask edge */}
      {isIrisOpen && (
        <div
          style={{
            position: "absolute",
            left: SAFE_CENTER.x - irisRadiusPx,
            top: SAFE_CENTER.y - irisRadiusPx,
            width: irisRadiusPx * 2,
            height: irisRadiusPx * 2,
            borderRadius: "50%",
            border: "5px solid rgba(255, 255, 255, 0.94)",
            boxShadow:
              "0 0 36px rgba(58, 102, 85, 0.25), inset 0 0 24px rgba(255, 255, 255, 0.55)",
            opacity: irisRingOpacity,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
