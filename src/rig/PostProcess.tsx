import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { EASINGS } from "../presets/mvConfig";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  children: React.ReactNode;
}

/**
 * Soft Editorial Cinema Optical Post-Process:
 * - ZERO RGB split, ZERO harsh zoom-blur, ZERO jedag-jedug flashes!
 * - Subtle directional silk blur (<= 9px) strictly during smooth shot pans
 * - Soft Warm-Blush Glow transition right at Shot 5C -> Shot 6 Finale (f1898..f1938)
 * - Ultra-fine analog paper/film grain (opacity: 0.08)
 */
export const PostProcess: React.FC<PostProcessProps> = ({
  frame,
  blurX,
  blurY,
  children,
}) => {
  const hasBlur = blurX > 0.4 || blurY > 0.4;
  const grainSeed = (Math.floor(frame / 3) % 37) + 1;

  // Soft Warm-Blush Glow transitioning smoothly into Shot 6 Chorus Finale (~32.0s / f1920)
  const warmBlushGlow =
    frame >= 1898 && frame <= 1942
      ? interpolate(frame, [1898, 1918, 1942], [0, 0.72, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.silky,
        })
      : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="soft-cinema-blur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="soft-cinema-grain">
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
          filter: hasBlur ? "url(#soft-cinema-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Soft Warm-Blush Transition Glow into Shot 6 Finale */}
      {warmBlushGlow > 0.01 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(255, 253, 251, 0.94) 0%, rgba(245, 229, 234, 0.85) 54%, rgba(234, 230, 247, 0.65) 100%)",
            opacity: Number(warmBlushGlow.toFixed(3)),
            pointerEvents: "none",
          }}
        />
      )}

      {/* Ultra-Fine Editorial Paper/Film Grain (opacity: 0.08) */}
      <AbsoluteFill
        style={{
          opacity: 0.08,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#soft-cinema-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
