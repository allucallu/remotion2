import React from "react";
import { spring } from "remotion";
import { typewriterText } from "../../lib/kmp";
import { DARK_THEME, LyricEvent } from "../../types/mv";

export interface DarkChatBubbleProps {
  lyrics: LyricEvent[];
  sceneStartSec: number;
  tSec: number;
  fps: number;
  variant: "chat" | "note";
  fontFamily: string;
  sender?: string;
  statusTag?: string;
}

export const DarkChatBubble: React.FC<DarkChatBubbleProps> = ({
  lyrics,
  sceneStartSec,
  tSec,
  fps,
  variant,
  fontFamily,
  sender = "Ali Gatie",
  statusTag = "02:14 AM",
}) => {
  const localFrame = Math.max(0, Math.round((tSec - sceneStartSec) * fps));
  const enterSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 165, mass: 0.8 },
  });

  if (variant === "note") {
    const activeIdx = Math.max(
      0,
      lyrics.reduce((acc, l, idx) => (tSec >= l.startSec - 0.06 ? idx : acc), 0)
    );
    const active = lyrics[activeIdx] || lyrics[0];
    const cps = Math.max(16, Math.ceil(active.text.length / Math.max(0.6, active.endSec - active.startSec - 0.16)));
    const typed = typewriterText(active.text, tSec, active.startSec, cps, true);

    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily,
          opacity: Math.min(1, enterSpring * 1.4),
          transform: `translate3d(0, ${((1 - enterSpring) * 48).toFixed(1)}px, 0) scale(${(0.92 + enterSpring * 0.08).toFixed(4)})`,
        }}
      >
        {/* Frosted Floating Social Note Card */}
        <div
          style={{
            width: "100%",
            padding: "44px 44px",
            borderRadius: 40,
            backgroundColor: DARK_THEME.glassBg,
            border: `1.5px solid ${DARK_THEME.glassBorder}`,
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            boxShadow: "0 32px 90px rgba(0, 0, 0, 0.64), inset 0 1px 0 rgba(255, 255, 255, 0.15)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 24,
              fontSize: 22,
              fontWeight: 500,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: DARK_THEME.fgMuted,
            }}
          >
            <span>{statusTag}</span>
            <span style={{ color: DARK_THEME.accent }}>●</span>
          </div>

          {/* Previous lines softly visible (>=36px mobile readable) */}
          {lyrics.slice(0, activeIdx).map((pl) => (
            <div
              key={pl.id}
              style={{
                fontSize: 36,
                fontWeight: 400,
                lineHeight: 1.28,
                color: DARK_THEME.fgMuted,
                opacity: 0.56,
                marginBottom: 16,
              }}
            >
              {pl.text}
            </div>
          ))}

          {/* Active Typed Thought */}
          <div
            style={{
              fontSize: 56,
              fontWeight: 700,
              lineHeight: 1.18,
              letterSpacing: "-0.025em",
              color: "#FFFFFF",
              minHeight: 148,
              textShadow: "0 0 28px rgba(255, 255, 255, 0.35)",
            }}
          >
            {typed}
          </div>
        </div>

        {/* Thought-bubble connectors + Author Pill */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 18, gap: 10 }}>
          <div style={{ width: 22, height: 22, borderRadius: "50%", backgroundColor: DARK_THEME.glassBg, border: `1px solid ${DARK_THEME.glassBorder}` }} />
          <div style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: DARK_THEME.glassBg, border: `1px solid ${DARK_THEME.glassBorder}` }} />
          <div
            style={{
              marginTop: 6,
              padding: "12px 26px",
              borderRadius: 999,
              backgroundColor: DARK_THEME.glassBg,
              border: `1px solid ${DARK_THEME.glassBorder}`,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                backgroundColor: "rgba(244, 63, 94, 0.22)",
                border: "1px solid rgba(244, 63, 94, 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              AG
            </div>
            <span style={{ fontSize: 24, fontWeight: 600 }}>{sender}</span>
          </div>
        </div>
      </div>
    );
  }

  // Late-Night Messaging Thread Variant
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 26, fontFamily }}>
      {/* Clean Minimal Thread Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 10px 18px",
          borderBottom: `1px solid ${DARK_THEME.rule}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.12)",
              border: `1px solid ${DARK_THEME.glassBorder}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            AG
          </div>
          <div>
            <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.01em" }}>{sender}</div>
            <div style={{ fontSize: 20, fontWeight: 400, color: DARK_THEME.fgMuted }}>Active now</div>
          </div>
        </div>
        <span style={{ fontSize: 20, fontWeight: 500, color: DARK_THEME.fgMuted, letterSpacing: "0.08em" }}>
          {statusTag}
        </span>
      </div>

      {/* Sequential Frosted Chat Bubbles */}
      {lyrics.map((lyric, idx) => {
        const triggerF = Math.max(0, Math.round((lyric.startSec - sceneStartSec) * fps));
        const bSpring = spring({
          frame: Math.max(0, localFrame - triggerF),
          fps,
          config: { damping: 14, stiffness: 175, mass: 0.8 },
        });
        const appeared = tSec >= lyric.startSec - 0.08;
        const isOutgoing = idx % 2 === 1;
        const cps = Math.max(17, Math.ceil(lyric.text.length / Math.max(0.55, lyric.endSec - lyric.startSec - 0.14)));
        const done = tSec >= lyric.endSec - 0.12;
        const shown = typewriterText(lyric.text, tSec, lyric.startSec, cps, !done);

        return (
          <div
            key={lyric.id}
            style={{
              alignSelf: isOutgoing ? "flex-end" : "flex-start",
              maxWidth: "90%",
              padding: "28px 34px 22px",
              borderRadius: isOutgoing ? "32px 32px 10px 32px" : "32px 32px 32px 10px",
              backgroundColor: isOutgoing ? DARK_THEME.glassBgStrong : DARK_THEME.glassBg,
              border: `1.5px solid ${isOutgoing ? "rgba(244, 63, 94, 0.34)" : DARK_THEME.glassBorder}`,
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              boxShadow: "0 24px 70px rgba(0, 0, 0, 0.52)",
              opacity: appeared ? Math.min(1, bSpring * 1.4) : 0,
              transform: `translate3d(${((1 - bSpring) * (isOutgoing ? 52 : -52)).toFixed(1)}px, ${((1 - bSpring) * 28).toFixed(1)}px, 0) scale(${(0.9 + bSpring * 0.1).toFixed(4)})`,
            }}
          >
            <div
              style={{
                fontSize: 48,
                fontWeight: 600,
                lineHeight: 1.22,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                textShadow: !done ? "0 0 24px rgba(255, 255, 255, 0.35)" : "none",
              }}
            >
              {shown}
            </div>
            <div
              style={{
                marginTop: 12,
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                gap: 8,
                fontSize: 19,
                color: DARK_THEME.fgMuted,
              }}
            >
              <span>{statusTag}</span>
              <svg width="24" height="14" viewBox="0 0 24 14" fill="none">
                <path d="M1.5 7.5L5.5 11.5L13.5 2.5" stroke="rgba(255,255,255,0.72)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                {done && (
                  <path d="M8.5 7.5L12.5 11.5L20.5 2.5" stroke={DARK_THEME.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                )}
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};
