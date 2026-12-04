import { planMoments } from "../src/core/planner";
import { FPS } from "../src/core/constants";
import type { BeatsData, KeywordRule, LyricLine, SongMeta } from "../src/core/types";
import song from "../data/song.json";
import lyrics from "../data/lyrics.json";
import beats from "../data/beats.json";
import keywords from "../data/keywords.json";

const totalFrames = 80 * FPS;
const moments = planMoments(
  lyrics as LyricLine[],
  beats as BeatsData,
  song as SongMeta,
  FPS,
  totalFrames,
  keywords as KeywordRule[]
);

const frames = new Set<number>([0]);

for (const m of moments) {
  const mid = Math.round((m.startFrame + m.endFrame) / 2);
  frames.add(Math.max(0, Math.min(totalFrames - 1, mid)));

  // 5 exact points of each 3-phase transition: start, endAnticipation, midAction, impact, impact+6
  if (m.transitionIn) {
    const tr = m.transitionIn;
    const s = tr.startFrame;
    const endAntic = s + tr.anticFrames;
    const midAction = Math.round((endAntic + tr.impactFrame) / 2);
    const imp = tr.impactFrame;
    const pts = [s, endAntic, midAction, imp, imp + 6];
    for (const p of pts) {
      frames.add(Math.max(0, Math.min(totalFrames - 1, p)));
    }
  }
}

frames.add(totalFrames - 15);
const sorted = Array.from(frames).sort((a, b) => a - b);
console.log(sorted.join(","));
