import React from "react";
import { AbsoluteFill } from "remotion";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  rgbBurst: number;
  children: React.ReactNode;
}

/**
 * Soft 3D Glassmorphic Optical Post-Process:
 * - Velocity-driven directional SVG motion blur (0px on holds, crisp streak on whip-pans & zooms)
 * - Brief 3-5 frame micro-RGB burst strictly on Station 3 drops & whip-pan peaks
 * - Soft pastel OS specular light wash + fine matte screen grain
 */
export const PostProcess: React.FC<PostProcessProps> = ({
  frame,
  blurX,
  blurY,
  rgbBurst,
  children,
}) => {
  const hasBlur = blurX > 0.4 || blurY > 0.4;
  const hasRgb = rgbBurst > 0.1;
  const rgbShiftPx = Number((rgbBurst * 3.4).toFixed(2));
  const grainSeed = (Math.floor(frame / 3) % 29) + 1;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="ui-dir-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="ui-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="ui-soft-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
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
          filter: hasBlur ? "url(#ui-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.22).toFixed(3)),
            mixBlendMode: "multiply",
            filter: "url(#ui-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Soft Pastel OS Specular Top-Left Sheen */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 22% 16%, rgba(255,255,255,0.45) 0%, transparent 56%)",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Ultra-fine Frosted Screen Texture */}
      <AbsoluteFill
        style={{
          opacity: 0.045,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#ui-soft-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
