import { buildChunks } from "./chunker";
import { LEAD_FRAMES } from "./constants";
import { pickKeyWord } from "./stopwords";
import { resolveWords, secToFrame, snapToBeatFrame } from "./timing";
import type {
  BeatsData,
  ColorwayId,
  KeywordRule,
  LyricLine,
  LyricWord,
  Moment,
  SceneKind,
  SectionType,
  SongMeta,
  ToneKind,
  TransitionDir,
  TransitionKind,
} from "./types";

export function getSceneTone(scene: SceneKind): ToneKind {
  switch (scene) {
    case "PlayerNowPlaying":
    case "PlayerLyrics":
    case "Messages":
    case "WordWall":
    case "Interlude":
    case "Terminal":
    case "LockScreen":
      return "dark";
    case "FileManager":
    case "AIPrompt":
    case "SearchPage":
    case "LogoSting":
    case "Notes":
      return "light";
    default:
      return "mid";
  }
}

export interface TransitionTimingSpec {
  anticFrames: number;
  actionFrames: number;
  impactFrames: number;
  durationFrames: number;
  shakeAmp: number;
}

/**
 * PRD-REV2 Part D1 & D3: Exact 3-phase timing table for all 12 epic transitions.
 */
export const TRANSITION_SPECS: Record<TransitionKind, TransitionTimingSpec> = {
  zoomThroughRadial: { anticFrames: 4, actionFrames: 9, impactFrames: 7, durationFrames: 20, shakeAmp: 20 },
  whipPan:           { anticFrames: 3, actionFrames: 7, impactFrames: 6, durationFrames: 16, shakeAmp: 15 },
  lightLeakSweep:    { anticFrames: 3, actionFrames: 7, impactFrames: 6, durationFrames: 16, shakeAmp: 8 },
  shockwaveFlash:    { anticFrames: 3, actionFrames: 8, impactFrames: 7, durationFrames: 18, shakeAmp: 24 },
  vortexSpin:        { anticFrames: 3, actionFrames: 8, impactFrames: 7, durationFrames: 18, shakeAmp: 18 },
  cubeFlip3D:        { anticFrames: 3, actionFrames: 7, impactFrames: 6, durationFrames: 16, shakeAmp: 14 },
  matchCutMorph:     { anticFrames: 3, actionFrames: 8, impactFrames: 7, durationFrames: 18, shakeAmp: 10 },
  textMaskReveal:    { anticFrames: 4, actionFrames: 9, impactFrames: 7, durationFrames: 20, shakeAmp: 16 },
  glassShatter:      { anticFrames: 4, actionFrames: 10, impactFrames: 8, durationFrames: 22, shakeAmp: 26 },
  liquidWipe:        { anticFrames: 3, actionFrames: 9, impactFrames: 8, durationFrames: 20, shakeAmp: 12 },
  bandsGlitch:       { anticFrames: 2, actionFrames: 6, impactFrames: 6, durationFrames: 14, shakeAmp: 18 },
  hitStopImpact:     { anticFrames: 2, actionFrames: 1, impactFrames: 5, durationFrames: 8,  shakeAmp: 26 },
};

const DIRS: TransitionDir[] = ["left", "right", "up", "down", "in", "out"];

const HEAVY_TRANSITIONS = new Set<TransitionKind>([
  "textMaskReveal",
  "glassShatter",
  "liquidWipe",
]);

function buildTransitionIn(
  kind: TransitionKind,
  targetImpactFrame: number,
  minStartFrame: number,
  beats: BeatsData,
  fps: number,
  dir: TransitionDir,
  snapToDownbeat = false
): NonNullable<Moment["transitionIn"]> {
  const spec = TRANSITION_SPECS[kind];
  const preImpact = spec.anticFrames + spec.actionFrames;
  const beatList = snapToDownbeat && beats.downbeats.length > 0 ? beats.downbeats : beats.beats;
  const snapTol = snapToDownbeat ? 12 : 4;
  const snappedImpact = snapToBeatFrame(targetImpactFrame, beatList, fps, snapTol);
  const impactFrame = Math.max(minStartFrame + preImpact, snappedImpact);
  const startFrame = impactFrame - preImpact;
  return {
    kind,
    startFrame,
    impactFrame,
    durationFrames: spec.durationFrames,
    anticFrames: spec.anticFrames,
    actionFrames: spec.actionFrames,
    impactFrames: spec.impactFrames,
    dir,
    shakeAmp: spec.shakeAmp,
  };
}

