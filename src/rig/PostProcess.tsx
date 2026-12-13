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
 * Neo-Pop Sky & Mint Optical Post-Process:
 * - Velocity-driven SVG directional motion blur (0px on holds, crisp streak on whip-pans)
 * - Brief 3-5 frame micro-RGB split (2-4px) strictly on Act 2 drops & whip peaks
 * - Soft cool-sky specular sheen + delicate fine tactile print grain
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
  const rgbShiftPx = Number((rgbBurst * 3.6).toFixed(2));
  const grainSeed = (Math.floor(frame / 2) % 31) + 1;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="neopop-dir-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="neopop-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="neopop-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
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
          filter: hasBlur ? "url(#neopop-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.25).toFixed(3)),
            mixBlendMode: "multiply",
            filter: "url(#neopop-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Subtle Cool-Soft Print Grain */}
      <AbsoluteFill
        style={{
          opacity: 0.065,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#neopop-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
