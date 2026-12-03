import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { RADIUS, SHADOWS, TYPO } from "../core/constants";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import { resolveWords } from "../core/timing";
import type { Moment, SongMeta } from "../core/types";
import { TypedText } from "../ui-kit/TypedText";
import { WindowChrome } from "../ui-kit/Icons";

interface SearchPageProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD 8.7: Generic Search Page ("Cari" pastel wordmark, zero third-party branding),
 * mini browser windowPop -> typed query pill -> top result card with play button.
 */
export const SearchPage: React.FC<SearchPageProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();

  const allWords = moment.lines.flatMap((l) => resolveWords(l));
  const popScale = interpolate(localFrame, [0, 12], [0.22, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.snap,
  });

  const showResults = localFrame >= 28;
  const cardPop = spring({
    frame: Math.max(0, localFrame - 28),
    fps,
    config: SPRING.pop,
  });

  // Like contoh.mp4 (00:16 -> 00:17): start macro-zoomed IN on the search bar, then pull back smoothly as results appear
  const pullBack = interpolate(localFrame, [24, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });
  const zoom = interpolate(pullBack, [0, 1], [1.46, 1.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panY = interpolate(pullBack, [0, 1], [180, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const letters = [
    { ch: "S", col: "#4f86f7" },
    { ch: "e", col: "#e66767" },
    { ch: "a", col: "#f3b43f" },
    { ch: "r", col: "#4f86f7" },
    { ch: "c", col: "#38b27c" },
    { ch: "h", col: "#e66767" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.lightBg, fontFamily: FONTS.ui }}>
      <SceneCamera rx={2} ry={-2} zoom={zoom * popScale} ty={panY}>
        <div
          style={{
            position: "absolute",
            left: stage.safe.x - 20,
            top: stage.safe.y - 20,
            width: stage.safe.w + 40,
            height: stage.safe.h + 40,
            borderRadius: RADIUS.window,
            backgroundColor: "#ffffff",
            boxShadow: SHADOWS.lightUi,
            border: "1px solid rgba(22,23,26,0.08)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <WindowChrome title="search.local" tone="light" />

          <div
            style={{
              flex: 1,
              padding: "44px 36px",
              display: "flex",
              flexDirection: "column",
              gap: 32,
            }}
          >
            {/* Generic pastel wordmark "Search" */}
            <div
              style={{
                textAlign: "center",
                fontSize: 92,
                fontWeight: 800,
                letterSpacing: "-0.04em",
              }}
            >
              {letters.map((l, i) => (
                <span key={i} style={{ color: l.col }}>
                  {l.ch}
                </span>
              ))}
            </div>

            {/* Search pill with larger lyric query */}
            <div
              style={{
                padding: "26px 32px",
                borderRadius: 44,
                backgroundColor: THEME.lightBg,
                border: `2px solid ${THEME.chipBorder}`,
                fontSize: 60,
                fontWeight: 600,
                lineHeight: 1.18,
                color: THEME.textOnLight,
                display: "flex",
                alignItems: "center",
                gap: 20,
                minHeight: 112,
              }}
            >
              <span style={{ color: THEME.textOnLightMuted, fontSize: 38 }}>⌕</span>
              <div style={{ flex: 1 }}>
                <TypedText
                  words={allWords}
                  offsetSec={song.offsetSec}
                  baseFrame={moment.startFrame}
                  caretColor={THEME.uiBlueStart}
                />
              </div>
            </div>

            {/* Generic English tabs + top result card */}
            {showResults && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 24,
                  opacity: cardPop,
                  transform: `translateY(${(32 * (1 - cardPop)).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: "flex", gap: 28, fontSize: 24, fontWeight: 600 }}>
                  <span style={{ color: THEME.uiBlueStart, borderBottom: `3px solid ${THEME.uiBlueStart}`, paddingBottom: 6 }}>
                    All
                  </span>
                  <span style={{ color: THEME.textOnLightMuted }}>Videos</span>
                  <span style={{ color: THEME.textOnLightMuted }}>Images</span>
                </div>

                <div
                  style={{
                    borderRadius: 24,
                    border: `2px solid ${THEME.chipBorder}`,
                    padding: 24,
                    display: "flex",
                    alignItems: "center",
                    gap: 24,
                    backgroundColor: "#fafaf8",
                  }}
                >
                  <div
                    style={{
                      width: 140,
                      height: 140,
                      borderRadius: 20,
                      background: "linear-gradient(145deg, #1b2845, #7b2d5b)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#ffffff",
                      fontSize: 44,
                      flexShrink: 0,
                    }}
                  >
                    ▶
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ fontSize: 34, fontWeight: 700, color: THEME.textOnLight }}>
                      {song.trackTitle ?? song.title}
                    </div>
                    <div style={{ fontSize: 24, color: THEME.textOnLightMuted }}>
                      {song.trackArtist ?? song.artist} · 1:20
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};

