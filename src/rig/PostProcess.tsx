import React from "react";
import { AbsoluteFill } from "remotion";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  rgbBurst: number;
  flashBloom: number;
  isVelocityDrop: boolean;
  children: React.ReactNode;
}

/**
 * Iridescent Soft 3D Optical Post-Process:
 * - Velocity-driven directional SVG motion blur (up to 26px on whip-pans & 4.2x zoom-throughs)
 * - Micro-RGB chromatic split (3px-5px, strictly 4 frames on kick impact peaks)
 * - Dreamy White-Peach Flash Bloom (3-5 frames) on whip-pan & zoom-through midpoints
 * - Soft Rose-Gold & Iridescent Pearl halation bloom + subtle silk film grain
 */
export const PostProcess: React.FC<PostProcessProps> = ({
  frame,
  blurX,
  blurY,
  rgbBurst,
  flashBloom,
  isVelocityDrop,
  children,
}) => {
  const hasBlur = blurX > 0.4 || blurY > 0.4;
  const hasRgb = rgbBurst > 0.1;
  const rgbShiftPx = Number((rgbBurst * 4.8).toFixed(2));
  const grainSeed = (Math.floor(frame / 2) % 37) + 1;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="irid-dir-blur" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="irid-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="redOnly"
            />
            <feOffset in="redOnly" dx={rgbShiftPx} dy={0} result="redShift" />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="cyanOnly"
            />
            <feOffset in="cyanOnly" dx={-rgbShiftPx} dy={0} result="cyanShift" />
            <feBlend in="redShift" in2="cyanShift" mode="screen" />
          </filter>
          <filter id="irid-grain">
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

      {/* Main scene with velocity-driven directional motion blur */}
      <AbsoluteFill
        style={{
          filter: hasBlur ? "url(#irid-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Micro-RGB Split (3px-5px, 4 frames on peak impacts) */}
      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.42).toFixed(3)),
            filter: "url(#irid-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Soft Iridescent Rose-Gold & Lavender Light-Leak Dreamy Bloom */}
      <AbsoluteFill
        style={{
          background: isVelocityDrop
            ? `radial-gradient(ellipse 90% 60% at 15% 15%, rgba(255, 228, 207, 0.42) 0%, transparent 62%),
               radial-gradient(ellipse 85% 65% at 86% 85%, rgba(247, 212, 228, 0.44) 0%, transparent 65%),
               radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.24) 0%, transparent 66%)`
            : `radial-gradient(ellipse 80% 56% at 14% 16%, rgba(255, 228, 207, 0.34) 0%, transparent 62%),
               radial-gradient(ellipse 76% 58% at 88% 82%, rgba(228, 219, 255, 0.36) 0%, transparent 64%)`,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* White-Peach Flash Bloom strictly on Whip-Pan & Zoom-Through peaks */}
      {flashBloom > 0.01 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 48%, rgba(255, 255, 255, 0.96) 0%, rgba(255, 232, 214, 0.88) 46%, rgba(247, 212, 228, 0.72) 100%)`,
            opacity: Number((flashBloom * 0.86).toFixed(3)),
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle Pearl Silk Grain (opacity 0.065) */}
      <AbsoluteFill
        style={{
          opacity: 0.065,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#irid-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
