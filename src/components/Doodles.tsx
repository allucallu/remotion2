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
import { COLORS } from "../config";
import beatsData from "../data/beats.json";
import { Boil } from "./Boil";

export type DoodleKind =
  | "beamedNote"
  | "singleNote"
  | "outlineNote"
  | "outlineStar5"
  | "filledStar5"
  | "sparkle4"
  | "dotCluster";

export type BeatStrength = "soft" | "normal" | "strong";

export interface BeatEvent {
  /** Timestamp in seconds relative to MV start (0..90s) */
  time: number;
  /** Beat intensity controlling scale and optional companion spawns */
  strength: BeatStrength;
  /** Optional explicit doodle glyph shape */
  kind?: DoodleKind;
}

export interface DoodlesProps {
  /** Override beat events (defaults to src/data/beats.json) */
  beats?: readonly BeatEvent[];
  /** Static density multiplier (0 = off, 0.5 = sparse, 1 = normal, 1.5-2 = lush chorus) */
  density?: number;
  /** Optional per-beat density resolver for scene-driven intensity in Tugas E */
  getDensityAtTime?: (timeSeconds: number) => number;
  /** Toggle hand-drawn <Boil> filter (false for faster preview) */
  enableBoil?: boolean;
}

const DOODLE_KINDS: readonly DoodleKind[] = [
  "beamedNote",
  "singleNote",
  "outlineNote",
  "outlineStar5",
  "filledStar5",
  "sparkle4",
  "dotCluster",
];

const COMPANION_KINDS: readonly DoodleKind[] = [
  "filledStar5",
  "sparkle4",
  "dotCluster",
  "outlineStar5",
];

