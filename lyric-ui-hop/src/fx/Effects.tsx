import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { THEME } from "../core/theme";

/**
 * PRD 13.6: Subtle static grain shifted per frame via random(frame), opacity 0.04.
 */
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const ox = Math.floor(random(`ui-gx-${frame}`) * 96);
  const oy = Math.floor(random(`ui-gy-${frame}`) * 96);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: 0.04,
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.28) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.28) 1px, transparent 0)",
        backgroundSize: "16px 16px, 24px 24px",
        backgroundPosition: `${ox}px ${oy}px, ${-oy}px ${ox}px`,
      }}
    />
  );
};

/**
 * PRD 13.4: White flash overlay for dark<->light scene transitions.
 */
export const FlashFrame: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.flash,
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

/**
 * PRD 13.2: Horizontal slice glitch strips (seeded heights & X offsets).
 */
export const SliceGlitchOverlay: React.FC<{
  intensity: number; // 0..1
  seed: string;
  children: React.ReactNode;
}> = ({ intensity, seed, children }) => {
  if (intensity <= 0.02) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const slices = 8;
  return (
    <AbsoluteFill>
      {Array.from({ length: slices }, (_, i) => {
        const topPct = (i / slices) * 100;
        const bottomPct = 100 - ((i + 1) / slices) * 100;
        const shift = (random(`${seed}-sl-${i}`) - 0.5) * 180 * intensity;
        return (
          <AbsoluteFill
            key={i}
            style={{
              clipPath: `inset(${topPct.toFixed(1)}% 0% ${bottomPct.toFixed(1)}% 0%)`,
              transform: `translateX(${shift.toFixed(1)}px)`,
            }}
          >
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
