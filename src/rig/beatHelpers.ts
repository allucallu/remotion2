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
    energy: attack * Math.min(1, 0.32 + beat.strength * 0.78),
    strength: beat.strength,
    framesSince: dt,
    beatIndex: latestIdx,
  };
}

export function getKickPulse(frame: number): BeatPulseResult {
  return findLatestBeat(frame, KICKS, 16);
}

export function getSnarePulse(frame: number): BeatPulseResult & {
  signedDirection: number;
} {
  const res = findLatestBeat(frame, SNARES, 14);
  const signedDirection = res.beatIndex % 2 === 0 ? 1 : -1;
  return { ...res, signedDirection };
}

/**
 * Gentle Beat-Pop Cushion (scale 1.0 -> 1.055) — reduced jedag-jedug,
 * keeping photo cards crisp, lively, and comfortable to watch.
 */
export function getKickRecoilScale(
  frame: number,
  cutFrames: number[]
): number {
  let maxBoost = 0;
  for (const cf of cutFrames) {
    const dt = frame - cf;
    if (dt >= 0 && dt <= 16) {
      const env =
        dt < 3
          ? interpolate(dt, [0, 3], [0.45, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            })
          : interpolate(dt, [3, 16], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.18, 0.88, 0.28, 1),
            });
      if (env > maxBoost) maxBoost = env;
    }
  }
  return 1 + maxBoost * 0.055;
}

/**
 * Brief 3-5 frame Micro-RGB Split strictly on Act 2 drop & major velocity peaks.
 */
export function getMicroRgbBurst(frame: number, velocitySpeed: number): number {
  const peaks: Array<{ peak: number; halfWidth: number; weight: number }> = [
    { peak: 1111, halfWidth: 4, weight: 1.0 },
    { peak: 1213, halfWidth: 3, weight: 0.8 },
    { peak: 1312, halfWidth: 3, weight: 0.8 },
    { peak: 1475, halfWidth: 3, weight: 0.75 },
    { peak: 1606, halfWidth: 4, weight: 0.9 },
    { peak: 1737, halfWidth: 3, weight: 0.75 },
    { peak: 1836, halfWidth: 3, weight: 0.8 },
    { peak: 2130, halfWidth: 4, weight: 0.9 },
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

  if (velocitySpeed > 95) {
    const velBurst = Math.min(0.65, (velocitySpeed - 95) / 185);
    if (velBurst > burst) burst = velBurst;
  }

  return burst;
}

/**
 * Subtle Soft Micro-Cushion Shake strictly on main drop peaks (toned down 70% vs harsh JJ).
 */
export function getDropRecoilShake(frame: number): {
  x: number;
  y: number;
  rotZ: number;
} {
  const impacts = [
    { start: 1110, dur: 12, amp: 4.5 },
    { start: 1606, dur: 10, amp: 3.5 },
    { start: 1836, dur: 10, amp: 3.2 },
    { start: 2130, dur: 11, amp: 3.8 },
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
        easing: Easing.bezier(0.18, 1, 0.32, 1),
      });
      x += Math.sin(dt * 1.6 + ev.start) * ev.amp * decay;
      y += Math.cos(dt * 1.9 + ev.start * 0.5) * ev.amp * 0.65 * decay;
      rotZ += Math.sin(dt * 1.7 + ev.start) * 0.45 * decay;
    }
  }

  return { x, y, rotZ };
}
