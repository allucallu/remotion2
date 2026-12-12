import { Easing, interpolate } from "remotion";
import { BEATMAP, BeatEntry } from "../presets/v2Config";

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
  return findLatestBeat(frame, KICKS, 17);
}

export function getSnarePulse(frame: number): BeatPulseResult & {
  signedDirection: number;
} {
  const res = findLatestBeat(frame, SNARES, 15);
  const signedDirection = res.beatIndex % 2 === 0 ? 1 : -1;
  return { ...res, signedDirection };
}

/**
 * Velocity Beat-Punch Recoil (1.0 -> 1.18 in 2 frames, exponential settle)
 * specifically synced to the 1:1 Velocity Photo cuts in W4 (f714, f764, f814, f850)
 * and the W6 Orbit-Flip snap (f1044, f1084).
 */
export function getVelocityPunchScale(
  frame: number,
  cutFrames: number[]
): number {
  let maxBoost = 0;
  for (const cf of cutFrames) {
    const dt = frame - cf;
    if (dt >= 0 && dt <= 18) {
      const env =
        dt < 2
          ? interpolate(dt, [0, 2], [0.5, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            })
          : interpolate(dt, [2, 18], [1, 0], {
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
 * Crisp brief Micro-RGB Split (2-4px, strictly 3-5 frames) on velocity drop cuts & whip peaks.
 */
export function getMicroRgbBurst(frame: number, velocitySpeed: number): number {
  const peaks: Array<{ peak: number; halfWidth: number; weight: number }> = [
    { peak: 715, halfWidth: 4, weight: 1.0 },
    { peak: 765, halfWidth: 3, weight: 0.75 },
    { peak: 815, halfWidth: 3, weight: 0.75 },
    { peak: 1044, halfWidth: 4, weight: 0.95 },
    { peak: 1204, halfWidth: 4, weight: 0.85 },
    { peak: 1363, halfWidth: 4, weight: 0.85 },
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
    const velBurst = Math.min(0.7, (velocitySpeed - 95) / 180);
    if (velBurst > burst) burst = velBurst;
  }

  return burst;
}

/**
 * Controlled Drop Recoil Shake strictly on velocity drop hits (wrapped in MotionTile 3x3).
 */
export function getDropRecoilShake(frame: number): {
  x: number;
  y: number;
  rotZ: number;
} {
  const impacts = [
    { start: 714, dur: 14, amp: 14 },
    { start: 764, dur: 10, amp: 10 },
    { start: 814, dur: 10, amp: 10 },
    { start: 1044, dur: 12, amp: 12 },
    { start: 1363, dur: 11, amp: 9 },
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
