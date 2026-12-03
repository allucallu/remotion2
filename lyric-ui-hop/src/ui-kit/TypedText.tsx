import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { LEAD_FRAMES } from "../core/constants";
import { charFrames } from "../core/timing";
import type { LyricWord } from "../core/types";

interface TypedTextProps {
  words: LyricWord[];
  offsetSec: number;
  baseFrame?: number; // global frame offset if using local frame
  caretColor?: string;
  showCaret?: boolean;
  style?: React.CSSProperties;
}

/**
 * PRD 6.1: Character-by-character typed text with blinking caret (every 15 frames when idle).
 */
export const TypedText: React.FC<TypedTextProps> = ({
  words,
  offsetSec,
  baseFrame = 0,
  caretColor = "#1f8bff",
  showCaret = true,
  style,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalFrame = localFrame + baseFrame;

  const items = charFrames(words, fps, offsetSec, LEAD_FRAMES);
  const visible = items.filter((it) => globalFrame >= it.frame).map((it) => it.char).join("");
  const lastCharFrame = items.length > 0 ? items[items.length - 1].frame : 0;
  const isTyping = globalFrame <= lastCharFrame + 4;
  const caretOn = isTyping || Math.floor(localFrame / 15) % 2 === 0;

  return (
    <span style={style}>
      {visible}
      {showCaret && (
        <span
          style={{
            display: "inline-block",
            width: 3.5,
            height: "1.05em",
            marginLeft: 3,
            verticalAlign: "-0.12em",
            backgroundColor: caretColor,
            opacity: caretOn ? 1 : 0,
            borderRadius: 2,
          }}
        />
      )}
    </span>
  );
};
