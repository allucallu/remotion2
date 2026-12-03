import React from "react";
import { interpolate } from "remotion";
import { VIDEO_HEIGHT, VIDEO_WIDTH } from "../core/constants";
import { E } from "../core/easing";
import type { TransitionRenderProps } from "./pageFlip";

/**
 * PRD 11.2 (5): Washi Swipe — 220px patterned tape rotated -8° sweeps left->right,
 * revealing the incoming page behind it via clip-path.
 */
export const WashiSwipeTransition: React.FC<TransitionRenderProps> = ({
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

  const tapeX = interpolate(p, [0, 1], [-280, VIDEO_WIDTH + 280], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const revealPct = interpolate(p, [0, 1], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* Outgoing page */}
      <div style={{ position: "absolute", inset: 0 }}>{outgoing}</div>

      {/* Incoming page revealed behind the sweeping tape */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `inset(0% ${(100 - revealPct).toFixed(2)}% 0% 0%)`,
        }}
      >
        {incoming}
      </div>

      {/* Sweeping diagonal washi tape strip */}
      <div
        style={{
          position: "absolute",
          left: tapeX - 110,
          top: -120,
          width: 220,
          height: VIDEO_HEIGHT + 240,
          transform: "rotate(-8deg)",
          backgroundColor: theme.washi[0],
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 14px, transparent 14px, transparent 28px)",
          opacity: 0.92,
          boxShadow: "8px 0 24px rgba(0,0,0,0.32)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
