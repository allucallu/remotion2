import React from "react";
import { FONTS } from "../core/fonts";
import { THEME } from "../core/theme";

interface StatusBarProps {
  tone?: "dark" | "light";
  time?: string;
}

/**
 * Generic phone status bar (9:41 + simple SVG signal/wifi/battery icons).
 */
export const StatusBar: React.FC<StatusBarProps> = ({
  tone = "dark",
  time = "9:41",
}) => {
  const color = tone === "dark" ? THEME.textOnDark : THEME.textOnLight;
  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: 58,
        right: 58,
        height: 44,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        color,
        fontFamily: FONTS.ui,
        fontSize: 30,
        fontWeight: 600,
        letterSpacing: "-0.02em",
        pointerEvents: "none",
      }}
    >
      <span>{time}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {/* Signal bars */}
        <svg width={32} height={22} viewBox="0 0 32 22">
          <rect x={1} y={14} width={5} height={7} rx={1.5} fill={color} />
          <rect x={9} y={10} width={5} height={11} rx={1.5} fill={color} />
          <rect x={17} y={5} width={5} height={16} rx={1.5} fill={color} />
          <rect x={25} y={1} width={5} height={20} rx={1.5} fill={color} />
        </svg>
        {/* Wifi arcs */}
        <svg width={28} height={22} viewBox="0 0 28 22" fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round">
          <path d="M 3 7 Q 14 -1, 25 7" />
          <path d="M 7 12 Q 14 7, 21 12" />
          <circle cx={14} cy={18} r={2.2} fill={color} stroke="none" />
        </svg>
        {/* Battery */}
        <svg width={44} height={22} viewBox="0 0 44 22">
          <rect x={1.5} y={2.5} width={36} height={17} rx={4.5} fill="none" stroke={color} strokeWidth={2.4} opacity={0.85} />
          <rect x={5} y={6} width={26} height={10} rx={2} fill={color} />
          <rect x={39.5} y={7.5} width={3} height={7} rx={1.2} fill={color} opacity={0.7} />
        </svg>
      </div>
    </div>
  );
};
