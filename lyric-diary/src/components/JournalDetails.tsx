import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { E } from "../core/easing";
import { FONT_FAMILIES } from "../core/fonts";
import type { ThemeTokens } from "../core/theme";

interface JournalDetailsProps {
  pageNumber: number; // 1..6
  timeStampLabel: string;
  moodLabel: string;
  marginNote?: string;
  marginNoteY?: number;
  showCoffeeStain?: boolean;
  startFrame: number;
  theme: ThemeTokens;
}

/**
 * Authentic midnight journal micro-details:
 * - Page timestamp & mood header (top-left)
 * - Handwritten page number (bottom-center)
 * - Optional whisper margin note in Reenie Beanie
 * - Optional subtle coffee cup ring stain (multiply)
 */
export const JournalDetails: React.FC<JournalDetailsProps> = ({
  pageNumber,
  timeStampLabel,
  moodLabel,
  marginNote,
  marginNoteY = 1090,
  showCoffeeStain = false,
  startFrame,
  theme,
}) => {
  const frame = useCurrentFrame();

  const noteOpacity = marginNote
    ? interpolate(frame, [startFrame + 32, startFrame + 52], [0, 0.72], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: E.soft,
      })
    : 0;

  return (
    <>
      {/* Subtle coffee cup ring stain (tactile late-night detail) */}
      {showCoffeeStain && (
        <svg
          width={230}
          height={230}
          viewBox="0 0 230 230"
          style={{
            position: "absolute",
            right: -28,
            bottom: 42,
            mixBlendMode: "multiply",
            opacity: 0.11,
            pointerEvents: "none",
          }}
        >
          <circle
            cx={115}
            cy={115}
            r={82}
            fill="none"
            stroke="#6b4423"
            strokeWidth={9}
            strokeDasharray="180 14 95 8 160 12"
          />
          <circle
            cx={118}
            cy={112}
            r={76}
            fill="none"
            stroke="#8a5a32"
            strokeWidth={3.5}
            opacity={0.7}
          />
          <circle cx={115} cy={115} r={78} fill="#7d522c" opacity={0.14} />
        </svg>
      )}

      {/* Top-left subtle journal timestamp & mood */}
      <div
        style={{
          position: "absolute",
          left: 132,
          top: 72,
          display: "flex",
          alignItems: "center",
          gap: 18,
          fontFamily: FONT_FAMILIES.label,
          fontSize: 24,
          color: theme.pencil,
          opacity: 0.78,
          pointerEvents: "none",
        }}
      >
        <span>{timeStampLabel}</span>
        <span style={{ opacity: 0.45 }}>·</span>
        <span style={{ fontStyle: "italic" }}>{moodLabel}</span>
      </div>

      {/* Whisper margin note in lower open space */}
      {marginNote && noteOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 142,
            top: marginNoteY,
            fontFamily: FONT_FAMILIES.whisper,
            fontSize: 44,
            color: theme.pencil,
            opacity: noteOpacity,
            transform: "rotate(-2.2deg)",
            pointerEvents: "none",
          }}
        >
          {marginNote}
        </div>
      )}

      {/* Subtle handwritten page number at bottom-center */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 42,
          textAlign: "center",
          fontFamily: FONT_FAMILIES.label,
          fontSize: 24,
          color: theme.pencil,
          opacity: 0.65,
          letterSpacing: "0.1em",
          pointerEvents: "none",
        }}
      >
        — {String(pageNumber).padStart(2, "0")} —
      </div>
    </>
  );
};
