import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { EASINGS } from "../presets/mvConfig";

export interface PostProcessProps {
  frame: number;
  children: React.ReactNode;
}

/**
 * Aurelia Prism Optical Finishing Pass (NO harsh JJ, NO excessive RGB split):
 * - Brief silky directional motion blur strictly at high-speed scene whip points (<= 11px)
 * - Soft luminous warm champagne bloom on transition peaks
 * - Delicate fine grain (opacity 0.06)
 */
const TRANSITION_BURSTS = [
  { center: 210, half: 9, blurX: 11, blurY: 2, bloom: 0.58 },
  { center: 582, half: 9, blurX: 2, blurY: 11, bloom: 0.52 },
  { center: 1020, half: 9, blurX: 10, blurY: 4, bloom: 0.58 },
  { center: 1440, half: 10, blurX: 5, blurY: 10, bloom: 0.65 },
  { center: 1916, half: 11, blurX: 4, blurY: 8, bloom: 0.78 },
];

export const PostProcess: React.FC<PostProcessProps> = ({ frame, children }) => {
  let blurX = 0;
  let blurY = 0;
  let bloom = 0;

  for (const ev of TRANSITION_BURSTS) {
    const dist = Math.abs(frame - ev.center);
    if (dist <= ev.half) {
      const env = interpolate(dist, [0, ev.half], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.popOut,
      });
      blurX = Math.max(blurX, ev.blurX * env);
      blurY = Math.max(blurY, ev.blurY * env);
      bloom = Math.max(bloom, ev.bloom * env);
    }
  }

  const hasBlur = blurX > 0.35 || blurY > 0.35;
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
          <filter id="aurelia-dir-blur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`}
            />
          </filter>
          <filter id="aurelia-grain">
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

      <AbsoluteFill
        style={{
          filter: hasBlur ? "url(#aurelia-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Brief Warm Champagne-Rose Halation Peak on Scene Transitions */}
      {bloom > 0.02 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(255, 253, 249, 0.92) 0%, rgba(252, 224, 194, 0.72) 55%, rgba(244, 184, 200, 0.48) 100%)",
            opacity: Number(bloom.toFixed(3)),
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle Tactile Grain */}
      <AbsoluteFill
        style={{
          opacity: 0.06,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#aurelia-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
