import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { BOIL_CONFIG } from "../config";

export interface BoilProps {
  children: React.ReactNode;
  /** Toggle hand-drawn boil filter off for faster preview */
  enabled?: boolean;
  /** Displacement strength (recommended 3-5) */
  scale?: number;
  /** Frames per boil step before switching seed (default 4) */
  stepFrames?: number;
  /** Seeds cycled across boil steps (default 3 patterns from BOIL_CONFIG) */
  seeds?: readonly number[];
  /** SVG feTurbulence baseFrequency */
  baseFrequency?: number;
  /** SVG feTurbulence numOctaves */
  numOctaves?: number;
  /** Optional frame override (defaults to useCurrentFrame()) */
  frame?: number;
  /** Render wrapper as HTML div (default) or SVG <g> when used inside an <svg> */
  as?: "div" | "g";
  /** Optional extra styles for div wrapper */
  style?: React.CSSProperties;
}

export const Boil: React.FC<BoilProps> = ({
  children,
  enabled = true,
  scale = BOIL_CONFIG.defaultScale,
  stepFrames = BOIL_CONFIG.stepFrames,
  seeds = BOIL_CONFIG.seeds,
  baseFrequency = BOIL_CONFIG.defaultBaseFrequency,
  numOctaves = BOIL_CONFIG.defaultNumOctaves,
  frame: frameOverride,
  as = "div",
  style,
}) => {
  const currentFrame = useCurrentFrame();
  const rawId = useId();
  const filterId = `boil-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  if (!enabled || seeds.length === 0 || scale <= 0) {
    if (as === "g") {
      return <g>{children}</g>;
    }
    return (
      <div style={{ width: "100%", height: "100%", ...style }}>{children}</div>
    );
  }

  const frame = Math.max(0, frameOverride ?? currentFrame);
  const safeStep = Math.max(1, Math.floor(stepFrames));
  const patternIndex = Math.floor(frame / safeStep) % seeds.length;
  const activeSeed = seeds[patternIndex];

  const filterDef = (
    <defs>
      <filter
        id={filterId}
        x="-10%"
        y="-10%"
        width="120%"
        height="120%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency={baseFrequency}
          numOctaves={numOctaves}
          seed={activeSeed}
          result="boilNoise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="boilNoise"
          scale={scale}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </defs>
  );

  if (as === "g") {
    return (
      <>
        {filterDef}
        <g filter={`url(#${filterId})`}>{children}</g>
      </>
    );
  }

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", ...style }}>
      {/* Hidden SVG defining the per-instance deterministic boil filter */}
      <svg
        aria-hidden="true"
        width={0}
        height={0}
        style={{
          position: "absolute",
          width: 0,
          height: 0,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {filterDef}
      </svg>

      <div
        style={{
          width: "100%",
          height: "100%",
          filter: `url(#${filterId})`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
