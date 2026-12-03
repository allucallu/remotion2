import React from "react";
import { interpolate } from "remotion";
import { E } from "../core/easing";
import { seededRange } from "../core/rng";
import type { TransitionRenderProps } from "./pageFlip";

/**
 * PRD 11.2 (2): Tear Off — jagged torn top edge on outgoing page, lifts (+220, -260) rot 8°
 * then drops +1400px with 7 paper scrap particles flying off.
 */
export const TearOffTransition: React.FC<TransitionRenderProps> = ({
  progress,
  outgoing,
  incoming,
  theme,
  seed,
}) => {
  const p = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.snap,
  });

  const tx = interpolate(p, [0, 0.35, 1], [0, 210, 340], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(p, [0, 0.32, 1], [0, -240, 1420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rot = interpolate(p, [0, 0.35, 1], [0, 8, 22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scraps = Array.from({ length: 7 }, (_, i) => {
    const sx = 120 + i * 130 + seededRange(`${seed}-sx-${i}`, -20, 20);
    const vx = seededRange(`${seed}-vx-${i}`, -120, 180);
    const vy = seededRange(`${seed}-vy-${i}`, -180, -40);
    const r = seededRange(`${seed}-r-${i}`, -180, 180);
    return {
      x: sx + vx * p,
      y: 190 + vy * p + 680 * p * p,
      rot: r * p,
      w: seededRange(`${seed}-w-${i}`, 16, 34),
      h: seededRange(`${seed}-h-${i}`, 12, 24),
    };
  });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* Incoming page underneath */}
      <div style={{ position: "absolute", inset: 0 }}>{incoming}</div>

      {/* Outgoing page tearing away */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`,
          opacity: interpolate(p, [0.75, 1], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {outgoing}
      </div>

      {/* Paper scraps */}
      {scraps.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.w,
            height: s.h,
            backgroundColor: theme.paper,
            transform: `rotate(${s.rot.toFixed(1)}deg)`,
            boxShadow: "2px 4px 8px rgba(0,0,0,0.28)",
            opacity: 1 - p * 0.65,
            pointerEvents: "none",
          }}
        />
      ))}
    </div>
  );
};
