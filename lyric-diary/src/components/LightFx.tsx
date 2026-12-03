import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { VIDEO_HEIGHT, VIDEO_WIDTH } from "../core/constants";
import { seededRange } from "../core/rng";
import type { ThemeTokens } from "../core/theme";

interface LightFxProps {
  theme: ThemeTokens;
  extraVignette?: number; // 0..0.45 for outro close
}

/**
 * Layer 8a: Warm desk lamp from top-left, floating dust motes (noise2D), and vignette.
 * Does NOT move with the camera (PRD 7).
 */
export const LightFx: React.FC<LightFxProps> = ({ theme, extraVignette = 0 }) => {
  const frame = useCurrentFrame();

  const dust = Array.from({ length: 22 }, (_, i) => {
    const baseX = seededRange(`dust-x-${i}`, 40, VIDEO_WIDTH - 40);
    const baseY = seededRange(`dust-y-${i}`, 60, VIDEO_HEIGHT - 60);
    const size = seededRange(`dust-s-${i}`, 2.2, 4.8);
    const alpha = seededRange(`dust-a-${i}`, 0.14, 0.34);
    const dx = noise2D(`dx-${i}`, frame * 0.006, i) * 38;
    const dy = noise2D(`dy-${i}`, frame * 0.005, i + 17) * 34;
    return { x: baseX + dx, y: baseY + dy, size, alpha };
  });

  const vigAlpha = Math.min(0.88, theme.vignetteAlpha + extraVignette);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Warm desk lamp glow from top-left */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 12% 10%, ${theme.lampGlow} 0%, transparent 62%)`,
          opacity: theme.lampOpacity,
          mixBlendMode: "screen",
        }}
      />

      {/* Floating dust motes lit by the desk lamp */}
      {dust.map((d, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: d.x,
            top: d.y,
            width: d.size,
            height: d.size,
            borderRadius: "50%",
            backgroundColor: theme.lampGlow,
            opacity: d.alpha,
          }}
        />
      ))}

      {/* Subtle warm vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 46%, transparent 48%, rgba(5, 4, 10, ${vigAlpha}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
