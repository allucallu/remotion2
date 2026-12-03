import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SPRING } from "../core/easing";
import { FONT_FAMILIES } from "../core/fonts";
import type { ThemeTokens } from "../core/theme";

interface StickerProps {
  x: number;
  y: number;
  label: string;
  color: string;
  rotationDeg: number;
  startFrame: number;
  theme: ThemeTokens;
}

/**
 * PRD 8.7: Die-cut sticker with crisp white border, soft shadow, and SPRING.pop entrance.
 */
export const Sticker: React.FC<StickerProps> = ({
  x,
  y,
  label,
  color,
  rotationDeg,
  startFrame,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame) return null;

  const p = spring({
    frame: frame - startFrame,
    fps,
    config: SPRING.pop,
  });

  const rot = interpolate(p, [0, 1], [rotationDeg + 12, rotationDeg], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        padding: "8px 18px",
        borderRadius: 999,
        backgroundColor: color,
        border: "6px solid #fffdf8",
        color: theme.inkBlack,
        fontFamily: FONT_FAMILIES.label,
        fontSize: 28,
        fontWeight: 400,
        lineHeight: 1.1,
        transform: `scale(${p.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`,
        boxShadow: "4px 6px 14px rgba(0,0,0,0.22)",
        pointerEvents: "none",
      }}
    >
      {label}
    </div>
  );
};
