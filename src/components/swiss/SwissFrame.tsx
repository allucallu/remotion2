import React from "react";
import { AbsoluteFill } from "remotion";
import { createBeats } from "../../lib/kmp";
import { SongSectionRole, SWISS_THEME, SwissSurfaceId } from "../../types/mv";

export interface SwissFrameProps {
  surface: SwissSurfaceId;
  sceneNumber: string;
  totalScenes: number;
  role: SongSectionRole;
  tSec: number;
  bpm: number;
  beatOffset: number;
  monoFont: string;
  children: React.ReactNode;
}

/**
 * Swiss Grotesque structural chrome:
 * - Saturated flat color surface (#E5A91A / #F5F5F7 / #0D0D0D)
 * - Hairline rules, scene number (01/14), live beat marker
 * - Strict TikTok/Reels safe padding (>=150px top, >=380px bottom, >=80px sides)
 */
export const SwissFrame: React.FC<SwissFrameProps> = ({
  surface,
  sceneNumber,
  totalScenes,
  role,
  tSec,
  bpm,
  beatOffset,
  monoFont,
  children,
}) => {
  const pal = SWISS_THEME[surface];
  const B = createBeats(bpm, beatOffset);
  const pulse = B.pulse(tSec, 8);
  const beatNum = Math.max(1, B.index(tSec) + 1);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: pal.bg,
        color: pal.fg,
        overflow: "hidden",
      }}
    >
      {/* Subtle Swiss Architectural Corner Bleed Block (strictly geometric, zero random filler) */}
      {role === "chorus" && (
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -120,
            width: 360,
            height: 360,
            border: `2px solid ${pal.rule}`,
            transform: `rotate(45deg) scale(${(1 + pulse * 0.06).toFixed(4)})`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Top Swiss Hairline Meta Header (sits cleanly at 110px safe edge) */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 72,
          right: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 18,
          borderBottom: `2px solid ${pal.rule}`,
          fontFamily: monoFont,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span
            style={{
              display: "inline-block",
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: role === "chorus" ? pal.accent : pal.fg,
              transform: `scale(${(0.85 + pulse * 0.45).toFixed(3)})`,
            }}
          />
          <span>
            {sceneNumber} / {String(totalScenes).padStart(2, "0")}
          </span>
        </div>
        <div style={{ opacity: 0.78 }}>{role}</div>
        <div style={{ fontVariantNumeric: "tabular-nums", opacity: 0.78 }}>
          BT.{String(beatNum).padStart(3, "0")}
        </div>
      </div>

      {/* Main Content Safe Zone (150px top, 360px bottom, 72px left, 96px right for Reels UI) */}
      <AbsoluteFill
        style={{
          padding: "170px 92px 340px 72px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Bottom Swiss Structural Ruler (above Reels caption bar) */}
      <div
        style={{
          position: "absolute",
          bottom: 270,
          left: 72,
          right: 92,
          paddingTop: 14,
          borderTop: `2px solid ${pal.rule}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: monoFont,
          fontSize: 20,
          fontWeight: 500,
          letterSpacing: "0.12em",
          opacity: 0.72,
        }}
      >
        <span>ALI GATIE — IT&apos;S YOU</span>
        <span>SWISS UI // {bpm} BPM</span>
      </div>
    </AbsoluteFill>
  );
};
