import React from "react";
import { AbsoluteFill } from "remotion";
import { createBeats } from "../../lib/kmp";
import { DARK_THEME, SongActRole } from "../../types/mv";

export interface DarkStageFrameProps {
  sceneNumber: string;
  totalScenes: number;
  role: SongActRole;
  accentGlow: number;
  tSec: number;
  bpm: number;
  beatOffset: number;
  fontFamily: string;
  children: React.ReactNode;
}

/**
 * Dark Editorial Stage Frame:
 * - Deep Obsidian (#070709) with subtle beat-responsive rose/white studio falloff
 * - Strict TikTok/Reels safe area (165px top, 340px bottom, 76px left, 92px right)
 * - Zero meaningless filler decorations (no random dust/grids/empty frames)
 */
export const DarkStageFrame: React.FC<DarkStageFrameProps> = ({
  sceneNumber,
  totalScenes,
  role,
  accentGlow,
  tSec,
  bpm,
  beatOffset,
  fontFamily,
  children,
}) => {
  const B = createBeats(bpm, beatOffset);
  const isBeatActive = role === "drop" || role === "climax";
  const pulse = isBeatActive ? B.pulse(tSec, 7.5) : B.pulse(tSec, 9) * 0.25;
  const glowOp = Math.min(0.45, 0.08 + accentGlow * 0.22 + pulse * 0.14);
  const cx = 50 + Math.sin(tSec * 0.32) * 8;
  const cy = 44 + Math.cos(tSec * 0.28) * 6;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DARK_THEME.bg,
        color: DARK_THEME.fg,
        fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Subtle Studio Lighting Falloff (Obsidian + restrained Crimson-Rose emotional halo) */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(ellipse 72% 58% at ${cx.toFixed(1)}% ${cy.toFixed(1)}%, rgba(244, 63, 94, ${glowOp.toFixed(3)}) 0%, transparent 66%),
            radial-gradient(ellipse 85% 65% at 50% 48%, rgba(255, 255, 255, ${(0.045 + pulse * 0.035).toFixed(3)}) 0%, transparent 72%)
          `,
          pointerEvents: "none",
        }}
      />

      {/* Minimal Editorial Top Header (respects 100px safe margin) */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 76,
          right: 92,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 16,
          borderBottom: `1px solid ${DARK_THEME.rule}`,
          fontSize: 20,
          fontWeight: 500,
          letterSpacing: "0.24em",
          textTransform: "uppercase",
          color: DARK_THEME.fgMuted,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: isBeatActive ? DARK_THEME.accent : "#FFFFFF",
              boxShadow: isBeatActive
                ? `0 0 14px ${DARK_THEME.accent}`
                : "0 0 10px rgba(255,255,255,0.65)",
              transform: `scale(${(0.9 + pulse * 0.45).toFixed(3)})`,
            }}
          />
          <span>
            {sceneNumber} / {String(totalScenes).padStart(2, "0")}
          </span>
        </div>
        <span style={{ opacity: 0.72 }}>{role}</span>
      </div>

      {/* Main Content Safe Zone (TikTok/Reels protected) */}
      <AbsoluteFill
        style={{
          padding: "165px 92px 340px 76px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Subtle Bottom Editorial Signature (above Reels caption area) */}
      <div
        style={{
          position: "absolute",
          bottom: 274,
          left: 76,
          right: 92,
          paddingTop: 14,
          borderTop: `1px solid ${DARK_THEME.rule}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 19,
          fontWeight: 400,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: DARK_THEME.fgMuted,
          opacity: 0.65,
        }}
      >
        <span>ALI GATIE • IT&apos;S YOU</span>
        <span>02:14 AM</span>
      </div>
    </AbsoluteFill>
  );
};
