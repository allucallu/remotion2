import { interpolate } from "remotion";
import { PAPER_RECT } from "./constants";
import { E } from "./easing";
import type { PageLayout, WordLayout } from "./layout";
import { getWordFrameRange } from "../components/HandwrittenLine";

export type PenState = "writing" | "lifting" | "idle" | "hidden";

export interface PenPoint {
  x: number; // screen-space x
  y: number; // screen-space y
  state: PenState;
  lift: number; // 0 = on paper, 1 = lifted
}

interface TimedWord {
  word: WordLayout;
  sf: number;
  ef: number;
  startX: number;
  endX: number;
  y: number;
}

/**
 * Precomputes deterministic per-frame pen tip positions across the entire composition.
 * Consumed by both <Pen> and <Camera> (followPen).
 */
export function buildPenTrack(
  pages: Array<{
    startFrame: number;
    endFrame: number;
    layout: PageLayout;
    hideRanges: Array<{ start: number; end: number }>;
  }>,
  totalFrames: number,
  offsetSec: number,
  fps: number
): PenPoint[] {
  const restX = PAPER_RECT.x + PAPER_RECT.w - 95;
  const restY = PAPER_RECT.y + PAPER_RECT.h - 220;

  // Build flat sorted list of all timed words across pages
  const allTimed: TimedWord[] = [];
  const allHide: Array<{ start: number; end: number }> = [];

  for (const page of pages) {
    for (const hr of page.hideRanges) {
      allHide.push(hr);
    }
    for (const ll of page.layout.lines) {
      const isShout = ll.style === "shout";
      for (const word of ll.words) {
        const { sf, ef } = getWordFrameRange(word, offsetSec, fps, isShout);
        allTimed.push({
          word,
          sf,
          ef,
          startX: PAPER_RECT.x + word.x,
          endX: PAPER_RECT.x + word.x + word.w,
          y: PAPER_RECT.y + word.baselineY - 0.25 * ll.fontSize + word.jitterY,
        });
      }
    }
  }

  allTimed.sort((a, b) => a.sf - b.sf);

  const track: PenPoint[] = new Array(totalFrames);
  const firstWord = allTimed[0];
  const initialX = firstWord ? firstWord.startX : PAPER_RECT.x + 150;
  const initialY = firstWord ? firstWord.y : PAPER_RECT.y + 300;

  let ptr = 0;

  for (let f = 0; f < totalFrames; f++) {
    // Advance pointer so allTimed[ptr] is the latest word with sf <= f
    while (ptr + 1 < allTimed.length && allTimed[ptr + 1].sf <= f) {
      ptr++;
    }

    const isHidden = allHide.some((h) => f >= h.start && f <= h.end);
    if (isHidden) {
      const next = allTimed[ptr + 1] ?? allTimed[ptr];
      track[f] = {
        x: next ? next.startX : initialX,
        y: next ? next.y : initialY,
        state: "hidden",
        lift: 1,
      };
      continue;
    }

    if (allTimed.length === 0) {
      track[f] = { x: restX, y: restY, state: "idle", lift: 0.4 };
      continue;
    }

    const cur = allTimed[ptr];
    const next = allTimed[ptr + 1];

    // Before first word starts: pen waits poised at the first word start (Hook on frame 0!)
    if (f < cur.sf) {
      track[f] = {
        x: cur.startX,
        y: cur.y,
        state: "idle",
        lift: 0.25,
      };
      continue;
    }

    // Actively writing current word
    if (f >= cur.sf && f <= cur.ef) {
      const p = interpolate(f, [cur.sf, cur.ef], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: E.writing,
      });
      track[f] = {
        x: cur.startX + p * (cur.endX - cur.startX),
        y: cur.y,
        state: "writing",
        lift: 0,
      };
      continue;
    }

    // Between current word end and next word start
    if (next && f > cur.ef && f < next.sf) {
      const gap = next.sf - cur.ef;
      const idleThreshold = Math.round(fps * 1.2); // 36 frames

      if (gap > idleThreshold) {
        // Long pause -> move to resting edge then glide to next word start
        const toRestEnd = cur.ef + 14;
        const fromRestStart = next.sf - 14;
        if (f <= toRestEnd) {
          const t = interpolate(f, [cur.ef, toRestEnd], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: E.soft,
          });
          track[f] = {
            x: cur.endX + (restX - cur.endX) * t,
            y: cur.y + (restY - cur.y) * t - Math.sin(t * Math.PI) * 35,
            state: "lifting",
            lift: Math.sin(t * Math.PI),
          };
        } else if (f >= fromRestStart) {
          const t = interpolate(f, [fromRestStart, next.sf], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: E.soft,
          });
          track[f] = {
            x: restX + (next.startX - restX) * t,
            y: restY + (next.y - restY) * t - Math.sin(t * Math.PI) * 35,
            state: "lifting",
            lift: Math.sin(t * Math.PI),
          };
        } else {
          track[f] = { x: restX, y: restY, state: "idle", lift: 0.2 };
        }
      } else {
        // Short glide between words / arc between lines (PRD 8.4: 40px upward arc)
        const t = interpolate(f, [cur.ef, next.sf], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: E.soft,
        });
        const isLineChange = Math.abs(next.y - cur.y) > 25;
        const arcH = isLineChange ? 42 : 10;
        track[f] = {
          x: cur.endX + (next.startX - cur.endX) * t,
          y: cur.y + (next.y - cur.y) * t - Math.sin(t * Math.PI) * arcH,
          state: isLineChange ? "lifting" : "writing",
          lift: isLineChange ? Math.sin(t * Math.PI) : 0.15,
        };
      }
      continue;
    }

    // After the very last word: rest peacefully at bottom-right
    const settleEnd = cur.ef + 18;
    const t = interpolate(f, [cur.ef, settleEnd], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: E.soft,
    });
    track[f] = {
      x: cur.endX + (restX - cur.endX) * t,
      y: cur.y + (restY - cur.y) * t - Math.sin(t * Math.PI) * 30,
      state: t < 1 ? "lifting" : "idle",
      lift: t < 1 ? Math.sin(t * Math.PI) : 0.2,
    };
  }

  return track;
}
