import type { BeatsData } from "./types";

export function secToFrame(sec: number, fps: number): number {
  return Math.round(sec * fps);
}

export function frameToSec(frame: number, fps: number): number {
  return frame / fps;
}

export function snapToBeatFrame(
  targetFrame: number,
  beatSecList: number[],
  fps: number,
  toleranceFrames = 3
): number {
  if (beatSecList.length === 0) return targetFrame;
  for (const bSec of beatSecList) {
    const bf = secToFrame(bSec, fps);
    if (bf >= targetFrame - toleranceFrames) {
      return bf;
    }
  }
  return targetFrame;
}

export function latestBeatFrameAtOrBefore(
  frame: number,
  beatSecList: number[],
  fps: number
): number {
  let latest = -9999;
  for (const bSec of beatSecList) {
    const bf = secToFrame(bSec, fps);
    if (bf <= frame) {
      latest = bf;
    } else {
      break;
    }
  }
  return latest;
}

export function ensureBeats(
  beatsData: BeatsData | null,
  bpm: number,
  durationSec: number
): BeatsData {
  if (beatsData && beatsData.beats.length > 0) {
    return beatsData;
  }
  const step = 60 / Math.max(40, bpm);
  const beats: number[] = [];
  for (let t = 0; t <= durationSec; t += step) {
    beats.push(Number(t.toFixed(3)));
  }
  const downbeats = beats.filter((_, i) => i % 4 === 0);
  return { bpm, beats, downbeats };
}
