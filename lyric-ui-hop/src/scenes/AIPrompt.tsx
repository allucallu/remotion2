import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { RADIUS, SHADOWS } from "../core/constants";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import { resolveWords, secToFrame } from "../core/timing";
import type { Moment, SongMeta } from "../core/types";
import { Cursor } from "../ui-kit/Cursor";
import { TypedText } from "../ui-kit/TypedText";

interface AIPromptProps {
  moment: Moment;
  song: SongMeta;
}

const GENERIC_CHIPS = [
  "Create note",
  "Organize files",
  "Summarize chat",
  "Save archive",
];

/**
 * PRD-REV2 Part B.4: Full-screen light AI Assistant prompt — 92%W input card (~36% safe.h),
 * centered vertically (~46% safe), 84px typed lyric, 2x2 chips at 30px above card,
 * coral CTA pill with 84px label (H5). Max 3D tilt <= 2deg (O3).
 */
export const AIPrompt: React.FC<AIPromptProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();

  const spec = HIERARCHY.AIPrompt;
  const typedPx = scaledPx(spec.lyric, stage.W);
  const ctaPx = scaledPx(spec.lyricLabel ?? spec.lyric, stage.W);
  const headingPx = scaledPx(spec.meta[0], stage.W);
  const chipPx = scaledPx(spec.meta[1], stage.W);

  const allWords = moment.lines.flatMap((l) => resolveWords(l));
  const lastWord = allWords[allWords.length - 1];
  const ctaLabel = (moment.keyWord ?? lastWord?.text ?? "SEND").toUpperCase();

  const finishGlobal = lastWord
    ? secToFrame(lastWord.end + song.offsetSec, fps)
    : moment.endFrame - 14;
  const clickLocal = Math.max(
    18,
    Math.min(moment.endFrame - moment.startFrame - 14, finishGlobal - moment.startFrame)
  );

  const morphP = spring({
    frame: Math.max(0, localFrame - clickLocal),
    fps,
    config: SPRING.pop,
  });
  const isMorphed = localFrame >= clickLocal;

  const chipSlide = isMorphed ? morphP * 240 : 0;
  const chipOpacity = isMorphed ? Math.max(0, 1 - morphP * 1.4) : 1;

  const ctaZoom = isMorphed ? morphP * 0.14 : 0;
  const zoom =
    interpolate(localFrame, [0, 90], [1.0, 1.03], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: E.soft,
    }) + ctaZoom;

  const cardWidth = Math.round(stage.W * 0.92);
  const cardLeft = Math.round((stage.W - cardWidth) / 2);
  const cardMinH = Math.round(stage.safe.h * 0.42);

  const btnX = cardLeft + cardWidth - 96;
  const btnY = stage.safe.y + stage.safe.h * 0.68;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.lightBg, fontFamily: FONTS.ui }}>
      <SceneCamera rx={1.5} ry={-1.5} zoom={zoom}>
        <div
          style={{
            position: "absolute",
            left: cardLeft,
            top: stage.safe.y - 10,
            width: cardWidth,
            height: stage.safe.h,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 32,
          }}
        >
          {/* Generic Assistant heading (34px meta) */}
          <div
            style={{
              textAlign: "center",
              fontSize: headingPx,
              fontWeight: 700,
              color: THEME.textOnLight,
              letterSpacing: "-0.02em",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
            }}
          >
            <span style={{ color: THEME.coral }}>✦</span>
            <span>Assistant</span>
          </div>

          {/* 2x2 suggestion chips (30px) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 18,
              opacity: chipOpacity,
            }}
          >
            {GENERIC_CHIPS.map((label, i) => {
              const drift = Math.sin(localFrame * 0.06 + i * 1.4) * 5;
              const slideX = (i % 2 === 0 ? -1 : 1) * chipSlide;
              return (
                <div
                  key={label}
                  style={{
                    padding: "24px 28px",
                    borderRadius: RADIUS.button,
                    backgroundColor: "#ffffff",
                    border: `2px solid ${THEME.chipBorder}`,
                    fontSize: chipPx,
                    fontWeight: 600,
                    color: THEME.textOnLightMuted,
                    transform: `translate(${slideX.toFixed(1)}px, ${drift.toFixed(1)}px)`,
                  }}
                >
                  ✦ {label}
                </div>
              );
            })}
          </div>

          {/* 92%W rounded prompt input card (~42% safe.h) */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: RADIUS.card,
              border: `2px solid ${THEME.chipBorder}`,
              boxShadow: SHADOWS.lightUi,
              padding: "44px 44px 36px 44px",
              display: "flex",
              flexDirection: "column",
              gap: 40,
              minHeight: cardMinH,
              justifyContent: "space-between",
            }}
          >
            {/* 84px typed lyric */}
            <div
              style={{
                fontSize: typedPx,
                fontWeight: 700,
                color: THEME.textOnLight,
                lineHeight: 1.15,
                letterSpacing: "-0.025em",
              }}
            >
              <TypedText
                words={allWords}
                offsetSec={song.offsetSec}
                baseFrame={moment.startFrame}
                caretColor={THEME.coral}
              />
            </div>

            {/* Bottom bar + coral CTA pill with 84px label (H5) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
              }}
            >
              {!isMorphed && (
                <div
                  style={{
                    width: 76,
                    height: 76,
                    borderRadius: 24,
                    border: `2px solid ${THEME.chipBorder}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 42,
                    color: THEME.textOnLightMuted,
                    flexShrink: 0,
                  }}
                >
                  +
                </div>
              )}

              <div
                style={{
                  marginLeft: "auto",
                  height: isMorphed ? 124 : 84,
                  minWidth: isMorphed ? Math.round(cardWidth * 0.78) : 84,
                  borderRadius: 32,
                  backgroundColor: THEME.coral,
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 20,
                  fontSize: isMorphed ? ctaPx : 44,
                  fontWeight: 800,
                  padding: isMorphed ? "0 36px" : 0,
                  letterSpacing: "-0.02em",
                  transform:
                    localFrame >= clickLocal && localFrame < clickLocal + 4
                      ? "scale(0.94)"
                      : "scale(1)",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  boxShadow: "0 16px 36px rgba(217, 105, 79, 0.32)",
                }}
              >
                {isMorphed && <span>{ctaLabel}</span>}
                <span>↑</span>
              </div>
            </div>
          </div>
        </div>
      </SceneCamera>

      <Cursor
        fromX={cardLeft + 180}
        fromY={stage.safe.y + stage.safe.h - 40}
        toX={btnX}
        toY={btnY}
        moveStartFrame={Math.max(4, clickLocal - 14)}
        moveDuration={14}
        clickFrame={clickLocal}
      />
    </AbsoluteFill>
  );
};
