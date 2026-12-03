import React from "react";
import { FONT_FAMILIES } from "../core/fonts";
import type { ThemeTokens } from "../core/theme";

interface PolaroidProps {
  x: number;
  y: number;
  caption: string;
  theme: ThemeTokens;
  rotationDeg?: number;
}

/**
 * PRD 8.10: White polaroid frame (560x680 scaled) with handwritten caption below.
 */
export const Polaroid: React.FC<PolaroidProps> = ({
  x,
  y,
  caption,
  theme,
  rotationDeg = -4,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 280,
      height: 340,
      padding: "16px 16px 48px 16px",
      backgroundColor: "#fbf9f4",
      transform: `rotate(${rotationDeg}deg)`,
      boxShadow: `0 16px 32px ${theme.shadow}`,
      display: "flex",
      flexDirection: "column",
      gap: 12,
      pointerEvents: "none",
    }}
  >
    <div
      style={{
        width: "100%",
        height: 230,
        background: `linear-gradient(145deg, ${theme.deskLight}, ${theme.deskBase})`,
      }}
    />
    <div
      style={{
        fontFamily: FONT_FAMILIES.label,
        fontSize: 26,
        color: theme.inkBlack,
        textAlign: "center",
      }}
    >
      {caption}
    </div>
  </div>
);
