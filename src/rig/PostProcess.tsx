import React from "react";
import { AbsoluteFill } from "remotion";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  rgbBurst: number;
  isChorus: boolean;
  children: React.ReactNode;
}

/**
 * Porcelain & Silk Rose Editorial Optical Post-Process:
 * - Velocity-driven directional SVG motion blur (sharp on whip-pans & Z-zooms, 0px on holds)
 * - Soft micro-RGB split (2px-4px, strictly 4 frames) on chorus kick impacts
 * - Delicate silk halation bloom + fine luxury matte paper/film grain (feTurbulence, opacity 0.09)
 */
export const PostProcess: React.FC<PostProcessProps> = ({
  frame,
  blurX,
  blurY,
  rgbBurst,
  isChorus,
  children,
}) => {
  const hasBlur = blurX > 0.4 || blurY > 0.4;
  const hasRgb = rgbBurst > 0.1;
  const rgbShiftPx = Number((rgbBurst * 3.6).toFixed(2));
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
          <filter id="editorial-dir-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="editorial-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="editorial-fine-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.88"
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
          filter: hasBlur ? "url(#editorial-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.36).toFixed(3)),
            filter: "url(#editorial-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Soft Luxury Silk Halation Bloom */}
      <AbsoluteFill
        style={{
          background: isChorus
            ? "radial-gradient(circle at 50% 38%, rgba(255, 255, 255, 0.32) 0%, rgba(236, 195, 204, 0.14) 48%, rgba(214, 223, 242, 0.10) 78%, transparent 100%)"
            : "radial-gradient(circle at 48% 34%, rgba(255, 252, 249, 0.26) 0%, rgba(236, 195, 204, 0.08) 54%, transparent 82%)",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Fine Editorial Texture Grain (feTurbulence, subtle matte tactile finish) */}
      <AbsoluteFill
        style={{
          opacity: 0.085,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#editorial-fine-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
