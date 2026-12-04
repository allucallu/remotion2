import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LyricEvent, ThemePalette } from "../../types/mv";

export interface SocialNotesBubbleProps {
  lyrics: LyricEvent[];
  moduleStartSec: number;
  variant?: "chat" | "note";
  sender?: string;
  timestampLabel?: string;
  theme: ThemePalette;
  fontFamily: string;
  chromaPx: number;
}

const buildTextShadow = (theme: ThemePalette, chromaPx: number, active: boolean): string => {
  const parts: string[] = [];
  if (theme.isDark && active) {
    parts.push("0 0 24px rgba(255, 255, 255, 0.52)", "0 0 54px rgba(255, 255, 255, 0.2)");
  }
  if (chromaPx > 0.4) {
    const c = chromaPx.toFixed(1);
    parts.push(`${c}px 0 0 rgba(255, 48, 96, 0.65)`, `${-Number(c)}px 0 0 rgba(0, 224, 255, 0.65)`);
  }
  return parts.length > 0 ? parts.join(", ") : "none";
};

export const SocialNotesBubble: React.FC<SocialNotesBubbleProps> = ({
  lyrics,
  moduleStartSec,
  variant = "chat",
  sender = "Ali Gatie",
  timestampLabel = "02:14 AM",
  theme,
  fontFamily,
  chromaPx,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalSec = moduleStartSec + localFrame / fps;

  // Deterministic blinking typing cursor (no CSS keyframes!)
  const cursorVisible = Math.floor(localFrame / Math.max(1, Math.round(fps * 0.28))) % 2 === 0;

  const containerSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });

  if (variant === "note") {
    // Floating Social Note Card with character-by-character typing reveal
    const activeIdx = Math.max(
      0,
      lyrics.reduce((acc, l, idx) => (globalSec >= l.startSec - 0.06 ? idx : acc), 0)
    );
    const activeLyric = lyrics[activeIdx] || lyrics[0];
    const startF = Math.max(0, Math.round((activeLyric.startSec - moduleStartSec) * fps));
    const endF = Math.max(startF + 12, Math.round((activeLyric.endSec - moduleStartSec) * fps));
    const typedCount = Math.floor(
      interpolate(localFrame, [startF, endF - Math.round(fps * 0.15)], [0, activeLyric.text.length], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      })
    );
    const displayed = activeLyric.text.slice(0, typedCount);

    return (
      <div
        style={{
          width: 880,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily,
          color: theme.fg,
          transform: `scale(${(0.88 + containerSpring * 0.12).toFixed(4)}) translate3d(0, ${((1 - containerSpring) * 60).toFixed(1)}px, 0)`,
          opacity: Math.min(1, containerSpring * 1.3),
        }}
      >
        {/* Floating Note Bubble */}
        <div
          style={{
            width: "100%",
            padding: "46px 50px",
            borderRadius: theme.isDark ? 42 : 12,
            backgroundColor: theme.glassBg,
            border: `1.5px solid ${theme.glassBorder}`,
            backdropFilter: theme.glassBlurPx > 0 ? `blur(${theme.glassBlurPx}px)` : undefined,
            WebkitBackdropFilter: theme.glassBlurPx > 0 ? `blur(${theme.glassBlurPx}px)` : undefined,
            boxShadow: theme.isDark
              ? "0 32px 90px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.16)"
              : "12px 12px 0px #0D0D0D",
            position: "relative",
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 500,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: theme.fgMuted,
              marginBottom: 22,
            }}
          >
            {timestampLabel}
          </div>

          {/* Previous lines softly stacked above */}
          {lyrics.slice(0, activeIdx).map((prevL) => (
            <div
              key={prevL.id}
              style={{
                fontSize: 34,
                fontWeight: 400,
                color: theme.fgMuted,
                opacity: 0.55,
                lineHeight: 1.3,
                marginBottom: 14,
              }}
            >
              {prevL.text}
            </div>
          ))}

          {/* Live typed active phrase with blinking caret */}
          <div
            style={{
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.18,
              letterSpacing: "-0.025em",
              minHeight: 140,
              textShadow: buildTextShadow(theme, chromaPx, true),
            }}
          >
            {displayed}
            <span
              style={{
                display: "inline-block",
                width: 4,
                height: 54,
                marginLeft: 6,
                verticalAlign: "middle",
                backgroundColor: theme.fg,
                opacity: cursorVisible ? 1 : 0,
                boxShadow: theme.isDark ? "0 0 18px rgba(255,255,255,0.85)" : "none",
              }}
            />
          </div>
        </div>

        {/* Thought-bubble pointer dots + Author badge */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 18, gap: 10 }}>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              backgroundColor: theme.glassBg,
              border: `1.5px solid ${theme.glassBorder}`,
            }}
          />
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: theme.glassBg,
              border: `1.5px solid ${theme.glassBorder}`,
            }}
          />
          <div
            style={{
              marginTop: 8,
              padding: "14px 28px",
              borderRadius: 999,
              backgroundColor: theme.glassBg,
              border: `1.5px solid ${theme.glassBorder}`,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                backgroundColor: theme.isDark ? "rgba(255,255,255,0.18)" : "#0D0D0D",
                color: theme.isDark ? "#FFFFFF" : "#F5F5F7",
                fontSize: 16,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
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

  // Realistic Messaging Thread Variant (with timestamp & read checkmarks + live typing caret)
  return (
    <div
      style={{
        width: 920,
        display: "flex",
        flexDirection: "column",
        gap: 28,
        fontFamily,
        color: theme.fg,
        opacity: Math.min(1, containerSpring * 1.4),
      }}
    >
      {/* Subtle Thread Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px 14px",
          borderBottom: `1px solid ${theme.glassBorder}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              backgroundColor: theme.isDark ? "rgba(255,255,255,0.14)" : "#0D0D0D",
              color: theme.isDark ? "#FFFFFF" : "#F5F5F7",
              fontSize: 20,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            AG
          </div>
          <div>
            <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.01em" }}>{sender}</div>
            <div style={{ fontSize: 20, fontWeight: 400, color: theme.fgMuted }}>Active now</div>
          </div>
        </div>
        <div style={{ fontSize: 20, fontWeight: 400, color: theme.fgMuted, letterSpacing: "0.08em" }}>
          {timestampLabel}
        </div>
      </div>

      {/* Sequential Message Bubbles */}
      {lyrics.map((lyric, idx) => {
        const triggerF = Math.max(0, Math.round((lyric.startSec - moduleStartSec) * fps));
        const endF = Math.max(triggerF + 14, Math.round((lyric.endSec - moduleStartSec) * fps));
        const bubbleSpring = spring({
          frame: Math.max(0, localFrame - triggerF),
          fps,
          config: { damping: 14, stiffness: 180, mass: 0.8 },
        });
        const appeared = localFrame >= triggerF - 4;
        const isOutgoing = idx % 2 === 1;

        const charCount = Math.floor(
          interpolate(localFrame, [triggerF, endF - Math.round(fps * 0.12)], [0, lyric.text.length], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          })
        );
        const isTypingNow = localFrame >= triggerF && charCount < lyric.text.length;
        const isDelivered = charCount >= lyric.text.length;
        const shownText = lyric.text.slice(0, charCount);

        return (
          <div
            key={lyric.id}
            style={{
              alignSelf: isOutgoing ? "flex-end" : "flex-start",
              maxWidth: "88%",
              padding: "30px 36px 24px",
              borderRadius: isOutgoing ? "34px 34px 10px 34px" : "34px 34px 34px 10px",
              backgroundColor: isOutgoing
                ? theme.isDark
                  ? "rgba(255, 255, 255, 0.14)"
                  : "#0D0D0D"
                : theme.glassBg,
              color: isOutgoing && !theme.isDark ? "#F5F5F7" : theme.fg,
              border: `1.5px solid ${theme.glassBorder}`,
              backdropFilter: theme.glassBlurPx > 0 ? `blur(${theme.glassBlurPx}px)` : undefined,
              WebkitBackdropFilter: theme.glassBlurPx > 0 ? `blur(${theme.glassBlurPx}px)` : undefined,
              boxShadow: theme.isDark
                ? "0 24px 70px rgba(0, 0, 0, 0.55)"
                : "8px 8px 0px #0D0D0D",
              opacity: appeared ? Math.min(1, bubbleSpring * 1.4) : 0,
              transform: `translate3d(${((1 - bubbleSpring) * (isOutgoing ? 55 : -55)).toFixed(1)}px, ${((1 - bubbleSpring) * 32).toFixed(1)}px, 0) scale(${(0.88 + bubbleSpring * 0.12).toFixed(4)})`,
            }}
          >
            <div
              style={{
                fontSize: 48,
                fontWeight: 600,
                lineHeight: 1.22,
                letterSpacing: "-0.02em",
                textShadow: buildTextShadow(theme, chromaPx, isTypingNow || globalSec <= lyric.endSec + 0.3),
              }}
            >
              {shownText}
              {isTypingNow && (
                <span
                  style={{
                    display: "inline-block",
                    width: 4,
                    height: 44,
                    marginLeft: 5,
                    verticalAlign: "middle",
                    backgroundColor: theme.fg,
                    opacity: cursorVisible ? 1 : 0,
                  }}
                />
              )}
            </div>

            {/* Timestamp & Read Checkmarks */}
            <div
              style={{
                marginTop: 14,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 8,
                opacity: 0.65,
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 400 }}>{timestampLabel}</span>
              <svg width="24" height="14" viewBox="0 0 24 14" fill="none">
                <path
                  d="M1.5 7.5L5.5 11.5L13.5 2.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {isDelivered && (
                  <path
                    d="M8.5 7.5L12.5 11.5L20.5 2.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};
