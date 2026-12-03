import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { evolvePath } from "@remotion/paths";
import { E } from "../core/easing";
import { FONT_FAMILIES } from "../core/fonts";
import type { WordLayout } from "../core/layout";
import type { ThemeTokens } from "../core/theme";

interface ScribbleOutProps {
  word: WordLayout;
  rightText: string;
  startFrame: number;
  theme: ThemeTokens;
}

/**
 * PRD 8.6: 3 zigzag scribble strokes over a word via evolvePath, then red correction text above-right.
 */
export const ScribbleOut: React.FC<ScribbleOutProps> = ({
  word,
  rightText,
  startFrame,
  theme,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;

  const w = word.w + 14;
  const h = word.h * 0.7;

  const paths = [
    `M 0 ${h * 0.45} L ${w * 0.35} ${h * 0.2} L ${w * 0.7} ${h * 0.7} L ${w} ${h * 0.35}`,
    `M ${w * 0.04} ${h * 0.65} L ${w * 0.45} ${h * 0.3} L ${w * 0.8} ${h * 0.8} L ${w * 0.98} ${h * 0.45}`,
    `M 0 ${h * 0.55} Q ${w * 0.5} ${h * 0.35}, ${w} ${h * 0.52}`,
  ];

  const corrP = interpolate(frame, [startFrame + 20, startFrame + 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.writing,
  });

  return (
    <div
      style={{
        position: "absolute",
        left: word.x - 6,
        top: word.baselineY - word.h * 0.72,
        pointerEvents: "none",
      }}
    >
      <svg width={w + 4} height={h + 8} style={{ overflow: "visible" }}>
        {paths.map((d, i) => {
          const p = interpolate(
            frame,
            [startFrame + i * 8, startFrame + i * 8 + 6],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E.snap }
          );
          if (p <= 0) return null;
          const ev = evolvePath(p, d);
          return (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={theme.inkBlue}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray={ev.strokeDasharray}
              strokeDashoffset={ev.strokeDashoffset}
            />
          );
        })}
      </svg>

      {corrP > 0 && (
        <span
          style={{
            position: "absolute",
            left: w * 0.35,
            top: -word.h * 0.52,
            fontFamily: FONT_FAMILIES.main,
            fontSize: Math.round(word.h * 0.78),
            fontWeight: 700,
            color: theme.inkRed,
            transform: "rotate(-4deg)",
            whiteSpace: "pre",
            clipPath:
              corrP >= 0.999 ? "none" : `inset(-20% ${((1 - corrP) * 100).toFixed(1)}% -20% -5%)`,
          }}
        >
          {rightText}
        </span>
      )}
    </div>
  );
};
