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
import { StatusBar } from "../ui-kit/StatusBar";

interface PlayerLyricsProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD-REV2 Part B.9: Dark Lyrics screen — active line 88px crisp white,
 * inactive lines 72px muted + subtle blur, centered at 45% safe, header 34px.
 */
export const PlayerLyrics: React.FC<PlayerLyricsProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const spec = HIERARCHY.PlayerLyrics;
  const activePx = scaledPx(spec.lyric, stage.W);
  const inactivePx = scaledPx(spec.lyricInactive ?? 72, stage.W);
  const headerPx = scaledPx(spec.meta[0], stage.W);

  const lines = (
    moment.contextLines && moment.contextLines.length >= 2
      ? moment.contextLines
      : moment.lines
  ).slice(0, 5);

  const activeLineId = moment.lines[0]?.id;
  const activeIdx = Math.max(
    0,
    lines.reduce((best, l, idx) => {
      const sf = secToFrame(l.start + song.offsetSec, fps) - LEAD_FRAMES;
      if (globalFrame >= sf) return idx;
      if (l.id === activeLineId && best === 0) return idx;
      return best;
    }, Math.max(0, lines.findIndex((l) => l.id === activeLineId)))
  );

  const entryBlur = interpolate(localFrame, [0, 6], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });

  const scrollSpring = spring({
    frame: Math.max(0, localFrame - 2),
    fps,
    config: SPRING.settle,
  });

  // Center active line around 45% of safe height (PRD-REV2 B.9)
  const lineStride = 185;
  const targetOffset = stage.safe.h * 0.42 - activeIdx * lineStride;
  const scrollOffset = targetOffset * (0.85 + 0.15 * scrollSpring);

  const idleZoom = interpolate(localFrame, [0, 90], [1.0, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(175deg, #272b38 0%, ${THEME.darkBg} 68%, #18191d 100%)`,
        fontFamily: FONTS.ui,
      }}
    >
      <StatusBar tone="dark" />

      <SceneCamera zoom={idleZoom}>
        <AbsoluteFill
          style={{ filter: entryBlur > 0.2 ? `blur(${entryBlur.toFixed(1)}px)` : "none" }}
        >
          {/* Top header (34px) */}
          <div
            style={{
              position: "absolute",
              top: stage.safe.y - 72,
              left: stage.safe.x,
              width: stage.safe.w,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: headerPx,
              fontWeight: 700,
              color: THEME.textOnDark,
              letterSpacing: "-0.01em",
            }}
          >
            <span style={{ color: THEME.textOnDarkMuted }}>{song.title}</span>
            <span>Lyrics</span>
            <span style={{ color: THEME.musicAccent }}>● LIVE</span>
          </div>

          {/* Karaoke lyrics viewport */}
          <div
            style={{
              position: "absolute",
              left: stage.safe.x,
              top: stage.safe.y,
              width: stage.safe.w,
              height: stage.safe.h - 40,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 44,
                transform: `translateY(${Math.max(-220, Math.min(260, scrollOffset - 160)).toFixed(1)}px)`,
              }}
            >
              {lines.map((line, lIdx) => {
                const isActive = lIdx === activeIdx;
                const words = resolveWords(line);

                return (
                  <div
                    key={line.id}
                    style={{
                      fontSize: isActive ? activePx : inactivePx,
                      fontWeight: isActive ? 800 : 700,
                      lineHeight: 1.16,
                      letterSpacing: "-0.025em",
                      filter: isActive ? "none" : "blur(1.2px)",
                      opacity: isActive ? 1 : 0.48,
                      display: "flex",
                      flexWrap: "wrap",
                      columnGap: 18,
                      rowGap: 8,
                    }}
                  >
                    {words.map((w, wIdx) => {
                      const sf = secToFrame(w.start + song.offsetSec, fps) - LEAD_FRAMES;
                      const wp = interpolate(globalFrame, [sf, sf + 5], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                        easing: E.settle,
                      });
                      const alpha = isActive ? 0.36 + wp * 0.64 : 0.55;
                      return (
                        <span
                          key={wIdx}
                          style={{
                            color: `rgba(255,255,255,${alpha.toFixed(3)})`,
                            transform:
                              isActive && wp > 0.1
                                ? `translateY(${((1 - wp) * 8).toFixed(1)}px)`
                                : "none",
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
          </div>

          {/* Bottom progress bar inside safe zone */}
          <div
            style={{
              position: "absolute",
              left: stage.safe.x,
              top: stage.safe.y + stage.safe.h - 14,
              width: stage.safe.w,
              height: 8,
              borderRadius: 99,
              backgroundColor: "rgba(255,255,255,0.16)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${Math.min(100, (globalFrame / (80 * fps)) * 100).toFixed(1)}%`,
                height: "100%",
                backgroundColor: THEME.textOnDark,
              }}
            />
          </div>
        </AbsoluteFill>
      </SceneCamera>
    </AbsoluteFill>
  );
};
