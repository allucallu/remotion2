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
  // Sharp 2-frame "Brutal" attack, silky curved "Soft" recoil tail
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
 * Micro-RGB split (2px-4px, strictly 3-5 frames) on the major beat drop,
 * strongest chorus kicks, and peak whip-pan velocity frames.
 */
export function getMicroRgbBurst(frame: number, velocitySpeed: number): number {
  const peaks: Array<{ peak: number; halfWidth: number; weight: number }> = [
    { peak: 84, halfWidth: 3, weight: 0.65 },   // Strong opening kick (1.000)
    { peak: 504, halfWidth: 3, weight: 0.7 },   // Strong verse kick (0.986)
    { peak: 715, halfWidth: 4, weight: 1.0 },   // MASSIVE DROP ARRIVAL ("Nona jangan tahan hati")
    { peak: 724, halfWidth: 4, weight: 0.9 },   // Drop kick (0.896)
    { peak: 1044, halfWidth: 4, weight: 0.95 }, // MAX CHORUS KICK (0.990)
    { peak: 1204, halfWidth: 4, weight: 0.85 }, // Kick (0.933)
    { peak: 1363, halfWidth: 4, weight: 0.85 }, // Finale kick (0.814)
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
    const velBurst = Math.min(0.75, (velocitySpeed - 95) / 180);
    if (velBurst > burst) burst = velBurst;
  }

  return burst;
}

/**
 * Punchy, controlled beat-drop recoil shake strictly on the major drop & peak kicks
 * (all photos wrapped in 3x3 mirrored MotionTile so zero black edges ever leak).
 */
export function getDropRecoilShake(frame: number): {
  x: number;
  y: number;
  rotZ: number;
} {
  const impacts = [
    { start: 714, dur: 14, amp: 14 }, // DROP explosion
    { start: 724, dur: 11, amp: 10 }, // Drop kick
    { start: 1044, dur: 13, amp: 12 }, // Chorus max kick (0.990)
    { start: 1204, dur: 11, amp: 9 },  // Kick (0.933)
    { start: 1363, dur: 11, amp: 9 },  // Finale kick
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
      y += Math.cos(dt * 2.6 + ev.start * 0.5) * ev.amp * 0.75 * decay;
      rotZ += Math.sin(dt * 2.2 + ev.start) * 1.4 * decay;
    }
  }

  return { x, y, rotZ };
}
