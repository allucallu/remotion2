import { planMoments } from "../src/core/planner";
import { FPS } from "../src/core/constants";
import type { BeatsData, KeywordRule, LyricLine, SongMeta, TransitionKind } from "../src/core/types";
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

const HEAVY = new Set<TransitionKind>(["textMaskReveal", "glassShatter", "liquidWipe"]);
const counts: Partial<Record<TransitionKind, number>> = {};
const seq: { id: string; kind: TransitionKind; impactFrame: number; energy: number; section: string }[] = [];
const violations: string[] = [];

const energyArr = (beats as BeatsData).energy ?? [];

for (const m of moments) {
  if (!m.transitionIn) continue;
  const tr = m.transitionIn;
  counts[tr.kind] = (counts[tr.kind] ?? 0) + 1;
  const eIdx = Math.max(0, Math.min(energyArr.length - 1, tr.impactFrame));
  const energy = energyArr.length > 0 ? energyArr[eIdx] : 0;

  // D4: No repeat in last 3 transitions
  const last3 = seq.slice(-3).map((x) => x.kind);
  if (last3.includes(tr.kind)) {
    violations.push(`D4-repeat3: ${m.id} repeats ${tr.kind} within last 3 transitions (${last3.join(", ")})`);
  }

  seq.push({
    id: m.id,
    kind: tr.kind,
    impactFrame: tr.impactFrame,
    energy,
    section: m.section,
  });
}

// D4: Distinct count >= 7
const distinctKinds = Object.keys(counts);
if (distinctKinds.length < 7) {
  violations.push(`D4-distinct: only ${distinctKinds.length} distinct kinds (< 7)`);
}

// D4: zoomThroughRadial <= 3
if ((counts.zoomThroughRadial ?? 0) > 3) {
  violations.push(`D4-zoom-cap: zoomThroughRadial used ${counts.zoomThroughRadial}x (> 3)`);
}

// D4: heavy transitions <= 1 each
for (const h of HEAVY) {
  if ((counts[h] ?? 0) > 1) {
    violations.push(`D4-heavy-cap: ${h} used ${counts[h]}x (> 1)`);
  }
}

// D4: First chorus entry must be zoomThroughRadial or hitStopImpact
const firstChorus = seq.find((s) => s.section === "chorus");
if (firstChorus && firstChorus.kind !== "zoomThroughRadial" && firstChorus.kind !== "hitStopImpact") {
  violations.push(`D4-chorus1: First chorus entry (${firstChorus.id}) used ${firstChorus.kind} instead of zoomThroughRadial/hitStopImpact`);
}

console.log(`Total transitions: ${seq.length} | Distinct kinds: ${distinctKinds.length}/12`);
console.log("Distribution:", JSON.stringify(counts, null, 2));
console.log("\nSample strip targets for R4-R5 new kinds:");
const targetNew = new Set<TransitionKind>([
  "vortexSpin",
  "cubeFlip3D",
  "matchCutMorph",
  "textMaskReveal",
  "glassShatter",
  "liquidWipe",
  "bandsGlitch",
]);
const printed = new Set<TransitionKind>();
for (const m of moments) {
  if (!m.transitionIn) continue;
  const tr = m.transitionIn;
  if (targetNew.has(tr.kind) && !printed.has(tr.kind)) {
    printed.add(tr.kind);
    const s = tr.startFrame;
    const ea = s + tr.anticFrames;
    const ma = Math.round((ea + tr.impactFrame) / 2);
    const imp = tr.impactFrame;
    const pts = [s, ea, ma, imp - 1, imp, imp + Math.min(4, tr.impactFrames - 1)];
    console.log(`  ${tr.kind.padEnd(16)} | ${m.id.padEnd(15)} | dir=${tr.dir.padEnd(5)} | frames=${pts.join(",")}`);
  }
}

if (violations.length > 0) {
  console.log(`\nTRANSITION CHECK: FAILED (${violations.length} violations)`);
  for (const v of violations) console.log("  -", v);
  process.exit(1);
}
console.log("\nTRANSITION CHECK: PASSED (0 violations across D1-D4).");
