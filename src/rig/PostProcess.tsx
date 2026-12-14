import React from "react";
import { AbsoluteFill } from "remotion";

export interface PostProcessProps {
  frame: number;
  blurX: number;
  blurY: number;
  rgbBurst: number;
  isInvertedChorus: boolean;
  children: React.ReactNode;
}

/**
 * Velvet Dusk Cinema Optical Post-Process:
 * - Velocity-driven directional SVG motion blur (sharp on whip-pans & Z-zooms, 0px on holds)
 * - Micro-RGB split (3px-5px, strictly 4 frames) on chorus impact peaks
 * - Soft theatrical warm concert-stage halation glow + subtle 35mm cinema film grain (feTurbulence, opacity 0.12)
 */
export const PostProcess: React.FC<PostProcessProps> = ({
  frame,
  blurX,
  blurY,
  rgbBurst,
  isInvertedChorus,
  children,
}) => {
  const hasBlur = blurX > 0.4 || blurY > 0.4;
  const hasRgb = rgbBurst > 0.1;
  const rgbShiftPx = Number((rgbBurst * 4.5).toFixed(2));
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
          <filter id="cinema-dir-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX} ${blurY}`}
            />
          </filter>
          <filter id="cinema-rgb-split" x="-10%" y="-10%" width="120%" height="120%">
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
          <filter id="cinema-film-grain">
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

      <AbsoluteFill
        style={{
          filter: hasBlur ? "url(#cinema-dir-blur)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {hasRgb && (
        <AbsoluteFill
          style={{
            opacity: Number((rgbBurst * 0.34).toFixed(3)),
            mixBlendMode: isInvertedChorus ? "multiply" : "screen",
            filter: "url(#cinema-rgb-split)",
            pointerEvents: "none",
          }}
        >
          {children}
        </AbsoluteFill>
      )}

      {/* Soft Warm Stage Halation Wash */}
      <AbsoluteFill
        style={{
          background: isInvertedChorus
            ? "radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.34) 0%, transparent 66%)"
            : "radial-gradient(circle at 50% 38%, rgba(232, 152, 168, 0.14) 0%, rgba(169, 184, 248, 0.06) 44%, transparent 74%)",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Fine 35mm Cinema Film Grain (feTurbulence, opacity 0.12) */}
      <AbsoluteFill
        style={{
          opacity: 0.12,
          mixBlendMode: isInvertedChorus ? "multiply" : "overlay",
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          <rect width="100%" height="100%" filter="url(#cinema-film-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
