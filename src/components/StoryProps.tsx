import React from "react";
import {
  Easing,
  Sequence,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useSteppedFrame } from "../character/useSteppedFrame";
import { COLORS, TIME_FONT_FAMILY } from "../config";
import { Boil } from "./Boil";

export type StoryMoodProp =
  | "none"
  | "brokenHeart"
  | "rainLines"
  | "hopeStar"
  | "mendedHeart";

export interface StoryCue {
  id: string;
  kind: Exclude<StoryMoodProp, "none">;
  /** Start time in seconds (relative to MV start 0..90s) */
  startSec: number;
  /** End time in seconds (relative to MV start 0..90s) */
  endSec: number;
  /** Optional secondary beat inside the cue (e.g. exact crack moment) */
  accentSec?: number;
}

export interface ScreenAtmosphereProps {
  /** Short monochrome section label shown in the top-left sketchbook micro-bar */
  sectionTag: string;
  /** Drives the tiny 4-bar equalizer beside the top-right label */
  isPlaying: boolean;
  /** Toggle hand-drawn boil on the bottom-right leaning contact shadow */
  enableBoil?: boolean;
}

/**
 * Subtle monochrome sketchbook texture, crisp micro-header strip,
 * and hand-drawn leaning contact shadow anchoring the character to the bottom-right frame corner.
 */
