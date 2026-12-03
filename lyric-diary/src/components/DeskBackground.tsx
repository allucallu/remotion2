import React from "react";
import { VIDEO_HEIGHT, VIDEO_WIDTH } from "../core/constants";
import type { ThemeTokens } from "../core/theme";

interface DeskBackgroundProps {
  theme: ThemeTokens;
}

const DESK_W = Math.round(VIDEO_WIDTH * 1.35);
const DESK_H = Math.round(VIDEO_HEIGHT * 1.35);
const OFFSET_X = -Math.round((DESK_W - VIDEO_WIDTH) / 2);
const OFFSET_Y = -Math.round((DESK_H - VIDEO_HEIGHT) / 2);

/**
 * Layer 0: Warm study desk surface (135% of frame so camera never reveals edges).
 * Pure CSS layered gradients + static fiber pattern (React.memo for deterministic performance).
 */
export const DeskBackground: React.FC<DeskBackgroundProps> = React.memo(({ theme }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: OFFSET_X,
        top: OFFSET_Y,
        width: DESK_W,
        height: DESK_H,
        backgroundColor: theme.deskBase,
        backgroundImage: [
          `radial-gradient(ellipse at 22% 18%, ${theme.deskLight} 0%, transparent 58%)`,
          `repeating-linear-gradient(92deg, transparent 0px, transparent 34px, ${theme.deskGrain}22 35px, transparent 38px)`,
          `repeating-linear-gradient(89deg, transparent 0px, transparent 78px, ${theme.deskLight}18 80px, transparent 84px)`,
          `linear-gradient(155deg, ${theme.deskLight}30 0%, transparent 45%, ${theme.deskGrain}55 100%)`,
        ].join(", "),
      }}
    />
  );
});

DeskBackground.displayName = "DeskBackground";
