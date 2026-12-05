import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { useAudioReactive } from "./AudioReactiveContext";

export interface CameraPose {
  x?: number;
  y?: number;
  z?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
}

export interface CameraRigProps {
  /** Base / starting camera pose */
  from?: CameraPose;
  /** Target pose that springs in from `from` starting at `springDelay` */
  to?: CameraPose;
  /** Direct continuous pose override (added on top of spring pose) for keyframed/tracked motion */
  offset?: CameraPose;
  /** Frame delay before springing from `from` -> `to` */
  springDelay?: number;
  /** Override default camera spring ({ damping: 13, stiffness: 170 }) */
  springConfig?: { damping: number; stiffness: number; mass?: number };
  /** Strength multiplier for sinusoidal handheld micro-drift (0 = off, 1 = subtle cinematic) */
  handheldIntensity?: number;
  /** Strength multiplier for audio bass micro-shake (0 = off, 1 = subtle thump) */
  audioShakeIntensity?: number;
  /** CSS perspective in px (default 1200) */
  perspective?: number;
  children: React.ReactNode;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Global 3D Camera Rig with spring-physics interpolation, deterministic
 * sinusoidal micro-handheld drift, and audio-reactive bass micro-impulse.
 *
 * IMPORTANT: Never apply CSS `filter` directly to this container — Chromium
 * flattens `preserve-3d` when `filter` is set on the perspective/3D ancestor.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  from = {},
  to,
  offset = {},
  springDelay = 0,
  springConfig = theme.spring.camera,
  handheldIntensity = 1,
  audioShakeIntensity = 0.45,
  perspective = 1200,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass, globalFrame } = useAudioReactive();

  const progress = to
    ? spring({
        frame: Math.max(0, frame - springDelay),
        fps,
        config: springConfig,
      })
    : 0;

  const target = to ?? from;

  const baseX = lerp(from.x ?? 0, target.x ?? 0, progress) + (offset.x ?? 0);
  const baseY = lerp(from.y ?? 0, target.y ?? 0, progress) + (offset.y ?? 0);
  const baseZ = lerp(from.z ?? 0, target.z ?? 0, progress) + (offset.z ?? 0);
  const baseRX =
    lerp(from.rotateX ?? 0, target.rotateX ?? 0, progress) +
    (offset.rotateX ?? 0);
  const baseRY =
    lerp(from.rotateY ?? 0, target.rotateY ?? 0, progress) +
    (offset.rotateY ?? 0);
  const baseRZ =
    lerp(from.rotateZ ?? 0, target.rotateZ ?? 0, progress) +
    (offset.rotateZ ?? 0);

  // Deterministic organic dual-sine handheld breathing so frame is never static
  const t = globalFrame / fps;
  const driftX =
    (Math.sin(t * 0.85) * 4.5 + Math.cos(t * 1.43) * 2.1) * handheldIntensity;
  const driftY =
    (Math.cos(t * 0.72) * 5.0 + Math.sin(t * 1.28) * 1.8) * handheldIntensity;
  const driftRX = Math.sin(t * 0.62) * 0.45 * handheldIntensity;
  const driftRY = Math.cos(t * 0.54) * 0.55 * handheldIntensity;
  const driftRZ = Math.sin(t * 0.48 + 0.9) * 0.35 * handheldIntensity;

  // Subtle bass-reactive camera micro-impulse (kept restrained for readability)
  const bassGate = Math.max(0, bass - 0.32);
  const shakeX =
    Math.sin(globalFrame * 2.7) * bassGate * 5.5 * audioShakeIntensity;
  const shakeY =
    Math.cos(globalFrame * 3.1) * bassGate * 4.5 * audioShakeIntensity;
  const shakeZ = bassGate * 14 * audioShakeIntensity;

  const finalX = baseX + driftX + shakeX;
  const finalY = baseY + driftY + shakeY;
  const finalZ = baseZ + shakeZ;
  const finalRX = baseRX + driftRX;
  const finalRY = baseRY + driftRY;
  const finalRZ = baseRZ + driftRZ;

  return (
    <AbsoluteFill
      style={{
        perspective: `${perspective}px`,
        perspectiveOrigin: "50% 50%",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transformOrigin: "50% 50%",
          transform: `translate3d(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px, ${finalZ.toFixed(2)}px) rotateX(${finalRX.toFixed(3)}deg) rotateY(${finalRY.toFixed(3)}deg) rotateZ(${finalRZ.toFixed(3)}deg)`,
          willChange: "transform",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export type ParallaxDepth = "background" | "midground" | "foreground";

export interface ParallaxLayerProps {
  depth?: ParallaxDepth;
  /** Explicit Z-offset in px (overrides depth preset: background=-300, midground=0, foreground=+140) */
  z?: number;
  /** Auto-compensate perspective scale so layer stays properly framed (default true for background) */
  compensateScale?: boolean;
  perspective?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const DEPTH_Z_MAP: Record<ParallaxDepth, number> = {
  background: -300,
  midground: 0,
  foreground: 140,
};

/**
 * 3D Parallax Depth Layer inside CameraRig:
 * - background: translateZ(-300px)
 * - midground:  translateZ(0px) — main hero focus plane
 * - foreground: translateZ(+140px) — floating dust / foreground depth elements
 */
export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  depth = "midground",
  z,
  compensateScale,
  perspective = 1200,
  style,
  children,
}) => {
  const zPos = z ?? DEPTH_Z_MAP[depth];
  const shouldCompensate = compensateScale ?? depth === "background";
  const scaleFactor = shouldCompensate
    ? Math.max(0.5, (perspective - zPos) / perspective)
    : 1;

  return (
    <AbsoluteFill
      style={{
        transformStyle: "preserve-3d",
        transform: `translateZ(${zPos}px) scale(${scaleFactor.toFixed(4)})`,
        pointerEvents: "none",
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
