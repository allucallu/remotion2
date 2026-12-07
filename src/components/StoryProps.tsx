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
import { COLORS } from "../config";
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
  const splitPx = interpolate(crackProgress, [0.4, 1], [0, 4.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const floatY = Math.sin((localFrame / fps) * Math.PI * 0.9) * 8;
  const rot = Math.sin((localFrame / fps) * Math.PI * 0.6) * 3;

  return (
    <div
      style={{
        position: "absolute",
        left: "27%",
        top: "54%",
        opacity: enter * exit,
        transform: `translate(-50%, -50%) translateY(${floatY}px) rotate(${rot}deg) scale(${0.75 + 0.25 * enter})`,
        pointerEvents: "none",
      }}
    >
      <svg width={170} height={160} viewBox="0 0 170 160" fill="none">
        {/* Left half of heart */}
        <g transform={`translate(${-splitPx}, ${splitPx * 0.3}) rotate(${-splitPx * 0.8} 85 90)`}>
          <path
            d="M 85 136 C 58 114, 22 86, 22 54 C 22 30, 42 18, 62 24 C 74 28, 81 37, 85 46 L 78 68 L 91 88 L 79 112 Z"
            fill={COLORS.frameBg}
            stroke={COLORS.haloStroke}
            strokeWidth={11}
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
        </g>

        {/* Right half of heart */}
        <g transform={`translate(${splitPx}, ${-splitPx * 0.2}) rotate(${splitPx * 0.9} 85 90)`}>
          <path
            d="M 85 136 C 112 114, 148 86, 148 54 C 148 30, 128 18, 108 24 C 96 28, 89 37, 85 46 L 78 68 L 91 88 L 79 112 Z"
            fill={COLORS.frameBg}
            stroke={COLORS.haloStroke}
            strokeWidth={11}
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
      </svg>
    </div>
  );
};

const RAIN_STREAKS = Array.from({ length: 18 }, (_, i) => ({
  id: `rain-${i}`,
  x: 7 + random(`rain-x-${i}`) * 86,
  yOffset: random(`rain-y-${i}`),
  length: 34 + random(`rain-len-${i}`) * 46,
  speed: 0.42 + random(`rain-spd-${i}`) * 0.35,
  opacity: 0.22 + random(`rain-op-${i}`) * 0.24,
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
        left: "34%",
        top: "45%",
        opacity: enter * exit,
        transform: `translate(-50%, -50%) translateY(${floatY}px) scale(${enter * pulse})`,
        pointerEvents: "none",
      }}
    >
      <svg width={150} height={150} viewBox="0 0 150 150" fill="none">
        {/* Soft radiating sketch ticks */}
        <path
          d="M 75 10 L 75 24 M 75 126 L 75 140 M 10 75 L 24 75 M 126 75 L 140 75 M 29 29 L 39 39 M 111 111 L 121 121 M 121 29 L 111 39 M 39 111 L 29 121"
          stroke={COLORS.inkMuted}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Soft gray halo */}
        <path
          d="M 75 30 C 79 49, 86 60, 93 64 C 103 66, 113 68, 121 71 C 111 79, 102 85, 96 90 C 99 101, 101 111, 103 120 C 92 113, 82 106, 75 101 C 66 107, 56 113, 47 119 C 50 109, 53 99, 55 90 C 47 83, 38 77, 30 70 C 41 68, 52 67, 61 64 C 66 53, 70 42, 75 30 Z"
          fill={COLORS.frameBg}
          stroke={COLORS.haloStroke}
          strokeWidth={12}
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
  const beatPulse = 1 + Math.max(0, Math.sin((localFrame / fps) * Math.PI * 3.2)) * 0.055;
  const floatY = Math.sin((localFrame / fps) * Math.PI * 0.9) * 8;

  return (
    <div
      style={{
        position: "absolute",
        left: "27%",
        top: "52%",
        opacity: enter * exit,
        transform: `translate(-50%, -50%) translateY(${floatY}px) scale(${enter * beatPulse})`,
        pointerEvents: "none",
      }}
    >
      <svg width={186} height={176} viewBox="0 0 186 176" fill="none">
        {/* Radiating sketch lines */}
        <path
          d="M 93 8 L 93 20 M 32 22 L 42 32 M 154 22 L 144 32 M 14 78 L 26 78 M 160 78 L 172 78 M 36 132 L 45 123 M 150 132 L 141 123"
          stroke={COLORS.inkMuted}
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        {/* Soft gray halo */}
        <path
          d="M 93 144 C 66 122, 32 94, 32 62 C 32 39, 51 27, 71 33 C 82 37, 89 45, 93 54 C 97 45, 104 37, 115 33 C 135 27, 154 39, 154 62 C 154 94, 120 122, 93 144 Z"
          fill={COLORS.frameBg}
          stroke={COLORS.haloStroke}
          strokeWidth={12}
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
        {/* Faint healed stitch/scar accent inside for poetic continuity */}
        <path
          d="M 93 66 L 89 82 L 96 96 L 91 110"
          stroke={COLORS.haloStroke}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeDasharray="4 6"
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