export const ScreenAtmosphere: React.FC<ScreenAtmosphereProps> = ({
  sectionTag,
  isPlaying,
  enableBoil = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const eqHeights = [0, 1, 2, 3].map((i) => {
    if (!isPlaying) {
      return 3;
    }
    const wave =
      0.5 +
      0.5 * Math.sin(t * Math.PI * (2.6 + i * 0.7) + i * 1.4);
    return Math.round(4 + wave * 12);
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        borderRadius: 30,
      }}
    >
      {/* Whisper-light sketchbook dot-grid paper feel */}
      <svg
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0, opacity: 0.34 }}
      >
        <defs>
          <pattern
            id="sketchbook-dots"
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="18" cy="18" r="1.35" fill="#C6C6C6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sketchbook-dots)" />
      </svg>

      {/* Crisp non-boiled editorial micro-header strip */}
      <div
        style={{
          position: "absolute",
          top: 22,
          left: 34,
          right: 34,
          paddingBottom: 12,
          borderBottom: "1.5px solid #EAEAEA",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: TIME_FONT_FAMILY,
          fontSize: 16,
          letterSpacing: "0.22em",
          color: "#7E7E7E",
        }}
      >
        <span>{sectionTag}</span>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span>96 BPM</span>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 3,
              height: 16,
            }}
          >
            {eqHeights.map((h, i) => (
              <div
                key={`eq-${i}`}
                style={{
                  width: 3,
                  height: h,
                  borderRadius: 1.5,
                  backgroundColor: isPlaying ? COLORS.ink : "#B0B0B0",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Hand-drawn pencil contact shadow hatching where character leans on bottom-right corner */}
      <Boil
        enabled={enableBoil}
        scale={2}
        style={{ position: "absolute", inset: 0 }}
      >
        <svg
          width={260}
          height={210}
          viewBox="0 0 260 210"
          fill="none"
          style={{
            position: "absolute",
            right: 4,
            bottom: 0,
            opacity: 0.42,
          }}
        >
          {/* Subtle floor seat shadow strokes */}
          <path
            d="M 48 205 C 102 200, 178 201, 248 205"
            stroke="#888888"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <path
            d="M 76 197 L 94 205 M 112 197 L 130 205 M 148 197 L 166 205 M 184 197 L 202 205"
            stroke="#999999"
            strokeWidth={2}
            strokeLinecap="round"
          />
          {/* Subtle vertical right-wall lean shadow hatching */}
          <path
            d="M 255 36 C 251 88, 252 146, 255 198"
            stroke="#9A9A9A"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path
            d="M 244 64 L 254 54 M 244 96 L 254 86 M 244 128 L 254 118 M 244 160 L 254 150"
            stroke="#A4A4A4"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </svg>
      </Boil>
    </div>
  );
};

export interface StoryPropsLayerProps {
  cues: readonly StoryCue[];
  enableBoil?: boolean;
}

const BrokenHeartProp: React.FC<{
  durationInFrames: number;
  crackDelayFrames: number;
}> = ({ durationInFrames, crackDelayFrames }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.9 },
  });

  const exit = interpolate(
    localFrame,
    [Math.max(1, durationInFrames - 18), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    },
  );

  // Crack line draws right on "break my heart"
  const crackProgress = interpolate(
    localFrame,
    [crackDelayFrames, crackDelayFrames + 12],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  // Slight vulnerable split after cracking
  const splitPx = interpolate(crackProgress, [0.4, 1], [0, 5.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const floatY = Math.sin((localFrame / fps) * Math.PI * 0.85) * 7;
  const rot = Math.sin((localFrame / fps) * Math.PI * 0.55) * 2.5;

  return (
    <div
      style={{
        position: "absolute",
        left: "32%",
        top: "58%",
        opacity: enter * exit,
        transform: `translate(-50%, -50%) translateY(${floatY}px) rotate(${rot}deg) scale(${0.78 + 0.22 * enter})`,
        pointerEvents: "none",
      }}
    >
      <svg width={196} height={184} viewBox="0 0 170 160" fill="none">
        {/* Left half of heart */}
        <g
          transform={`translate(${-splitPx}, ${splitPx * 0.35}) rotate(${-splitPx * 0.9} 85 90)`}
        >
          <path
            d="M 85 136 C 58 114, 22 86, 22 54 C 22 30, 42 18, 62 24 C 74 28, 81 37, 85 46 L 78 68 L 91 88 L 79 112 Z"
            fill={COLORS.frameBg}
            stroke={COLORS.haloStroke}
            strokeWidth={12}
            strokeLinejoin="round"
            opacity={0.45}
          />
          <path
            d="M 85 136 C 58 114, 22 86, 22 54 C 22 30, 42 18, 62 24 C 74 28, 81 37, 85 46"
            fill={COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={4.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Hand-drawn pencil shading hatches on left curve */}
          <path
            d="M 32 52 L 44 40 M 32 68 L 49 51 M 38 82 L 54 66 M 47 95 L 61 81"
            stroke="#9A9A9A"
            strokeWidth={2.1}
            strokeLinecap="round"
          />
        </g>

        {/* Right half of heart */}
        <g
          transform={`translate(${splitPx}, ${-splitPx * 0.2}) rotate(${splitPx * 0.95} 85 90)`}
        >
          <path
            d="M 85 136 C 112 114, 148 86, 148 54 C 148 30, 128 18, 108 24 C 96 28, 89 37, 85 46 L 78 68 L 91 88 L 79 112 Z"
            fill={COLORS.frameBg}
            stroke={COLORS.haloStroke}
            strokeWidth={12}
            strokeLinejoin="round"
            opacity={0.45}
          />
          <path
            d="M 85 136 C 112 114, 148 86, 148 54 C 148 30, 128 18, 108 24 C 96 28, 89 37, 85 46"
            fill={COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={4.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle highlight arc on right lobe */}
          <path
            d="M 116 36 C 127 38, 134 46, 134 56"
            stroke="#A0A0A0"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </g>

        {/* Sketchy zigzag fracture line */}
        <path
          d="M 85 46 L 77 68 L 92 88 L 79 112 L 85 134"
          fill="none"
          stroke={COLORS.ink}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - crackProgress}
        />

        {/* Tiny floating shard dots appearing right after the crack */}
        {crackProgress > 0.65 ? (
          <g opacity={interpolate(crackProgress, [0.65, 1], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            <circle cx={68} cy={142} r={2.8} fill={COLORS.ink} />
            <circle cx={102} cy={138} r={2.2} fill={COLORS.inkMuted} />
            <path d="M 82 146 L 87 151" stroke={COLORS.ink} strokeWidth={2.4} strokeLinecap="round" />
          </g>
        ) : null}
      </svg>
    </div>
  );
};

const RAIN_STREAKS = Array.from({ length: 20 }, (_, i) => ({
  id: `rain-${i}`,
  x: 6 + random(`rain-x-${i}`) * 88,
  yOffset: random(`rain-y-${i}`),
  length: 36 + random(`rain-len-${i}`) * 48,
  speed: 0.4 + random(`rain-spd-${i}`) * 0.34,
  opacity: 0.2 + random(`rain-op-${i}`) * 0.24,
  width: 2 + random(`rain-w-${i}`) * 1.4,
}));

const PencilRainProp: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steppedLocal = useSteppedFrame(8, localFrame);

  const fadeIn = interpolate(localFrame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const fadeOut = interpolate(
    localFrame,
    [Math.max(1, durationInFrames - 24), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    },
  );

  const t = steppedLocal / fps;

  return (
    <svg
      viewBox="0 0 832 870"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity: fadeIn * fadeOut,
        pointerEvents: "none",
      }}
    >
      {RAIN_STREAKS.map((drop) => {
        const progress = (drop.yOffset + t * drop.speed) % 1;
        const y1 = -60 + progress * 940;
        const x1 = (drop.x / 100) * 832;
        const dx = -drop.length * 0.22;
        const dy = drop.length;
        return (
          <line
            key={drop.id}
            x1={x1}
            y1={y1}
            x2={x1 + dx}
            y2={y1 + dy}
            stroke={COLORS.inkMuted}
            strokeWidth={drop.width}
            strokeLinecap="round"
            opacity={drop.opacity}
          />
        );
      })}
    </svg>
  );
};

const HopeStarProp: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 170, mass: 0.8 },
  });

  const exit = interpolate(
    localFrame,
    [Math.max(1, durationInFrames - 14), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    },
  );

  const floatY = Math.sin((localFrame / fps) * Math.PI * 1.1) * 9;
  const pulse = 1 + Math.sin((localFrame / fps) * Math.PI * 2.2) * 0.06;

  return (
    <div
      style={{
        position: "absolute",
        left: "36%",
        top: "52%",
        opacity: enter * exit,
        transform: `translate(-50%, -50%) translateY(${floatY}px) scale(${enter * pulse})`,
        pointerEvents: "none",
      }}
    >
      <svg width={174} height={174} viewBox="0 0 150 150" fill="none">
        {/* Soft radiating sketch ticks */}
        <path
          d="M 75 8 L 75 23 M 75 127 L 75 142 M 8 75 L 23 75 M 127 75 L 142 75 M 28 28 L 39 39 M 111 111 L 122 122 M 122 28 L 111 39 M 39 111 L 28 122"
          stroke={COLORS.inkMuted}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Soft gray halo */}
        <path
          d="M 75 30 C 79 49, 86 60, 93 64 C 103 66, 113 68, 121 71 C 111 79, 102 85, 96 90 C 99 101, 101 111, 103 120 C 92 113, 82 106, 75 101 C 66 107, 56 113, 47 119 C 50 109, 53 99, 55 90 C 47 83, 38 77, 30 70 C 41 68, 52 67, 61 64 C 66 53, 70 42, 75 30 Z"
          fill={COLORS.frameBg}
          stroke={COLORS.haloStroke}
          strokeWidth={13}
          strokeLinejoin="round"
          opacity={0.55}
        />
        {/* Crisp hand-drawn star */}
        <path
          d="M 75 30 C 79 49, 86 60, 93 64 C 103 66, 113 68, 121 71 C 111 79, 102 85, 96 90 C 99 101, 101 111, 103 120 C 92 113, 82 106, 75 101 C 66 107, 56 113, 47 119 C 50 109, 53 99, 55 90 C 47 83, 38 77, 30 70 C 41 68, 52 67, 61 64 C 66 53, 70 42, 75 30 Z"
          fill={COLORS.frameBg}
          stroke={COLORS.ink}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        {/* Inner sketch star accent */}
        <path
          d="M 75 56 L 78 70 L 92 73 L 80 80 L 83 92 L 75 84 L 66 92 L 69 80 L 58 73 L 71 70 Z"
          fill="none"
          stroke="#9E9E9E"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

