import { HIERARCHY } from "../src/core/hierarchy";

interface Violation {
  scene: string;
  rule: string;
  measured: string;
  expected: string;
}

const violations: Violation[] = [];

for (const [name, spec] of Object.entries(HIERARCHY)) {
  // H1: lyric >= 76px at W=1080
  if (spec.lyric < 76) {
    violations.push({
      scene: name,
      rule: "H1",
      measured: `lyric=${spec.lyric}px`,
      expected: ">= 76px",
    });
  }

  // H2: meta <= 0.45 * lyric and >= 26px
  const maxMeta = Number((0.45 * spec.lyric).toFixed(1));
  for (const m of spec.meta) {
    if (m < 26) {
      violations.push({
        scene: name,
        rule: "H2-min",
        measured: `meta=${m}px`,
        expected: ">= 26px",
      });
    }
    if (m > maxMeta) {
      violations.push({
        scene: name,
        rule: "H2-max",
        measured: `meta=${m}px`,
        expected: `<= ${maxMeta}px (0.45 * ${spec.lyric})`,
      });
    }
    // H4: no non-lyric UI text larger than lyric
    if (m > spec.lyric) {
      violations.push({
        scene: name,
        rule: "H4",
        measured: `non-lyric=${m}px > lyric=${spec.lyric}px`,
        expected: `<= ${spec.lyric}px`,
      });
    }
  }

  // H2 exception: decorativeMetaMax <= 0.65 * lyric
  if (spec.decorativeMetaMax !== undefined) {
    const maxDeco = Number((0.65 * spec.lyric).toFixed(1));
    if (spec.decorativeMetaMax > maxDeco) {
      violations.push({
        scene: name,
        rule: "H2-deco",
        measured: `decoMeta=${spec.decorativeMetaMax}px`,
        expected: `<= ${maxDeco}px (0.65 * ${spec.lyric})`,
      });
    }
  }

  // H3: accent <= 1.6 * lyric AND full lyric >= 0.6 * accent
  if (spec.accent !== undefined) {
    const maxAccent = Number((1.6 * spec.lyric).toFixed(1));
    if (spec.accent > maxAccent) {
      violations.push({
        scene: name,
        rule: "H3-accent",
        measured: `accent=${spec.accent}px (ratio ${(spec.accent / spec.lyric).toFixed(2)}x)`,
        expected: `<= ${maxAccent}px (1.6x lyric)`,
      });
    }
    const minLyric = Number((0.6 * spec.accent).toFixed(1));
    if (spec.lyric < minLyric) {
      violations.push({
        scene: name,
        rule: "H3-lyric",
        measured: `lyric=${spec.lyric}px`,
        expected: `>= ${minLyric}px (0.6x accent ${spec.accent}px)`,
      });
    }
  }

  // H5: lyricLabel >= 0.9 * lyric
  if (spec.lyricLabel !== undefined) {
    const minLabel = Number((0.9 * spec.lyric).toFixed(1));
    if (spec.lyricLabel < minLabel) {
      violations.push({
        scene: name,
        rule: "H5",
        measured: `lyricLabel=${spec.lyricLabel}px`,
        expected: `>= ${minLabel}px (0.9x lyric)`,
      });
    }
  }
}

if (violations.length > 0) {
  console.log(`HIERARCHY CHECK: FAILED (${violations.length} violations)`);
  console.log("Scene               | Rule      | Measured                            | Expected");
  console.log("-".repeat(92));
  for (const v of violations) {
    console.log(
      `${v.scene.padEnd(19)} | ${v.rule.padEnd(9)} | ${v.measured.padEnd(35)} | ${v.expected}`
    );
  }
  process.exit(1);
}

console.log("HIERARCHY CHECK: PASSED (0 violations across all scenes).");
