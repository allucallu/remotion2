import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LyricEvent, ThemePalette } from "../../types/mv";

export interface SpotifyPlayerCardProps {
  lyrics: LyricEvent[];
  moduleStartSec: number;
  globalFrame: number;
  totalDurationFrames: number;
  trackTitle: string;
  artist: string;
  variant?: "single" | "climax";
  theme: ThemePalette;
  fontFamily: string;
  chromaPx: number;
}

const formatMMSS = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${String(ss).padStart(2, "0")}`;
};

const buildTextShadow = (theme: ThemePalette, chromaPx: number, active: boolean): string => {
  const parts: string[] = [];
  if (theme.isDark && active) {
    parts.push("0 0 30px rgba(255, 255, 255, 0.58)", "0 0 70px rgba(255, 255, 255, 0.22)");
  }
  if (chromaPx > 0.4) {
    const c = chromaPx.toFixed(1);
    parts.push(`${c}px 0 0 rgba(255, 48, 96, 0.68)`, `${-Number(c)}px 0 0 rgba(0, 224, 255, 0.68)`);
  }
  return parts.length > 0 ? parts.join(", ") : "none";
};

export const SpotifyPlayerCard: React.FC<SpotifyPlayerCardProps> = ({
  lyrics,
  moduleStartSec,
  globalFrame,
  totalDurationFrames,
  trackTitle,
  artist,
  variant = "single",
  theme,
  fontFamily,
  chromaPx,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalSec = moduleStartSec + localFrame / fps;

  const cardSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });

  // Live progress synced strictly to globalFrame / totalDurationFrames
  const progressRatio = Math.max(0, Math.min(1, globalFrame / Math.max(1, totalDurationFrames)));
  const currentSongSec = 9 + globalFrame / fps; // original clip starts at 00:09
  const totalSongSec = 9 + totalDurationFrames / fps;

  // Deterministic vinyl/artwork rotation
  const artRot = (globalFrame / fps) * 18;

  return (
    <div
      style={{
        width: 920,
        padding: "46px 46px 44px",
        borderRadius: theme.isDark ? 42 : 12,
        backgroundColor: theme.glassBg,
        border: `1.5px solid ${theme.glassBorder}`,
        backdropFilter: theme.glassBlurPx > 0 ? `blur(${theme.glassBlurPx}px)` : undefined,
        WebkitBackdropFilter: theme.glassBlurPx > 0 ? `blur(${theme.glassBlurPx}px)` : undefined,
        boxShadow: theme.isDark
          ? "0 40px 110px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.16)"
          : "14px 14px 0px #0D0D0D",
        fontFamily,
        color: theme.fg,
        transform: `scale(${(0.86 + cardSpring * 0.14).toFixed(4)}) translate3d(0, ${((1 - cardSpring) * 65).toFixed(1)}px, 0)`,
        opacity: Math.min(1, cardSpring * 1.4),
      }}
    >
      {/* Track Header with Editorial Monochrome Artwork */}
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginBottom: 42 }}>
        <div
          style={{
            width: 148,
            height: 148,
            borderRadius: theme.isDark ? 24 : 6,
            background: theme.isDark
              ? "linear-gradient(135deg, #1b1b22 0%, #09090d 100%)"
              : "#0D0D0D",
            border: `1.5px solid ${theme.glassBorder}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          {/* Minimalist kinetic vinyl rings (pure vector artwork) */}
          <svg
            width="116"
            height="116"
            viewBox="0 0 116 116"
            style={{ transform: `rotate(${artRot.toFixed(1)}deg)` }}
          >
            <circle cx="58" cy="58" r="50" stroke="rgba(255,255,255,0.22)" strokeWidth="2" fill="none" />
            <circle cx="58" cy="58" r="36" stroke="rgba(255,255,255,0.34)" strokeWidth="1.5" strokeDasharray="16 10" fill="none" />
            <circle cx="58" cy="58" r="22" stroke="rgba(255,255,255,0.6)" strokeWidth="2" fill="none" />
            <circle cx="58" cy="58" r="7" fill="#FFFFFF" />
          </svg>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 20,
              fontWeight: 500,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: theme.fgMuted,
              marginBottom: 10,
            }}
          >
            {variant === "climax" ? "CHORUS • LIVE LYRICS" : "NOW PLAYING"}
          </div>
          <div
            style={{
              fontSize: 54,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              textShadow: buildTextShadow(theme, chromaPx, true),
            }}
          >
            {trackTitle}
          </div>
          <div style={{ fontSize: 30, fontWeight: 400, color: theme.fgMuted, marginTop: 8 }}>
            {artist}
          </div>
        </div>
      </div>

      {/* Highlighted Synchronized Lyrics Stack */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 28,
          padding: "34px 32px",
          borderRadius: theme.isDark ? 26 : 8,
          backgroundColor: theme.isDark ? "rgba(0, 0, 0, 0.34)" : "rgba(13, 13, 13, 0.06)",
          border: `1px solid ${theme.glassBorder}`,
          marginBottom: 40,
        }}
      >
        {lyrics.map((lyric) => {
          const isActiveLine = globalSec >= lyric.startSec - 0.08 && globalSec <= lyric.endSec + 0.25;
          const isPastLine = globalSec > lyric.endSec + 0.25;
          const lineSpring = spring({
            frame: Math.max(0, Math.round((globalSec - lyric.startSec) * fps)),
            fps,
            config: { damping: 14, stiffness: 180, mass: 0.8 },
          });

          return (
            <div
              key={lyric.id}
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "6px 14px",
                fontSize: isActiveLine ? 52 : 38,
                fontWeight: isActiveLine ? 800 : 500,
                lineHeight: 1.18,
                letterSpacing: "-0.025em",
                opacity: isActiveLine ? 1 : isPastLine ? 0.38 : 0.24,
                transform: `translate3d(${isActiveLine ? ((1 - lineSpring) * -18).toFixed(1) : "0"}px, 0, 0)`,
              }}
            >
              {lyric.words.map((w, wi) => {
                const isSung = globalSec >= w.startSec - 0.03;
                return (
                  <span
                    key={`${lyric.id}_pw_${wi}`}
                    style={{
                      color: theme.fg,
                      opacity: isActiveLine ? (isSung ? 1 : 0.36) : 1,
                      textShadow: buildTextShadow(theme, chromaPx, isActiveLine && isSung),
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

      {/* Live Progress Bar synced to frame / durationInFrames */}
      <div>
        <div
          style={{
            width: "100%",
            height: 10,
            borderRadius: 999,
            backgroundColor: theme.isDark ? "rgba(255,255,255,0.14)" : "rgba(13,13,13,0.18)",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <div
            style={{
              width: `${(progressRatio * 100).toFixed(2)}%`,
              height: "100%",
              borderRadius: 999,
              backgroundColor: theme.fg,
              boxShadow: theme.isDark ? "0 0 22px rgba(255,255,255,0.75)" : "none",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 14,
            fontSize: 22,
            fontWeight: 500,
            color: theme.fgMuted,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <span>{formatMMSS(currentSongSec)}</span>
          <span>{formatMMSS(totalSongSec)}</span>
        </div>
      </div>

      {/* Minimal Transport Controls (clean original SVG) */}
      <div
        style={{
          marginTop: 28,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 54,
        }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <path d="M19 20L9 12L19 4V20Z" fill={theme.fg} opacity="0.7" />
          <rect x="5" y="4" width="2.5" height="16" rx="1" fill={theme.fg} opacity="0.7" />
        </svg>
        <div
          style={{
            width: 82,
            height: 82,
            borderRadius: "50%",
            backgroundColor: theme.fg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: theme.isDark ? "0 0 32px rgba(255,255,255,0.35)" : "none",
          }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
            <rect x="6" y="4" width="4.5" height="16" rx="1.5" fill={theme.bg} />
            <rect x="13.5" y="4" width="4.5" height="16" rx="1.5" fill={theme.bg} />
          </svg>
        </div>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <path d="M5 4L15 12L5 20V4Z" fill={theme.fg} opacity="0.7" />
          <rect x="16.5" y="4" width="2.5" height="16" rx="1" fill={theme.fg} opacity="0.7" />
        </svg>
      </div>
    </div>
  );
};
