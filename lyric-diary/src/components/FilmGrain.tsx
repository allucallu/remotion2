import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";

/**
 * Layer 8b: Static film grain shifted per frame via deterministic random(frame).
 */
export const FilmGrain: React.FC = () => {
  const frame = useCurrentFrame();
  const ox = Math.floor(random(`grain-x-${frame}`) * 120);
  const oy = Math.floor(random(`grain-y-${frame}`) * 120);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: 0.06,
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.22) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.28) 1px, transparent 0)",
        backgroundSize: "18px 18px, 26px 26px",
        backgroundPosition: `${ox}px ${oy}px, ${-oy}px ${ox}px`,
      }}
    />
  );
};
