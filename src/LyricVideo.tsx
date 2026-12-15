import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { BEATS_SEC, STRONG_BEATS_SEC } from "./data/beats";
import { Line, SceneKind, song } from "./data/song";
import { BgThemeKey } from "./lib/theme";
import { toFrame } from "./lib/timing";
import {
  BackgroundTimeline,
  BgTimelineKey,
  LayerDir,
} from "./components/camera/SceneWorld";
import {
  AvatarSwingScene,
  BurstScene,
  PhotoFrameScene,
  PillStackScene,
  SceneProps,
  SceneWorldMeta,
  SearchScene,
  SignScene,
} from "./scenes/PopScenesPart1";
import {
  CloseupChorusScene,
  HeartStealScene,
  LaughingSkyScene,
  OutroScene,
  PanelStackChorusScene,
  PendulumBurstScene,
} from "./scenes/PopScenesPart2";

const SCENES: Record<SceneKind, React.FC<SceneProps>> = {
  avatarSwing: AvatarSwingScene,
  sign: SignScene,
  pill: PillStackScene,
  photoFrame: PhotoFrameScene,
  search: SearchScene,
  burst: BurstScene,
  laughingSky: LaughingSkyScene,
  heartSteal: HeartStealScene,
  pendulumBurst: PendulumBurstScene,
  closeup: CloseupChorusScene,
  panelStack: PanelStackChorusScene,
  outro: OutroScene,
};

/**
 * Palette triples (inner, mid, outer) matching `src/lib/theme.ts` for smooth BackgroundTimeline morphing.
 */
const THEME_COLORS: Record<
  BgThemeKey | "outroDark",
  { c1: string; c2: string; c3: string; cx: number; cy: number }
> = {
  pink: { c1: "#FFF5F8", c2: "#FCD4DE", c3: "#F7A1B4", cx: 52, cy: 42 },
  peach: { c1: "#FFF8F2", c2: "#FDE2D4", c3: "#F7B8A0", cx: 48, cy: 46 },
  lavender: { c1: "#FFFFFF", c2: "#EFE2FB", c3: "#C896FC", cx: 50, cy: 44 },
  cream: { c1: "#FFFFFF", c2: "#FDEBDD", c3: "#F7B8A0", cx: 54, cy: 45 },
  white: { c1: "#FFFFFF", c2: "#FBF7FF", c3: "#EFE2FB", cx: 46, cy: 43 },
  outroDark: { c1: "#2A1E3D", c2: "#1B1328", c3: "#110B1A", cx: 50, cy: 50 },
};

const ENTER_LEAD = 4; // 4 frames lead-in before vocal onset (SKILL.md §14.4)
const OVERLAP = 9; // 8-10f true multi-layer overlap between scenes
const OUTRO_OVERLAP = 20; // 18-24f pull-back & darken fade into outro

type SceneChoreo = {
  dir: 1 | -1;
  intensity: number;
  from: LayerDir;
  toward: LayerDir;
  photoRoll?: boolean;
  enterStyle?: "default" | "chorus-punch" | "pullback";
  exitStyle?: "default" | "pullback" | "intro-whip";
  /** Enable beat zoom punches on strong beats inside SceneShell */
  useBeatPunch?: boolean;
};

/**
 * Per-scene camera & transition choreography (SKILL.md §14.1, §14.4):
 * - Alternating `dir` (+1 / -1) across every scene
 * - Direction continuity: exit travel of scene N = entry travel of scene N+1
 *   (`toward="left"` -> `from="right"`, `toward="top"` -> `from="bottom"`, etc.)
 * - Zero repeated (from, toward) pairs in consecutive scenes
 * - Distinct pair transitions: photo->pill zoom-through, pill->photo collapse+rotateX,
 *   photo->photo roll ±12°, any->chorus flash+zoom-punch, last->outro 20f pull-back.
 */
const SCENE_CHOREO: Record<string, SceneChoreo> = {
  s01_intro: {
    dir: 1,
    intensity: 1.0,
    from: "none",
    toward: "left",
    exitStyle: "intro-whip",
  },
  s02_makeup: {
    dir: -1,
    intensity: 1.0,
    from: "right",
    toward: "zoom", // photo -> pill: zoom-through (1 -> 1.8 + blur)
    photoRoll: true,
  },
  s03_lipstik: {
    dir: 1,
    intensity: 1.0,
    from: "zoom", // emerges from zoom-through (0.6 -> 1)
    toward: "collapse", // pill -> photo: pills collapse toward center (1 -> 0.7)
  },
  s04_lembut: {
    dir: -1,
    intensity: 1.0,
    from: "bottom-tilt", // pill -> photo: pushes up from below with rotateX 25° -> 0°
    toward: "left", // photo -> photo fly-off roll +12°
    photoRoll: true,
  },
  s05_cinta: {
    dir: 1,
    intensity: 1.05,
    from: "right",
    toward: "top",
    photoRoll: true,
  },
  s06_peduli: {
    dir: -1,
    intensity: 1.2, // Pre-Chorus: livelier drift + roll
    from: "bottom",
    toward: "right",
    photoRoll: true,
  },
  s07_langit: {
    dir: 1,
    intensity: 1.2,
    from: "left",
    toward: "bottom",
    photoRoll: true,
  },
  s08_mencuri: {
    dir: -1,
    intensity: 1.25,
    from: "top",
    toward: "left",
    photoRoll: true,
  },
  s09_rinduku: {
    dir: 1,
    intensity: 1.3,
    from: "right",
    toward: "zoom", // launches into Chorus!
    photoRoll: true,
  },
  s10_cantik: {
    dir: -1,
    intensity: 1.5, // CHORUS: intensity 1.5 + strong-beat zoom punches
    from: "chorus-punch", // 35% 3f flash + zoom punch 1.0->1.12->1.0 + speed lines
    toward: "top",
    photoRoll: true,
    enterStyle: "chorus-punch",
    useBeatPunch: true,
  },
  s11_segalanya: {
    dir: 1,
    intensity: 1.5, // CHORUS: intensity 1.5 + strong-beat zoom punches
    from: "bottom",
    toward: "pullback", // 20f pull-back (z 1 -> 0.85) + blur into outro
    photoRoll: true,
    exitStyle: "pullback",
    useBeatPunch: true,
  },
  s12_outro: {
    dir: -1,
    intensity: 0.8,
    from: "pullback",
    toward: "none",
    enterStyle: "pullback",
  },
};

