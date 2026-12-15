import React from "react";
import { interpolate } from "remotion";
import { CamWaypoint, EASINGS, SAFE_CENTER } from "../presets/mvConfig";

export interface SampledCamera {
  frame: number;
  x: number;
  y: number;
  scale: number;
  rotZ: number;
  rotX: number;
  rotY: number;
}

export function sampleCamera(frame: number, wps: CamWaypoint[]): SampledCamera {
  if (frame <= wps[0].frame) {
    const first = wps[0];
    return {
      frame,
      x: first.x,
      y: first.y,
      scale: first.scale,
      rotZ: first.rotZ,
      rotX: first.rotX ?? 0,
      rotY: first.rotY ?? 0,
    };
  }
  const last = wps[wps.length - 1];
  if (frame >= last.frame) {
    return {
      frame,
      x: last.x,
      y: last.y,
      scale: last.scale,
      rotZ: last.rotZ,
      rotX: last.rotX ?? 0,
      rotY: last.rotY ?? 0,
    };
  }

  let i = 0;
  while (i < wps.length - 2 && frame > wps[i + 1].frame) i++;
  const a = wps[i];
  const b = wps[i + 1];

  const isSilkyTransition = (a.mode ?? "silky") === "silky";
  const t = interpolate(frame, [a.frame, b.frame], [0, 1], {
    easing: isSilkyTransition ? EASINGS.silky : EASINGS.dolly,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const lerp = (u: number, v: number) => u + (v - u) * t;
  return {
    frame,
    x: lerp(a.x, b.x),
    y: lerp(a.y, b.y),
    scale: lerp(a.scale, b.scale),
    rotZ: lerp(a.rotZ, b.rotZ),
    rotX: lerp(a.rotX ?? 0, b.rotX ?? 0),
    rotY: lerp(a.rotY ?? 0, b.rotY ?? 0),
  };
}

export interface CameraFrameState {
  curr: SampledCamera;
  blurX: number;
  blurY: number;
}

/**
 * Silky Semi-3D Camera Velocity Blur:
 * - ZERO beat-punch recoil, ZERO jitter/JJ shake!
 * - Ultra-subtle directional motion blur (capped at 9px) strictly during smooth pans
 *   between shots, completely 0px during lyric & photo reads.
 */
export function cameraVelocityBlur(
  frame: number,
  wps: CamWaypoint[]
): CameraFrameState {
  const curr = sampleCamera(frame, wps);
  const prev = sampleCamera(Math.max(0, frame - 1), wps);

  const dx = Math.abs(curr.x - prev.x);
  const dy = Math.abs(curr.y - prev.y);

  const blurX = dx > 12 ? Math.min(9, (dx - 12) * 0.11) : 0;
  const blurY = dy > 12 ? Math.min(9, (dy - 12) * 0.11) : 0;

  return {
    curr,
    blurX: Number(blurX.toFixed(2)),
    blurY: Number(blurY.toFixed(2)),
  };
}

export interface WorldCameraProps {
  cam: SampledCamera;
  bgLayer: React.ReactNode;
  midLayer: React.ReactNode;
  fgLayer: React.ReactNode;
}

/**
 * Silky Semi-3D Flowing Stage (perspective: 1000px):
 * - BG (0.35x gentle architectural parallax)
 * - Mid (1.0x preserve-3d shots, photos, typography)
 * - FG (1.45x calm soft-focus light accents with DOF blur)
 */
export const WorldCamera: React.FC<WorldCameraProps> = ({
  cam,
  bgLayer,
  midLayer,
  fgLayer,
}) => {
  const cx = SAFE_CENTER.x;
  const cy = SAFE_CENTER.y;

  const bgScale = 0.82 + cam.scale * 0.18;
  const bgTransform = [
    `translate3d(${cx}px, ${cy}px, 0px)`,
    `rotateX(${(cam.rotX * 0.25).toFixed(2)}deg)`,
    `rotateY(${(cam.rotY * 0.25).toFixed(2)}deg)`,
    `rotateZ(${(-cam.rotZ * 0.35).toFixed(2)}deg)`,
    `scale(${bgScale.toFixed(4)})`,
    `translate3d(${(-cam.x * 0.35).toFixed(2)}px, ${(-cam.y * 0.35).toFixed(2)}px, 0px)`,
  ].join(" ");

  const midTransform = [
    `translate3d(${cx}px, ${cy}px, 0px)`,
    `rotateX(${cam.rotX.toFixed(2)}deg)`,
    `rotateY(${cam.rotY.toFixed(2)}deg)`,
    `rotateZ(${(-cam.rotZ).toFixed(2)}deg)`,
    `scale(${cam.scale.toFixed(4)})`,
    `translate3d(${(-cam.x).toFixed(2)}px, ${(-cam.y).toFixed(2)}px, 0px)`,
  ].join(" ");

  const fgScale = 0.68 + cam.scale * 0.32;
  const fgTransform = [
    `translate3d(${cx}px, ${cy}px, 0px)`,
    `rotateZ(${(-cam.rotZ * 1.1).toFixed(2)}deg)`,
    `scale(${fgScale.toFixed(4)})`,
    `translate3d(${(-cam.x * 1.45).toFixed(2)}px, ${(-cam.y * 1.45).toFixed(2)}px, 0px)`,
  ].join(" ");

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective: 1000,
        perspectiveOrigin: `${cx}px ${cy}px`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          transformOrigin: "0px 0px",
          transform: bgTransform,
          pointerEvents: "none",
        }}
      >
        {bgLayer}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          transformOrigin: "0px 0px",
          transformStyle: "preserve-3d",
          transform: midTransform,
        }}
      >
        {midLayer}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          transformOrigin: "0px 0px",
          transform: fgTransform,
          filter: "blur(5px)",
          pointerEvents: "none",
        }}
      >
        {fgLayer}
      </div>
    </div>
  );
};