/**
 * PRD-REV2 Part D4: Full energy-intensity transition selector across all 12 epic kinds.
 * - energy >= 0.7 -> {zoomThroughRadial, vortexSpin, glassShatter, hitStopImpact}
 * - 0.4 <= energy < 0.7 -> {whipPan, shockwaveFlash, cubeFlip3D, textMaskReveal, bandsGlitch}
 * - energy < 0.4 -> {lightLeakSweep, matchCutMorph, liquidWipe}
 * - No repeat in last 3 transitions; >= 7 distinct kinds; zoomThroughRadial <= 3x; heavy <= 1x each.
 * - First chorus entry MUST use zoomThroughRadial or hitStopImpact snapped to downbeat.
 */
function chooseTransitionD4(
  targetImpactFrame: number,
  beats: BeatsData,
  fromScene: SceneKind,
  toScene: SceneKind,
  recentKinds: TransitionKind[],
  usageCounts: Partial<Record<TransitionKind, number>>,
  isChorusOneEntry: boolean
): TransitionKind {
  const countOf = (k: TransitionKind) => usageCounts[k] ?? 0;

  if (isChorusOneEntry) {
    return countOf("zoomThroughRadial") < 3 ? "zoomThroughRadial" : "hitStopImpact";
  }

  const energyArr = beats.energy ?? [];
  const idx = Math.max(0, Math.min(energyArr.length - 1, Math.round(targetImpactFrame)));
  const energy = energyArr.length > 0 ? energyArr[idx] : 0.5;

  const highPool: TransitionKind[] = ["vortexSpin", "hitStopImpact", "zoomThroughRadial", "glassShatter"];
  const midPool: TransitionKind[] = ["whipPan", "cubeFlip3D", "bandsGlitch", "shockwaveFlash", "textMaskReveal"];
  const lowPool: TransitionKind[] = ["lightLeakSweep", "matchCutMorph", "liquidWipe"];

  let primary: TransitionKind[];
  let secondary: TransitionKind[];
  if (fromScene === "LogoSting" || toScene === "LogoSting") {
    primary = ["lightLeakSweep", "shockwaveFlash", "whipPan"];
    secondary = ["hitStopImpact", "cubeFlip3D"];
  } else if (energy >= 0.7) {
    primary = highPool;
    secondary = midPool;
  } else if (energy >= 0.4) {
    primary = midPool;
    secondary = [...highPool, ...lowPool];
  } else {
    primary = lowPool;
    secondary = midPool;
  }

  const last3 = recentKinds.slice(-3);
  const canUse = (k: TransitionKind, strictWindow: boolean): boolean => {
    if (strictWindow && last3.includes(k)) return false;
    if (!strictWindow && recentKinds[recentKinds.length - 1] === k) return false;
    if (k === "zoomThroughRadial" && countOf(k) >= 3) return false;
    if (HEAVY_TRANSITIONS.has(k) && countOf(k) >= 1) return false;
    return true;
  };

  // Sort candidate pool so least-used / unused kinds are prioritized (maximizes distinct kinds >= 10)
  const sortByUsage = (arr: TransitionKind[]) =>
    [...arr].sort((a, b) => countOf(a) - countOf(b));

  const pick =
    sortByUsage(primary).find((k) => canUse(k, true)) ??
    sortByUsage(secondary).find((k) => canUse(k, true)) ??
    sortByUsage([...primary, ...secondary]).find((k) => canUse(k, false)) ??
    "whipPan";

  return pick;
}

/**
 * PRD-REV2 Part C (P2): Splits any lyric line > 3.25s into two natural sub-lines
 * at punctuation or the best inter-word boundary near the midpoint so no scene exceeds 4.0s.
 */
