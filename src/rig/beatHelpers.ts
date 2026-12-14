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
  // Sharp 3-frame attack, elastic exponential settle
  const attack =
    dt < 3
      ? interpolate(dt, [0, 3], [0.42, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        })
      : interpolate(dt, [3, windowFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.14, 0.88, 0.24, 1),
        });

  return {
    energy: attack * Math.min(1, 0.42 + beat.strength * 0.72),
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
 * Babak 3 Soft Velocity / JJ Kick Hits (132.51 BPM):
 * Every hit drives a photo cut + scale 1.0 -> 1.22 beat-punch recoil + 3D swing!
 */
export const VELOCITY_KICK_HITS = [
  1916, 1962, 1995, 2033, 2078, 2114, 2142, 2188, 2231, 2265, 2319, 2365,
];

export function getVelocityDropPunch(frame: number): number {
  let maxBoost = 0;
  for (const cf of VELOCITY_KICK_HITS) {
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
              easing: Easing.bezier(0.14, 0.88, 0.24, 1),
            });
      if (env > maxBoost) maxBoost = env;
    }
  }
  return 1 + maxBoost * 0.22;
}

/**
 * Dreamy White-Peach Flash Bloom (3-5 frames) strictly at Whip-Pan & Zoom-Through peaks.
 */
const FLASH_BLOOM_PEAKS = [
  { peak: 155, half: 5, intensity: 0.92 },
  { peak: 355, half: 4, intensity: 0.78 },
  { peak: 585, half: 4, intensity: 0.78 },
  { peak: 783, half: 4, intensity: 0.78 },
  { peak: 1018, half: 5, intensity: 0.95 },
  { peak: 1238, half: 5, intensity: 0.92 },
  { peak: 1443, half: 4, intensity: 0.82 },
  { peak: 1662, half: 5, intensity: 0.92 },
  { peak: 1916, half: 6, intensity: 1.0 },
  { peak: 2114, half: 4, intensity: 0.72 },
  { peak: 2319, half: 4, intensity: 0.78 },
];

export function getFlashBloomIntensity(frame: number): number {
  let peakVal = 0;
  for (const ev of FLASH_BLOOM_PEAKS) {
    const dist = Math.abs(frame - ev.peak);
    if (dist <= ev.half) {
      const v =
        interpolate(dist, [0, ev.half], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        }) * ev.intensity;
      if (v > peakVal) peakVal = v;
    }
  }
  return peakVal;
}

/**
 * Micro-RGB Split (3px-5px, strictly 4 frames) on chorus kick impacts & fast whip peaks.
 */
export function getMicroRgbBurst(frame: number, velocitySpeed: number): number {
  let burst = 0;
  for (const cf of VELOCITY_KICK_HITS) {
    const dist = Math.abs(frame - cf);
    if (dist <= 4) {
      const val = interpolate(dist, [0, 4], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.2, 1, 0.36, 1),
      });
      if (val > burst) burst = val;
    }
  }

  if (velocitySpeed > 95) {
    const velBurst = Math.min(0.85, (velocitySpeed - 95) / 160);
    if (velBurst > burst) burst = velBurst;
  }

  return burst;
}

/**
 * Babak 3 Velocity / JJ Dynamic 3D Shake & Swing (wrapped in MotionTile 3x3 mirrored).
 */
export function getVelocityShake(frame: number): {
  x: number;
  y: number;
  rotZ: number;
} {
  if (frame < 1916) return { x: 0, y: 0, rotZ: 0 };

  let x = 0;
  let y = 0;
  let rotZ = 0;

  for (let i = 0; i < VELOCITY_KICK_HITS.length; i++) {
    const start = VELOCITY_KICK_HITS[i];
    const dt = frame - start;
    if (dt >= 0 && dt <= 14) {
      const decay = interpolate(dt, [0, 14], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      });
      const dir = i % 2 === 0 ? 1 : -1;
      x += Math.sin(dt * 2.1 + i) * 16 * decay;
      y += Math.cos(dt * 2.4 + i) * 12 * decay;
      rotZ += dir * 3.8 * decay;
    }
  }

  return { x, y, rotZ };
}
