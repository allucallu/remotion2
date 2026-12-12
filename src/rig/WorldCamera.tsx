import React from "react";
import { Easing, interpolate } from "remotion";
import { CamWaypoint, SAFE_CENTER } from "../presets/mvConfig";
import { getDropRecoilShake, getKickPulse, getSnarePulse } from "./beatHelpers";

const WHIP = Easing.bezier(0.85, 0, 0.15, 1);
const DRIFT = Easing.bezier(0.32, 0.04, 0.68, 0.96);

export interface SampledCamera {
  frame: number;
  x: number;
  y: number;
  scale: number;
  rotZ: number;
  rotX: number;
  rotY: number;
}

/**
 * World-Space Waypoint Camera sampler (follows tiktok-mograph-mv SKILL.md blueprint).
 */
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
    easing: isWhip ? WHIP : DRIFT,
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
 * "Brutal Soft" WorldCamera state:
 * - Sharp directional motion blur (up to 26px) bound strictly to whip-pan & zoom-through velocity
 * - Crisp Alight Motion beat-punch recoil (1.0 -> 1.09 on strong chorus kicks) + snappy snare micro-tilt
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
  const dRot = Math.abs(baseCurr.rotZ - basePrev.rotZ);

  const radialZoomBlur = dScale > 0.04 ? Math.min(18, (dScale - 0.04) * 65) : 0;
  const rotBlur = dRot > 1.8 ? Math.min(9, (dRot - 1.8) * 1.4) : 0;

  const blurX = Math.min(
    26,
    (dx > 5 ? (dx - 5) * 0.27 : 0) + radialZoomBlur + rotBlur * 0.45
  );
  const blurY = Math.min(
    26,
    (dy > 5 ? (dy - 5) * 0.27 : 0) + radialZoomBlur + rotBlur * 0.45
  );

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const shake = getDropRecoilShake(frame);

  // Stronger punch post-drop (f714+) for true "Brutal" chorus hit vs cleaner verse build
  const isChorus = frame >= 714;
  const kickGain = isChorus ? 0.085 : 0.045;
  const zoomDamp = baseCurr.scale > 2.0 ? 0.15 : 1.0;

  const scaleWithBeat = baseCurr.scale * (1 + kick.energy * kickGain * zoomDamp);
  const rotZWithBeat =
    baseCurr.rotZ +
    snare.energy * snare.signedDirection * (isChorus ? 2.4 : 1.3) +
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
    velocitySpeed: Math.hypot(dx, dy) + dScale * 220,
  };
}

export interface WorldCameraProps {
  cam: SampledCamera;
  bgLayer: React.ReactNode;
  midLayer: React.ReactNode;
  fgLayer: React.ReactNode;
}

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
    `rotateX(${(cam.rotX * 0.4).toFixed(2)}deg)`,
    `rotateY(${(cam.rotY * 0.4).toFixed(2)}deg)`,
    `rotateZ(${(-cam.rotZ * 0.5).toFixed(2)}deg)`,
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

  const fgScale = 0.52 + cam.scale * 0.52;
  const fgTransform = [
    `translate3d(${cx}px, ${cy}px, 0px)`,
    `rotateZ(${(-cam.rotZ * 1.25).toFixed(2)}deg)`,
    `scale(${fgScale.toFixed(4)})`,
    `translate3d(${(-cam.x * 1.8).toFixed(2)}px, ${(-cam.y * 1.8).toFixed(2)}px, 0px)`,
  ].join(" ");

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective: 950,
        perspectiveOrigin: `${cx}px ${cy}px`,
        overflow: "hidden",
      }}
    >
      {/* Layer BG (0.35x parallax) */}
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

      {/* Layer Mid (1.0x primary World Space) */}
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

      {/* Layer FG (1.8x parallax with dreamy DOF blur 4.2px) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          transformOrigin: "0px 0px",
          transform: fgTransform,
          filter: "blur(4.2px)",
          pointerEvents: "none",
        }}
      >
        {fgLayer}
      </div>
    </div>
  );
};
