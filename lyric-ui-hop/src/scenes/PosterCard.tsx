import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { COLORWAYS, THEME } from "../core/theme";
import type { Moment, SongMeta } from "../core/types";

interface PosterCardProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD-REV2 Part B.6: Editorial PosterCard — 90%W x ~62% safe.h card using Colorway A/B/C.
 * Headline = ENTIRE lyric in Anton (124-160px, max 4 lines, fit-to-width).
 * Inline keyword gets posterBlue highlight block + 1.2x scale + white text.
 * Bottom block = meta only (artist • title • "NO. XX", 34px).
 */
export const PosterCard: React.FC<PosterCardProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();

  const spec = HIERARCHY.PosterCard;
  const minLyricPx = scaledPx(spec.lyric, stage.W);
  const metaMainPx = scaledPx(spec.meta[0], stage.W);
  const metaSubPx = scaledPx(spec.meta[1], stage.W);

  const cw = COLORWAYS[moment.colorway ?? "A"];

  const rawWords = moment.lines
    .map((l) => l.text)
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const keyWordClean = (moment.keyWord ?? rawWords[rawWords.length - 1] ?? "YOU")
    .replace(/[^a-zA-Z0-9']/g, "")
    .toUpperCase();

  // Pick a dynamic headline size in [124..210] so both short 2-word hooks and 6-word lines fill the card boldly
  const longestLen = rawWords.reduce((m, w) => Math.max(m, w.length), 4);
  const totalChars = rawWords.join(" ").length;
  const maxByWidth = Math.floor((stage.W * 0.78) / Math.max(3.6, longestLen * 0.50));
  const targetByLength = totalChars <= 10 ? 205 : totalChars <= 16 ? 168 : totalChars <= 26 ? 142 : 124;
  const baseFontSize = Math.max(minLyricPx, Math.min(210, Math.min(maxByWidth, targetByLength)));
  const accentFontSize = Math.min(Math.round(baseFontSize * 1.2), Math.round(baseFontSize * 1.28));

  // Find index of keyword match in full lyric (fallback to last impactful word)
  let kwIdx = rawWords.findIndex(
    (w) => w.replace(/[^a-zA-Z0-9']/g, "").toUpperCase() === keyWordClean
  );
  if (kwIdx < 0 && rawWords.length > 0) {
    kwIdx = rawWords.length - 1;
  }

  const cardWidth = Math.round(stage.W * 0.9);
  const cardLeft = Math.round((stage.W - cardWidth) / 2);
  const cardMinHeight = Math.round(stage.safe.h * 0.64);

  const entryRotY = interpolate(localFrame, [0, 10], [-2.0, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });
  const idleZoom = interpolate(localFrame, [0, 90], [1.0, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  const kwPop = spring({
    frame: Math.max(0, localFrame - 5),
    fps,
    config: SPRING.pop,
  });

  const momentNumMatch = moment.id.match(/\d+/);
  const momentNo = momentNumMatch ? momentNumMatch[0].padStart(2, "0") : "01";

  return (
    <AbsoluteFill style={{ backgroundColor: cw.bg, fontFamily: FONTS.ui }}>
      <SceneCamera ry={entryRotY} zoom={idleZoom}>
        <div
          style={{
            position: "absolute",
            left: cardLeft,
            top: stage.safe.y,
            width: cardWidth,
            height: stage.safe.h,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 24,
          }}
        >
          {/* Main Editorial Card (~90%W x 64% safe.h) */}
          <div
            style={{
              backgroundColor: cw.cardBg,
              borderRadius: 24,
              padding: "46px 46px 52px 46px",
              minHeight: cardMinHeight,
              boxShadow: "0 28px 70px rgba(10, 14, 28, 0.30)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 32,
              overflow: "hidden",
            }}
          >
            {/* Top micro-meta row (30px) */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontFamily: FONTS.mono,
                fontSize: metaSubPx,
                color: cw.cardMuted,
                letterSpacing: "0.08em",
              }}
            >
              <span>{moment.section.toUpperCase()}</span>
              <span>95.7 BPM</span>
            </div>

            {/* Full-lyric Anton headline with inline posterBlue keyword accent */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                columnGap: 20,
                rowGap: 14,
                flex: 1,
                alignContent: "center",
              }}
            >
              {rawWords.map((w, idx) => {
                const isKey = idx === kwIdx;
                const upper = w.toUpperCase();
                if (isKey) {
                  return (
                    <span
                      key={idx}
                      style={{
                        display: "inline-block",
                        fontFamily: FONTS.poster,
                        fontSize: accentFontSize,
                        lineHeight: 0.96,
                        letterSpacing: "-0.015em",
                        color: "#ffffff",
                        backgroundColor: THEME.posterBlue,
                        padding: "6px 20px 10px 20px",
                        borderRadius: 12,
                        transform: `scale(${(0.88 + 0.12 * kwPop).toFixed(3)}) rotate(-1.5deg)`,
                        boxShadow: "0 12px 30px rgba(91, 134, 240, 0.36)",
                      }}
                    >
                      {upper}
                    </span>
                  );
                }
                return (
                  <span
                    key={idx}
                    style={{
                      fontFamily: FONTS.poster,
                      fontSize: baseFontSize,
                      lineHeight: 0.98,
                      letterSpacing: "-0.015em",
                      color: cw.cardText,
                    }}
                  >
                    {upper}
                  </span>
                );
              })}
            </div>

            {/* Subtle divider accent bar */}
            <div
              style={{
                height: 6,
                width: "100%",
                borderRadius: 99,
                backgroundColor: THEME.posterBlue,
                opacity: 0.85,
              }}
            />
          </div>

          {/* Bottom meta-only strip (34px: artist • title • NO. XX) */}
          <div
            style={{
              backgroundColor: cw.cardBg,
              borderRadius: 18,
              padding: "24px 40px",
              boxShadow: "0 18px 44px rgba(10, 14, 28, 0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontFamily: FONTS.mono,
              fontSize: metaMainPx,
              fontWeight: 700,
              color: cw.cardText,
              letterSpacing: "0.04em",
            }}
          >
            <span>
              {song.artist.toUpperCase()} • {song.title.toUpperCase()}
            </span>
            <span style={{ color: THEME.posterBlue }}>NO. {momentNo}</span>
          </div>
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};
