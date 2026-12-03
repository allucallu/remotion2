import React from "react";
import { interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { LEAD_FRAMES, MIN_WORD_FRAMES } from "../core/constants";
import { E } from "../core/easing";
import type { LineLayout, WordLayout } from "../core/layout";
import { seededRange } from "../core/rng";
import { secToFrame } from "../core/timing";
import type { ThemeTokens } from "../core/theme";

interface HandwrittenLineProps {
  layout: LineLayout;
  theme: ThemeTokens;
  offsetSec: number;
}

export function getWordFrameRange(
  word: WordLayout,
  offsetSec: number,
  fps: number,
  isShout: boolean
): { sf: number; ef: number } {
  const sf = Math.max(0, secToFrame(word.start + offsetSec, fps) - LEAD_FRAMES);
  const rawEf = secToFrame(word.end + offsetSec, fps) - LEAD_FRAMES;
  const rawDur = Math.max(MIN_WORD_FRAMES, rawEf - sf);
  const dur = isShout ? Math.max(MIN_WORD_FRAMES, Math.round(rawDur * 0.7)) : rawDur;
  return { sf, ef: sf + dur };
}

/**
 * PRD Section 9: Handwriting reveal engine with per-word clipPath, per-character seeded jitter,
 * wet-to-dry ink transition (10 frames), and all 5 LineStyle variants.
 */
export const HandwrittenLine: React.FC<HandwrittenLineProps> = ({
  layout,
  theme,
  offsetSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { line, style, fontSize, fontFamily, fontWeight, rotationDeg, words } = layout;

  const isShout = style === "shout";
  const isWhisper = style === "whisper";
  const isEcho = style === "echo";

  const dryColor = isShout
    ? theme.inkRed
    : isWhisper
      ? theme.pencil
      : theme.inkBlue;

  const wetColor = isShout ? "#8c1518" : isWhisper ? theme.pencil : theme.inkWet;

  return (
    <>
      {words.map((word) => {
        const { sf, ef } = getWordFrameRange(word, offsetSec, fps, isShout);
        const p = interpolate(frame, [sf, ef], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: E.writing,
        });

        if (p <= 0) {
          return null;
        }

        // Wet -> dry ink over 10 frames after word finishes writing (PRD 9.6)
        const dryProgress = interpolate(frame, [ef, ef + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: E.soft,
        });

        const inkColor =
          isWhisper
            ? dryColor
            : interpolateColors(dryProgress, [0, 1], [wetColor, dryColor]);

        const wetGloss =
          dryProgress < 1 && !isWhisper
            ? `0 0 2px rgba(255,255,255,${(0.35 * (1 - dryProgress)).toFixed(2)})`
            : isShout
              ? `2px 3px 0px rgba(0,0,0,0.16)`
              : "none";

        const clipRight = (1 - p) * 100;

        // Echo ghost copy appears 6 frames later at (-10, -8) with opacity 0.25 (PRD 9.5)
        const echoOpacity = isEcho
          ? interpolate(frame, [sf + 6, ef + 6], [0, 0.25], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: E.soft,
            })
          : 0;

        const chars = word.text.split("").map((ch, cIdx) => {
          const seed = `${line.id}-${word.wordIndex}-c${cIdx}`;
          const cRot = seededRange(`${seed}-r`, -1.2, 1.2);
          const cY = seededRange(`${seed}-y`, -2.8, 2.8);
          const cScale = seededRange(`${seed}-s`, 0.98, 1.03);
          return (
            <span
              key={cIdx}
              style={{
                display: "inline-block",
                transform: `translateY(${cY.toFixed(1)}px) rotate(${cRot.toFixed(2)}deg) scale(${cScale.toFixed(3)})`,
              }}
            >
              {ch}
            </span>
          );
        });

        const baseStyle: React.CSSProperties = {
          position: "absolute",
          left: word.x,
          top: word.baselineY - fontSize * 0.82 + word.jitterY,
          fontFamily,
          fontSize,
          fontWeight,
          lineHeight: 1,
          whiteSpace: "pre",
          transform: `rotate(${rotationDeg.toFixed(2)}deg)`,
          transformOrigin: "left bottom",
          pointerEvents: "none",
        };

        return (
          <React.Fragment key={`${word.lineId}-${word.wordIndex}`}>
            {isEcho && echoOpacity > 0.01 && (
              <span
                style={{
                  ...baseStyle,
                  left: word.x - 10,
                  top: word.baselineY - fontSize * 0.82 + word.jitterY - 8,
                  color: dryColor,
                  opacity: echoOpacity,
                }}
              >
                {word.text}
              </span>
            )}
            <span
              style={{
                ...baseStyle,
                color: inkColor,
                opacity: isWhisper ? 0.8 : 1,
                textShadow: wetGloss,
                paddingRight: 10,
                clipPath:
                  p >= 0.999
                    ? "none"
                    : `inset(-28% ${clipRight.toFixed(2)}% -28% -8%)`,
              }}
            >
              {chars}
            </span>
          </React.Fragment>
        );
      })}
    </>
  );
};
