import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { LEAD_FRAMES, TYPO } from "../core/constants";
import { E } from "../core/easing";
import { FONTS } from "../core/fonts";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import { secToFrame } from "../core/timing";
import type { Moment, SongMeta } from "../core/types";

interface WordWallProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD 8.11: Dark WordWall — repeating background text rows scrolling opposite directions,
 * foreground 2-3 stacked accentTeal words with perspective(1600px) rotateX(10deg).
 */
export const WordWall: React.FC<WordWallProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const entryBlur = interpolate(localFrame, [0, 8], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });

  const fullText = moment.lines.map((l) => l.text).join("  ·  ").toUpperCase();
  const rowText = `${fullText}  ·  ${fullText}  ·  ${fullText}`;

  const fgChunks = moment.chunks.slice(-3);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.darkBg,
        fontFamily: FONTS.ui,
        overflow: "hidden",
      }}
    >
      <SceneCamera rx={10} ry={0} rz={0} zoom={1.04}>
        <AbsoluteFill
          style={{
            filter: entryBlur > 0.2 ? `blur(${entryBlur.toFixed(1)}px)` : "none",
          }}
        >
          {/* Moving background wall rows */}
          <div
            style={{
              position: "absolute",
              inset: -120,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              pointerEvents: "none",
            }}
          >
            {Array.from({ length: 11 }, (_, i) => {
              const dir = i % 2 === 0 ? 1 : -1;
              const speed = 2.6 + (i % 3) * 1.1;
              const shift = dir * localFrame * speed - 400;
              return (
                <div
                  key={i}
                  style={{
                    fontSize: TYPO.wordWallBg,
                    fontWeight: 800,
                    color: "rgba(255,255,255,0.065)",
                    whiteSpace: "nowrap",
                    lineHeight: 0.95,
                    transform: `translateX(${shift.toFixed(1)}px)`,
                  }}
                >
                  {rowText}
                </div>
              );
            })}
          </div>

          {/* Foreground stacked accentTeal words inside stage.safe */}
          <div
            style={{
              position: "absolute",
              left: stage.safe.x,
              top: stage.safe.y,
              width: stage.safe.w,
              height: stage.safe.h,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 24,
            }}
          >
            {fgChunks.map((ch, idx) => {
              const sf = secToFrame(ch.start + song.offsetSec, fps) - LEAD_FRAMES;
              const isActive = globalFrame >= sf;
              const p = interpolate(globalFrame, [sf, sf + 6], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: E.back,
              });
              return (
                <div
                  key={idx}
                  style={{
                    fontSize: TYPO.wordWallFg,
                    fontWeight: 800,
                    color: isActive ? THEME.accentTeal : "rgba(63,183,198,0.28)",
                    textAlign: "center",
                    lineHeight: 1.04,
                    letterSpacing: "-0.03em",
                    transform: `scale(${(0.92 + p * 0.14).toFixed(3)})`,
                    textShadow: isActive ? "0 10px 40px rgba(63,183,198,0.35)" : "none",
                  }}
                >
                  {ch.text}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </SceneCamera>
    </AbsoluteFill>
  );
};
