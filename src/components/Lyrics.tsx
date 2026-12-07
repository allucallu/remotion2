import React from "react";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadPatrickHand } from "@remotion/google-fonts/PatrickHand";
import {
  Easing,
  Sequence,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, TIME_FONT_FAMILY } from "../config";
import { LYRIC_LINES, type LyricLine } from "../data/lyrics";
import { Boil } from "./Boil";

const { fontFamily: BODY_HAND_FONT } = loadPatrickHand("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const { fontFamily: ACCENT_BRUSH_FONT } = loadCaveat("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

export interface LyricsProps {
  /** Override lyric lines (defaults to src/data/lyrics.ts) */
  lines?: readonly LyricLine[];
  /** Toggle hand-drawn <Boil> filter (gentle scale so lettering stays crisp & legible) */
  enableBoil?: boolean;
}

interface ActiveLyricLineProps {
  line: LyricLine;
  lineStartFrame: number;
  durationInFrames: number;
}

const ActiveLyricLine: React.FC<ActiveLyricLineProps> = ({
  line,
  lineStartFrame,
  durationInFrames,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absoluteFrame = lineStartFrame + localFrame;

  const enterProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 185, mass: 0.8 },
  });

  const exitFrames = 9;
  const exitStart = Math.max(1, durationInFrames - exitFrames);
  const exitProgress = interpolate(
    localFrame,
    [exitStart, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    },
  );

  const containerY =
    interpolate(enterProgress, [0, 1], [16, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(exitProgress, [0, 1], [-12, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const wordCount = line.words.length;
  const isTitleCard = Boolean(line.kicker);
  const baseFontSize = isTitleCard
    ? 92
    : wordCount <= 5
      ? 68
      : wordCount <= 9
        ? 58
        : 52;

  return (
    <div
      style={{
        position: "absolute",
        top: isTitleCard ? 92 : 96,
        left: 48,
        right: 48,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        opacity: enterProgress * exitProgress,
        transform: `translateY(${containerY}px)`,
        pointerEvents: "none",
      }}
    >
      {line.kicker ? (
        <div
          style={{
            fontFamily: TIME_FONT_FAMILY,
            fontSize: 21,
            fontWeight: 600,
            letterSpacing: "0.34em",
            color: COLORS.inkMuted,
            marginBottom: 8,
          }}
        >
          {line.kicker}
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          columnGap: 18,
          rowGap: 14,
          maxWidth: 710,
          fontFamily: BODY_HAND_FONT,
          fontSize: baseFontSize,
          lineHeight: 1.18,
          color: COLORS.ink,
        }}
      >
        {line.words.map((word, idx) => {
          const wordStartFrame = Math.round(word.start * fps);
          const elapsed = absoluteFrame - wordStartFrame;
          const isReached = elapsed >= 0;

          const pop = isReached
            ? spring({
                frame: elapsed,
                fps,
                config: {
                  damping: 12,
                  stiffness: 250,
                  mass: 0.65,
                },
              })
            : 0;

          // Unsung words sit softly like light graphite pencil; sung words ink in dark
          const wordOpacity = interpolate(pop, [0, 1], [0.26, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const wordScale = interpolate(
            pop,
            [0, 1],
            [0.93, word.emphasis ? 1.06 : 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          const wordLift = interpolate(pop, [0, 1], [6, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const handTilt =
            (random(`lyric-tilt-${line.id}-${idx}`) - 0.5) *
            (word.emphasis ? 5.2 : 3.4);

          const accentReveal =
            word.emphasis && isReached
              ? interpolate(elapsed, [0, 11], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.out(Easing.cubic),
                })
              : 0;

          const highlightStyle = word.highlight ?? "underline";

          return (
            <span
              key={`${line.id}-w-${idx}`}
              style={{
                position: "relative",
                display: "inline-block",
                fontFamily: word.emphasis ? ACCENT_BRUSH_FONT : BODY_HAND_FONT,
                fontWeight: word.emphasis ? 700 : 400,
                fontSize: word.emphasis
                  ? Math.round(baseFontSize * 1.24)
                  : baseFontSize,
                letterSpacing: word.emphasis ? "0.01em" : "0.005em",
                opacity: wordOpacity,
                transform: `translateY(${wordLift}px) rotate(${handTilt}deg) scale(${wordScale})`,
                transformOrigin: "center bottom",
                padding:
                  word.emphasis && highlightStyle === "circle"
                    ? "0 12px 6px 12px"
                    : word.emphasis
                      ? "0 2px 8px 2px"
                      : "0",
              }}
            >
              {word.text}

              {word.emphasis && highlightStyle === "underline" ? (
                <svg
                  viewBox="0 0 120 18"
                  preserveAspectRatio="none"
                  style={{
                    position: "absolute",
                    left: -5,
                    right: -5,
                    bottom: -2,
                    width: "calc(100% + 10px)",
                    height: 15,
                    overflow: "visible",
                  }}
                >
                  {/* Primary sketchy brush underline */}
                  <path
                    d="M 2 9 C 34 3, 86 4, 118 8"
                    fill="none"
                    stroke={COLORS.ink}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={1 - accentReveal}
                  />
                  {/* Secondary whisper pencil echo stroke */}
                  <path
                    d="M 10 14 C 44 10, 84 11, 110 13"
                    fill="none"
                    stroke={COLORS.inkMuted}
                    strokeWidth={2}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={1 - Math.max(0, (accentReveal - 0.15) / 0.85)}
                  />
                </svg>
              ) : null}

              {word.emphasis && highlightStyle === "circle" ? (
                <svg
                  viewBox="0 0 140 72"
                  preserveAspectRatio="none"
                  style={{
                    position: "absolute",
                    left: -10,
                    top: -6,
                    width: "calc(100% + 20px)",
                    height: "calc(100% + 12px)",
                    overflow: "visible",
                  }}
                >
                  <path
                    d="M 18 14 C 48 2, 108 4, 128 24 C 141 38, 128 60, 92 65 C 50 70, 12 59, 9 38 C 7 22, 24 10, 52 9"
                    fill="none"
                    stroke={COLORS.ink}
                    strokeWidth={3.1}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={1 - accentReveal}
                  />
                </svg>
              ) : null}
            </span>
          );
        })}
      </div>

      {line.subcaption ? (
        <div
          style={{
            marginTop: 18,
            fontFamily: TIME_FONT_FAMILY,
            fontSize: 17,
            letterSpacing: "0.24em",
            color: COLORS.haloStroke,
          }}
        >
          {line.subcaption}
        </div>
      ) : null}
    </div>
  );
};

export const Lyrics: React.FC<LyricsProps> = ({
  lines = LYRIC_LINES,
  enableBoil = true,
}) => {
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <Boil
      enabled={enableBoil}
      scale={2.1}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      >
        {lines.map((line) => {
          const fromFrame = Math.max(0, Math.round(line.start * fps));
          const endFrame = Math.min(durationInFrames, Math.round(line.end * fps));
          const lineDuration = endFrame - fromFrame;

          if (fromFrame >= durationInFrames || lineDuration <= 0) {
            return null;
          }

          return (
            <Sequence
              key={line.id}
              from={fromFrame}
              durationInFrames={lineDuration}
              layout="none"
            >
              <ActiveLyricLine
                line={line}
                lineStartFrame={fromFrame}
                durationInFrames={lineDuration}
              />
            </Sequence>
          );
        })}
      </div>
    </Boil>
  );
};
