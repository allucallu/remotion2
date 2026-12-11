import React from "react";
import { AbsoluteFill } from "remotion";
import { PALETTE, ThemeMode } from "../presets/mvConfig";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  rgbBurst: number; // 0..1 strictly gated to 3-7 frames on peaks
  themeMode: ThemeMode;
  children: React.ReactNode;
}

/**
 * Optical Post-Processing stack:
 * - Velocity-driven directional motion blur (zero when calm/reading)
 * - Transient 3-7 frame RGB chromatic split on drops and whip-pan peaks
 * - Deterministic tactile paper-zine grain + soft editorial vignette
 */
export const PostProcess: React.FC<PostProcessProps> = ({
  frame,
  blurX,
  blurY,
  rgbBurst,
  themeMode,
  children,
}) => {
  const hasBlur = blurX > 0.35 || blurY > 0.35;
  const hasRgb = rgbBurst > 0.08;
  const rgbShiftPx = Number((rgbBurst * 6.5).toFixed(2));
  // Deterministic grain seed changes smoothly every 2 frames for subtle tactile 30Hz film texture
  const grainSeed = (Math.floor(frame / 2) % 37) + 1;
  const grainOpacity = themeMode === "ink" ? 0.14 : 0.11;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* SVG Optical Filter Definitions */}
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="mv-dir-blur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="mv-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="mv-paper-grain">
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

      {/* Main Composite Stage */}
      <AbsoluteFill
        style={{
          filter: hasBlur ? "url(#mv-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Brief RGB Chromatic Split Highlight Layer (only active 3-7 frames on peaks) */}
      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.42).toFixed(3)),
            mixBlendMode: themeMode === "ivory" ? "multiply" : "screen",
            filter: "url(#mv-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Tactile Editorial Paper-Zine Grain Overlay */}
      <AbsoluteFill
        style={{
          opacity: grainOpacity,
          mixBlendMode: themeMode === "ink" ? "overlay" : "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#mv-paper-grain)" />
        </svg>
      </AbsoluteFill>

      {/* Subtle Paper Fold Crease (Horizontal Magazine Centerfold) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          height: 3,
          background:
            themeMode === "ink"
              ? "linear-gradient(180deg, rgba(244,239,230,0.06), rgba(0,0,0,0.22))"
              : "linear-gradient(180deg, rgba(255,255,255,0.45), rgba(24,24,30,0.09))",
          opacity: 0.55,
          pointerEvents: "none",
        }}
      />

      {/* Soft Optical Vignette (keeps edge luminance comfortably above black edge-void threshold) */}
      <AbsoluteFill
        style={{
          background:
            themeMode === "ink"
              ? `radial-gradient(circle at 50% 48%, transparent 56%, rgba(12, 12, 16, 0.34) 100%)`
              : themeMode === "vermilion"
              ? `radial-gradient(circle at 50% 48%, transparent 52%, rgba(92, 16, 12, 0.28) 100%)`
              : `radial-gradient(circle at 50% 48%, transparent 55%, rgba(24, 24, 30, 0.14) 100%)`,
          pointerEvents: "none",
        }}
      />

      {/* Brief Vermilion Light-Leak Flash Edge on Drop Peak */}
      {hasRgb && themeMode !== "vermilion" && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(125deg, ${PALETTE.vermilion}28 0%, transparent 38%, transparent 64%, ${PALETTE.vermilion}22 100%)`,
            opacity: rgbBurst,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