const MendedHeartProp: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 185, mass: 0.8 },
  });

  const exit = interpolate(
    localFrame,
    [Math.max(1, durationInFrames - 18), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    },
  );

  // Subtle rhythmic heartbeat synced softly to ~96 BPM (1.6 beats/sec)
  const beatPulse =
    1 + Math.max(0, Math.sin((localFrame / fps) * Math.PI * 3.2)) * 0.055;
  const floatY = Math.sin((localFrame / fps) * Math.PI * 0.9) * 8;

  return (
    <div
      style={{
        position: "absolute",
        left: "31%",
        top: "56%",
        opacity: enter * exit,
        transform: `translate(-50%, -50%) translateY(${floatY}px) scale(${enter * beatPulse})`,
        pointerEvents: "none",
      }}
    >
      <svg width={206} height={196} viewBox="0 0 186 176" fill="none">
        {/* Radiating sketch lines */}
        <path
          d="M 93 8 L 93 21 M 31 21 L 42 32 M 155 21 L 144 32 M 13 78 L 26 78 M 160 78 L 173 78 M 36 133 L 46 123 M 150 133 L 140 123"
          stroke={COLORS.inkMuted}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Soft gray halo */}
        <path
          d="M 93 144 C 66 122, 32 94, 32 62 C 32 39, 51 27, 71 33 C 82 37, 89 45, 93 54 C 97 45, 104 37, 115 33 C 135 27, 154 39, 154 62 C 154 94, 120 122, 93 144 Z"
          fill={COLORS.frameBg}
          stroke={COLORS.haloStroke}
          strokeWidth={13}
          strokeLinejoin="round"
          opacity={0.55}
        />
        {/* Whole mended doodle heart */}
        <path
          d="M 93 144 C 66 122, 32 94, 32 62 C 32 39, 51 27, 71 33 C 82 37, 89 45, 93 54 C 97 45, 104 37, 115 33 C 135 27, 154 39, 154 62 C 154 94, 120 122, 93 144 Z"
          fill={COLORS.frameBg}
          stroke={COLORS.ink}
          strokeWidth={4.4}
          strokeLinejoin="round"
        />
        {/* Pencil cross-hatch shading on left contour */}
        <path
          d="M 43 60 L 55 48 M 44 76 L 60 60 M 51 91 L 66 76 M 61 105 L 74 92"
          stroke="#A6A6A6"
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* Faint healed stitch/scar accent inside for poetic continuity */}
        <path
          d="M 93 64 L 88 82 L 97 97 L 91 114"
          stroke={COLORS.haloStroke}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeDasharray="4 6"
        />
        <path
          d="M 86 73 L 96 75 M 87 90 L 98 88 M 88 106 L 97 107"
          stroke={COLORS.haloStroke}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export const StoryPropsLayer: React.FC<StoryPropsLayerProps> = ({
  cues,
  enableBoil = true,
}) => {
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <Boil
      enabled={enableBoil}
      scale={3}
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
        {cues.map((cue) => {
          const fromFrame = Math.max(0, Math.round(cue.startSec * fps));
          const endFrame = Math.min(durationInFrames, Math.round(cue.endSec * fps));
          const cueDuration = endFrame - fromFrame;

          if (fromFrame >= durationInFrames || cueDuration <= 0) {
            return null;
          }

          const accentDelay =
            cue.accentSec !== undefined
              ? Math.max(0, Math.round((cue.accentSec - cue.startSec) * fps))
              : 24;

          return (
            <Sequence
              key={cue.id}
              from={fromFrame}
              durationInFrames={cueDuration}
              layout="none"
            >
              {cue.kind === "brokenHeart" ? (
                <BrokenHeartProp
                  durationInFrames={cueDuration}
                  crackDelayFrames={accentDelay}
                />
              ) : null}
              {cue.kind === "rainLines" ? (
                <PencilRainProp durationInFrames={cueDuration} />
              ) : null}
              {cue.kind === "hopeStar" ? (
                <HopeStarProp durationInFrames={cueDuration} />
              ) : null}
              {cue.kind === "mendedHeart" ? (
                <MendedHeartProp durationInFrames={cueDuration} />
              ) : null}
            </Sequence>
          );
        })}
      </div>
    </Boil>
  );
};
