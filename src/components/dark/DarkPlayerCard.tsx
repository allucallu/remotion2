import React from "react";
import { spring } from "remotion";
import { evalCharAnimStyle, prog, TypeAnimPreset } from "../../lib/kmp";
import { DARK_THEME, LyricEvent } from "../../types/mv";

export interface DarkPlayerCardProps {
  lyrics: LyricEvent[];
  sceneStartSec: number;
  tSec: number;
  globalFrame: number;
  totalDurationFrames: number;
  fps: number;
  typeAnim: TypeAnimPreset;
  trackTitle: string;
  artist: string;
  statusTag?: string;
  isClimax?: boolean;
  fontFamily: string;
}

const fmt = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export const DarkPlayerCard: React.FC<DarkPlayerCardProps> = ({
  lyrics,
  sceneStartSec,
  tSec,
  globalFrame,
  totalDurationFrames,
  fps,
  typeAnim,
  trackTitle,
  artist,
  statusTag = "NOW PLAYING",
  isClimax = false,
  fontFamily,
}) => {
  const localFrame = Math.max(0, Math.round((tSec - sceneStartSec) * fps));
  const cardSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.8 },
  });

  const ratio = Math.max(0, Math.min(1, globalFrame / Math.max(1, totalDurationFrames)));
  const discDeg = tSec * 20;

  return (
    <div
      style={{
        width: "100%",
        padding: "42px 42px 38px",
        borderRadius: 40,
        backgroundColor: DARK_THEME.glassBg,
        border: `1.5px solid ${isClimax ? "rgba(244, 63, 94, 0.42)" : DARK_THEME.glassBorder}`,
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        boxShadow: isClimax
          ? "0 36px 110px rgba(0, 0, 0, 0.72), 0 0 60px rgba(244, 63, 94, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.18)"
          : "0 36px 100px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
        fontFamily,
        opacity: Math.min(1, cardSpring * 1.4),
        transform: `scale(${(0.9 + cardSpring * 0.1).toFixed(4)}) translate3d(0, ${((1 - cardSpring) * 48).toFixed(1)}px, 0)`,
      }}
    >
      {/* Track Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 26, marginBottom: 34 }}>
        <div
          style={{
            width: 132,
            height: 132,
            borderRadius: 24,
            background: "linear-gradient(135deg, #1b1520 0%, #09090d 100%)",
            border: `1.5px solid ${DARK_THEME.glassBorder}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg width="102" height="102" viewBox="0 0 102 102" style={{ transform: `rotate(${discDeg.toFixed(1)}deg)` }}>
            <circle cx="51" cy="51" r="44" stroke="rgba(255,255,255,0.22)" strokeWidth="2" fill="none" />
            <circle cx="51" cy="51" r="30" stroke={isClimax ? DARK_THEME.accent : "rgba(255,255,255,0.4)"} strokeWidth="1.8" strokeDasharray="16 10" fill="none" />
            <circle cx="51" cy="51" r="16" stroke="rgba(255,255,255,0.65)" strokeWidth="2" fill="none" />
            <circle cx="51" cy="51" r="6" fill={isClimax ? DARK_THEME.accent : "#FFFFFF"} />
          </svg>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 19, fontWeight: 500, letterSpacing: "0.24em", color: isClimax ? DARK_THEME.accent : DARK_THEME.fgMuted, marginBottom: 8 }}>
            {statusTag}
          </div>
          <div style={{ fontSize: 52, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.04, textShadow: "0 0 28px rgba(255,255,255,0.3)" }}>
            {trackTitle}
          </div>
          <div style={{ fontSize: 28, fontWeight: 400, color: DARK_THEME.fgMuted, marginTop: 6 }}>
            {artist}
          </div>
        </div>
      </div>

      {/* Highlighted Synced Lyrics Stack (support text >= 36px readable on mobile) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
          padding: "30px 28px",
          borderRadius: 26,
          backgroundColor: "rgba(0, 0, 0, 0.36)",
          border: `1px solid ${DARK_THEME.rule}`,
          marginBottom: 34,
        }}
      >
        {lyrics.map((lyric) => {
          const isActive = tSec >= lyric.startSec - 0.08 && tSec <= lyric.endSec + 0.25;
          const isPast = tSec > lyric.endSec + 0.25;
          const qLine = prog(tSec, lyric.startSec - 0.06, 0.36);
          const animSt = isActive ? evalCharAnimStyle(typeAnim, qLine) : {};

          return (
            <div
              key={lyric.id}
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "6px 13px",
                fontSize: isActive ? 48 : 36,
                fontWeight: isActive ? 800 : 400,
                lineHeight: 1.18,
                letterSpacing: "-0.02em",
                opacity: isActive ? 1 : isPast ? 0.38 : 0.24,
                ...animSt,
              }}
            >
              {lyric.words.map((w, wi) => {
                const sung = tSec >= w.startSec - 0.03;
                const isHero =
                  w.word.replace(/[^a-zA-Z0-9']/g, "").toLowerCase() ===
                  lyric.heroWord.toLowerCase();
                return (
                  <span
                    key={`${lyric.id}_dpw_${wi}`}
                    style={{
                      color: isActive && sung && isHero ? DARK_THEME.accent : "#FFFFFF",
                      opacity: isActive ? (sung ? 1 : 0.34) : 1,
                      textShadow:
                        isActive && sung
                          ? isHero
                            ? "0 0 28px rgba(244, 63, 94, 0.65)"
                            : "0 0 24px rgba(255, 255, 255, 0.48)"
                          : "none",
                    }}
                  >
                    {w.word}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Live Progress Bar synced strictly to frame / durationInFrames */}
      <div>
        <div style={{ width: "100%", height: 8, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
          <div
            style={{
              width: `${(ratio * 100).toFixed(2)}%`,
              height: "100%",
              borderRadius: 999,
              backgroundColor: isClimax ? DARK_THEME.accent : "#FFFFFF",
              boxShadow: isClimax ? `0 0 20px ${DARK_THEME.accent}` : "0 0 18px rgba(255,255,255,0.65)",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 12,
            fontSize: 21,
            fontWeight: 500,
            color: DARK_THEME.fgMuted,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <span>{fmt(9 + globalFrame / fps)}</span>
          <span>{fmt(9 + totalDurationFrames / fps)}</span>
        </div>
      </div>

      {/* Minimal Original Transport Icons */}
      <div style={{ marginTop: 24, display: "flex", alignItems: "center", justifyContent: "center", gap: 48 }}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
          <path d="M19 20L9 12L19 4V20Z" fill="#FFFFFF" opacity="0.65" />
          <rect x="5" y="4" width="2.4" height="16" rx="1" fill="#FFFFFF" opacity="0.65" />
        </svg>
        <div
          style={{
            width: 74,
            height: 74,
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 28px rgba(255,255,255,0.3)",
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <rect x="6" y="4" width="4.5" height="16" rx="1.5" fill="#070709" />
            <rect x="13.5" y="4" width="4.5" height="16" rx="1.5" fill="#070709" />
          </svg>
        </div>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
          <path d="M5 4L15 12L5 20V4Z" fill="#FFFFFF" opacity="0.65" />
          <rect x="16.6" y="4" width="2.4" height="16" rx="1" fill="#FFFFFF" opacity="0.65" />
        </svg>
      </div>
    </div>
  );
};
