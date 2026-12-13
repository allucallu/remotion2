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
 * Tactile Paper-Zine Optical Post-Process:
 * - Velocity-driven SVG directional motion blur (0px on holds, sharp streak on whip-pans)
 * - Brief 3-5 frame micro-RGB burst strictly on Act 2 drops & whip peaks
 * - Genuine tactile paper fiber texture via SVG feTurbulence (mix-blend-mode: multiply, opacity 0.21)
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
  const rgbShiftPx = Number((rgbBurst * 3.2).toFixed(2));
  // Subtle slow paper fiber seed shift every 4 frames for authentic stop-motion paper zine feel
  const fiberSeed = (Math.floor(frame / 4) % 19) + 1;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="zine-dir-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="zine-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="zine-paper-fibers">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.68"
              numOctaves={3}
              seed={fiberSeed}
              stitchTiles="stitch"
            />
            <feColorMatrix
              type="matrix"
              values="0.28 0 0 0 0.70  0 0.26 0 0 0.68  0 0 0.22 0 0.63  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill
        style={{
          filter: hasBlur ? "url(#zine-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.22).toFixed(3)),
            mixBlendMode: "multiply",
            filter: "url(#zine-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Tactile Warm Paper Fiber Texture (feTurbulence + multiply, opacity 0.21) */}
      <AbsoluteFill
        style={{
          opacity: 0.21,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#zine-paper-fibers)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
