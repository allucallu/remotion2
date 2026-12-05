import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";
import { useAudioReactive } from "./AudioReactiveContext";

export interface PostProcessLayerProps {
  /** Exact clip frames where a 4-frame chromatic aberration (RGB split) burst fires */
  rgbImpactFrames: number[];
  /** Optional boost to optical bloom intensity (0..1.5, default 1) */
  bloomIntensity?: number;
  /** Whether current frame is in light-invert mode (adjusts vignette/grain gracefully) */
  isLightMode?: boolean;
  /** Content wrapped so true SVG RGB split can displace the live rendered pixels on impact frames */
  children: React.ReactNode;
}

/**
 * Deterministic tiled SVG fractalNoise grain data-URI (220x220).
 * Shifting its tile offset every 2 frames delivers authentic 15fps animated film
 * grain at 5x faster render speed on GitHub Actions CPU runners compared to
 * re-evaluating a full-screen 1080x1920 <feTurbulence> filter every frame.
 */
const FILM_GRAIN_TILE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.85'/%3E%3C/svg%3E\")";

/**
 * Helper to compute the active RGB split offset (in px, 0 when inactive) for a given frame.
 * Stays active for exactly 4 frames per impact: peak 5.8px -> 4.4px -> 2.8px -> 1.2px -> 0.
 */
export const getRgbSplitPx = (
  frame: number,
  impactFrames: number[],
): number => {
  let maxSplit = 0;
  for (const start of impactFrames) {
    const delta = frame - start;
    if (delta >= 0 && delta < 4) {
      const px = interpolate(delta, [0, 1, 2, 3], [5.8, 4.4, 2.8, 1.2], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      if (px > maxSplit) maxSplit = px;
    }
  }
  return maxSplit;
};

/**
 * Global Root Post-Processing Stack:
 * 1. Real 4-frame Chromatic Aberration (SVG RGB channel split 3–6px) on impact frames only
 *    with 1.6% overscan to keep viewport borders clean; strictly `filter: "none"` otherwise.
 * 2. Audio-reactive Optical Bloom / Crimson Halation.
 * 3. Animated Film Grain updating deterministically every 2 frames (`opacity: 0.06`, `overlay`).
 * 4. Dynamic Vignette breathing subtly with bass energy.
 */
export const PostProcessLayer: React.FC<PostProcessLayerProps> = ({
  rgbImpactFrames,
  bloomIntensity = 1,
  isLightMode = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { bass, mids } = useAudioReactive();

  // Deterministic film grain step updates every 2 frames (15fps organic cadence)
  const grainStep = Math.floor(frame / 2);
  const grainPosX = (grainStep * 43) % 220;
  const grainPosY = (grainStep * 71) % 220;

  // 4-frame RGB chromatic aberration burst
  const splitPx = getRgbSplitPx(frame, rgbImpactFrames);
  const rgbActive = splitPx > 0.1;

  // Audio-reactive optical halation & vignette breathing
  const bloomOpacity = Math.min(
    0.44,
    (0.14 + bass * 0.14 + mids * 0.08) * bloomIntensity,
  );
  const vignetteOuter = isLightMode
    ? "rgba(10, 10, 10, 0.22)"
    : `rgba(4, 2, 5, ${(0.72 + bass * 0.12).toFixed(3)})`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isLightMode
          ? theme.colors.invertBg
          : theme.colors.obsidian,
      }}
    >
      {/* SVG definitions: RGB Split filter (only mounted during 4-frame impact windows) */}
      {rgbActive && (
        <svg
          width={0}
          height={0}
          style={{ position: "absolute", pointerEvents: "none" }}
          aria-hidden="true"
        >
          <defs>
            <filter
              id="global-rgb-split"
              x="-5%"
              y="-5%"
              width="110%"
              height="110%"
              colorInterpolationFilters="sRGB"
            >
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="redChan"
              />
              <feOffset
                in="redChan"
                dx={splitPx.toFixed(2)}
                dy={(-splitPx * 0.22).toFixed(2)}
                result="redShift"
              />
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="greenChan"
              />
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="blueChan"
              />
              <feOffset
                in="blueChan"
                dx={(-splitPx).toFixed(2)}
                dy={(splitPx * 0.22).toFixed(2)}
                result="blueShift"
              />
              <feBlend in="redShift" in2="greenChan" mode="screen" result="rg" />
              <feBlend in="rg" in2="blueShift" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Scene content layer — strictly 'none' outside 4-frame RGB bursts */}
      <AbsoluteFill
        style={{
          filter: rgbActive ? "url(#global-rgb-split)" : "none",
          transform: rgbActive ? "scale(1.016)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Layer 4a: Optical Bloom / Crimson Halation */}
      {!isLightMode && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: `radial-gradient(ellipse 68% 52% at 50% 48%, ${theme.colors.crimsonSoft} 0%, rgba(42, 13, 20, 0.24) 44%, transparent 78%)`,
            mixBlendMode: "screen",
            opacity: bloomOpacity,
          }}
        />
      )}

      {/* Layer 4b: Subtle Cinematic Warm-Wine Color Grade */}
      {!isLightMode && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background:
              "linear-gradient(180deg, rgba(42, 13, 20, 0.14) 0%, transparent 28%, transparent 72%, rgba(7, 6, 8, 0.32) 100%)",
            mixBlendMode: "soft-light",
          }}
        />
      )}

      {/* Layer 5a: Animated Film Grain (CI-fast tiled fractalNoise shifting every 2 frames) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          backgroundImage: FILM_GRAIN_TILE,
          backgroundSize: "220px 220px",
          backgroundPosition: `${grainPosX}px ${grainPosY}px`,
          opacity: isLightMode ? 0.045 : 0.06,
          mixBlendMode: isLightMode ? "multiply" : "overlay",
        }}
      />

      {/* Layer 5b: Dynamic Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(ellipse 76% 68% at 50% 50%, transparent 48%, ${vignetteOuter} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
