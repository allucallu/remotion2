import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { LEAD_FRAMES, TYPO } from "../core/constants";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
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
 * PRD 8.3: Dark Lyrics screen — "Lirik" header, word-by-word karaoke gray->white,
 * inactive lines muted + subtle blur, inertia scroll to active line.
 */
export const PlayerLyrics: React.FC<PlayerLyricsProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const lines = moment.lines.slice(0, 4);
  const activeIdx = Math.max(
    0,
    lines.reduce((best, l, idx) => {
      const sf = secToFrame(l.start + song.offsetSec, fps) - LEAD_FRAMES;
      return globalFrame >= sf ? idx : best;
    }, 0)
  );

  const entryBlur = interpolate(localFrame, [0, 6], [14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });

  const scrollSpring = spring({
    frame: Math.max(0, localFrame - activeIdx * 6),
    fps,
    config: SPRING.settle,
  });
  const scrollOffset = -activeIdx * 110 * scrollSpring;
  const idleZoom = interpolate(localFrame, [0, 90], [1.0, 1.035], {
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
        <AbsoluteFill style={{ filter: entryBlur > 0.2 ? `blur(${entryBlur.toFixed(1)}px)` : "none" }}>
          {/* Top header "Lirik" */}
          <div
            style={{
              position: "absolute",
              top: stage.safe.y - 60,
              left: 0,
              right: 0,
              textAlign: "center",
              fontSize: 38,
              fontWeight: 700,
              color: THEME.textOnDark,
              letterSpacing: "-0.01em",
            }}
          >
            Lyrics
          </div>

          {/* Karaoke lyrics list clipped cleanly inside stage.safe below "Lirik" header */}
          <div
            style={{
              position: "absolute",
              left: stage.safe.x,
              top: stage.safe.y + 20,
              width: stage.safe.w,
              height: stage.safe.h - 100,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                paddingTop: 40,
                display: "flex",
                flexDirection: "column",
                gap: 44,
                transform: `translateY(${scrollOffset.toFixed(1)}px)`,
              }}
            >
            {lines.map((line, lIdx) => {
              const isActive = lIdx === activeIdx;
              const words = resolveWords(line);

              return (
                <div
                  key={line.id}
                  style={{
                    fontSize: TYPO.playerLyric,
                    fontWeight: 700,
                    lineHeight: 1.24,
                    letterSpacing: "-0.02em",
                    filter: isActive ? "none" : "blur(1.5px)",
                    opacity: isActive ? 1 : 0.55,
                    display: "flex",
                    flexWrap: "wrap",
                    columnGap: 16,
                    rowGap: 6,
                  }}
                >
                  {words.map((w, wIdx) => {
                    const sf = secToFrame(w.start + song.offsetSec, fps) - LEAD_FRAMES;
                    const wp = interpolate(globalFrame, [sf, sf + 4], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      easing: E.settle,
                    });
                    const alpha = isActive ? 0.35 + wp * 0.65 : 0.45;
                    return (
                      <span
                        key={wIdx}
                        style={{
                          color: `rgba(255,255,255,${alpha.toFixed(3)})`,
                          transform: isActive && wp > 0.1 ? `translateY(${((1 - wp) * 6).toFixed(1)}px)` : "none",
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

          {/* Thin progress bar at bottom of safe box */}
          <div
            style={{
              position: "absolute",
              left: stage.safe.x,
              bottom: stage.H - (stage.safe.y + stage.safe.h) + 20,
              width: stage.safe.w,
              height: 6,
              borderRadius: 99,
              backgroundColor: "rgba(255,255,255,0.14)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${Math.min(100, ((globalFrame / (80 * fps)) * 100)).toFixed(1)}%`,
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