function splitLongLine(line: LyricLine): LyricLine[] {
  const dur = line.end - line.start;
  const words = resolveWords(line);
  if (dur <= 3.25 || words.length < 4) {
    return [line];
  }

  const midTime = (line.start + line.end) / 2;
  let bestSplit = Math.floor(words.length / 2);
  let bestScore = -1e9;

  for (let i = 1; i <= words.length - 1; i++) {
    const leftWords = words.slice(0, i);
    const rightWords = words.slice(i);
    if (leftWords.length < 2 || rightWords.length < 2) continue;

    const splitTime = rightWords[0].start;
    const leftDur = leftWords[leftWords.length - 1].end - line.start;
    const rightDur = line.end - rightWords[0].start;
    if (leftDur < 0.9 || rightDur < 0.9) continue;

    const prevWord = leftWords[leftWords.length - 1];
    const gap = Math.max(0, rightWords[0].start - prevWord.end);
    const hasPunct = /[,;:.!?]$/.test(prevWord.text);
    const distFromMid = Math.abs(splitTime - midTime);

    const score = (hasPunct ? 4.0 : 0) + gap * 3.0 - distFromMid * 1.4;
    if (score > bestScore) {
      bestScore = score;
      bestSplit = i;
    }
  }

  const partA = words.slice(0, bestSplit);
  const partB = words.slice(bestSplit);

  const lineA: LyricLine = {
    ...line,
    id: `${line.id}-a`,
    text: partA.map((w) => w.text).join(" "),
    start: partA[0].start,
    end: partA[partA.length - 1].end,
    words: partA,
  };
  const lineB: LyricLine = {
    ...line,
    id: `${line.id}-b`,
    text: partB.map((w) => w.text).join(" "),
    start: partB[0].start,
    end: partB[partB.length - 1].end,
    words: partB,
    scene: undefined,
  };

  return [...splitLongLine(lineA), ...splitLongLine(lineB)];
}

function makeSyntheticLine(
  id: string,
  text: string,
  section: SectionType,
  startSec: number,
  endSec: number
): LyricLine {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  const span = Math.max(0.6, (endSec - startSec) * 0.72);
  const step = span / Math.max(1, parts.length);
  const words: LyricWord[] = parts.map((w, i) => ({
    text: w,
    start: Number((startSec + i * step).toFixed(3)),
    end: Number((startSec + (i + 1) * step).toFixed(3)),
  }));
  return {
    id,
    text,
    section,
    start: startSec,
    end: endSec,
    words,
  };
}