const renderDoodleGlyph = (kind: DoodleKind) => {
  switch (kind) {
    // Classic chunky hand-drawn double beamed eighth note (matches referensi.png)
    case "beamedNote":
      return (
        <svg width={96} height={96} viewBox="0 0 96 96" fill="none">
          <path
            d="M 28 69 L 33 24 C 48 21, 63 17, 76 15 L 71 61"
            stroke={COLORS.ink}
            strokeWidth={5.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 32 34 C 46 31, 61 27, 75 25"
            stroke={COLORS.ink}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
          <path
            d="M 15 71 C 14 63, 25 58, 32 62 C 38 66, 35 76, 26 78 C 19 80, 15 76, 15 71 Z"
            fill={COLORS.ink}
            stroke={COLORS.ink}
            strokeWidth={2.5}
          />
          <path
            d="M 55 64 C 54 56, 65 51, 72 55 C 78 59, 75 69, 66 71 C 59 73, 55 69, 55 64 Z"
            fill={COLORS.ink}
            stroke={COLORS.ink}
            strokeWidth={2.5}
          />
        </svg>
      );

    // Single eighth note with sweeping sketchy flag
    case "singleNote":
      return (
        <svg width={82} height={96} viewBox="0 0 82 96" fill="none">
          <path
            d="M 39 70 L 44 17 C 55 21, 66 29, 62 43 C 60 49, 55 51, 51 50"
            stroke={COLORS.ink}
            strokeWidth={5.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 22 72 C 21 63, 33 57, 41 62 C 47 66, 44 77, 34 80 C 26 82, 22 78, 22 72 Z"
            fill={COLORS.ink}
            stroke={COLORS.ink}
            strokeWidth={2.5}
          />
        </svg>
      );

    // Outlined white-filled beamed note for crisp monochrome variety
    case "outlineNote":
      return (
        <svg width={94} height={94} viewBox="0 0 94 94" fill="none">
          <path
            d="M 32 67 L 36 22 L 75 16 L 71 60"
            stroke={COLORS.ink}
            strokeWidth={4.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 35 32 L 74 26"
            stroke={COLORS.ink}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <path
            d="M 16 69 C 15 61, 26 56, 33 61 C 38 65, 36 74, 27 76 C 20 78, 16 74, 16 69 Z"
            fill={COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <path
            d="M 55 62 C 54 54, 65 49, 72 54 C 77 58, 75 67, 66 69 C 59 71, 55 67, 55 62 Z"
            fill={COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={4}
            strokeLinejoin="round"
          />
        </svg>
      );

    // Hand-drawn 5-point outline star (matches prominent white stars in referensi.png)
    case "outlineStar5":
      return (
        <svg width={92} height={92} viewBox="0 0 92 92" fill="none">
          <path
            d="M 47 10 C 50 22, 54 31, 58 35 C 66 36, 75 37, 83 39 C 75 46, 68 51, 63 55 C 65 65, 67 74, 69 82 C 60 76, 52 71, 46 67 C 38 72, 30 77, 22 81 C 25 72, 27 63, 29 55 C 22 49, 15 44, 9 38 C 19 37, 28 36, 36 34 C 39 25, 43 17, 47 10 Z"
            fill={COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={4.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    // Compact solid dark 5-point hand-drawn star
    case "filledStar5":
      return (
        <svg width={58} height={58} viewBox="0 0 58 58" fill="none">
          <path
            d="M 30 7 L 36 22 L 51 24 L 39 34 L 43 49 L 29 41 L 16 49 L 19 34 L 8 24 L 23 22 Z"
            fill={COLORS.ink}
            stroke={COLORS.ink}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        </svg>
      );

    // 4-point hand-drawn sparkle diamond
    case "sparkle4":
      return (
        <svg width={56} height={56} viewBox="0 0 56 56" fill="none">
          <path
            d="M 28 6 C 30 19, 36 25, 49 28 C 36 30, 30 36, 28 50 C 26 36, 19 30, 7 28 C 19 25, 26 19, 28 6 Z"
            fill={COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    // Tiny doodle ink dots (star-dust accent around notes/stars like referensi.png)
    case "dotCluster":
      return (
        <svg width={52} height={48} viewBox="0 0 52 48" fill="none">
          <circle cx={14} cy={16} r={4.2} fill={COLORS.ink} />
          <circle cx={34} cy={12} r={2.8} fill={COLORS.ink} />
          <circle cx={27} cy={31} r={3.5} fill={COLORS.ink} />
          <circle cx={42} cy={27} r={2.2} fill={COLORS.inkMuted} />
        </svg>
      );
  }
};

interface SpawnedDoodleSpec {
  id: string;
  fromFrame: number;
  durationInFrames: number;
  kind: DoodleKind;
  xPercent: number;
  yPercent: number;
  baseScale: number;
  baseRotate: number;
  floatDistance: number;
  swayAmplitude: number;
  swayFrequency: number;
  swayPhase: number;
}

interface FloatingDoodleItemProps {
  spec: SpawnedDoodleSpec;
}

const FloatingDoodleItem: React.FC<FloatingDoodleItemProps> = ({ spec }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy spring pop-in entrance
  const popScale = spring({
    frame: localFrame,
    fps,
    config: {
      damping: 11,
      stiffness: 220,
      mass: 0.72,
    },
  });

  // Gentle exit fade & shrink in final 14 frames
  const exitFrames = 14;
  const exitStart = Math.max(1, spec.durationInFrames - exitFrames);
  const exitFactor = interpolate(
    localFrame,
    [exitStart, spec.durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    },
  );

  // Slow upward float + gentle sinusoidal side drift
  const floatY = interpolate(
    localFrame,
    [0, spec.durationInFrames],
    [0, -spec.floatDistance],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.sin),
    },
  );

  const swayX =
    Math.sin(localFrame * spec.swayFrequency + spec.swayPhase) *
    spec.swayAmplitude;
  const wobbleRotate =
    spec.baseRotate +
    Math.sin(localFrame * spec.swayFrequency * 0.8 + spec.swayPhase) * 7;

  const finalScale = spec.baseScale * popScale * (0.45 + 0.55 * exitFactor);

  return (
    <div
      style={{
        position: "absolute",
        left: `${spec.xPercent}%`,
        top: `${spec.yPercent}%`,
        opacity: exitFactor,
        transform: `translate(-50%, -50%) translate(${swayX}px, ${floatY}px) rotate(${wobbleRotate}deg) scale(${finalScale})`,
        transformOrigin: "center center",
        pointerEvents: "none",
      }}
    >
      {renderDoodleGlyph(spec.kind)}
    </div>
  );
};

const createDoodleSpec = (
  seedKey: string,
  fromFrame: number,
  strength: BeatStrength,
  kindOverride: DoodleKind | undefined,
  isCompanion: boolean,
): SpawnedDoodleSpec => {
  const kindIndex = Math.floor(
    random(`${seedKey}-kind`) *
      (isCompanion ? COMPANION_KINDS.length : DOODLE_KINDS.length),
  );
  const kind =
    kindOverride ??
    (isCompanion ? COMPANION_KINDS[kindIndex] : DOODLE_KINDS[kindIndex]);

  // Three clean spatial pockets avoiding top lyrics (<34%) and hero StoryProp zone (x 23-41%, y 47-67%)
  const zoneRoll = random(`${seedKey}-zone`);
  let xPercent: number;
  let yPercent: number;
  if (zoneRoll < 0.36) {
    // Pocket A: far-left and lower-left flank
    xPercent = 9 + random(`${seedKey}-x`) * 12;
    yPercent = 40 + random(`${seedKey}-y`) * 38;
  } else if (zoneRoll < 0.72) {
    // Pocket B: center-right musical bridge between story prop and leaning character
    xPercent = 48 + random(`${seedKey}-x`) * 15;
    yPercent = 38 + random(`${seedKey}-y`) * 24;
  } else {
    // Pocket C: rising gently from the character's headphones toward the upper-right margin
    xPercent = 72 + random(`${seedKey}-x`) * 18;
    yPercent = 34 + random(`${seedKey}-y`) * 16;
  }

  const strengthScale =
    strength === "strong" ? 1.38 : strength === "normal" ? 1.08 : 0.82;
  const scaleJitter = 0.82 + random(`${seedKey}-sc`) * 0.42;
  const baseScale = strengthScale * scaleJitter * (isCompanion ? 0.72 : 1);

  const durationInFrames = Math.round(
    74 + random(`${seedKey}-dur`) * 38 + (strength === "strong" ? 14 : 0),
  );

  return {
    id: seedKey,
    fromFrame,
    durationInFrames,
    kind,
    xPercent,
    yPercent,
    baseScale,
    baseRotate: (random(`${seedKey}-rot`) - 0.5) * 34,
    floatDistance: 46 + random(`${seedKey}-flt`) * 44,
    swayAmplitude: 8 + random(`${seedKey}-amp`) * 12,
    swayFrequency: 0.055 + random(`${seedKey}-frq`) * 0.035,
    swayPhase: random(`${seedKey}-phs`) * Math.PI * 2,
  };
};

const DEFAULT_BEATS: readonly BeatEvent[] = beatsData.beats as BeatEvent[];

export const Doodles: React.FC<DoodlesProps> = ({
  beats = DEFAULT_BEATS,
  density = 1,
  getDensityAtTime,
  enableBoil = true,
}) => {
  const { fps, durationInFrames } = useVideoConfig();

  const spawnedSpecs: SpawnedDoodleSpec[] = [];

  beats.forEach((beat, idx) => {
    const localDensity = getDensityAtTime
      ? getDensityAtTime(beat.time)
      : density;

    if (localDensity <= 0) {
      return;
    }

    // For sparse scenes (density < 1), deterministically filter softer beats first
    if (localDensity < 1) {
      if (beat.strength === "soft" && localDensity < 0.65) {
        return;
      }
      if (random(`keep-beat-${idx}`) > localDensity) {
        return;
      }
    }

    const fromFrame = Math.round(beat.time * fps);
    if (fromFrame < 0 || fromFrame >= durationInFrames) {
      return;
    }

    spawnedSpecs.push(
      createDoodleSpec(
        `doodle-${idx}`,
        fromFrame,
        beat.strength,
        beat.kind,
        false,
      ),
    );

    // Higher scene density (> 1.15) spawns companion micro-stars/dots on normal & strong beats
    if (localDensity >= 1.15 && beat.strength !== "soft") {
      const extraCount = localDensity >= 1.75 && beat.strength === "strong" ? 2 : 1;
      for (let c = 0; c < extraCount; c++) {
        const delayFrames = 4 + c * 5;
        if (fromFrame + delayFrames < durationInFrames) {
          spawnedSpecs.push(
            createDoodleSpec(
              `doodle-${idx}-comp-${c}`,
              fromFrame + delayFrames,
              "soft",
              undefined,
              true,
            ),
          );
        }
      }
    }
  });

  return (
    <Boil
      enabled={enableBoil}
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
        {spawnedSpecs.map((spec) => (
          <Sequence
            key={spec.id}
            from={spec.fromFrame}
            durationInFrames={spec.durationInFrames}
            layout="none"
          >
            <FloatingDoodleItem spec={spec} />
          </Sequence>
        ))}
      </div>
    </Boil>
  );
};
