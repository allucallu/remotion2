import React from "react";
import { AbsoluteFill } from "remotion";

export interface PostProcessProps {
  frame: number;
  children: React.ReactNode;
}

/**
 * Clean Editorial Finishing Pass (NO jedag-jedug, NO harsh blur, NO RGB split):
 * Subtle warm analog tactile grain (opacity 0.065) keeping soft color blocks rich and velvety.
 */
export const PostProcess: React.FC<PostProcessProps> = ({ frame, children }) => {
  const grainSeed = (Math.floor(frame / 3) % 37) + 1;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="ribbon-soft-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.86"
              numOctaves={2}
              seed={grainSeed}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill>{children}</AbsoluteFill>

      {/* Delicate tactile grain */}
      <AbsoluteFill
        style={{
          opacity: 0.065,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#ribbon-soft-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
