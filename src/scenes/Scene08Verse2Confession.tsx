import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig, ParallaxLayer } from "../engine/CameraRig";
import { WhipPanWrapper, ZoomThroughWrapper } from "../engine/Transitions";
import { useAudioReactive } from "../engine/AudioReactiveContext";
import {
  DreamcoreBackground,
  DreamcoreForegroundDust,
} from "../components/DreamcoreBackdrop";
import {
  SCENE_8_CARD_A,
  SCENE_8_CARD_B,
  songSecToClipFrame,
  type TimedWord,
} from "../data/lyrics";
import { isEmotionalWord, theme } from "../theme";

const SCENE_START_FRAME = 1396; // song 51.54s
const SCENE_DURATION = 588; // ends at clip frame 1984 (song 71.12s)

interface MessageCardProps {
  headerLabel: string;
  timestamp: string;
  lines: TimedWord[][];
  clipFrame: number;
  fps: number;
  strikeActiveProgress?: number;
  isCardActive: boolean;
  caretOpacity: number;
  glowBoost: number;
}

const ConfessionCard: React.FC<MessageCardProps> = ({
  headerLabel,
  timestamp,
  lines,
  clipFrame,
  fps,
  strikeActiveProgress = 0,
  isCardActive,
  caretOpacity,
  glowBoost,
}) => {
  let activeLineIdx = 0;
  let activeWordIdx = -1;
  lines.forEach((line, lIdx) => {
    line.forEach((w, wIdx) => {
      if (clipFrame >= w.startFrame) {
        activeLineIdx = lIdx;
        activeWordIdx = wIdx;
      }
    });
  });

  return (
    <div
      style={{
        width: 710,
        borderRadius: 36,
        padding: "42px 42px 46px",
        background:
          "linear-gradient(155deg, rgba(19, 12, 17, 0.93) 0%, rgba(9, 7, 10, 0.96) 100%)",
        border: `1px solid rgba(244, 239, 234, ${(isCardActive ? 0.14 + glowBoost * 0.1 : 0.06).toFixed(3)})`,
        boxShadow: isCardActive
          ? `0 44px 110px rgba(0, 0, 0, 0.85), 0 0 ${40 + glowBoost * 65}px rgba(230, 57, 70, ${(0.12 + glowBoost * 0.22).toFixed(3)})`
          : "0 24px 60px rgba(0, 0, 0, 0.65)",
        display: "flex",
        flexDirection: "column",
        gap: 20,
        opacity: isCardActive ? 1 : 0.28,
      }}
    >
      {/* Card Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 16,
          borderBottom: "1px solid rgba(244, 239, 234, 0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: theme.colors.crimson,
              boxShadow: `0 0 12px ${theme.colors.crimson}`,
            }}
          />
          <span
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: theme.colors.ivoryMuted,
            }}
          >
            {headerLabel}
          </span>
        </div>
        <span
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: 19,
            fontWeight: 500,
            fontVariantNumeric: "tabular-nums",
            color: theme.colors.ivoryDim,
          }}
        >
          {timestamp}
        </span>
      </div>

      {/* Synced Typed Lines */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          minHeight: 290,
        }}
      >
        {lines.map((line, lIdx) => {
          const started = line.length > 0 && clipFrame >= line[0].startFrame;
          const isPastLine = isCardActive && lIdx < activeLineIdx;

          return (
            <div
              key={lIdx}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                columnGap: 14,
                rowGap: 6,
                opacity: started ? (isPastLine ? 0.56 : 1) : 0,
                minHeight: 54,
              }}
            >
              {line.map((w, wIdx) => {
                if (clipFrame < w.startFrame) return null;
                const p = spring({
                  frame: Math.max(0, clipFrame - w.startFrame + 2),
                  fps,
                  config: theme.spring.snappy,
                });
                const lower = w.word.toLowerCase().replace(/[^a-z']/g, "");
                const emotional = isEmotionalWord(w.word);
                const isSoftAccent =
                  lower === "open" ||
                  lower === "love" ||
                  lower === "hurting" ||
                  lower === "try";
                const shouldStrike =
                  strikeActiveProgress > 0.01 &&
                  (lower === "your" || lower === "love");
                const isCaretTarget =
                  isCardActive &&
                  lIdx === activeLineIdx &&
                  wIdx === activeWordIdx;

                return (
                  <span
                    key={`${lIdx}-${wIdx}`}
                    style={{
                      position: "relative",
                      display: "inline-flex",
                      alignItems: "center",
                      wordBreak: "keep-all",
                      opacity: p,
                      transform: `translateY(${interpolate(p, [0, 1], [16, 0]).toFixed(1)}px) scale(${interpolate(p, [0, 1], [0.94, 1]).toFixed(3)})`,
                    }}
                  >
                    <span
                      style={{
                        fontFamily:
                          emotional || isSoftAccent
                            ? theme.fonts.serif
                            : theme.fonts.sans,
                        fontStyle:
                          emotional || isSoftAccent ? "italic" : "normal",
                        fontWeight: emotional ? 700 : isSoftAccent ? 600 : 500,
                        fontSize: emotional ? 58 : isSoftAccent ? 50 : 42,
                        lineHeight: 1.15,
                        letterSpacing: emotional ? "-0.015em" : "-0.02em",
                        color: emotional
                          ? theme.colors.crimson
                          : shouldStrike
                            ? "rgba(244, 239, 234, 0.45)"
                            : theme.colors.ivory,
                        textShadow: emotional
                          ? `0 0 34px ${theme.colors.crimsonGlow}`
                          : undefined,
                      }}
                    >
                      {w.word}
                    </span>

                    {/* Animated crimson strikethrough over "your love" when "isn't real" hits */}
                    {shouldStrike && (
                      <span
                        style={{
                          position: "absolute",
                          left: -2,
                          top: "54%",
                          height: 3,
                          width: `${(strikeActiveProgress * 104).toFixed(1)}%`,
                          backgroundColor: theme.colors.crimson,
                          boxShadow: `0 0 12px ${theme.colors.crimsonGlow}`,
                          borderRadius: 2,
                        }}
                      />
                    )}

                    {/* Glowing blinking macro caret */}
                    {isCaretTarget && (
                      <span
                        style={{
                          display: "inline-block",
                          width: 3.5,
                          height: emotional ? 48 : 38,
                          marginLeft: 8,
                          borderRadius: 4,
                          backgroundColor: theme.colors.crimson,
                          boxShadow: `0 0 16px ${theme.colors.crimson}`,
                          opacity: caretOpacity,
                        }}
                      />
                    )}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Scene 8 — Verse 2 Late-Night Confession Macro Chat (Song 51.54s – 71.12s)
 *
 * Archetype: `macro-3d-chat`
 * - Enters via fast Whip-Pan Left from Scene 7.
 * - Mirrored 3D macro angle (rotateY -8deg, rotateX +4.5deg) tracking smoothly
 *   through two stacked late-night unsent confession cards.
 * - Card A (51.54–61.58s): "I've been broken... find out your love isn't real"
 *   with animated crimson strikethrough sweeping across "your love" on "isn't real".
 * - Card B (61.58–71.12s): Camera glides vertically down to "I'm still hurting...
 *   but if it's you then I'll try", ending in a Zoom-Through portal into Chorus!
 */
export const Scene08Verse2Confession: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass } = useAudioReactive();
  const clipFrame = SCENE_START_FRAME + localFrame;

  const realHitFrame = songSecToClipFrame(60.48); // 1664 ("isn't real")
  const cardBStartFrame = songSecToClipFrame(61.58); // 1697 ("I'm still hurting...")
  const tryYouFrame = songSecToClipFrame(70.1); // 1953 ("you" before "then I'll try")
  const zoomOutStart = SCENE_DURATION - 16; // clip 1968 -> 1984

  const isCardB = clipFrame >= cardBStartFrame;

  // Smooth spring scroll from Card A (top) down to Card B (bottom)
  const cardScroll = spring({
    frame: Math.max(0, clipFrame - cardBStartFrame),
    fps,
    config: theme.spring.smooth,
  });

  // Animated crimson strikethrough sweep when "isn't real" hits
  const strikeProgress = interpolate(
    clipFrame,
    [realHitFrame, realHitFrame + 16],
    [0, 1],
    {
      easing: theme.ease.premium,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Subtle word-level horizontal & vertical tracking within active card
  const trackLines = isCardB ? SCENE_8_CARD_B : SCENE_8_CARD_A;
  let activeLineProgress = 0;
  let activeWordProgress = 0;
  trackLines.forEach((line, lIdx) => {
    line.forEach((w, wIdx) => {
      if (clipFrame >= w.startFrame) {
        activeLineProgress = lIdx / Math.max(1, trackLines.length - 1);
        activeWordProgress =
          line.length > 1 ? wIdx / (line.length - 1) : 0.5;
      }
    });
  });

  // Smooth continuous sinusoidal + line tracking camera motion
  const camX =
    interpolate(activeWordProgress, [0, 1], [22, -22]) +
    Math.sin(localFrame * 0.03) * 8;
  const camY =
    interpolate(activeLineProgress, [0, 1], [48, -48]) +
    interpolate(cardScroll, [0, 1], [295, -295]);
  const camZ = interpolate(localFrame, [0, SCENE_DURATION], [160, 225], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camRY = interpolate(localFrame, [0, SCENE_DURATION], [-8.2, -4.6], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camRX = interpolate(localFrame, [0, SCENE_DURATION], [4.8, 2.8], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const caretOpacity = 0.42 + 0.58 * Math.abs(Math.sin(localFrame * 0.28));
  const glowBoost = Math.max(
    strikeProgress * (isCardB ? 0 : 1),
    interpolate(clipFrame, [tryYouFrame - 2, tryYouFrame + 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <ZoomThroughWrapper
      outStartFrame={zoomOutStart}
      outDuration={16}
      transformOrigin="50% 52%"
    >
      <WhipPanWrapper
        filterId="scene08-whip-in"
        inStartFrame={0}
        inDuration={10}
        inDirection="left"
      >
        <CameraRig
          offset={{
            x: camX,
            y: camY,
            z: camZ,
            rotateX: camRX,
            rotateY: camRY,
            rotateZ: 1.1,
          }}
          handheldIntensity={0.62}
          audioShakeIntensity={0.32}
        >
          {/* Layer 1: Dark Obsidian/Wine Ambient Space */}
          <DreamcoreBackground crimsonBoost={0.8 + glowBoost * 0.5 + bass * 0.2} />

          {/* Layer 2: Stacked Two-Card Late-Night Confession Thread */}
          <ParallaxLayer depth="midground">
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 64,
                }}
              >
                <ConfessionCard
                  headerLabel="NOTE 01 · UNSENT"
                  timestamp="02:15 AM"
                  lines={SCENE_8_CARD_A}
                  clipFrame={clipFrame}
                  fps={fps}
                  strikeActiveProgress={strikeProgress}
                  isCardActive={!isCardB}
                  caretOpacity={caretOpacity}
                  glowBoost={!isCardB ? glowBoost : 0}
                />
                <ConfessionCard
                  headerLabel="NOTE 02 · DRAFTING"
                  timestamp="02:16 AM"
                  lines={SCENE_8_CARD_B}
                  clipFrame={clipFrame}
                  fps={fps}
                  isCardActive={isCardB}
                  caretOpacity={caretOpacity}
                  glowBoost={isCardB ? glowBoost : 0}
                />
              </div>
            </AbsoluteFill>
          </ParallaxLayer>

          {/* Layer 3: Foreground Bokeh Dust */}
          <DreamcoreForegroundDust intensity={0.75} />
        </CameraRig>

        {/* Shallow Depth-of-Field Soft Macro Blur Top & Bottom */}
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 410,
              backdropFilter: "blur(7px)",
              WebkitBackdropFilter: "blur(7px)",
              maskImage:
                "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
              background:
                "linear-gradient(to bottom, rgba(7, 6, 8, 0.65) 0%, transparent 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 430,
              backdropFilter: "blur(7px)",
              WebkitBackdropFilter: "blur(7px)",
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)",
              background:
                "linear-gradient(to top, rgba(7, 6, 8, 0.72) 0%, transparent 100%)",
            }}
          />
        </AbsoluteFill>
      </WhipPanWrapper>
    </ZoomThroughWrapper>
  );
};
