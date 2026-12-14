import { Easing, interpolate } from "remotion";
import { BEATMAP, BeatEntry } from "../presets/mvConfig";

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
    dt < 2
      ? interpolate(dt, [0, 2], [0.45, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        })
      : interpolate(dt, [2, windowFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 0.88, 0.28, 1),
        });

  return {
    energy: attack * Math.min(1, 0.35 + beat.strength * 0.78),
    strength: beat.strength,
    framesSince: dt,
    beatIndex: latestIdx,
  };
}

export function getKickPulse(frame: number): BeatPulseResult {
  return findLatestBeat(frame, KICKS, 15);
}

export function getSnarePulse(frame: number): BeatPulseResult & {
  signedDirection: number;
} {
  const res = findLatestBeat(frame, SNARES, 13);
  const signedDirection = res.beatIndex % 2 === 0 ? 1 : -1;
  return { ...res, signedDirection };
}

/**
 * Act 3 Chorus Beat-Punch Recoil (scale 1.0 -> 1.18 in 2 frames, exponential settle)
 * locked directly onto the strongest 132.51 BPM kicks!
 */
export const ACT3_KICK_HITS = [1916, 1937, 2033, 2142, 2231, 2265, 2319];

export function getChorusPunchScale(frame: number): number {
  let maxBoost = 0;
  for (const cf of ACT3_KICK_HITS) {
    const dt = frame - cf;
    if (dt >= 0 && dt <= 16) {
      const env =
        dt < 2
          ? interpolate(dt, [0, 2], [0.5, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            })
          : interpolate(dt, [2, 16], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.12, 0.88, 0.24, 1),
            });
      if (env > maxBoost) maxBoost = env;
    }
  }
  return 1 + maxBoost * 0.18;
}

/**
 * Micro-RGB Split (3px-5px, strictly 4 frames) on chorus impact peaks & whip peaks.
 */
export function getMicroRgbBurst(frame: number, velocitySpeed: number): number {
  const peaks: Array<{ peak: number; halfWidth: number; weight: number }> = [
    { peak: 874, halfWidth: 3, weight: 0.7 },
    { peak: 1392, halfWidth: 3, weight: 0.7 },
    { peak: 1917, halfWidth: 4, weight: 1.0 },
    { peak: 2033, halfWidth: 4, weight: 1.0 },
    { peak: 2142, halfWidth: 3, weight: 0.85 },
    { peak: 2265, halfWidth: 4, weight: 0.95 },
    { peak: 2319, halfWidth: 4, weight: 1.0 },
  ];

  let burst = 0;
  for (const ev of peaks) {
    const dist = Math.abs(frame - ev.peak);
    if (dist <= ev.halfWidth) {
      const val =
        interpolate(dist, [0, ev.halfWidth], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        }) * ev.weight;
      if (val > burst) burst = val;
    }
  }

  if (velocitySpeed > 105) {
    const velBurst = Math.min(0.65, (velocitySpeed - 105) / 185);
    if (velBurst > burst) burst = velBurst;
  }

  return burst;
}

/**
 * Crisp Cinema Impact Shake strictly on Chorus kicks (wrapped in MotionTile 3x3).
 */
export function getCinemaShake(frame: number): {
  x: number;
  y: number;
  rotZ: number;
} {
  const impacts = [
    { start: 1916, dur: 12, amp: 13 },
    { start: 2033, dur: 12, amp: 14 },
    { start: 2142, dur: 10, amp: 10 },
    { start: 2265, dur: 11, amp: 12 },
    { start: 2319, dur: 13, amp: 14 },
  ];

  let x = 0;
  let y = 0;
  let rotZ = 0;

  for (const ev of impacts) {
    const dt = frame - ev.start;
    if (dt >= 0 && dt <= ev.dur) {
      const decay = interpolate(dt, [0, ev.dur], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      });
      x += Math.sin(dt * 2.1 + ev.start) * ev.amp * decay;
      y += Math.cos(dt * 2.5 + ev.start * 0.5) * ev.amp * 0.7 * decay;
      rotZ += Math.sin(dt * 2.2 + ev.start) * 1.4 * decay;
    }
  }

  return { x, y, rotZ };
}