export function planMoments(
  lyrics: LyricLine[],
  beats: BeatsData,
  song: SongMeta,
  fps: number,
  totalFrames: number,
  keywords: KeywordRule[]
): Moment[] {
  const moments: Moment[] = [];
  let prevScene: SceneKind | null = null;
  const recentTransitions: TransitionKind[] = [];
  const transUsage: Partial<Record<TransitionKind, number>> = {};
  const recordTrans = (k: TransitionKind) => {
    recentTransitions.push(k);
    transUsage[k] = (transUsage[k] ?? 0) + 1;
  };
  let dirIdx = 0;
  let lastExtrudeSec = -99;
  let searchCount = 0;
  let sameToneRun = 0;
  let lastTone: ToneKind | null = null;
  let lastColorway: ColorwayId | null = null;
  const colorwayOrder: ColorwayId[] = ["A", "B", "C"];
  let colorwayCursor = 0;

  const nextDir = (kind: TransitionKind): TransitionDir => {
    if (kind === "zoomThroughRadial") return "in";
    const d = DIRS[dirIdx % 4]; // cycle left, right, up, down
    dirIdx++;
    return d;
  };

  const nextColorway = (): ColorwayId => {
    for (let k = 0; k < colorwayOrder.length; k++) {
      const c = colorwayOrder[(colorwayCursor + k) % colorwayOrder.length];
      if (c !== lastColorway) {
        colorwayCursor = (colorwayCursor + k + 1) % colorwayOrder.length;
        lastColorway = c;
        return c;
      }
    }
    return "A";
  };

  const updateToneRun = (tone: ToneKind) => {
    if (tone === "mid") {
      sameToneRun = 0;
      lastTone = "mid";
    } else if (tone === lastTone) {
      sameToneRun++;
    } else {
      sameToneRun = 1;
      lastTone = tone;
    }
  };

  const countInLast20s = (cand: SceneKind, atFrame: number): number => {
    const windowFrames = Math.round(22 * fps);
    return moments.filter(
      (m) => m.scene === cand && atFrame - m.startFrame < windowFrames && atFrame - m.startFrame >= 0
    ).length;
  };

  const firstVocalFrame =
    lyrics.length > 0
      ? Math.max(0, secToFrame(lyrics[0].start + song.offsetSec, fps) - LEAD_FRAMES)
      : 90;
  const firstVocalSec = firstVocalFrame / fps;

  // 1. Intro sequence (P2 + P4)
  if (song.intro && firstVocalFrame >= 60) {
    moments.push({
      id: "m-intro-logo",
      scene: "LogoSting",
      tone: "light",
      section: "intro",
      lines: [],
      chunks: [],
      startFrame: 0,
      endFrame: 28,
      transitionIn: null,
    });
    prevScene = "LogoSting";
    updateToneRun("light");

    // Short crisp opening LogoSting (~0.93s) so PlayerNowPlaying enters right away
    const trPlayer = buildTransitionIn("lightLeakSweep", 22, 8, beats, fps, "in");
    recordTrans(trPlayer.kind);
    moments[moments.length - 1].endFrame = trPlayer.startFrame + trPlayer.durationFrames;

    const playerStart = trPlayer.startFrame;
    const playerEnd = Math.min(firstVocalFrame, playerStart + Math.round(2.9 * fps));
    moments.push({
      id: "m-intro-player",
      scene: "PlayerNowPlaying",
      tone: "dark",
      section: "intro",
      lines: [],
      chunks: [],
      teaserText: "",
      startFrame: playerStart,
      endFrame: playerEnd,
      transitionIn: trPlayer,
    });
    prevScene = "PlayerNowPlaying";
    updateToneRun("dark");

    if (firstVocalSec > 4.0 && firstVocalFrame - playerEnd >= 45) {
      const gapAfterPlayer = firstVocalFrame - playerEnd;
      if (gapAfterPlayer > Math.round(3.8 * fps)) {
        const k1 = chooseTransitionD4(playerEnd - 4, beats, "PlayerNowPlaying", "Interlude", recentTransitions, transUsage, false);
        recordTrans(k1);
        const tr1 = buildTransitionIn(k1, playerEnd - 4, playerStart + 45, beats, fps, nextDir(k1));
        moments[moments.length - 1].endFrame = Math.min(
          playerStart + Math.round(3.0 * fps),
          tr1.startFrame + tr1.durationFrames
        );

        const midPoint = Math.round(tr1.startFrame + (firstVocalFrame - tr1.startFrame) * 0.52);
        const interEnd = Math.min(midPoint, tr1.startFrame + Math.round(3.8 * fps));

        moments.push({
          id: "m-intro-interlude",
          scene: "Interlude",
          tone: "dark",
          section: "interlude",
          lines: [],
          chunks: [],
          teaserText: `${song.trackTitle ?? song.title} — ${song.trackArtist ?? song.artist}`,
          startFrame: tr1.startFrame,
          endFrame: interEnd,
          transitionIn: tr1,
        });
        prevScene = "Interlude";
        updateToneRun("dark");

        const k2 = chooseTransitionD4(interEnd - 4, beats, "Interlude", "KineticType", recentTransitions, transUsage, false);
        recordTrans(k2);
        const tr2 = buildTransitionIn(k2, interEnd - 4, tr1.startFrame + 60, beats, fps, nextDir(k2));
        moments[moments.length - 1].endFrame = Math.min(
          tr1.startFrame + Math.round(4.0 * fps),
          tr2.startFrame + tr2.durationFrames
        );

        const dropLine = makeSyntheticLine(
          "intro-drop",
          `${song.artist} ${song.title}`,
          "intro",
          (tr2.impactFrame + 4) / fps - song.offsetSec,
          (firstVocalFrame - 6) / fps - song.offsetSec
        );
        moments.push({
          id: "m-intro-drop",
          scene: "KineticType",
          tone: "mid",
          section: "intro",
          lines: [dropLine],
          chunks: buildChunks([dropLine], "KineticType"),
          keyWord: song.title.split(" ").pop() ?? "YOU",
          colorway: nextColorway(),
          startFrame: tr2.startFrame,
          endFrame: firstVocalFrame,
          transitionIn: tr2,
        });
        prevScene = "KineticType";
        updateToneRun("mid");
      } else {
        const k1 = chooseTransitionD4(playerEnd - 4, beats, "PlayerNowPlaying", "Interlude", recentTransitions, transUsage, false);
        recordTrans(k1);
        const tr1 = buildTransitionIn(k1, playerEnd - 4, playerStart + 45, beats, fps, nextDir(k1));
        moments[moments.length - 1].endFrame = tr1.startFrame + tr1.durationFrames;
        moments.push({
          id: "m-intro-interlude",
          scene: "Interlude",
          tone: "dark",
          section: "interlude",
          lines: [],
          chunks: [],
          teaserText: lyrics[0]?.text ?? song.title,
          startFrame: tr1.startFrame,
          endFrame: firstVocalFrame,
          transitionIn: tr1,
        });
        prevScene = "Interlude";
        updateToneRun("dark");
      }
    }
  }

  // 2. Split long lyric lines (> 3.25s)
  const splitLyrics: LyricLine[] = lyrics.flatMap((l) => splitLongLine(l));

  const lineGroups: LyricLine[][] = [];
  for (let i = 0; i < splitLyrics.length; i++) {
    const cur = splitLyrics[i];
    const dur = cur.end - cur.start;
    if (
      dur < 1.25 &&
      i + 1 < splitLyrics.length &&
      splitLyrics[i + 1].section === cur.section &&
      splitLyrics[i + 1].end - cur.start <= 3.1
    ) {
      lineGroups.push([cur, splitLyrics[i + 1]]);
      i++;
    } else {
      lineGroups.push([cur]);
    }
  }

  const sectionRotation: Record<SectionType, SceneKind[]> = {
    intro: ["PlayerNowPlaying", "PlayerLyrics"],
    verse: ["PlayerLyrics", "Messages", "FileManager", "SearchPage", "CleanType", "PosterCard", "AIPrompt", "WordWall"],
    prechorus: ["AIPrompt", "KineticType", "CleanType", "PosterCard"],
    chorus: ["PosterCard", "Messages", "AIPrompt", "ExtrudeStack", "KineticType", "FileManager", "WordWall", "SearchPage", "PlayerLyrics", "CleanType"],
    bridge: ["KineticType", "CleanType", "WordWall", "AIPrompt", "PosterCard"],
    interlude: ["Interlude", "CleanType"],
    outro: ["KineticType", "PlayerLyrics"],
  };
  const rotCursor: Partial<Record<SectionType, number>> = {};
  const heavyScenes = new Set<SceneKind>(["SearchPage", "AIPrompt", "FileManager"]);

  let prevGroupEndSec = lyrics[0]?.start ?? 0;

  // 3. Assign scenes & beat-synced 3-phase transitions
  lineGroups.forEach((grp, idx) => {
    const sec = grp[0].section;
    const textJoined = grp.map((l) => l.text).join(" ").toLowerCase();
    const startSec = grp[0].start;
    const endSec = grp[grp.length - 1].end;
    const durSec = endSec - startSec;
    const firstWordF = Math.max(
      0,
      secToFrame(startSec + song.offsetSec, fps) - LEAD_FRAMES
    );
    const lastWordF = secToFrame(endSec + song.offsetSec, fps);

    const gapSec = startSec - prevGroupEndSec;
    if (idx > 0 && gapSec >= 2.5 && moments.length > 0) {
      const prevM = moments[moments.length - 1];
      const gapTargetF = secToFrame(prevGroupEndSec + song.offsetSec, fps);
      const kInter = chooseTransitionD4(gapTargetF, beats, prevM.scene, "Interlude", recentTransitions, transUsage, false);
      recordTrans(kInter);
      const trInter = buildTransitionIn(
        kInter,
        gapTargetF,
        prevM.startFrame + 30,
        beats,
        fps,
        nextDir(kInter)
      );
      prevM.endFrame = trInter.startFrame + trInter.durationFrames;
      moments.push({
        id: `m-interlude-${idx}`,
        scene: "Interlude",
        tone: "dark",
        section: "interlude",
        lines: [],
        chunks: [],
        teaserText: grp[0].text,
        startFrame: trInter.startFrame,
        endFrame: firstWordF,
        transitionIn: trInter,
      });
      prevScene = "Interlude";
      updateToneRun("dark");
    }

    const wordCount = grp.map((l) => l.text).join(" ").trim().split(/\s+/).filter(Boolean).length;
    const isLastGroup = idx === lineGroups.length - 1;

    const candidates: SceneKind[] = [];
    if (grp[0].scene) {
      candidates.push(grp[0].scene === "Extrude3D" ? "ExtrudeStack" : grp[0].scene);
    }
    if (sec === "chorus" && idx % 3 === 2) {
      candidates.push(wordCount <= 6 && durSec <= 2.45 ? "ExtrudeStack" : "PosterCard", "KineticType");
    } else if (sec === "chorus" && idx % 3 === 0 && idx > 0) {
      candidates.push("PosterCard", wordCount <= 6 && durSec <= 2.45 ? "ExtrudeStack" : "KineticType");
    }
    for (const rule of keywords) {
      if (rule.keywords.some((kw) => textJoined.includes(kw.toLowerCase()))) {
        candidates.push(rule.scene === "Extrude3D" ? "ExtrudeStack" : rule.scene);
      }
    }
    const rot = sectionRotation[sec] ?? sectionRotation.verse;
    const rIdx = rotCursor[sec] ?? 0;
    for (let k = 0; k < rot.length; k++) {
      candidates.push(rot[(rIdx + k) % rot.length]);
    }
    rotCursor[sec] = (rIdx + 1) % rot.length;

    const fallbackPool: SceneKind[] = [
      "PosterCard",
      "Messages",
      "KineticType",
      "WordWall",
      "PlayerLyrics",
      "AIPrompt",
      "FileManager",
      "CleanType",
      "SearchPage",
    ];
    for (const fb of fallbackPool) {
      if (!candidates.includes(fb)) candidates.push(fb);
    }

    const isAllowed = (cand: SceneKind, relaxTone = false): boolean => {
      if (cand === prevScene) return false;
      if (isLastGroup && song.outro && cand === "KineticType") return false;
      if (heavyScenes.has(cand) && durSec < 1.65) return false;
      if (cand === "ExtrudeStack") {
        if (durSec > 2.45 || wordCount > 6 || startSec - lastExtrudeSec < 8.0) {
          return false;
        }
      }
      if (cand === "SearchPage" && searchCount >= 2) return false;
      if (countInLast20s(cand, firstWordF) >= 2) return false;
      if (!relaxTone) {
        const t = getSceneTone(cand);
        if (t !== "mid" && t === lastTone && sameToneRun >= 2) return false;
      }
      return true;
    };

    const chosenScene =
      candidates.find((c) => isAllowed(c, false)) ??
      candidates.find((c) => isAllowed(c, true)) ??
      (prevScene === "CleanType" ? "Messages" : "CleanType");

    const tone = getSceneTone(chosenScene);
    if (chosenScene === "ExtrudeStack") lastExtrudeSec = startSec;
    if (chosenScene === "SearchPage") searchCount++;
    updateToneRun(tone);

    let transitionIn: Moment["transitionIn"] = null;
    if (moments.length > 0) {
      const prevM = moments[moments.length - 1];
      const isChorusOneEntry = idx === 0 && sec === "chorus";
      const trKind = chooseTransitionD4(
        firstWordF,
        beats,
        prevM.scene,
        chosenScene,
        recentTransitions,
        transUsage,
        isChorusOneEntry
      );
      recordTrans(trKind);
      const spec = TRANSITION_SPECS[trKind];
      const preImpact = spec.anticFrames + spec.actionFrames;

      // D1 & D4: impactFrame snapped to beat (downbeat for Chorus 1 entry), clamped to P2 max on prevM
      const prevMaxDur =
        prevM.scene === "PlayerNowPlaying" || prevM.scene === "ExtrudeStack"
          ? Math.round(3.0 * fps)
          : prevM.scene === "Interlude"
          ? Math.round(6.0 * fps)
          : Math.round(4.0 * fps);

      let tr = buildTransitionIn(
        trKind,
        firstWordF,
        prevM.startFrame + 24,
        beats,
        fps,
        nextDir(trKind),
        isChorusOneEntry
      );

      // Ensure prevM never exceeds P2 hard cap
      if (tr.startFrame + tr.durationFrames - prevM.startFrame > prevMaxDur) {
        const clampedStart = Math.max(
          prevM.startFrame + 24,
          prevM.startFrame + prevMaxDur - tr.durationFrames
        );
        tr = {
          ...tr,
          startFrame: clampedStart,
          impactFrame: clampedStart + preImpact,
        };
      }

      transitionIn = tr;
      prevM.endFrame = tr.startFrame + tr.durationFrames;
    }

    const keyWord = pickKeyWord(
      grp.map((l) => l.text).join(" "),
      grp[0].keyWord
    );

    const needsColorway =
      chosenScene === "PosterCard" ||
      chosenScene === "ExtrudeStack" ||
      chosenScene === "KineticType";

    const origLineIdx = lyrics.findIndex((l) => grp[0].id.startsWith(l.id));
    const contextLines =
      chosenScene === "PlayerLyrics" && origLineIdx >= 0
        ? lyrics.slice(Math.max(0, origLineIdx - 1), Math.min(lyrics.length, origLineIdx + 4))
        : undefined;

    const mStart = transitionIn ? transitionIn.startFrame : firstWordF;
    const maxSelfDur =
      chosenScene === "ExtrudeStack" ? Math.round(3.0 * fps) : Math.round(4.0 * fps);
    const mEnd = Math.min(mStart + maxSelfDur, Math.max(mStart + 36, lastWordF + 14));

    moments.push({
      id: `m-${idx + 1}`,
      scene: chosenScene,
      tone,
      section: sec,
      lines: grp,
      chunks: buildChunks(grp, chosenScene),
      startFrame: mStart,
      endFrame: mEnd,
      keyWord,
      colorway: needsColorway ? nextColorway() : undefined,
      contextLines,
      transitionIn,
    });
    prevScene = chosenScene;
    prevGroupEndSec = endSec;
  });

  // 4. P6 Closing: KineticType -> LogoSting
  if (song.outro && moments.length > 0) {
    const outroStart = totalFrames - 56;
    const prevM = moments[moments.length - 1];
    const remainingFrames = outroStart - prevM.startFrame;

    if (remainingFrames > Math.round(3.4 * fps) || prevM.scene !== "KineticType") {
      const targetGuess = outroStart - Math.round(3.0 * fps);
      const kKind = chooseTransitionD4(targetGuess, beats, prevM.scene, "KineticType", recentTransitions, transUsage, false);
      recordTrans(kKind);
      const specK = TRANSITION_SPECS[kKind];
      const prevMax =
        prevM.scene === "ExtrudeStack" ? Math.round(3.0 * fps) : Math.round(4.0 * fps);

      const targetImpact = Math.min(
        prevM.startFrame + prevMax - specK.impactFrames,
        outroStart - Math.round(3.0 * fps)
      );
      let trK = buildTransitionIn(kKind, targetImpact, prevM.startFrame + 36, beats, fps, nextDir(kKind));
      if (trK.startFrame + trK.durationFrames - prevM.startFrame > prevMax) {
        const clampedStart = Math.max(prevM.startFrame + 24, prevM.startFrame + prevMax - trK.durationFrames);
        trK = {
          ...trK,
          startFrame: clampedStart,
          impactFrame: clampedStart + specK.anticFrames + specK.actionFrames,
        };
      }
      prevM.endFrame = trK.startFrame + trK.durationFrames;

      // Closing KineticType displays song title + artist during instrumental outro (no duplicate sung lyric)
      const outroCreditText = `${song.trackTitle ?? song.title} ${song.trackArtist ?? song.artist}`;
      const synLine = makeSyntheticLine(
        "outro-kinetic",
        outroCreditText,
        "outro",
        (trK.impactFrame + 4) / fps - song.offsetSec,
        (outroStart - 8) / fps - song.offsetSec
      );
      moments.push({
        id: "m-outro-kinetic",
        scene: "KineticType",
        tone: "mid",
        section: "outro",
        lines: [synLine],
        chunks: buildChunks([synLine], "KineticType"),
        keyWord: (song.trackTitle ?? song.title).split(" ").pop() ?? "YOU",
        colorway: nextColorway(),
        startFrame: trK.startFrame,
        endFrame: outroStart + 16,
        transitionIn: trK,
      });
      prevScene = "KineticType";
    }

    const finalPrev = moments[moments.length - 1];
    const outroKind = chooseTransitionD4(outroStart + 8, beats, finalPrev.scene, "LogoSting", recentTransitions, transUsage, false);
    recordTrans(outroKind);
    const trOutro = buildTransitionIn(outroKind, outroStart + 8, finalPrev.startFrame + 40, beats, fps, "out");
    finalPrev.endFrame = Math.min(
      finalPrev.startFrame + Math.round(4.0 * fps),
      trOutro.startFrame + trOutro.durationFrames
    );

    moments.push({
      id: "m-outro-logo",
      scene: "LogoSting",
      tone: "light",
      section: "outro",
      lines: [],
      chunks: [],
      startFrame: trOutro.startFrame,
      endFrame: totalFrames,
      transitionIn: trOutro,
    });
  } else if (moments.length > 0) {
    moments[moments.length - 1].endFrame = totalFrames;
  }

  return moments;
}
