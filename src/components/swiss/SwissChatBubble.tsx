import React from "react";
import { spring } from "remotion";
import { typewriterText } from "../../lib/kmp";
import { LyricEvent, SWISS_THEME, SwissSurfaceId } from "../../types/mv";

export interface SwissChatBubbleProps {
  lyrics: LyricEvent[];
  sceneStartSec: number;
  tSec: number;
  fps: number;
  surface: SwissSurfaceId;
  variant: "chat" | "note";
  displayFont: string;
  monoFont: string;
  sender?: string;
  statusTag?: string;
}

export const SwissChatBubble: React.FC<SwissChatBubbleProps> = ({
  lyrics,
  sceneStartSec,
  tSec,
  fps,
  surface,
  variant,
  displayFont,
  monoFont,
  sender = "ALI GATIE",
  statusTag = "02:14 AM",
}) => {
  const pal = SWISS_THEME[surface];
  const localFrame = Math.max(0, Math.round((tSec - sceneStartSec) * fps));
  const enterSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.8 },
  });

  if (variant === "note") {
    const activeIdx = Math.max(
      0,
      lyrics.reduce((acc, l, idx) => (tSec >= l.startSec - 0.06 ? idx : acc), 0)
    );
    const active = lyrics[activeIdx] || lyrics[0];
    const cps = Math.max(16, Math.ceil(active.text.length / Math.max(0.6, active.endSec - active.startSec - 0.18)));
    const typed = typewriterText(active.text.toUpperCase(), tSec, active.startSec, cps, true);

    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          transform: `translateY(${((1 - enterSpring) * 56).toFixed(1)}px) scale(${(0.92 + enterSpring * 0.08).toFixed(4)})`,
          opacity: Math.min(1, enterSpring * 1.4),
        }}
      >
        {/* Crisp Swiss Note Card */}
        <div
          style={{
            width: "100%",
            backgroundColor: pal.cardBg,
            color: pal.cardFg,
            border: `3px solid ${pal.cardBorder}`,
            boxShadow: surface === "ink" ? "14px 14px 0px #E5A91A" : "14px 14px 0px #0D0D0D",
            padding: "40px 38px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 16,
              marginBottom: 24,
              borderBottom: "2px solid rgba(13,13,13,0.16)",
              fontFamily: monoFont,
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: "0.14em",
            }}
          >
            <span>{statusTag}</span>
            <span>NOTE // {String(activeIdx + 1).padStart(2, "0")}</span>
          </div>

          {/* Previous lines in Swiss mono support (>=36px readable on mobile) */}
          {lyrics.slice(0, activeIdx).map((pl) => (
            <div
              key={pl.id}
              style={{
                fontFamily: monoFont,
                fontSize: 36,
                fontWeight: 500,
                lineHeight: 1.25,
                opacity: 0.45,
                marginBottom: 18,
              }}
            >
              {pl.text}
            </div>
          ))}

          {/* Active Live-Typed Swiss Grotesque Headline */}
          <div
            style={{
              fontFamily: displayFont,
              fontSize: 70,
              fontWeight: 900,
              lineHeight: 1.04,
              letterSpacing: "-0.025em",
              minHeight: 165,
              wordBreak: "break-word",
            }}
          >
            {typed}
          </div>
        </div>

        {/* Geometric Swiss Note Tail + Sender Tag */}
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 28 }}>
          <div
            style={{
              width: 58,
              height: 58,
              backgroundColor: "#0D0D0D",
              color: "#E5A91A",
              border: `3px solid ${pal.cardBorder}`,
              fontFamily: displayFont,
              fontWeight: 900,
              fontSize: 26,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            AG
          </div>
          <div
            style={{
              backgroundColor: pal.cardBg,
              color: pal.cardFg,
              border: `3px solid ${pal.cardBorder}`,
              boxShadow: "6px 6px 0px #0D0D0D",
              padding: "12px 24px",
              fontFamily: monoFont,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.1em",
            }}
          >
            @{sender.replace(/\s+/g, "").toLowerCase()}
          </div>
        </div>
      </div>
    );
  }

  // Swiss Messaging Thread Variant
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 26 }}>
      {/* Thread Header Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 24px",
          backgroundColor: "#0D0D0D",
          color: "#F5F5F7",
          border: `3px solid ${pal.cardBorder}`,
          fontFamily: monoFont,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ width: 12, height: 12, backgroundColor: "#E5A91A", display: "inline-block" }} />
          <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0.1em" }}>{sender}</span>
        </div>
        <span style={{ fontSize: 20, opacity: 0.7 }}>{statusTag}</span>
      </div>

      {/* Sequential Swiss Hard-Shadow Chat Bubbles */}
      {lyrics.map((lyric, idx) => {
        const triggerF = Math.max(0, Math.round((lyric.startSec - sceneStartSec) * fps));
        const bSpring = spring({
          frame: Math.max(0, localFrame - triggerF),
          fps,
          config: { damping: 14, stiffness: 185, mass: 0.8 },
        });
        const appeared = tSec >= lyric.startSec - 0.08;
        const isRight = idx % 2 === 1;
        const cps = Math.max(18, Math.ceil(lyric.text.length / Math.max(0.55, lyric.endSec - lyric.startSec - 0.12)));
        const typingDone = tSec >= lyric.endSec - 0.1;
        const shown = typewriterText(lyric.text.toUpperCase(), tSec, lyric.startSec, cps, !typingDone);

        return (
          <div
            key={lyric.id}
            style={{
              alignSelf: isRight ? "flex-end" : "flex-start",
              width: "92%",
              backgroundColor: isRight ? "#0D0D0D" : pal.cardBg,
              color: isRight ? "#F5F5F7" : pal.cardFg,
              border: `3px solid ${pal.cardBorder}`,
              boxShadow: isRight ? "10px 10px 0px #E5A91A" : "10px 10px 0px #0D0D0D",
              padding: "28px 32px 22px",
              opacity: appeared ? Math.min(1, bSpring * 1.4) : 0,
              transform: `translate3d(${((1 - bSpring) * (isRight ? 64 : -64)).toFixed(1)}px, ${((1 - bSpring) * 28).toFixed(1)}px, 0)`,
            }}
          >
            <div
              style={{
                fontFamily: displayFont,
                fontSize: 54,
                fontWeight: 900,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
                wordBreak: "break-word",
              }}
            >
              {shown}
            </div>
            <div
              style={{
                marginTop: 14,
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                gap: 10,
                fontFamily: monoFont,
                fontSize: 20,
                opacity: 0.72,
              }}
            >
              <span>{typingDone ? "READ" : "TYPING"}</span>
              <svg width="24" height="14" viewBox="0 0 24 14" fill="none">
                <path d="M1.5 7.5L5.5 11.5L13.5 2.5" stroke="currentColor" strokeWidth="2.2" />
                {typingDone && <path d="M8.5 7.5L12.5 11.5L20.5 2.5" stroke={isRight ? "#E5A91A" : "#0D0D0D"} strokeWidth="2.2" />}
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};
