import React from "react";
import { AbsoluteFill } from "remotion";
import { PALETTE, ThemeMode } from "../presets/mvConfig";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  rgbBurst: number;
  themeMode: ThemeMode;
  children: React.ReactNode;
}

/**
 * Optical Post-Processing Stack:
 * - Velocity-driven SVG directional motion blur (0 when holding, sharp streak on whip-pans)
 * - Transient 3-6 frame RGB Chromatic Aberration on impact peaks & zoom-throughs
 * - Subtle optical film grain + soft cobalt halation edge flash strictly on peak hits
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
  const hasRgb = rgbBurst > 0.08;
  const rgbShiftPx = Number((rgbBurst * 6.8).toFixed(2));
  const grainSeed = (Math.floor(frame / 2) % 41) + 1;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="c3-dir-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="c3-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="c3-film-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.80"
              numOctaves={2}
              seed={grainSeed}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      {/* Main World Stage */}
      <AbsoluteFill
        style={{
          filter: hasBlur ? "url(#c3-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Transient RGB Split (only active 3-6 frames on peaks) */}
      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.42).toFixed(3)),
            mixBlendMode: themeMode === "cream" ? "multiply" : "screen",
            filter: "url(#c3-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Subtle Tactile Optical Film Grain */}
      <AbsoluteFill
        style={{
          opacity: themeMode === "ink" ? 0.14 : 0.12,
          mixBlendMode: themeMode === "ink" ? "overlay" : "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#c3-film-grain)" />
        </svg>
      </AbsoluteFill>

      {/* Brief Cobalt Bloom Edge Flash strictly on Peak Impacts */}
      {hasRgb && themeMode !== "cobalt" && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(125deg, ${PALETTE.cobalt}32 0%, transparent 38%, transparent 66%, ${PALETTE.cobalt}28 100%)`,
            opacity: rgbBurst,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
