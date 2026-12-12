import { Easing, interpolate } from "remotion";
import { BEATMAP, BeatEntry } from "../presets/v3Config";

export interface BeatPulseResult {
  energy: number;
  strength: number;
  framesSince: number;
  beatIndex: number;
}

const KICKS: BeatEntry[] = BEATMAP.beats.filter((b) => b.type === "kick");
const SNARES: BeatEntry[] = BEATMAP.beats.filter((b) => b.type === "snare");

function findLatestBeat(
  frame: number,
  list: BeatEntry[],
  windowFrames: number
): BeatPulseResult {
  let latestIdx = -1;
  for (let i = 0; i < list.length; i++) {
    if (list[i].frame <= frame) {
      latestIdx = i;
    } else {
      break;
    }
  }
  if (latestIdx < 0) {
    return { energy: 0, strength: 0, framesSince: 999, beatIndex: -1 };
  }
  const beat = list[latestIdx];
  const dt = frame - beat.frame;
  if (dt > windowFrames) {
    return {
      energy: 0,
      strength: beat.strength,
      framesSince: dt,
      beatIndex: latestIdx,
    };
  }
  const attack =
    dt < 3
      ? interpolate(dt, [0, 3], [0.35, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        })
      : interpolate(dt, [3, windowFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 0.88, 0.32, 1),
        });

  return {
    energy: attack * Math.min(1, 0.3 + beat.strength * 0.7),
    strength: beat.strength,
    framesSince: dt,
    beatIndex: latestIdx,
  };
}

/**
 * Soft bouncy heartbeat pulse on kicks (dreamy & organic, never harsh).
 */
export function getKickPulse(frame: number): BeatPulseResult {
  return findLatestBeat(frame, KICKS, 20);
}

/**
 * Gentle rhythmic sway on snares.
 */
export function getSnarePulse(frame: number): BeatPulseResult & {
  signedDirection: number;
} {
  const res = findLatestBeat(frame, SNARES, 18);
  const signedDirection = res.beatIndex % 2 === 0 ? 1 : -1;
  return { ...res, signedDirection };
}

/**
 * Silky soft sway & gentle cushion bounce for photo tiles inside MotionTile 3x3.
 * Keeps every frame alive without aggressive jedag-jedug jitter.
 */
export function getDreamyFloatSway(frame: number): {
  x: number;
  y: number;
  rotZ: number;
} {
  const kick = getKickPulse(frame);
  const isChorus = frame >= 714;
  const amp = isChorus ? 5.5 : 3.2;

  return {
    x: Math.sin(frame * 0.045) * amp,
    y: Math.cos(frame * 0.038) * amp - kick.energy * (isChorus ? 4.5 : 2.0),
    rotZ: Math.sin(frame * 0.032) * (isChorus ? 1.4 : 0.8),
  };
}
