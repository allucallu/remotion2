import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { LEAD_FRAMES } from "../core/constants";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import { resolveWords, secToFrame } from "../core/timing";
import type { Moment, SongMeta } from "../core/types";
import { glowTextShadow } from "../fx/AmbientLayers";

interface WordWallProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD-REV2 Part B.8: Dark WordWall — all foreground lines identical size (130px)
 * and identical accentTeal color (no smaller/dimmer second lines), pop per word,
 * moving background wall 150px @ 7% vertically framed around safe zone (O2 centered).
 */
export const WordWall: React.FC<WordWallProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const fgPx = scaledPx(HIERARCHY.WordWall.lyric, stage.W);
  const bgPx = scaledPx(150, stage.W);

  const entryBlur = interpolate(localFrame, [0, 6], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });

  const fullText = moment.lines.map((l) => l.text).join("  ·  ").toUpperCase();
  const rowText = `${fullText}  ·  ${fullText}  ·  ${fullText}`;

  const fgChunks = moment.chunks.slice(0, 4);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.darkBg,
        fontFamily: FONTS.ui,
        overflow: "hidden",
      }}
    >
      <SceneCamera rx={2} ry={0} rz={0} zoom={1.02}>
        <AbsoluteFill
          style={{
            filter: entryBlur > 0.2 ? `blur(${entryBlur.toFixed(1)}px)` : "none",
          }}
        >
          {/* Moving background wall rows (150px @ 7%, vertically centered in safe band) */}
          <div
            style={{
              position: "absolute",
              left: -120,
              right: -120,
              top: stage.safe.y - 40,
              height: stage.safe.h + 80,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
              pointerEvents: "none",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
            }}
          >
            {Array.from({ length: 8 }, (_, i) => {
              const dir = i % 2 === 0 ? 1 : -1;
              const speed = 2.8 + (i % 3) * 1.1;
              const shift = dir * localFrame * speed - 400;
              return (
                <div
                  key={i}
                  style={{
                    fontSize: bgPx,
                    fontWeight: 800,
                    color: "rgba(255,255,255,0.068)",
                    whiteSpace: "nowrap",
                    lineHeight: 0.94,
                    transform: `translateX(${shift.toFixed(1)}px)`,
                  }}
                >
                  {rowText}
                </div>
              );
            })}
          </div>

          {/* Foreground stacked lines: ALL identical 130px size and identical accentTeal */}
          <div
            style={{
              position: "absolute",
              left: stage.safe.x - 20,
              top: stage.safe.y,
              width: stage.safe.w + 40,
              height: stage.safe.h,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 36,
            }}
          >
            {fgChunks.map((ch, idx) => {
              const words = ch.words.length > 0 ? ch.words : resolveWords(moment.lines[0]);
              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    columnGap: 22,
                    rowGap: 10,
                    width: "100%",
                  }}
                >
                  {words.map((w, wIdx) => {
                    const sf = secToFrame(w.start + song.offsetSec, fps) - LEAD_FRAMES;
                    const pop = spring({
                      frame: Math.max(0, globalFrame - sf),
                      fps,
                      config: SPRING.pop,
                    });
                    const started = globalFrame >= sf;
                    const sc = started ? 0.84 + 0.16 * pop : 0.94;
                    return (
                      <span
                        key={wIdx}
                        style={{
                          fontSize: fgPx,
                          fontWeight: 800,
                          color: THEME.accentTeal,
                          lineHeight: 1.02,
                          letterSpacing: "-0.03em",
                          transform: `scale(${sc.toFixed(3)})`,
                          textShadow: glowTextShadow("teal"),
                        }}
                      >
                        {w.text}
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </SceneCamera>
    </AbsoluteFill>
  );
};
