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
      ? interpolate(dt, [0, 2], [0.5, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        })
      : interpolate(dt, [2, windowFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.14, 0.88, 0.28, 1),
        });

  return {
    energy: attack * Math.min(1, 0.4 + beat.strength * 0.8),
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
  const res = findLatestBeat(frame, SNARES, 15);
  const signedDirection = res.beatIndex % 2 === 0 ? 1 : -1;
  return { ...res, signedDirection };
}

/**
 * Brief 3-6 frame RGB Chromatic Aberration spikes strictly on whip-pan peaks,
 * Z-zoom-through entries, and major kick drops. Zero RGB split during reading holds.
 */
export function getPeakRgbBurst(frame: number, velocitySpeed: number): number {
  const peakEvents: Array<{ peak: number; halfWidth: number; weight: number }> = [
    { peak: 204, halfWidth: 5, weight: 1.0 },  // Drop 1 arrival
    { peak: 211, halfWidth: 4, weight: 0.85 }, // Drop 1 kick
    { peak: 451, halfWidth: 4, weight: 0.85 }, // Obsidian flip SOMEBODY
    { peak: 536, halfWidth: 4, weight: 0.9 },  // Long horizontal whip-pan
    { peak: 898, halfWidth: 5, weight: 1.0 },  // Z-zoom-through into Billionaire
    { peak: 1007, halfWidth: 4, weight: 0.8 }, // Billionaire red X-slash
    { peak: 1133, halfWidth: 5, weight: 1.0 }, // DON'T CARE slam (0.936 kick)
    { peak: 1467, halfWidth: 6, weight: 1.0 }, // MAX PEAK CLIMAX (1.000 kick)
    { peak: 1511, halfWidth: 4, weight: 0.85 }, // Climax TO YOU hit
  ];

  let burst = 0;
  for (const ev of peakEvents) {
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

  // Also trigger crisp brief chromatic split on extreme whip-pan speed peaks
  if (velocitySpeed > 85) {
    const velBurst = Math.min(0.85, (velocitySpeed - 85) / 160);
    if (velBurst > burst) burst = velBurst;
  }

  return burst;
}

/**
 * High-energy camera shake strictly on major kick impact slams (wrapped in MotionTile).
 */
export function getImpactShake(frame: number): {
  x: number;
  y: number;
  rotZ: number;
} {
  const slams = [
    { start: 203, dur: 14, amp: 20 },
    { start: 211, dur: 11, amp: 14 },
    { start: 1007, dur: 12, amp: 15 },
    { start: 1132, dur: 16, amp: 24 },
    { start: 1463, dur: 20, amp: 26 },
    { start: 1510, dur: 13, amp: 16 },
  ];

  let x = 0;
  let y = 0;
  let rotZ = 0;

  for (const s of slams) {
    const dt = frame - s.start;
    if (dt >= 0 && dt <= s.dur) {
      const decay = interpolate(dt, [0, s.dur], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      });
      x += Math.sin(dt * 2.5 + s.start) * s.amp * decay;
      y += Math.cos(dt * 3.2 + s.start * 0.6) * s.amp * 0.8 * decay;
      rotZ += Math.sin(dt * 2.8 + s.start) * 2.2 * decay;
    }
  }

  return { x, y, rotZ };
}
