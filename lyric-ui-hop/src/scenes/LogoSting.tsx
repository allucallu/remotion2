import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { E } from "../core/easing";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import type { Moment } from "../core/types";

interface LogoStingProps {
  moment: Moment;
  isOutro?: boolean;
}

/**
 * PRD 8.1: White screen bookend with boiling procedural zigzag mark redrawn every 2 frames,
 * random black/red flicker (25% red), and outro trailing black frames.
 */
export const LogoSting: React.FC<LogoStingProps> = ({
  moment,
  isOutro = false,
}) => {
  const localFrame = useCurrentFrame();
  const stage = useStage();
  const total = Math.max(12, moment.endFrame - moment.startFrame);

  // Outro ends with 12 pure black frames
  if (isOutro && localFrame >= total - 12) {
    return <AbsoluteFill style={{ backgroundColor: "#000000" }} />;
  }

  const entryScale = interpolate(localFrame, [0, 6], [0.6, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.snap,
  });

  const boilStep = Math.floor(localFrame / 2);
  const seedBase = `${moment.id}-mark-${boilStep}`;
  const isRed = random(`${seedBase}-col`) < 0.25;
  const strokeColor = isRed ? THEME.markRed : THEME.markBlack;

  const markSize = Math.round(stage.W * 0.16);
  const pts: string[] = [];
  const strokes = 7;
  for (let i = 0; i <= strokes; i++) {
    const px = 14 + (i / strokes) * 72 + (random(`${seedBase}-x-${i}`) - 0.5) * 16;
    const py =
      (i % 2 === 0 ? 22 : 78) + (random(`${seedBase}-y-${i}`) - 0.5) * 18;
    pts.push(`${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.flash,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 100 100"
        style={{
          transform: `scale(${entryScale.toFixed(3)}) rotate(${((random(`${seedBase}-rot`) - 0.5) * 8).toFixed(1)}deg)`,
        }}
      >
        <path
          d={pts.join(" ")}
          fill="none"
          stroke={strokeColor}
          strokeWidth={8.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </AbsoluteFill>
  );
};

