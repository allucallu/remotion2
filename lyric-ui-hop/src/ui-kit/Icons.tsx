import React from "react";
import { THEME } from "../core/theme";

/**
 * Generic music app icon (green circle + music note glyph, zero third-party branding).
 */
export const MusicAppIcon: React.FC<{ size?: number }> = ({ size = 180 }) => (
  <svg width={size} height={size} viewBox="0 0 180 180">
    <defs>
      <linearGradient id="musicIconGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#35e87a" />
        <stop offset="100%" stopColor="#16a34a" />
      </linearGradient>
    </defs>
    <rect x={4} y={4} width={172} height={172} rx={42} fill="url(#musicIconGrad)" />
    <path
      d="M 74 122 C 62 124, 54 114, 62 104 C 68 98, 78 100, 78 108 L 78 62 L 122 50 L 122 104 C 110 108, 102 98, 110 88 C 116 82, 122 86, 122 92"
      fill="none"
      stroke="#0f172a"
      strokeWidth={11}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Generic blue folder icon (PRD 7.1 folderBlue gradient).
 */
export const FolderIcon: React.FC<{ size?: number }> = ({ size = 210 }) => (
  <svg width={size} height={Math.round(size * 0.8)} viewBox="0 0 210 168">
    <defs>
      <linearGradient id="folderGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={THEME.folderBlueStart} />
        <stop offset="100%" stopColor={THEME.folderBlueEnd} />
      </linearGradient>
    </defs>
    {/* Back tab */}
    <path
      d="M 16 24 C 16 14, 24 8, 34 8 L 78 8 C 86 8, 92 14, 98 22 L 194 22 C 202 22, 208 28, 208 36 L 208 148 C 208 158, 200 164, 190 164 L 20 164 C 10 164, 4 158, 4 148 L 4 36 C 4 28, 10 24, 16 24 Z"
      fill="#1b63c9"
    />
    {/* Front body */}
    <rect x={4} y={36} width={204} height={128} rx={16} fill="url(#folderGrad)" />
    {/* Subtle top specular line */}
    <rect x={16} y={42} width={180} height={4} rx={2} fill="#ffffff" opacity={0.35} />
  </svg>
);

/**
 * Generic 3-dot window header bar (light or dark).
 */
export const WindowChrome: React.FC<{
  title: string;
  tone?: "light" | "dark";
  titleSize?: number;
}> = ({
  title,
  tone = "light",
  titleSize = 32,
}) => (
  <div
    style={{
      height: 76,
      padding: "0 32px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottom:
        tone === "light"
          ? "1px solid rgba(22,23,26,0.08)"
          : "1px solid rgba(255,255,255,0.08)",
    }}
  >
    <div style={{ display: "flex", gap: 14 }}>
      <span style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#ff5f56" }} />
      <span style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#ffbd2e" }} />
      <span style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#27c93f" }} />
    </div>
    <span
      style={{
        fontSize: titleSize,
        fontWeight: 600,
        color: tone === "light" ? THEME.textOnLightMuted : THEME.textOnDarkMuted,
      }}
    >
      {title}
    </span>
    <div style={{ width: 82 }} />
  </div>
);
