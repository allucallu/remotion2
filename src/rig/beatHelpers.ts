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
  // Smooth, silky musical breath (no harsh JJ jerks)
  const attack =
    dt < 3
      ? interpolate(dt, [0, 3], [0.25, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        })
      : interpolate(dt, [3, windowFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.2, 0.85, 0.3, 1),
        });

  return {
    energy: attack * Math.min(1, 0.25 + beat.strength * 0.65),
    strength: beat.strength,
    framesSince: dt,
    beatIndex: latestIdx,
  };
}

export function getKickPulse(frame: number): BeatPulseResult {
  return findLatestBeat(frame, KICKS, 22);
}

export function getSnarePulse(frame: number): BeatPulseResult & {
  signedDirection: number;
} {
  const res = findLatestBeat(frame, SNARES, 20);
  const signedDirection = res.beatIndex % 2 === 0 ? 1 : -1;
  return { ...res, signedDirection };
}

/**
 * Subtle transient chromatic accent strictly during high-speed whip-pan midpoints
 * and the two iris zoom-throughs. Zero RGB split during reading/photo viewing.
 */
export function getPeakRgbBurst(frame: number, velocitySpeed: number): number {
  const transitions: Array<{ peak: number; halfWidth: number; weight: number }> = [
    { peak: 488, halfWidth: 4, weight: 0.55 },
    { peak: 1442, halfWidth: 4, weight: 0.6 },
  ];

  let burst = 0;
  for (const ev of transitions) {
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

  if (velocitySpeed > 110) {
    const velBurst = Math.min(0.48, (velocitySpeed - 110) / 220);
    if (velBurst > burst) burst = velBurst;
  }

  return burst;
}

/**
 * Ultra-gentle impact micro-settle ONLY on the 2 iris transitions (f488, f1442) —
 * eliminates jarring jedag-jedug shaking while keeping smooth physical weight.
 */
export function getImpactShake(frame: number): {
  x: number;
  y: number;
  rotZ: number;
} {
  const gentleDrops = [
    { start: 488, dur: 12, amp: 3.5 },
    { start: 1442, dur: 14, amp: 4.0 },
  ];

  let x = 0;
  let y = 0;
  let rotZ = 0;

  for (const s of gentleDrops) {
    const dt = frame - s.start;
    if (dt >= 0 && dt <= s.dur) {
      const decay = interpolate(dt, [0, s.dur], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      });
      y += Math.sin(dt * 1.1) * s.amp * decay;
      rotZ += Math.sin(dt * 0.9) * 0.45 * decay;
    }
  }

  return { x, y, rotZ };
}
