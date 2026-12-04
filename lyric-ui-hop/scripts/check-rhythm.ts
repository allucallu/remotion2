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

const violations: string[] = [];

console.log(
  "ID                | Scene             | CW | Start | End  | Dur(s) | TransIn          | Line / Teaser"
);
console.log("-".repeat(112));

let lastColorway: string | null = null;
let lastExtrudeStart = -999;

for (let i = 0; i < moments.length; i++) {
  const m = moments[i];
  const durF = m.endFrame - m.startFrame;
  const durSec = durF / FPS;
  const tr = m.transitionIn ? `${m.transitionIn.kind}(${m.transitionIn.durationFrames}f)` : "NONE";
  const label = (m.lines[0]?.text ?? m.teaserText ?? "").slice(0, 32);

  // P2: Max duration checks
  const maxDur =
    m.scene === "PlayerNowPlaying" || m.scene === "ExtrudeStack"
      ? 3.0
      : m.scene === "Interlude"
      ? 6.0
      : 4.0;
  if (durSec > maxDur + 0.001) {
    violations.push(`P2: ${m.id} (${m.scene}) dur=${durSec.toFixed(2)}s > ${maxDur.toFixed(1)}s`);
  }

  // P5: No consecutive identical scenes
  if (i > 0 && moments[i - 1].scene === m.scene) {
    violations.push(`P5-dup: ${m.id} repeats ${m.scene} consecutively`);
  }

  // P5: Max 2x same scene per 20s window
  const recentSame = moments.filter(
    (other, j) =>
      j <= i &&
      other.scene === m.scene &&
      m.startFrame - other.startFrame < 20 * FPS
  );
  if (recentSame.length > 2) {
    violations.push(
      `P5-20s: ${m.id} (${m.scene}) appears ${recentSame.length}x within 20s window`
    );
  }

  // P5: ExtrudeStack max 1 per 8s
  if (m.scene === "ExtrudeStack") {
    const dt = (m.startFrame - lastExtrudeStart) / FPS;
    if (dt < 8.0) {
      violations.push(`P5-extrude: ${m.id} only ${dt.toFixed(2)}s after previous ExtrudeStack`);
    }
    lastExtrudeStart = m.startFrame;
  }

  // P5: Colorway must alternate on colorway scenes
  if (m.colorway) {
    if (m.colorway === lastColorway) {
      violations.push(`P5-cw: ${m.id} (${m.scene}) repeats colorway ${m.colorway}`);
    }
    lastColorway = m.colorway;
  }

  // Coverage continuity check (no black gap between consecutive moments)
  if (i > 0 && m.startFrame > moments[i - 1].endFrame) {
    violations.push(
      `GAP: ${moments[i - 1].id} ends at f${moments[i - 1].endFrame} before ${m.id} starts at f${m.startFrame}`
    );
  }

  console.log(
    `${m.id.padEnd(17)} | ${m.scene.padEnd(17)} | ${(m.colorway ?? "-").padEnd(2)} | ${String(m.startFrame).padStart(5)} | ${String(m.endFrame).padStart(4)} | ${durSec.toFixed(2).padStart(6)} | ${tr.padEnd(16)} | ${label}`
  );
}

// P6: Closing must be KineticType -> LogoSting
if (moments.length >= 2) {
  const penult = moments[moments.length - 2];
  const last = moments[moments.length - 1];
  if (last.scene !== "LogoSting" || penult.scene !== "KineticType") {
    violations.push(
      `P6: Expected closing KineticType -> LogoSting, got ${penult.scene} -> ${last.scene}`
    );
  }
}

console.log("\nTotal moments:", moments.length);
if (violations.length > 0) {
  console.log(`RHYTHM CHECK: FAILED (${violations.length} violations)`);
  for (const v of violations) console.log("  -", v);
  process.exit(1);
}
console.log("RHYTHM CHECK: PASSED (0 violations across P2-P6).");
