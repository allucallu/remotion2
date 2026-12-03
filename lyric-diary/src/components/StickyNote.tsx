import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SPRING } from "../core/easing";
import { FONT_FAMILIES } from "../core/fonts";
import type { ThemeTokens } from "../core/theme";

interface StickyNoteProps {
  x: number;
  y: number;
  text: string;
  startFrame: number;
  theme: ThemeTokens;
}

/**
 * PRD 8.9: Pastel sticky note with bottom contact shadow and curled bottom-right corner.
 */
export const StickyNote: React.FC<StickyNoteProps> = ({
  x,
  y,
  text,
  startFrame,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const p = spring({ frame: frame - startFrame, fps, config: SPRING.pop });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 240,
        minHeight: 160,
        padding: 20,
        backgroundColor: theme.stickyBg,
        color: theme.inkBlack,
        fontFamily: FONT_FAMILIES.label,
        fontSize: 32,
        transform: `scale(${p.toFixed(3)}) rotate(-3deg)`,
        boxShadow: "0 14px 20px -8px rgba(0,0,0,0.32)",
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
};
