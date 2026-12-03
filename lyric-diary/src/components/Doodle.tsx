import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { evolvePath } from "@remotion/paths";
import { E } from "../core/easing";
import type { DoodleKind } from "../core/types";

interface DoodleProps {
  kind: DoodleKind;
  x: number;
  y: number;
  size?: number;
  color: string;
  startFrame: number;
  durationFrames?: number;
  rotationDeg?: number;
}

const DOODLE_PATHS: Record<DoodleKind, string> = {
  heart:
    "M 50 82 C 20 62, 10 38, 22 22 C 32 10, 46 18, 50 30 C 54 18, 68 10, 78 22 C 90 38, 80 62, 50 82",
  star:
    "M 50 10 L 61 38 L 90 40 L 67 58 L 75 88 L 50 71 L 25 88 L 33 58 L 10 40 L 39 38 Z",
  note:
    "M 36 74 C 24 76, 20 64, 30 58 C 36 55, 42 58, 42 64 L 42 22 L 76 14 L 76 58 C 66 62, 60 52, 68 46",
  arrow: "M 12 58 Q 48 22, 84 46 M 66 30 L 84 46 L 64 56",
  spiral:
    "M 50 50 C 54 44, 62 48, 58 56 C 52 66, 36 62, 36 48 C 36 30, 62 24, 72 42 C 82 62, 62 84, 38 78",
  sparkle:
    "M 50 8 Q 52 46, 92 50 Q 52 54, 50 92 Q 48 54, 8 50 Q 48 46, 50 8",
  lightning: "M 58 10 L 28 52 L 50 52 L 38 90 L 74 44 L 52 44 Z",
  flower:
    "M 50 34 C 42 12, 58 12, 50 34 C 72 24, 78 44, 56 46 C 76 58, 64 78, 50 58 C 36 78, 24 58, 44 46 C 22 44, 28 24, 50 34",
};

/**
 * PRD 8.6b: Hand-drawn SVG doodles animated via evolvePath.
 */
export const Doodle: React.FC<DoodleProps> = ({
  kind,
  x,
  y,
  size = 64,
  color,
  startFrame,
  durationFrames = 16,
  rotationDeg = 0,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.writing,
  });

  if (p <= 0) return null;

  const d = DOODLE_PATHS[kind];
  const ev = evolvePath(p, d);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `rotate(${rotationDeg}deg)`,
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={ev.strokeDasharray}
        strokeDashoffset={ev.strokeDashoffset}
      />
    </svg>
  );
};

/**
 * Hand-drawn squiggle underline beneath an emphasis word (PRD 8.6b).
 */
export const SquiggleUnderline: React.FC<{
  x: number;
  y: number;
  width: number;
  color: string;
  startFrame: number;
}> = ({ x, y, width, color, startFrame }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.writing,
  });

  if (p <= 0 || width <= 8) return null;

  const waves = Math.max(2, Math.round(width / 28));
  const step = width / waves;
  let d = `M 0 5`;
  for (let i = 0; i < waves; i++) {
    const x1 = i * step + step * 0.5;
    const x2 = (i + 1) * step;
    const cy = i % 2 === 0 ? 1 : 9;
    d += ` Q ${x1.toFixed(1)} ${cy}, ${x2.toFixed(1)} 5`;
  }
  const ev = evolvePath(p, d);

  return (
    <svg
      width={width + 6}
      height={14}
      style={{
        position: "absolute",
        left: x,
        top: y,
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeDasharray={ev.strokeDasharray}
        strokeDashoffset={ev.strokeDashoffset}
      />
    </svg>
  );
};
