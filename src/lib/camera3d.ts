import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, EZ } from "./easing";

export type Camera3DPreset = {
  rotY?: [number, number];
  rotX?: [number, number];
  rotZ?: [number, number];
  translateX?: [number, number];
  translateY?: [number, number];
  translateZ?: [number, number];
  scale?: [number, number];
  /** Gentle organic floating motion amplitude (degrees / px) */
  floatAmp?: number;
  perspective?: number;
};

export type Camera3DValues = {
  frame: number;
  fps: number;
  durationInFrames: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  x: number;
  y: number;
  z: number;
  scale: number;
  perspective: number;
  /** Ready-to-use CSS transform string for the 3D camera container */
  stageTransform: string;
  /** Subtle parallax transform for background layers */
  bgParallaxTransform: string;
  /** Slight forward parallax transform for foreground accents/sparkles */
  fgParallaxTransform: string;
};

/**
 * Silky 3D Camera Rig Hook (replaces harsh beat jedag-jedug zoom-punch):
 * Drives smooth perspective orbit (rotateX/Y/Z), dolly (translateZ/scale),
 * and gentle organic float so photos and typography feel alive in true 3D space.
 */
export function useCamera3D(preset: Camera3DPreset = {}): Camera3DValues {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const {
    rotY = [-8, 8],
    rotX = [5, -4],
    rotZ = [-1.4, 1.4],
    translateX = [-18, 18],
    translateY = [10, -10],
    translateZ = [-20, 45],
    scale = [1.0, 1.05],
    floatAmp = 1.0,
    perspective = 1150,
  } = preset;

  const p = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    ...clamp,
    easing: EZ.inOutCubic,
  });

  // Gentle organic breathing drift (slow, smooth — zero JJ thumping)
  const breathY = Math.sin(t * 1.65) * 6 * floatAmp;
  const breathX = Math.cos(t * 1.25) * 5 * floatAmp;
  const breathRotY = Math.sin(t * 1.35) * 1.8 * floatAmp;
  const breathRotX = Math.cos(t * 1.1) * 1.2 * floatAmp;

  const curRotX = interpolate(p, [0, 1], rotX) + breathRotX;
  const curRotY = interpolate(p, [0, 1], rotY) + breathRotY;
  const curRotZ = interpolate(p, [0, 1], rotZ);
  const curX = interpolate(p, [0, 1], translateX) + breathX;
  const curY = interpolate(p, [0, 1], translateY) + breathY;
  const curZ = interpolate(p, [0, 1], translateZ);
  const curScale = interpolate(p, [0, 1], scale);

  const stageTransform = [
    `perspective(${perspective}px)`,
    `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, ${curZ.toFixed(1)}px)`,
    `rotateX(${curRotX.toFixed(2)}deg)`,
    `rotateY(${curRotY.toFixed(2)}deg)`,
    `rotateZ(${curRotZ.toFixed(2)}deg)`,
    `scale(${curScale.toFixed(4)})`,
  ].join(" ");

  const bgParallaxTransform = [
    `translate3d(${(-curX * 0.45).toFixed(1)}px, ${(-curY * 0.45).toFixed(1)}px, 0px)`,
    `scale(${(1.06 + (curScale - 1) * 0.3).toFixed(4)})`,
  ].join(" ");

  const fgParallaxTransform = [
    `perspective(${perspective}px)`,
    `translate3d(${(curX * 1.45).toFixed(1)}px, ${(curY * 1.45).toFixed(1)}px, ${(curZ * 1.2 + 30).toFixed(1)}px)`,
    `rotateY(${(curRotY * 0.6).toFixed(2)}deg)`,
    `rotateX(${(curRotX * 0.6).toFixed(2)}deg)`,
  ].join(" ");

  return {
    frame,
    fps,
    durationInFrames,
    rotX: curRotX,
    rotY: curRotY,
    rotZ: curRotZ,
    x: curX,
    y: curY,
    z: curZ,
    scale: curScale,
    perspective,
    stageTransform,
    bgParallaxTransform,
    fgParallaxTransform,
  };
}
