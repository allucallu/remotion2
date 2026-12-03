import React from "react";
import { useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import type { PenPoint } from "../core/penTrack";
import type { ThemeTokens } from "../core/theme";

interface PenProps {
  point: PenPoint;
  theme: ThemeTokens;
  visible: boolean;
}

/**
 * Layer 6: Ballpoint pen SVG (260x18px barrel, 52° angle) whose tip sits exactly at (point.x, point.y).
 * PRD 8.4: writing micro-jitter, line-change lift + expanded shadow, idle gentle sway.
 */
export const Pen: React.FC<PenProps> = ({ point, theme, visible }) => {
  const frame = useCurrentFrame();

  if (!visible || point.state === "hidden") {
    return null;
  }

  const isWriting = point.state === "writing";
  const isIdle = point.state === "idle";

  const jitterX = isWriting ? noise2D("pen-jx", frame * 0.35, 1) * 1.4 : 0;
  const jitterY = isWriting ? Math.sin(frame * 0.9) * 1.6 : 0;
  const idleRock = isIdle ? Math.sin(frame * 0.05) * 2.2 : 0;

  const angle = -52 + idleRock;
  const scale = 1 + point.lift * 0.045;
  const shadowDx = 14 + point.lift * 16;
  const shadowDy = 18 + point.lift * 18;

  const x = point.x + jitterX;
  const y = point.y + jitterY;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        pointerEvents: "none",
      }}
    >
      {/* Pen shadow (offset to bottom-right because lamp is top-left) */}
      <svg
        width={300}
        height={32}
        viewBox="0 0 300 32"
        style={{
          position: "absolute",
          left: x + shadowDx,
          top: y + shadowDy - 16,
          transformOrigin: "0px 16px",
          transform: `rotate(${angle}deg) scale(${scale})`,
          opacity: 0.28 - point.lift * 0.06,
          filter: "blur(5px)",
        }}
      >
        <path d="M 0 16 L 34 7 L 288 7 L 288 25 L 34 25 Z" fill="#000000" />
      </svg>

      {/* Pen body: tip sits at local (0, 16) */}
      <svg
        width={300}
        height={32}
        viewBox="0 0 300 32"
        style={{
          position: "absolute",
          left: x,
          top: y - 16,
          transformOrigin: "0px 16px",
          transform: `rotate(${angle}deg) scale(${scale})`,
        }}
      >
        {/* Metallic ballpoint tip */}
        <polygon points="0,16 14,12 14,20" fill="#c7cedb" />
        <circle cx={2} cy={16} r={2.2} fill={theme.inkBlue} />
        {/* Tapered nose cone */}
        <polygon points="14,12 42,7 42,25 14,20" fill="#d8dee9" />
        <polygon points="14,15 42,11 42,15 14,16" fill="#ffffff" opacity={0.45} />
        {/* Grip collar */}
        <rect x={42} y={6.5} width={54} height={19} rx={2} fill="#1f2536" />
        {/* Main barrel */}
        <rect x={96} y={7} width={174} height={18} rx={3} fill="#2b334a" />
        {/* Specular highlight along top of barrel (top-left lamp) */}
        <rect x={96} y={9} width={172} height={4} rx={2} fill="#8b99bd" opacity={0.45} />
        {/* Brass accent ring + clip */}
        <rect x={94} y={6.5} width={6} height={19} fill="#d4a657" />
        <rect x={224} y={3} width={44} height={4} rx={2} fill="#d4a657" />
        {/* Clicker cap */}
        <rect x={270} y={9} width={18} height={14} rx={4} fill="#1a1f2e" />
      </svg>
    </div>
  );
};
