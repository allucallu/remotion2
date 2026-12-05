import React from "react";
import { spring } from "remotion";
import { evalCharAnimStyle, prog, TypeAnimPreset } from "../../lib/kmp";
import { DARK_THEME, LyricEvent } from "../../types/mv";

export interface DarkLockscreenProps {
  lyrics: LyricEvent[];
  sceneStartSec: number;
  tSec: number;
  fps: number;
  typeAnim: TypeAnimPreset;
  fontFamily: string;
  sender?: string;
  clockTime?: string;
  dateLabel?: string;
  statusTag?: string;
}

export const DarkLockscreen: React.FC<DarkLockscreenProps> = ({
  lyrics,
  sceneStartSec,
  tSec,
  fps,
  typeAnim,
  fontFamily,
  sender = "Ali Gatie",
  clockTime = "02:14",
  dateLabel = "Friday, December 4",
  statusTag = "now",
}) => {
  const localFrame = Math.max(0, Math.round((tSec - sceneStartSec) * fps));
  const clockSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.85 },
  });
  const breathY = Math.sin(tSec * 1.6) * 4;

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily,
        transform: `translate3d(0, ${breathY.toFixed(1)}px, 0)`,
      }}
    >
      {/* Clean Original Mobile Signal/Battery Bar (no third-party logos) */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 12px",
          marginBottom: 56,
          opacity: 0.62,
        }}
      >
        <span style={{ fontSize: 22, fontWeight: 600 }}>{clockTime}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
            <rect x="0" y="10" width="4" height="6" rx="1.2" fill="#FFFFFF" />
            <rect x="6.5" y="6.5" width="4" height="9.5" rx="1.2" fill="#FFFFFF" />
            <rect x="13" y="3.5" width="4" height="12.5" rx="1.2" fill="#FFFFFF" />
            <rect x="19.5" y="0" width="4" height="16" rx="1.2" fill="#FFFFFF" />
          </svg>
          <svg width="34" height="16" viewBox="0 0 34 16" fill="none">
            <rect x="1" y="1" width="28" height="14" rx="3.5" stroke="#FFFFFF" strokeWidth="1.8" />
            <rect x="4" y="4" width="20" height="8" rx="1.5" fill="#FFFFFF" />
            <rect x="31" y="4.5" width="2.5" height="7" rx="1.2" fill="#FFFFFF" />
          </svg>
        </div>
      </div>

      {/* Luminous Late-Night Clock */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: 68,
          opacity: Math.min(1, clockSpring * 1.4),
          transform: `translate3d(0, ${((1 - clockSpring) * 36).toFixed(1)}px, 0) scale(${(0.94 + clockSpring * 0.06).toFixed(4)})`,
        }}
      >
        <div
          style={{
            fontSize: 26,
            fontWeight: 400,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: DARK_THEME.fgMuted,
            marginBottom: 10,
          }}
        >
          {dateLabel}
        </div>
        <div
          style={{
            fontSize: 162,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            lineHeight: 0.94,
            color: "#FFFFFF",
            textShadow: "0 0 34px rgba(255, 255, 255, 0.36), 0 0 80px rgba(255, 255, 255, 0.14)",
          }}
        >
          {clockTime}
        </div>
      </div>

      {/* Frosted Glass Notification Cards (never appear before vocal trigger!) */}
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 22 }}>
        {lyrics.map((lyric, idx) => {
          const triggerT = lyric.startSec;
          const triggerF = Math.max(0, Math.round((triggerT - sceneStartSec) * fps));
          const cardSpring = spring({
            frame: Math.max(0, localFrame - triggerF),
            fps,
            config: { damping: 14, stiffness: 175, mass: 0.8 },
          });
          const appeared = tSec >= triggerT - 0.08;

          return (
            <div
              key={lyric.id}
              style={{
                width: "100%",
                padding: "32px 36px",
                borderRadius: 34,
                backgroundColor: DARK_THEME.glassBg,
                border: `1.5px solid ${DARK_THEME.glassBorder}`,
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                boxShadow: "0 28px 80px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
                opacity: appeared ? Math.min(1, cardSpring * 1.4) : 0,
                transform: `translate3d(0, ${((1 - cardSpring) * 64).toFixed(1)}px, 0) scale(${(0.9 + cardSpring * 0.1).toFixed(4)})`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 18,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      backgroundColor: "rgba(244, 63, 94, 0.18)",
                      border: "1px solid rgba(244, 63, 94, 0.45)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M21 11.5C21 16.19 16.97 20 12 20C10.52 20 9.12 19.66 7.89 19.06L3 20.5L4.35 16.45C3.5 15.05 3 13.34 3 11.5C3 6.81 7.03 3 12 3C16.97 3 21 6.81 21 11.5Z"
                        fill="#FFFFFF"
                      />
                    </svg>
                  </div>
                  <span style={{ fontSize: 26, fontWeight: 600 }}>{sender}</span>
                </div>
                <span style={{ fontSize: 22, fontWeight: 400, color: DARK_THEME.fgMuted }}>
                  {idx === 0 ? statusTag : "just now"}
                </span>
              </div>

              {/* Word-Synced Message Text (clean unsung preview, zero clipping!) */}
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
                  const q = prog(tSec, w.startSec - 0.04, 0.3);
                  const st = evalCharAnimStyle(typeAnim, q);
                  const isHero =
                    w.word.replace(/[^a-zA-Z0-9']/g, "").toLowerCase() ===
                    lyric.heroWord.toLowerCase();
                  const activeStyle = q > 0 ? st : { transform: "translateY(0px)", opacity: 0.24 };

                  return (
                    <span
                      key={`${lyric.id}_dlw_${wi}`}
                      style={{
                        display: "inline-block",
                        ...activeStyle,
                        color: isHero && q > 0.15 ? DARK_THEME.accent : "#FFFFFF",
                        textShadow:
                          q > 0.15
                            ? isHero
                              ? "0 0 28px rgba(244, 63, 94, 0.65)"
                              : "0 0 22px rgba(255, 255, 255, 0.45)"
                            : "none",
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
