import React from "react";
import { interpolate } from "remotion";
import { CamWaypoint, EASINGS_V3, SAFE_CENTER } from "../presets/v3Config";
import { getDreamyFloatSway, getKickPulse, getSnarePulse } from "./beatHelpers";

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

  const isSilky = (a.mode ?? "silky") === "silky";
  const t = interpolate(frame, [a.frame, b.frame], [0, 1], {
    easing: isSilky ? EASINGS_V3.silky : EASINGS_V3.float,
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
  velocitySpeed: number;
}

/**
 * Silky velocity-driven directional motion blur (smooth & dreamy, max 16px, 0px on holds)
 * + gentle musical heartbeat breath on kicks.
 */
export function cameraVelocityBlur(
  frame: number,
  wps: CamWaypoint[]
): CameraFrameState {
  const baseCurr = sampleCamera(frame, wps);
  const basePrev = sampleCamera(Math.max(0, frame - 1), wps);

  const dx = Math.abs(baseCurr.x - basePrev.x);
  const dy = Math.abs(baseCurr.y - basePrev.y);
  const dScale = Math.abs(baseCurr.scale - basePrev.scale);

  const radialSoftBlur = dScale > 0.03 ? Math.min(12, (dScale - 0.03) * 42) : 0;

  const blurX = Math.min(
    16,
    (dx > 6 ? (dx - 6) * 0.16 : 0) + radialSoftBlur
  );
  const blurY = Math.min(
    16,
    (dy > 6 ? (dy - 6) * 0.16 : 0) + radialSoftBlur
  );

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const sway = getDreamyFloatSway(frame);

  const isChorus = frame >= 714;
  const breathGain = isChorus ? 0.034 : 0.02;
  const zoomDamp = baseCurr.scale > 1.7 ? 0.12 : 1.0;

  const scaleWithBreath = baseCurr.scale * (1 + kick.energy * breathGain * zoomDamp);
  const rotZWithSway =
    baseCurr.rotZ +
    snare.energy * snare.signedDirection * (isChorus ? 0.9 : 0.45) +
    sway.rotZ * 0.5;

  return {
    curr: {
      ...baseCurr,
      x: baseCurr.x + sway.x * 0.6,
      y: baseCurr.y + sway.y * 0.6,
      scale: scaleWithBreath,
      rotZ: rotZWithSway,
    },
    blurX: Number(blurX.toFixed(2)),
    blurY: Number(blurY.toFixed(2)),
    velocitySpeed: Math.hypot(dx, dy) + dScale * 180,
  };
}

export interface WorldCameraProps {
  cam: SampledCamera;
  bgLayer: React.ReactNode;
  midLayer: React.ReactNode;
  fgLayer: React.ReactNode;
}

/**
 * Silky-Bouncy 3-Layer WorldCamera:
 * - BG (0.35x parallax): Soft glowing bokeh clouds & giant rounded script/display outlines
 * - Mid (1.0x parallax): Wavy pastel Bezier ribbons, dreamy lyrics, 1:1 rounded photo frames
 * - FG (1.8x parallax + 4.4px DOF blur): Floating pastel 4-point sparkles, tiny hearts, bokeh orbs
 */
export const WorldCamera: React.FC<WorldCameraProps> = ({
  cam,
  bgLayer,
  midLayer,
  fgLayer,
}) => {
  const cx = SAFE_CENTER.x;
  const cy = SAFE_CENTER.y;

  const bgScale = 0.8 + cam.scale * 0.22;
  const bgTransform = [
    `translate3d(${cx}px, ${cy}px, 0px)`,
    `rotateX(${(cam.rotX * 0.35).toFixed(2)}deg)`,
    `rotateY(${(cam.rotY * 0.35).toFixed(2)}deg)`,
    `rotateZ(${(-cam.rotZ * 0.45).toFixed(2)}deg)`,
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

  const fgScale = 0.54 + cam.scale * 0.48;
  const fgTransform = [
    `translate3d(${cx}px, ${cy}px, 0px)`,
    `rotateZ(${(-cam.rotZ * 1.18).toFixed(2)}deg)`,
    `scale(${fgScale.toFixed(4)})`,
    `translate3d(${(-cam.x * 1.8).toFixed(2)}px, ${(-cam.y * 1.8).toFixed(2)}px, 0px)`,
  ].join(" ");

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective: 980,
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
          filter: "blur(4.4px)",
          pointerEvents: "none",
        }}
      >
        {fgLayer}
      </div>
    </div>
  );
};
