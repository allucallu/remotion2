import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { E } from "../core/easing";
import type { WordLayout } from "../core/layout";
import { seededRange } from "../core/rng";
import { getWordFrameRange } from "./HandwrittenLine";

interface HighlighterProps {
  word: WordLayout;
  color: string;
  offsetSec: number;
}

/**
 * PRD 8.5: Marker highlight behind emphasis words (mix-blend-mode: multiply),
 * jagged seeded polygon edge ±3px, skewX(-4deg), fills left->right over 10 frames.
 */
export const Highlighter: React.FC<HighlighterProps> = ({
  word,
  color,
  offsetSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { sf } = getWordFrameRange(word, offsetSec, fps, false);

  const p = interpolate(frame, [sf, sf + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.writing,
  });

  if (p <= 0) return null;

  const h = Math.round(word.h * 0.56);
  const w = word.w + 18;
  const seed = `hl-${word.lineId}-${word.wordIndex}`;
  const t1 = seededRange(`${seed}-t1`, 0, 8);
  const t2 = seededRange(`${seed}-t2`, 0, 8);
  const b1 = seededRange(`${seed}-b1`, 92, 100);
  const b2 = seededRange(`${seed}-b2`, 92, 100);

  return (
    <div
      style={{
        position: "absolute",
        left: word.x - 9,
        top: word.baselineY - h + word.h * 0.12,
        width: w * p,
        height: h,
        backgroundColor: color,
        opacity: 0.72,
        mixBlendMode: "multiply",
        transform: "skewX(-4deg)",
        clipPath: `polygon(0% ${t1.toFixed(1)}%, 50% ${t2.toFixed(1)}%, 100% 3%, 100% ${b1.toFixed(1)}%, 50% ${b2.toFixed(1)}%, 0% 96%)`,
        pointerEvents: "none",
      }}
    />
  );
};
