import React from "react";
import { spring } from "remotion";
import { evalCharAnimStyle, prog, TypeAnimPreset } from "../../lib/kmp";
import { LyricEvent, SWISS_THEME, SwissSurfaceId } from "../../types/mv";

export interface SwissPlayerCardProps {
  lyrics: LyricEvent[];
  sceneStartSec: number;
  tSec: number;
  globalFrame: number;
  totalDurationFrames: number;
  fps: number;
  surface: SwissSurfaceId;
  typeAnim: TypeAnimPreset;
  trackTitle: string;
  artist: string;
  statusTag?: string;
  displayFont: string;
  monoFont: string;
}

const fmtTime = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export const SwissPlayerCard: React.FC<SwissPlayerCardProps> = ({
  lyrics,
  sceneStartSec,
  tSec,
  globalFrame,
  totalDurationFrames,
  fps,
  surface,
  typeAnim,
  trackTitle,
  artist,
  statusTag = "NOW PLAYING",
  displayFont,
  monoFont,
}) => {
  const pal = SWISS_THEME[surface];
  const localFrame = Math.max(0, Math.round((tSec - sceneStartSec) * fps));
  const cardSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.8 },
  });

  const progressRatio = Math.max(0, Math.min(1, globalFrame / Math.max(1, totalDurationFrames)));
  const discDeg = tSec * 28;

  return (
    <div
      style={{
        width: "100%",
        backgroundColor: pal.cardBg,
        color: pal.cardFg,
        border: `3px solid ${pal.cardBorder}`,
        boxShadow: surface === "ink" ? "14px 14px 0px #E5A91A" : "14px 14px 0px #0D0D0D",
        padding: "36px 36px 34px",
        transform: `scale(${(0.9 + cardSpring * 0.1).toFixed(4)}) translateY(${((1 - cardSpring) * 48).toFixed(1)}px)`,
        opacity: Math.min(1, cardSpring * 1.4),
      }}
    >
      {/* Swiss Player Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 26,
          paddingBottom: 28,
          marginBottom: 28,
          borderBottom: "3px solid #0D0D0D",
        }}
      >
        <div
          style={{
            width: 126,
            height: 126,
            backgroundColor: "#0D0D0D",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg width="96" height="96" viewBox="0 0 96 96" style={{ transform: `rotate(${discDeg.toFixed(1)}deg)` }}>
            <circle cx="48" cy="48" r="42" stroke="#E5A91A" strokeWidth="3" fill="none" />
            <circle cx="48" cy="48" r="28" stroke="#F5F5F7" strokeWidth="2" strokeDasharray="14 8" fill="none" />
            <circle cx="48" cy="48" r="10" fill="#E5A91A" />
          </svg>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: monoFont, fontSize: 20, fontWeight: 700, letterSpacing: "0.14em", opacity: 0.65, marginBottom: 6 }}>
            {statusTag}
          </div>
          <div style={{ fontFamily: displayFont, fontSize: 56, fontWeight: 900, lineHeight: 0.96, letterSpacing: "-0.03em" }}>
            {trackTitle}
          </div>
          <div style={{ fontFamily: monoFont, fontSize: 26, fontWeight: 600, marginTop: 8, opacity: 0.72 }}>
            {artist}
          </div>
        </div>
      </div>

      {/* Highlighted Synced Lyrics Stack (all support lines >= 36px!) */}
      <div style={{ display: "flex", flexDirection: "column", gap: 22, marginBottom: 32 }}>
        {lyrics.map((lyric) => {
          const isActive = tSec >= lyric.startSec - 0.08 && tSec <= lyric.endSec + 0.25;
          const isPast = tSec > lyric.endSec + 0.25;
          const qLine = prog(tSec, lyric.startSec - 0.06, 0.34);
          const animStyle = isActive ? evalCharAnimStyle(typeAnim, qLine) : {};

          return (
            <div
              key={lyric.id}
              style={{
                padding: isActive ? "16px 20px" : "4px 6px",
                backgroundColor: isActive ? "#E5A91A" : "transparent",
                border: isActive ? "3px solid #0D0D0D" : "3px solid transparent",
                display: "flex",
                flexWrap: "wrap",
                gap: "6px 12px",
                fontFamily: isActive ? displayFont : monoFont,
                fontSize: isActive ? 50 : 36,
                fontWeight: isActive ? 900 : 600,
                lineHeight: 1.08,
                letterSpacing: isActive ? "-0.02em" : "0em",
                textTransform: isActive ? "uppercase" : "none",
                opacity: isActive ? 1 : isPast ? 0.38 : 0.28,
                ...animStyle,
              }}
            >
              {lyric.words.map((w, wi) => {
                const sung = tSec >= w.startSec - 0.03;
                return (
                  <span key={`${lyric.id}_spw_${wi}`} style={{ opacity: isActive ? (sung ? 1 : 0.35) : 1 }}>
                    {w.word}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Live Progress Bar synced directly to frame / durationInFrames */}
      <div>
        <div style={{ width: "100%", height: 14, border: "3px solid #0D0D0D", backgroundColor: "#F5F5F7" }}>
          <div style={{ width: `${(progressRatio * 100).toFixed(2)}%`, height: "100%", backgroundColor: "#0D0D0D" }} />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 12,
            fontFamily: monoFont,
            fontSize: 22,
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <span>{fmtTime(9 + globalFrame / fps)}</span>
          <span>{fmtTime(9 + totalDurationFrames / fps)}</span>
        </div>
      </div>
    </div>
  );
};
