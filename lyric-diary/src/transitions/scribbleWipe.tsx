import React from "react";
import { interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import { E } from "../core/easing";
import type { TransitionRenderProps } from "./pageFlip";

/**
 * PRD 11.2 (9): Scribble Wipe — thick pencil zigzag sweeps left->right revealing incoming page.
 */
export const ScribbleWipeTransition: React.FC<TransitionRenderProps> = ({
  progress,
  outgoing,
  incoming,
  theme,
}) => {
  const p = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.snap,
  });

  const d =
    "M -40 200 L 1120 340 L -40 620 L 1120 860 L -40 1160 L 1120 1440 L -40 1740";
  const ev = evolvePath(p, d);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0 }}>{outgoing}</div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `inset(0% 0% ${((1 - p) * 100).toFixed(2)}% 0%)`,
        }}
      >
        {incoming}
      </div>
      <svg
        width={1080}
        height={1920}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: interpolate(p, [0, 0.15, 0.8, 1], [0, 0.85, 0.85, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <path
          d={d}
          fill="none"
          stroke={theme.pencil}
          strokeWidth={88}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={ev.strokeDasharray}
          strokeDashoffset={ev.strokeDashoffset}
        />
      </svg>
    </div>
  );
};
