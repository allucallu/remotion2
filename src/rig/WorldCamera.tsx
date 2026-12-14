import React from "react";
import { interpolate } from "remotion";
import { CamWaypoint, EASINGS, SAFE_CENTER } from "../presets/mvConfig";
import {
  getKickPulse,
  getSnarePulse,
  getVelocityDropPunch,
  getVelocityShake,
} from "./beatHelpers";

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

  const isWhip = (a.mode ?? "whip") === "whip";
  const t = interpolate(frame, [a.frame, b.frame], [0, 1], {
    easing: isWhip ? EASINGS.whip : EASINGS.drift,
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
 * Computes real per-frame Alight Motion directional motion blur (up to 26px)
 * from linear pan velocity, Z-zoom speed, and 3D orbit angular speed,
 * plus 132.51 BPM Beat-Punch Recoil (1.0 -> 1.20 in Acts 1-2, 1.0 -> 1.22 in Act 3).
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
  const dRot = Math.abs(baseCurr.rotZ - basePrev.rotZ) + Math.abs(baseCurr.rotY - basePrev.rotY) * 0.6;

  const radialZoomBlur = dScale > 0.03 ? Math.min(22, (dScale - 0.03) * 58) : 0;
  const rotBlur = dRot > 1.8 ? Math.min(10, (dRot - 1.8) * 1.4) : 0;

  const blurX = Math.min(
    26,
    (dx > 4 ? (dx - 4) * 0.28 : 0) + radialZoomBlur + rotBlur * 0.5
  );
  const blurY = Math.min(
    26,
    (dy > 4 ? (dy - 4) * 0.28 : 0) + radialZoomBlur + rotBlur * 0.5
  );

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const shake = getVelocityShake(frame);
  const isAct3 = frame >= 1916;

  // Dampen extra kick bounce during 4.2x zoom-throughs so portal remains crisp
  const zoomDamp = baseCurr.scale > 1.75 ? 0.12 : 1.0;

  // Acts 1-2: lively kick recoil up to ~1.12x on stage (+ extra on hero cards for 1.20x total feel)
  // Act 3: full Velocity Drop punch handled inside showcase + subtle camera pulse
  const act12KickPunch = isAct3 ? 1 : 1 + kick.energy * 0.085 * zoomDamp;
  const act3CamPunch = isAct3
    ? 1 + (getVelocityDropPunch(frame) - 1) * 0.34 * zoomDamp
    : 1;

  const scaleWithBeat = baseCurr.scale * act12KickPunch * act3CamPunch;
  const rotZWithBeat =
    baseCurr.rotZ +
    snare.energy * snare.signedDirection * (isAct3 ? 2.4 : 1.35) +
    shake.rotZ;

  return {
    curr: {
      ...baseCurr,
      x: baseCurr.x + shake.x,
      y: baseCurr.y + shake.y,
      scale: scaleWithBeat,
      rotZ: rotZWithBeat,
    },
    blurX: Number(blurX.toFixed(2)),
    blurY: Number(blurY.toFixed(2)),
    velocitySpeed: Math.hypot(dx, dy) + dScale * 240,
  };
}

export interface WorldCameraProps {
  cam: SampledCamera;
  bgLayer: React.ReactNode;
  midLayer: React.ReactNode;
  fgLayer: React.ReactNode;
}

/**
 * True 3-Layer Depth Sandwich 3D Stage (perspective: 850px):
 * - BG (0.35x parallax, Z-depth plane)
 * - Mid (1.0x parallax, preserve-3d hero objects, CDs, acrylic cards, lyrics)
 * - FG (1.8x parallax, optical DOF blur 5px floating glass bokeh & light prisms)
 */
export const WorldCamera: React.FC<WorldCameraProps> = ({
  cam,
  bgLayer,
  midLayer,
  fgLayer,
}) => {
  const cx = SAFE_CENTER.x;
  const cy = SAFE_CENTER.y;

  const bgScale = 0.78 + cam.scale * 0.24;
  const bgTransform = [
    `translate3d(${cx}px, ${cy}px, 0px)`,
    `rotateX(${(cam.rotX * 0.32).toFixed(2)}deg)`,
    `rotateY(${(cam.rotY * 0.32).toFixed(2)}deg)`,
    `rotateZ(${(-cam.rotZ * 0.4).toFixed(2)}deg)`,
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

  const fgScale = 0.56 + cam.scale * 0.46;
  const fgTransform = [
    `translate3d(${cx}px, ${cy}px, 0px)`,
    `rotateZ(${(-cam.rotZ * 1.15).toFixed(2)}deg)`,
    `scale(${fgScale.toFixed(4)})`,
    `translate3d(${(-cam.x * 1.8).toFixed(2)}px, ${(-cam.y * 1.8).toFixed(2)}px, 0px)`,
  ].join(" ");

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective: 850,
        perspectiveOrigin: `${cx}px ${cy}px`,
        overflow: "hidden",
      }}
    >
      {/* LAYER 1: BG Parallax (0.35x) */}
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

      {/* LAYER 2: MID 3D Hero Stage (1.0x, preserve-3d) */}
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

      {/* LAYER 3: FG Parallax (1.8x + real optical DOF blur) */}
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