function getLocalBeatsInRange(
  beatsSec: number[],
  seqFrom: number,
  seqEnd: number,
  fps: number
): number[] {
  const res: number[] = [];
  for (let i = 0; i < beatsSec.length; i++) {
    const bf = toFrame(beatsSec[i], fps);
    if (bf >= seqFrom && bf < seqEnd) {
      res.push(bf - seqFrom);
    }
  }
  return res;
}

/**
 * Main Composition (`Lyric`) upgraded per SKILL.md Section 14:
 * - One continuous `<BackgroundTimeline>` outside scenes morphing palettes across overlaps
 * - Plain overlapping `<Sequence>` blocks (9f overlap, 20f outro pull-back) so each 3D depth layer
 *   independently controls its own parallax exit/entry speed & directional blur
 * - Exact global-locked vocal timestamps (`localFrameAt`) with zero drift.
 */
export const LyricVideo: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const lines = song.lines;
  const lastIdx = lines.length - 1;

  // Compute exact Sequence start & end frames with 9f overlap (20f for outro)
  const seqStarts = lines.map((line, i) => {
    if (i === 0) return 0;
    if (i === lastIdx) return Math.max(0, toFrame(line.start, fps) - 4);
    return Math.max(0, toFrame(line.start, fps) - ENTER_LEAD);
  });

  const seqEnds = lines.map((_, i) => {
    if (i === lastIdx) return durationInFrames;
    if (i === lastIdx - 1) return Math.min(durationInFrames, seqStarts[lastIdx] + OUTRO_OVERLAP);
    return Math.min(durationInFrames, seqStarts[i + 1] + OVERLAP);
  });

  // Build strictly increasing keyframes for shared `<BackgroundTimeline>`
  const bgKeys: BgTimelineKey[] = [];
  const firstTheme = THEME_COLORS[lines[0].bgTheme];
  bgKeys.push({ f: 0, ...firstTheme });

  for (let i = 1; i < lines.length; i++) {
    const prevTheme = THEME_COLORS[lines[i - 1].bgTheme];
    const nextTheme =
      i === lastIdx ? THEME_COLORS.outroDark : THEME_COLORS[lines[i].bgTheme];
    const ov = i === lastIdx ? OUTRO_OVERLAP : OVERLAP;
    const tStart = seqStarts[i];
    const tEnd = Math.min(durationInFrames - 1, tStart + ov);
    if (tStart > bgKeys[bgKeys.length - 1].f) {
      bgKeys.push({ f: tStart, ...prevTheme });
    }
    if (tEnd > bgKeys[bgKeys.length - 1].f) {
      bgKeys.push({ f: tEnd, ...nextTheme });
    }
  }
  if (bgKeys[bgKeys.length - 1].f < durationInFrames) {
    bgKeys.push({ f: durationInFrames, ...THEME_COLORS.outroDark });
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#EFE2FB" }}>
      <Audio src={staticFile(song.audio)} />

      {/* Continuous Morphing Shared Background outside all Scenes (Section 14.3) */}
      <BackgroundTimeline keys={bgKeys} />

      {/* Overlapping 3D Scene Worlds (Section 14.4) */}
      {lines.map((line: Line, idx: number) => {
        const seqFrom = seqStarts[idx];
        const seqEnd = seqEnds[idx];
        const seqDur = Math.max(18, seqEnd - seqFrom);
        const choreo = SCENE_CHOREO[line.id] ?? {
          dir: idx % 2 === 0 ? 1 : -1,
          intensity: 1,
          from: "right" as LayerDir,
          toward: "left" as LayerDir,
        };

        const enterDur = idx === 0 ? 0 : idx === lastIdx ? OUTRO_OVERLAP : OVERLAP;
        const exitDur =
          idx === lastIdx ? 0 : idx === lastIdx - 1 ? OUTRO_OVERLAP : OVERLAP;

        const beatFrames = getLocalBeatsInRange(BEATS_SEC, seqFrom, seqEnd, fps);
        const punchFrames = choreo.useBeatPunch
          ? getLocalBeatsInRange(STRONG_BEATS_SEC, seqFrom, seqEnd, fps)
          : [];

        const world: SceneWorldMeta = {
          seqFromFrame: seqFrom,
          dir: choreo.dir,
          intensity: choreo.intensity,
          from: choreo.from,
          toward: choreo.toward,
          enter: enterDur,
          exit: exitDur,
          enterStyle: choreo.enterStyle,
          exitStyle: choreo.exitStyle,
          photoRoll: choreo.photoRoll,
          punchFrames,
          beatFrames,
        };

        const Scene = SCENES[line.scene];
        return (
          <Sequence
            key={line.id}
            from={seqFrom}
            durationInFrames={seqDur}
            name={line.id}
          >
            <Scene line={line} world={world} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
