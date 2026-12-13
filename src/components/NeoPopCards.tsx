import React from "react";
import { Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import {
  EASINGS,
  PALETTE,
  PhotoSlot,
  WorldStation,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { MotionTile } from "../rig/MotionTile";
import {
  getDropRecoilShake,
  getKickPulse,
  getSnarePulse,
} from "../rig/beatHelpers";

export const StationAnchor: React.FC<{
  station: WorldStation;
  cam: SampledCamera;
  children: React.ReactNode;
}> = ({ station, cam, children }) => {
  if (
    Math.abs(station.x - cam.x) > 2600 ||
    Math.abs(station.y - cam.y) > 2800
  ) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: station.x,
        top: station.y,
        transform: `translate(-50%, -50%) rotate(${station.angleDeg}deg)`,
        transformOrigin: "50% 50%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {children}
    </div>
  );
};

/**
 * Crisp Neo-Pop 4-Point Star Sticker with bouncy spring entrance.
 */
export const NeoPopStar4: React.FC<{
  size?: number;
  fill?: string;
  frame: number;
  startFrame: number;
  style?: React.CSSProperties;
}> = ({
  size = 44,
  fill = PALETTE.buttercream,
  frame,
  startFrame,
  style,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.72, stiffness: 240, damping: 13 },
  });
  const rot = Math.sin(frame * 0.08 + startFrame) * 14;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={{
        transform: `scale(${pop.toFixed(4)}) rotate(${rot.toFixed(1)}deg)`,
        filter: "drop-shadow(3px 4px 0px rgba(30, 39, 73, 0.85))",
        pointerEvents: "none",
        ...style,
      }}
      aria-hidden="true"
    >
      <path
        d="M32 3 C34 22 42 30 61 32 C42 34 34 42 32 61 C30 42 22 34 3 32 C22 30 30 22 32 3 Z"
        fill={fill}
        stroke={PALETTE.indigoSlate}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export interface StickerPhotoCardProps {
  slot: PhotoSlot;
  frame: number;
  startFrame: number;
  photoSize?: number;
  tiltZ?: number;
  outerBorderColor?: string;
  starColor?: string;
  spin3D?: boolean;       // Act 1 signature: 3D rotateY card-spin (-95deg -> 0deg)
  extraScale?: number;    // Act 2 signature: velocity beat-punch recoil (1.0 -> 1.16)
  showStars?: boolean;
}

/**
 * Soft Pastel Double-Border Sticker Card 1:1 (Zero captions inside frame!):
 * - Strict 1:1 square container (aspectRatio: '1 / 1', objectFit: 'cover')
 * - Wrapped inside 3x3 Mirrored MotionTile so beat-drop recoil/rotation never leaks black edges
 * - Individual dead-center face focalPoint + cropZoom + offsetX/Y
 * - Supports Act 1 3D rotateY card-spin AND Act 2 1.0->1.16 beat-punch recoil
 */
export const StickerPhotoCard: React.FC<StickerPhotoCardProps> = ({
  slot,
  frame,
  startFrame,
  photoSize = 430,
  tiltZ = 0,
  outerBorderColor = PALETTE.periwinkleSky,
  starColor = PALETTE.buttercream,
  spin3D = false,
  extraScale = 1,
  showStars = true,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < -1) return null;

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const shake = getDropRecoilShake(frame);

  const pop = spring({
    frame: Math.max(0, local),
    fps,
    config: { mass: 0.72, stiffness: 240, damping: 14 },
  });

  const enterScale = interpolate(pop, [0, 1], [0.68, 1]);
  const opacity = interpolate(local, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Act 1 3D rotateY card-spin entrance (-95deg -> 0deg)
  const spinY = spin3D
    ? interpolate(local, [0, 16], [-95, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.punchIn,
      })
    : 0;

  const liveRotY =
    spinY + Math.sin(local * 0.038) * 3.8 + snare.energy * snare.signedDirection * 1.1;
  const liveRotX = Math.cos(local * 0.032) * 2.4;

  const ox = slot.offsetX ?? 0;
  const oy = slot.offsetY ?? 0;
  const innerZoom = slot.cropZoom * (1 + kick.energy * 0.014);
  const innerTileTransform = `translate3d(${(shake.x * 0.25).toFixed(1)}px, ${(shake.y * 0.25).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.35).toFixed(2)}deg)`;

  return (
    <div
      style={{
        position: "relative",
        padding: 10,
        borderRadius: 26,
        backgroundColor: outerBorderColor,
        border: `3.5px solid ${PALETTE.indigoSlate}`,
        boxShadow: `9px 11px 0px ${PALETTE.indigoSlate}, 0 22px 46px rgba(30, 39, 73, 0.16)`,
        opacity,
        transform: `perspective(920px) rotateX(${liveRotX.toFixed(2)}deg) rotateY(${liveRotY.toFixed(2)}deg) rotateZ(${tiltZ.toFixed(2)}deg) scale(${(enterScale * extraScale).toFixed(4)})`,
        transformOrigin: "50% 50%",
      }}
    >
      {/* Inner crisp milk-white sticker border */}
      <div
        style={{
          padding: 8,
          borderRadius: 20,
          backgroundColor: PALETTE.pureWhite,
          border: `2.5px solid ${PALETTE.indigoSlate}`,
        }}
      >
        {/* STRICT 1:1 SQUARE PHOTO CONTAINER WITH 3x3 MIRRORED MOTION TILE */}
        <div
          style={{
            width: photoSize,
            height: photoSize,
            aspectRatio: "1 / 1",
            overflow: "hidden",
            borderRadius: 15,
            position: "relative",
            backgroundColor: PALETTE.cloudMilk,
          }}
        >
          <MotionTile
            width={photoSize}
            height={photoSize}
            transform={innerTileTransform}
            clipViewport
          >
            <Img
              src={staticFile(slot.src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: slot.focalPoint,
                transform: `translate3d(${ox}%, ${oy}%, 0px) scale(${innerZoom.toFixed(4)})`,
                transformOrigin: "50% 50%",
                display: "block",
              }}
            />
          </MotionTile>

          {/* Subtle neo-pop sky glass specular sheen */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(130deg, rgba(255,255,255,0.28) 0%, transparent 38%, rgba(207,226,255,0.12) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {showStars && (
        <>
          <NeoPopStar4
            frame={frame}
            startFrame={startFrame + 5}
            size={Math.round(photoSize * 0.115)}
            fill={starColor}
            style={{ position: "absolute", right: -22, top: -22 }}
          />
          <NeoPopStar4
            frame={frame}
            startFrame={startFrame + 10}
            size={Math.round(photoSize * 0.085)}
            fill={PALETTE.coralRose}
            style={{ position: "absolute", left: -18, bottom: -18 }}
          />
        </>
      )}
    </div>
  );
};
