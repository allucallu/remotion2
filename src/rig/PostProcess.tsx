import React from "react";
import { AbsoluteFill } from "remotion";
import { V2ThemeMode } from "../presets/v2Config";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  rgbBurst: number;
  themeMode: V2ThemeMode;
  children: React.ReactNode;
}

/**
 * V2 Frosted Architectural Post-Process:
 * - Velocity-driven SVG directional motion blur (sharp on whip-pans, 0px on holds)
 * - Micro-RGB split strictly on drop velocity hits & whip peaks (2-4px, 3-5 frames)
 * - Crisp frosted specular sheen & fine gallery paper grain
 */
export const PostProcess: React.FC<PostProcessProps> = ({
  frame,
  blurX,
  blurY,
  rgbBurst,
  themeMode,
  children,
}) => {
  const hasBlur = blurX > 0.4 || blurY > 0.4;
  const hasRgb = rgbBurst > 0.1;
  const rgbShiftPx = Number((rgbBurst * 3.8).toFixed(2));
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
          <filter id="v2-dir-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="v2-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="v2-gallery-grain">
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
          filter: hasBlur ? "url(#v2-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.28).toFixed(3)),
            mixBlendMode: themeMode === "slate" ? "screen" : "multiply",
            filter: "url(#v2-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Subtle Gallery Paper Grain */}
      <AbsoluteFill
        style={{
          opacity: themeMode === "slate" ? 0.11 : 0.08,
          mixBlendMode: themeMode === "slate" ? "overlay" : "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#v2-gallery-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
