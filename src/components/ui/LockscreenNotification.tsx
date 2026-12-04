import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LyricEvent, ThemePalette } from "../../types/mv";

export interface LockscreenNotificationProps {
  lyrics: LyricEvent[];
  moduleStartSec: number;
  sender?: string;
  clockTime?: string;
  dateLabel?: string;
  timestampLabel?: string;
  variant?: "single" | "stack";
  theme: ThemePalette;
  fontFamily: string;
  chromaPx: number;
}

const buildTextShadow = (theme: ThemePalette, chromaPx: number, active: boolean): string => {
  const parts: string[] = [];
  if (theme.isDark && active) {
    parts.push("0 0 28px rgba(255, 255, 255, 0.55)", "0 0 64px rgba(255, 255, 255, 0.22)");
  }
  if (chromaPx > 0.4) {
    const c = chromaPx.toFixed(1);
    parts.push(`${c}px 0 0 rgba(255, 48, 96, 0.65)`, `${-Number(c)}px 0 0 rgba(0, 224, 255, 0.65)`);
  }
  return parts.length > 0 ? parts.join(", ") : "none";
};

export const LockscreenNotification: React.FC<LockscreenNotificationProps> = ({
  lyrics,
  moduleStartSec,
  sender = "Ali Gatie",
  clockTime = "02:14",
  dateLabel = "Friday, December 4",
  timestampLabel = "now",
  variant = "single",
  theme,
  fontFamily,
  chromaPx,
}) => {
  // Inside <Sequence layout="none">, useCurrentFrame() is local to the sequence
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalSec = moduleStartSec + localFrame / fps;

  const clockSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });

  const lockOpacity = interpolate(localFrame, [0, Math.round(fps * 0.25)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Subtle idle vertical breath (deterministic sin wave)
  const breathY = Math.sin((localFrame / fps) * 1.8) * 5;

  return (
    <div
      style={{
        width: 920,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily,
        color: theme.fg,
        opacity: lockOpacity,
        transform: `translate3d(0, ${breathY.toFixed(2)}px, 0)`,
      }}
    >
      {/* Minimal Status Indicators (original SVG, zero third-party logos) */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 24px",
          marginBottom: 72,
          opacity: 0.68,
        }}
      >
        <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: "0.02em" }}>{clockTime}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <svg width="26" height="18" viewBox="0 0 26 18" fill="none">
            <rect x="0" y="11" width="4" height="7" rx="1.5" fill={theme.fg} />
            <rect x="7" y="7" width="4" height="11" rx="1.5" fill={theme.fg} />
            <rect x="14" y="4" width="4" height="14" rx="1.5" fill={theme.fg} />
            <rect x="21" y="0" width="4" height="18" rx="1.5" fill={theme.fg} />
          </svg>
          <svg width="36" height="18" viewBox="0 0 36 18" fill="none">
            <rect x="1" y="1" width="30" height="16" rx="4" stroke={theme.fg} strokeWidth="2" />
            <rect x="4" y="4" width="22" height="10" rx="2" fill={theme.fg} />
            <rect x="33" y="5" width="3" height="8" rx="1.5" fill={theme.fg} />
          </svg>
        </div>
      </div>

      {/* Lockscreen Date & Monumental Clock */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: variant === "stack" ? 64 : 88,
          transform: `translate3d(0, ${((1 - clockSpring) * 44).toFixed(1)}px, 0) scale(${(0.92 + clockSpring * 0.08).toFixed(4)})`,
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 400,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: theme.fgMuted,
            marginBottom: 12,
          }}
        >
          {dateLabel}
        </div>
        <div
          style={{
            fontSize: 164,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            lineHeight: 0.96,
            textShadow: buildTextShadow(theme, chromaPx, true),
          }}
        >
          {clockTime}
        </div>
      </div>

      {/* Notification Banner Stack */}
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 24 }}>
        {lyrics.map((lyric, idx) => {
          const triggerFrame = Math.max(0, Math.round((lyric.startSec - moduleStartSec) * fps));
          const cardSpring = spring({
            frame: Math.max(0, localFrame - triggerFrame),
            fps,
            config: { damping: 14, stiffness: 180, mass: 0.8 },
          });
          const visible = localFrame >= triggerFrame - 4;
          const cardScale = 0.84 + cardSpring * 0.16;
          const cardY = (1 - cardSpring) * 76;

          return (
            <div
              key={lyric.id}
              style={{
                width: "100%",
                padding: "34px 38px",
                borderRadius: theme.isDark ? 34 : 10,
                backgroundColor: theme.glassBg,
                border: `1.5px solid ${theme.glassBorder}`,
                backdropFilter: theme.glassBlurPx > 0 ? `blur(${theme.glassBlurPx}px)` : undefined,
                WebkitBackdropFilter: theme.glassBlurPx > 0 ? `blur(${theme.glassBlurPx}px)` : undefined,
                boxShadow: theme.isDark
                  ? "0 28px 80px rgba(0, 0, 0, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.12)"
                  : "10px 10px 0px #0D0D0D",
                opacity: visible ? Math.min(1, cardSpring * 1.4) : 0,
                transform: `translate3d(0, ${cardY.toFixed(1)}px, 0) scale(${cardScale.toFixed(4)})`,
              }}
            >
              {/* Notification Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 18,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      backgroundColor: theme.isDark ? "rgba(255,255,255,0.14)" : "#0D0D0D",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M21 11.5C21 16.1944 16.9706 20 12 20C10.52 20 9.124 19.662 7.893 19.062L3 20.5L4.35 16.45C3.498 15.05 3 13.34 3 11.5C3 6.80558 7.02944 3 12 3C16.9706 3 21 6.80558 21 11.5Z"
                        fill={theme.isDark ? "#FFFFFF" : "#F5F5F7"}
                      />
                    </svg>
                  </div>
                  <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.01em" }}>
                    {sender}
                  </span>
                </div>
                <span style={{ fontSize: 22, fontWeight: 400, color: theme.fgMuted }}>
                  {idx === 0 ? timestampLabel : "just now"}
                </span>
              </div>

              {/* Word-level illuminated message text */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "8px 14px",
                  fontSize: 48,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  letterSpacing: "-0.025em",
                }}
              >
                {lyric.words.map((w, wi) => {
                  const isSung = globalSec >= w.startSec - 0.03;
                  const isCurrent = globalSec >= w.startSec - 0.03 && globalSec <= w.endSec + 0.14;
                  const wordProg = spring({
                    frame: Math.max(0, Math.round((globalSec - w.startSec) * fps)),
                    fps,
                    config: { damping: 14, stiffness: 180, mass: 0.8 },
                  });
                  return (
                    <span
                      key={`${lyric.id}_w_${wi}`}
                      style={{
                        color: isSung ? theme.fg : theme.fgMuted,
                        opacity: isSung ? 1 : 0.34,
                        textShadow: buildTextShadow(theme, chromaPx, isCurrent),
                        transform: `translate3d(0, ${((1 - (isSung ? wordProg : 0)) * 12).toFixed(1)}px, 0)`,
                        display: "inline-block",
                      }}
                    >
                      {w.word}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
