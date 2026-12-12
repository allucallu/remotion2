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
          easing: Easing.bezier(0.14, 0.88, 0.28, 1),
        });

  return {
    energy: attack * Math.min(1, 0.35 + beat.strength * 0.85),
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
 * Brief 3-6 frame RGB Chromatic Aberration bursts strictly on whip-pan peaks,
 * iris zoom-through entries, and major kick impacts. Zero RGB split during reading holds.
 */
export function getPeakRgbBurst(frame: number, velocitySpeed: number): number {
  const peaks: Array<{ peak: number; halfWidth: number; weight: number }> = [
    { peak: 489, halfWidth: 5, weight: 1.0 },  // Iris Zoom-Through into Chorus + foto1
    { peak: 573, halfWidth: 4, weight: 0.8 },  // Strong kick 0.767
    { peak: 662, halfWidth: 4, weight: 0.85 }, // foto3 entrance
    { peak: 960, halfWidth: 4, weight: 0.85 }, // Midnight Ink flip + foto2
    { peak: 1012, halfWidth: 4, weight: 0.9 }, // Strong kick 0.813
    { peak: 1423, halfWidth: 5, weight: 1.0 }, // MAX KICK OF SONG (strength 1.000!)
    { peak: 1443, halfWidth: 5, weight: 1.0 }, // Zoom-Through explosion into foto4
    { peak: 1512, halfWidth: 4, weight: 0.9 }, // Huge kick 0.881 + snare 0.893
    { peak: 1599, halfWidth: 5, weight: 1.0 }, // Cobalt climax flip + foto5
    { peak: 1825, halfWidth: 4, weight: 0.9 }, // Final drum fill kick 0.845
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

  if (velocitySpeed > 85) {
    const velBurst = Math.min(0.82, (velocitySpeed - 85) / 165);
    if (velBurst > burst) burst = velBurst;
  }

  return burst;
}

/**
 * Localized beat impact shake strictly on heavy kick drops & photo slams (wrapped in MotionTile).
 */
export function getImpactShake(frame: number): {
  x: number;
  y: number;
  rotZ: number;
} {
  const slams = [
    { start: 488, dur: 14, amp: 18 },
    { start: 661, dur: 11, amp: 12 },
    { start: 1012, dur: 12, amp: 14 },
    { start: 1423, dur: 16, amp: 20 },
    { start: 1442, dur: 18, amp: 22 },
    { start: 1512, dur: 12, amp: 16 },
    { start: 1598, dur: 16, amp: 20 },
    { start: 1825, dur: 12, amp: 14 },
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
      y += Math.cos(dt * 3.1 + s.start * 0.7) * s.amp * 0.8 * decay;
      rotZ += Math.sin(dt * 2.7 + s.start) * 2.0 * decay;
    }
  }

  return { x, y, rotZ };
}
