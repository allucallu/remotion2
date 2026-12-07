import React from "react";
import { loadFont } from "@remotion/google-fonts/PatrickHand";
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

const { fontFamily: HAND_LYRIC_FONT } = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

export interface LyricsProps {
  /** Override lyric lines (defaults to src/data/lyrics.ts) */
  lines?: readonly LyricLine[];
  /** Toggle hand-drawn <Boil> filter (gentler scale so lettering stays super legible) */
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

  // Entrance & exit for the lyric block container
  const enterProgress = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.8 },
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
    interpolate(enterProgress, [0, 1], [18, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    interpolate(exitProgress, [0, 1], [-12, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // Dynamically scale font size so shorter hook phrases feel bold & punchy while longer lines wrap neatly
  const wordCount = line.words.length;
  const isTitleCard = Boolean(line.kicker);
  const fontSize = isTitleCard
    ? 86
    : wordCount <= 5
      ? 68
      : wordCount <= 9
        ? 58
        : 52;

  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: 52,
        right: 52,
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
            fontSize: 22,
            letterSpacing: "0.26em",
            color: COLORS.inkMuted,
            marginBottom: 10,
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
          rowGap: 10,
          maxWidth: 720,
          fontFamily: HAND_LYRIC_FONT,
          fontSize,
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
                  stiffness: 260,
                  mass: 0.65,
                },
              })
            : 0;

          // Unsung words sit softly like faint pencil marks; active words ink in cleanly
          const wordOpacity = interpolate(pop, [0, 1], [0.28, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const wordScale = interpolate(pop, [0, 1], [0.92, word.emphasis ? 1.07 : 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const wordLift = interpolate(pop, [0, 1], [5, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const handTilt = (random(`lyric-tilt-${line.id}-${idx}`) - 0.5) * 4.2;

          // Hand-drawn underline reveal on emphasized words
          const underlineReveal =
            word.emphasis && isReached
              ? interpolate(elapsed, [0, 10], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.out(Easing.cubic),
                })
              : 0;

          return (
            <span
              key={`${line.id}-w-${idx}`}
              style={{
                position: "relative",
                display: "inline-block",
                opacity: wordOpacity,
                transform: `translateY(${wordLift}px) rotate(${handTilt}deg) scale(${wordScale})`,
                transformOrigin: "center bottom",
                paddingBottom: word.emphasis ? 8 : 0,
              }}
            >
              {word.text}

              {word.emphasis ? (
                <svg
                  viewBox="0 0 120 14"
                  preserveAspectRatio="none"
                  style={{
                    position: "absolute",
                    left: -4,
                    right: -4,
                    bottom: -2,
                    width: "calc(100% + 8px)",
                    height: 12,
                    overflow: "visible",
                  }}
                >
                  <path
                    d="M 2 9 C 34 3, 86 4, 118 8"
                    fill="none"
                    stroke={COLORS.ink}
                    strokeWidth={3.4}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={1 - underlineReveal}
                  />
                </svg>
              ) : null}
            </span>
          );
        })}
      </div>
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
      scale={2.4}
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
