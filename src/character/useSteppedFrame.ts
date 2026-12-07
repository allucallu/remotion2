import { useCurrentFrame, useVideoConfig } from "remotion";
import { CHARACTER_ANIMATION_FPS } from "../config";

/**
 * Quantizes a composition frame to a lower frame-by-frame rate (default 8 fps)
 * using the formula: Math.floor(frame / (fps / targetFps)) * (fps / targetFps).
 */
export const quantizeFrame = (
  frame: number,
  fps: number,
  targetFps: number = CHARACTER_ANIMATION_FPS,
): number => {
  const safeTarget = Math.max(1, targetFps);
  const step = fps / safeTarget;
  return Math.floor(frame / step) * step;
};

/**
 * Returns the current composition frame quantized to 8 fps (or custom targetFps)
 * for an authentic hand-drawn 2D frame-by-frame motion feel.
 */
export const useSteppedFrame = (
  targetFps: number = CHARACTER_ANIMATION_FPS,
  frameOverride?: number,
): number => {
  const currentFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = frameOverride ?? currentFrame;
  return quantizeFrame(frame, fps, targetFps);
};
