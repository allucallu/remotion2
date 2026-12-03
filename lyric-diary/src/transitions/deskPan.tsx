import React from "react";
import { interpolate } from "remotion";
import { E } from "../core/easing";
import type { TransitionRenderProps } from "./pageFlip";

const PAGE_STRIDE = 1140;

/**
 * PRD 11.2 (6): Desk Pan — pages sit side-by-side in world space and glide cleanly across.
 */
export const DeskPanTransition: React.FC<TransitionRenderProps> = ({
  progress,
  outgoing,
  incoming,
}) => {
  const p = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  const shift = -p * PAGE_STRIDE;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${shift.toFixed(1)}px)`,
        }}
      >
        {outgoing}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${(shift + PAGE_STRIDE).toFixed(1)}px)`,
        }}
      >
        {incoming}
      </div>
    </div>
  );
};
