import React from "react";
import { AbsoluteFill } from "remotion";
import { getKickPulse } from "./beatHelpers";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  children: React.ReactNode;
}

/**
 * V3 Soft Dreamy Optical Post-Process:
 * - Silky directional SVG motion blur strictly driven by camera velocity (0px on holds)
 * - Warm cotton-candy bloom / halation glow breathing softly on beats (zero harsh RGB glitch!)
 * - Delicate warm pastel sunlight wash + ultra-fine silky paper warmth
 */
export const PostProcess: React.FC<PostProcessProps> = ({
  frame,
  blurX,
  blurY,
  children,
}) => {
  const hasBlur = blurX > 0.35 || blurY > 0.35;
  const kick = getKickPulse(frame);
  const grainSeed = (Math.floor(frame / 3) % 29) + 1;

  // Living warm pastel light leak drifting softly along the edges
  const leakX = 24 + Math.sin(frame * 0.016) * 16;
  const leakY = 18 + Math.cos(frame * 0.014) * 12;
  const leakOpacity = 0.24 + kick.energy * 0.08;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="v3-silky-blur" x="-18%" y="-18%" width="136%" height="136%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="v3-warm-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves={2}
              seed={grainSeed}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      {/* Main Content with Velocity-Driven Silky Directional Blur */}
      <AbsoluteFill
        style={{
          filter: hasBlur ? "url(#v3-silky-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Soft Warm Dreamy Halation / Cotton-Candy Sunlight Leak */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${leakX.toFixed(1)}% ${leakY.toFixed(1)}%, rgba(255, 240, 184, ${leakOpacity.toFixed(3)}) 0%, rgba(255, 214, 231, ${(leakOpacity * 0.65).toFixed(3)}) 34%, transparent 68%)`,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Second Soft Peach-Lavender Rim Bloom at Lower Opposite Corner */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${(100 - leakX).toFixed(1)}% ${(88 - leakY * 0.5).toFixed(1)}%, rgba(234, 224, 255, ${(0.22 + kick.energy * 0.07).toFixed(3)}) 0%, rgba(255, 227, 204, 0.14) 36%, transparent 66%)`,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Ultra-fine Dreamy Warm Texture */}
      <AbsoluteFill
        style={{
          opacity: 0.055,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#v3-warm-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
