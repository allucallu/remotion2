import { LEAD_FRAMES } from "./constants";
import type { LyricLine, LyricWord } from "./types";

export function secToFrame(sec: number, fps: number): number {
  return Math.round(sec * fps);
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
    if (bf <= frame) latest = bf;
    else break;
  }
  return latest;
}

export function resolveWords(line: LyricLine): LyricWord[] {
  if (line.words && line.words.length > 0) return line.words;
  const tokens = line.text.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const totalChars = tokens.reduce((a, b) => a + Math.max(1, b.length), 0);
  const span = Math.max(0.2, line.end - line.start - 0.1);
  let cur = line.start;
  return tokens.map((tok, i) => {
    const dur = span * (Math.max(1, tok.length) / totalChars);
    const start = cur;
    const end = i === tokens.length - 1 ? Math.max(start + 0.08, line.end) : start + dur;
    cur = end;
    return { text: tok, start, end };
  });
}

/**
 * PRD 6.1: Character-by-character frame timings for typed UI inputs.
 */
export function charFrames(
  words: LyricWord[],
  fps: number,
  offsetSec: number,
  lead = LEAD_FRAMES
): Array<{ char: string; frame: number }> {
  const out: Array<{ char: string; frame: number }> = [];
  words.forEach((w, wi) => {
    const sf = Math.max(0, Math.round((w.start + offsetSec) * fps) - lead);
    const ef = Math.max(
      sf + Math.max(1, w.text.length),
      Math.round((w.end + offsetSec) * fps) - lead
    );
    const chars = [...w.text];
    chars.forEach((c, i) => {
      out.push({
        char: c,
        frame: sf + Math.round(((ef - sf) * i) / Math.max(1, chars.length)),
      });
    });
    if (wi < words.length - 1) {
      out.push({ char: " ", frame: ef });
    }
  });
  return out;
}
