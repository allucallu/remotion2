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
 * Velocity-driven Optical Post-Processing:
 * - Directional Motion Blur bound strictly to camera velocity (0 when holding/drifting)
 * - Transient 3-6 frame RGB Chromatic Aberration on drops & whip-pan peaks
 * - Tactile optical grain subtle overlay (world-space paper folds live inside WorldCanvas!)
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
  const rgbShiftPx = Number((rgbBurst * 7.0).toFixed(2));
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
          <filter id="wc-dir-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="wc-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="wc-film-grain">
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

      {/* Primary World Stage with Velocity-Driven Directional Blur */}
      <AbsoluteFill
        style={{
          filter: hasBlur ? "url(#wc-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Transient RGB Chromatic Split Layer (strictly 3-6 frames on peaks) */}
      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.44).toFixed(3)),
            mixBlendMode: themeMode === "ivory" ? "multiply" : "screen",
            filter: "url(#wc-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Tactile Fine Film/Paper Grain (keeps surface rich without static HUD bars) */}
      <AbsoluteFill
        style={{
          opacity: themeMode === "ink" ? 0.16 : 0.18,
          mixBlendMode: themeMode === "ink" ? "overlay" : "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#wc-film-grain)" />
        </svg>
      </AbsoluteFill>

      {/* Brief Warm Red Flash Edge strictly during impact peaks */}
      {hasRgb && themeMode !== "vermilion" && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(128deg, ${PALETTE.vermilion}30 0%, transparent 36%, transparent 66%, ${PALETTE.vermilion}24 100%)`,
            opacity: rgbBurst,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
