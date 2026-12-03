import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { RADIUS, SHADOWS, TYPO } from "../core/constants";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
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
 * PRD 8.6: Light generic AI Assistant prompt box ("Asisten") — drifting suggestion chips,
 * typed lyric prompt, cursor clicks coral send button -> morphs into CTA pill with climax word.
 */
export const AIPrompt: React.FC<AIPromptProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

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

  const chipSlide = isMorphed ? morphP * 260 : 0;
  const chipOpacity = isMorphed ? Math.max(0, 1 - morphP * 1.4) : 1;

  // Like contoh.mp4 (00:10 -> 00:11): zoom smoothly onto the coral CTA pill when clicked
  const ctaZoom = isMorphed ? morphP * 0.28 : 0;
  const ctaPanX = isMorphed ? -morphP * 90 : 0;
  const ctaPanY = isMorphed ? -morphP * 60 : 0;

  const zoom =
    interpolate(localFrame, [0, 90], [1.0, 1.04], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: E.soft,
    }) + ctaZoom;

  const btnX = stage.safe.x + stage.safe.w - 72;
  const btnY = stage.safe.y + stage.safe.h * 0.62;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.lightBg, fontFamily: FONTS.ui }}>
      <SceneCamera rx={2} ry={-2} zoom={zoom} tx={ctaPanX} ty={ctaPanY}>
        <div
          style={{
            position: "absolute",
            left: stage.safe.x,
            top: stage.safe.y,
            width: stage.safe.w,
            height: stage.safe.h,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 36,
          }}
        >
          {/* Generic assistant heading */}
          <div
            style={{
              textAlign: "center",
              fontSize: 38,
              fontWeight: 700,
              color: THEME.textOnLight,
              letterSpacing: "-0.02em",
            }}
          >
            Assistant
          </div>

          {/* 2-column drifting generic suggestion chips */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 18,
              opacity: chipOpacity,
            }}
          >
            {GENERIC_CHIPS.map((label, i) => {
              const drift = Math.sin(localFrame * 0.06 + i * 1.4) * 6;
              const slideX = (i % 2 === 0 ? -1 : 1) * chipSlide;
              return (
                <div
                  key={label}
                  style={{
                    padding: "20px 24px",
                    borderRadius: RADIUS.button,
                    backgroundColor: "#ffffff",
                    border: `2px solid ${THEME.chipBorder}`,
                    fontSize: 26,
                    fontWeight: 500,
                    color: THEME.textOnLightMuted,
                    transform: `translate(${slideX.toFixed(1)}px, ${drift.toFixed(1)}px)`,
                  }}
                >
                  ✦ {label}
                </div>
              );
            })}
          </div>

          {/* Large rounded prompt input card */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: RADIUS.card,
              border: `2px solid ${THEME.chipBorder}`,
              boxShadow: SHADOWS.lightUi,
              padding: "36px 36px 28px 36px",
              display: "flex",
              flexDirection: "column",
              gap: 36,
              minHeight: 320,
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                fontSize: TYPO.promptTyped,
                fontWeight: 500,
                color: THEME.textOnLight,
                lineHeight: 1.25,
                letterSpacing: "-0.01em",
              }}
            >
              <TypedText
                words={allWords}
                offsetSec={song.offsetSec}
                baseFrame={moment.startFrame}
                caretColor={THEME.coral}
              />
            </div>

            {/* Bottom controls + morphing coral CTA button */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", gap: 14 }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 18,
                    border: `2px solid ${THEME.chipBorder}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                    color: THEME.textOnLightMuted,
                  }}
                >
                  +
                </div>
              </div>

              <div
                style={{
                  height: 68,
                  width: isMorphed ? 160 + morphP * 320 : 68,
                  borderRadius: 22,
                  backgroundColor: THEME.coral,
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                  fontSize: 30,
                  fontWeight: 700,
                  padding: isMorphed ? "0 28px" : 0,
                  transform:
                    localFrame >= clickLocal && localFrame < clickLocal + 4
                      ? "scale(0.92)"
                      : "scale(1)",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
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
        fromX={stage.safe.x + 180}
        fromY={stage.safe.y + stage.safe.h - 120}
        toX={btnX}
        toY={btnY}
        moveStartFrame={Math.max(4, clickLocal - 14)}
        moveDuration={14}
        clickFrame={clickLocal}
      />
    </AbsoluteFill>
  );
};

