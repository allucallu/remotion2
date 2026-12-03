import React from "react";
import { interpolate } from "remotion";
import { E } from "../core/easing";
import type { ThemeTokens } from "../core/theme";

export interface TransitionRenderProps {
  progress: number; // 0..1 linear frame progress
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
  theme: ThemeTokens;
  seed: string;
}

/**
 * PRD 11.2 (1): 3D Page Flip — perspective 2400px, rotateY 0 -> -165deg,
 * moving shadow sin(p*pi)*0.35 on incoming page, subtle skewY curl, darker backface.
 */
export const PageFlipTransition: React.FC<TransitionRenderProps> = ({
  progress,
  outgoing,
  incoming,
  theme,
}) => {
  const p = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.flip,
  });

  const rotY = interpolate(p, [0, 1], [0, -165], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const curlSkew = Math.sin(p * Math.PI) * 1.5;
  const shadowOpacity = Math.sin(p * Math.PI) * 0.35;
  const showBackface = rotY < -90;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective: 2400,
        perspectiveOrigin: "50% 50%",
      }}
    >
      {/* Incoming page underneath */}
      <div style={{ position: "absolute", inset: 0 }}>{incoming}</div>

      {/* Moving cast shadow on incoming page */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: shadowOpacity,
          background: `linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) ${(1 - p) * 65 + 15}%, transparent 90%)`,
        }}
      />

      {/* Outgoing page flipping left */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "80px 50%",
          transformStyle: "preserve-3d",
          transform: `rotateY(${rotY.toFixed(2)}deg) skewY(${curlSkew.toFixed(2)}deg)`,
          opacity: p > 0.96 ? 0 : 1,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: showBackface ? 0.14 : 1,
            filter: showBackface ? "brightness(0.86)" : "none",
            backgroundColor: showBackface ? theme.paperBack : "transparent",
          }}
        >
          {outgoing}
        </div>
      </div>
    </div>
  );
};
