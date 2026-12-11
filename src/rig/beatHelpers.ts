import { Easing, interpolate } from "remotion";
import { ACT_FRAMES, BEATMAP, BeatEntry } from "../presets/mvConfig";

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
  // Fast 2-frame punch-in, smooth curved recoil tail (never linear)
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
          easing: Easing.bezier(0.12, 0.85, 0.25, 1),
        });

  return {
    energy: attack * Math.min(1, 0.35 + beat.strength * 0.85),
    strength: beat.strength,
    framesSince: dt,
    beatIndex: latestIdx,
  };
}

export function getKickPulse(frame: number): BeatPulseResult {
  return findLatestBeat(frame, KICKS, 18);
}

export function getSnarePulse(frame: number): BeatPulseResult & {
  signedDirection: number;
} {
  const res = findLatestBeat(frame, SNARES, 16);
  const signedDirection = res.beatIndex % 2 === 0 ? 1 : -1;
  return { ...res, signedDirection };
}

/**
 * Returns 0..1 intensity strictly during peak impact / whip-pan windows (3-7 frames)
 * so RGB split and heavy impact accents stay sharp and readable.
 */
export function getPeakImpactBurst(frame: number): number {
  const impactWindows: Array<{ peak: number; halfWidth: number; weight: number }> =
    [
      { peak: ACT_FRAMES.drop1 + 1, halfWidth: 5, weight: 1.0 },
      { peak: ACT_FRAMES.drop1Kick + 1, halfWidth: 4, weight: 0.9 },
      { peak: ACT_FRAMES.act2Start, halfWidth: 5, weight: 0.95 }, // Horizontal whip-pan midpoint
      { peak: ACT_FRAMES.act3Start, halfWidth: 5, weight: 1.0 }, // Z-zoom-through iris entry
      { peak: ACT_FRAMES.billionaireSlash + 1, halfWidth: 4, weight: 0.75 },
      { peak: ACT_FRAMES.dontCareSlam + 1, halfWidth: 5, weight: 1.0 }, // Huge 0.936 kick slam
      { peak: ACT_FRAMES.act4Start, halfWidth: 5, weight: 0.95 }, // Vertical whip-pan midpoint
      { peak: ACT_FRAMES.climaxPeak + 1, halfWidth: 6, weight: 1.0 }, // Max peak 1.000 climax
    ];

  let maxBurst = 0;
  for (const w of impactWindows) {
    const dist = Math.abs(frame - w.peak);
    if (dist <= w.halfWidth) {
      const val =
        interpolate(dist, [0, w.halfWidth], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        }) * w.weight;
      if (val > maxBurst) maxBurst = val;
    }
  }
  return maxBurst;
}

/**
 * Returns localized shake offset for heavy impact moments (wrapped in MotionTile).
 */
export function getImpactShake(frame: number): {
  x: number;
  y: number;
  rotate: number;
} {
  const heavyEvents = [
    { start: ACT_FRAMES.drop1, duration: 14, amp: 14 },
    { start: ACT_FRAMES.drop1Kick, duration: 12, amp: 11 },
    { start: ACT_FRAMES.dontCareSlam, duration: 16, amp: 18 },
    { start: ACT_FRAMES.climaxPeak, duration: 20, amp: 20 },
  ];

  let x = 0;
  let y = 0;
  let rotate = 0;

  for (const ev of heavyEvents) {
    const dt = frame - ev.start;
    if (dt >= 0 && dt <= ev.duration) {
      const decay = interpolate(dt, [0, ev.duration], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      });
      // Deterministic high-frequency oscillation
      x += Math.sin(dt * 2.4 + ev.start) * ev.amp * decay;
      y += Math.cos(dt * 3.1 + ev.start * 0.7) * ev.amp * 0.7 * decay;
      rotate += Math.sin(dt * 2.9 + ev.start) * 1.8 * decay;
    }
  }

  return { x, y, rotate };
}
