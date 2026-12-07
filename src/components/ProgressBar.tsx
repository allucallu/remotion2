import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, PLAYER_LAYOUT, TIME_FONT_FAMILY } from "../config";

export interface ProgressBarProps {
  /** Override current frame (defaults to useCurrentFrame()) */
  frame?: number;
  /** Override total duration in frames (defaults to composition durationInFrames) */
  durationInFrames?: number;
  /** Override fps (defaults to composition fps) */
  fps?: number;
}

export const formatPlaybackTime = (
  totalSeconds: number,
  isNegative = false,
): string => {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  const prefix = isNegative ? "-" : "";
  return `${prefix}${minutes}:${String(seconds).padStart(2, "0")}`;
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  frame: frameOverride,
  durationInFrames: durationOverride,
  fps: fpsOverride,
}) => {
  const currentFrame = useCurrentFrame();
  const config = useVideoConfig();

  const frame = frameOverride ?? currentFrame;
  const durationInFrames = Math.max(1, durationOverride ?? config.durationInFrames);
  const fps = Math.max(1, fpsOverride ?? config.fps);

  // Exact deterministic progress ratio: frame / durationInFrames
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const totalSeconds = Math.round(durationInFrames / fps);
  const elapsedSeconds = Math.min(totalSeconds, Math.max(0, Math.floor(frame / fps)));
  const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Clean outlined pill progress track */}
      <div
        style={{
          width: "100%",
          height: 18,
          borderRadius: 9,
          border: `${PLAYER_LAYOUT.strokeWidth - 0.5}px solid ${COLORS.ink}`,
          backgroundColor: COLORS.frameBg,
          overflow: "hidden",
          boxSizing: "border-box",
          position: "relative",
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            backgroundColor: COLORS.trackFill,
          }}
        />
      </div>

      {/* Elapsed (left) and remaining (right) timestamps */}
      <div
        style={{
          marginTop: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: TIME_FONT_FAMILY,
          fontSize: 30,
          fontWeight: 500,
          letterSpacing: "0.02em",
          color: COLORS.ink,
          fontVariantNumeric: "tabular-nums",
          lineHeight: 1,
        }}
      >
        <span>{formatPlaybackTime(elapsedSeconds, false)}</span>
        <span>{formatPlaybackTime(remainingSeconds, true)}</span>
      </div>
    </div>
  );
};
