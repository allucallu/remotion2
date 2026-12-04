import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import { resolveWords } from "../core/timing";
import type { Moment, SongMeta } from "../core/types";
import { TypedText } from "../ui-kit/TypedText";

interface SearchPageProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD-REV2 Part B.5: Full-page generic Search UI (not a floating window, max tilt <= 1.5deg),
 * colorful wordmark at ~18% top, >=150px tall search pill with 84px lyric query,
 * 30px tabs, and result card with 280px thumbnail and 54px title.
 */
export const SearchPage: React.FC<SearchPageProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();

  const spec = HIERARCHY.SearchPage;
  const queryPx = scaledPx(spec.lyric, stage.W);
  const tabPx = scaledPx(spec.meta[0], stage.W);
  const resultTitlePx = scaledPx(spec.decorativeMetaMax ?? 54, stage.W);

  const allWords = moment.lines.flatMap((l) => resolveWords(l));
  const fullQueryText = moment.lines.map((l) => l.text).join(" ");
  const fittedQueryPx = fullQueryText.length > 17 ? scaledPx(76, stage.W) : queryPx;

  const cardPop = spring({
    frame: Math.max(0, localFrame - 10),
    fps,
    config: SPRING.pop,
  });

  // Subtle pull-back from query pill to full page
  const pullBack = interpolate(localFrame, [10, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });
  const zoom = interpolate(pullBack, [0, 1], [1.14, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panY = interpolate(pullBack, [0, 1], [54, 0], {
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

  const pageWidth = Math.round(stage.W * 0.92);
  const pageLeft = Math.round((stage.W - pageWidth) / 2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff", fontFamily: FONTS.ui }}>
      <SceneCamera rx={1.2} ry={-1.2} zoom={zoom} ty={panY}>
        {/* Full-bleed top address bar */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 118,
            width: stage.W,
            height: 76,
            backgroundColor: THEME.lightBg,
            borderBottom: "1px solid rgba(22,23,26,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 44px",
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            <span style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#ff5f56" }} />
            <span style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#ffbd2e" }} />
            <span style={{ width: 16, height: 16, borderRadius: "50%", backgroundColor: "#27c93f" }} />
          </div>
          <div
            style={{
              padding: "10px 36px",
              borderRadius: 99,
              backgroundColor: "#ffffff",
              border: `1px solid ${THEME.chipBorder}`,
              fontSize: tabPx,
              fontWeight: 600,
              color: THEME.textOnLightMuted,
            }}
          >
            search.local
          </div>
          <div style={{ width: 72 }} />
        </div>

        {/* Full-page content centered around safe zone */}
        <div
          style={{
            position: "absolute",
            left: pageLeft,
            top: stage.safe.y + 40,
            width: pageWidth,
            height: stage.safe.h + 40,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 36,
          }}
        >
          {/* Pastel generic wordmark "Search" (84px font, respects H4 <= lyric) */}
          <div
            style={{
              textAlign: "center",
              fontSize: queryPx,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.0,
            }}
          >
            {letters.map((l, i) => (
              <span key={i} style={{ color: l.col }}>
                {l.ch}
              </span>
            ))}
          </div>

          {/* Prominent >=150px tall search pill with 84px lyric query */}
          <div
            style={{
              padding: "32px 42px",
              borderRadius: 64,
              backgroundColor: THEME.lightBg,
              border: `3px solid ${THEME.uiBlueStart}`,
              boxShadow: "0 20px 50px rgba(31, 139, 255, 0.14)",
              fontSize: fittedQueryPx,
              fontWeight: 700,
              lineHeight: 1.14,
              letterSpacing: "-0.025em",
              color: THEME.textOnLight,
              display: "flex",
              alignItems: "center",
              gap: 24,
              minHeight: 164,
            }}
          >
            <span style={{ color: THEME.uiBlueStart, fontSize: 54, flexShrink: 0 }}>⌕</span>
            <div style={{ flex: 1 }}>
              <TypedText
                words={allWords}
                offsetSec={song.offsetSec}
                baseFrame={moment.startFrame}
                caretColor={THEME.uiBlueStart}
              />
            </div>
          </div>

          {/* Tabs + 280px thumbnail result card (54px decorative title) */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 28,
              opacity: cardPop,
              transform: `translateY(${(28 * (1 - cardPop)).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 36,
                fontSize: tabPx,
                fontWeight: 700,
                paddingLeft: 12,
              }}
            >
              <span
                style={{
                  color: THEME.uiBlueStart,
                  borderBottom: `4px solid ${THEME.uiBlueStart}`,
                  paddingBottom: 8,
                }}
              >
                All
              </span>
              <span style={{ color: THEME.textOnLightMuted }}>Videos</span>
              <span style={{ color: THEME.textOnLightMuted }}>Lyrics</span>
              <span style={{ color: THEME.textOnLightMuted }}>Audio</span>
            </div>

            {/* Primary Result Card with 280px thumbnail */}
            <div
              style={{
                borderRadius: 32,
                border: `2px solid ${THEME.chipBorder}`,
                padding: 28,
                display: "flex",
                alignItems: "center",
                gap: 32,
                backgroundColor: "#fafaf8",
                boxShadow: "0 14px 36px rgba(20, 24, 40, 0.08)",
              }}
            >
              <div
                style={{
                  width: 280,
                  height: 210,
                  borderRadius: 24,
                  background: "linear-gradient(145deg, #1b2845 0%, #3a2356 48%, #7b2d5b 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  fontSize: 64,
                  flexShrink: 0,
                }}
              >
                ▶
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
                <div
                  style={{
                    fontSize: resultTitlePx,
                    fontWeight: 800,
                    color: THEME.textOnLight,
                    lineHeight: 1.08,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {song.trackTitle ?? song.title}
                </div>
                <div
                  style={{
                    fontSize: tabPx,
                    fontWeight: 600,
                    color: THEME.textOnLightMuted,
                  }}
                >
                  {song.trackArtist ?? song.artist} · 1:20
                </div>
                <div
                  style={{
                    fontSize: tabPx,
                    color: THEME.uiBlueStart,
                    fontWeight: 600,
                  }}
                >
                  Top Match · Official Track
                </div>
              </div>
            </div>
            {/* Secondary Lyric Match Result Card (fills lower safe area cleanly) */}
            <div
              style={{
                borderRadius: 28,
                border: `2px solid ${THEME.chipBorder}`,
                padding: "28px 34px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                backgroundColor: "#ffffff",
                boxShadow: "0 10px 28px rgba(20, 24, 40, 0.06)",
              }}
            >
              <div style={{ fontSize: tabPx, fontWeight: 600, color: THEME.textOnLightMuted }}>
                lyrics.local › {(song.trackArtist ?? song.artist).toLowerCase().replace(/\s+/g, "-")}
              </div>
              <div
                style={{
                  fontSize: resultTitlePx,
                  fontWeight: 700,
                  color: THEME.uiBlueStart,
                  lineHeight: 1.1,
                }}
              >
                {song.trackTitle ?? song.title} — Lyrics
              </div>
              <div
                style={{
                  fontSize: tabPx,
                  fontWeight: 500,
                  color: THEME.textOnLightMuted,
                  lineHeight: 1.35,
                }}
              >
                Official Audio · {song.trackArtist ?? song.artist} · 96 BPM · Instant Match
              </div>
            </div>
          </div>
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};
