import React from "react";
import { AbsoluteFill } from "remotion";
import { PALETTE, SoftThemeMode } from "../presets/mvConfig";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  rgbBurst: number;
  themeMode: SoftThemeMode;
  children: React.ReactNode;
}

/**
 * "Brutal Soft" Optical Post-Process:
 * - Velocity-driven directional SVG motion blur (sharp on whip-pans, 0px on holds)
 * - Soft luminous pastel bloom / halation light-leak glow
 * - Micro-RGB split (2px-4px, strictly 3-5 frames on drop & peak kicks)
 * - Ultra-fine warm pearl film grain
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

  // Gently drifting dreamy warm light-leak highlight (never stationary!)
  const leakX = 50 + Math.sin(frame * 0.025) * 32;
  const leakY = 24 + Math.cos(frame * 0.02) * 16;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="bs-dir-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="bs-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="bs-soft-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves={2}
              seed={grainSeed}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      {/* Main Composite Stage with Velocity-Driven Directional Motion Blur */}
      <AbsoluteFill
        style={{
          filter: hasBlur ? "url(#bs-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Micro-RGB Chromatic Split strictly on drop / kick / whip peaks (2-4px, 3-5 frames) */}
      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.28).toFixed(3)),
            mixBlendMode: themeMode === "plum" ? "screen" : "multiply",
            filter: "url(#bs-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Dreamy Pastel Bloom / Halation Light Leak */}
      <AbsoluteFill
        style={{
          background:
            themeMode === "plum"
              ? `radial-gradient(circle at ${leakX.toFixed(1)}% ${leakY.toFixed(1)}%, rgba(247,221,230,0.22) 0%, transparent 52%)`
              : `radial-gradient(circle at ${leakX.toFixed(1)}% ${leakY.toFixed(1)}%, rgba(255,255,255,0.44) 0%, rgba(247,221,230,0.16) 36%, transparent 66%)`,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Soft Blush Halo Pulse strictly on Drop/Peak Impacts */}
      {hasRgb && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 45%, ${PALETTE.blush}36 0%, transparent 68%)`,
            opacity: rgbBurst,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Fine Tactile Pearl Film Grain */}
      <AbsoluteFill
        style={{
          opacity: themeMode === "plum" ? 0.1 : 0.075,
          mixBlendMode: themeMode === "plum" ? "overlay" : "multiply",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#bs-soft-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
