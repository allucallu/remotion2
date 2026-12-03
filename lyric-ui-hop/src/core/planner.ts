import { buildChunks } from "./chunker";
import { LEAD_FRAMES } from "./constants";
import { pickKeyWord } from "./stopwords";
import { secToFrame, snapToBeatFrame } from "./timing";
import type {
  BeatsData,
  KeywordRule,
  LyricLine,
  Moment,
  SceneKind,
  SectionType,
  SongMeta,
  ToneKind,
  TransitionKind,
} from "./types";

export function getSceneTone(scene: SceneKind): ToneKind {
  switch (scene) {
    case "PlayerNowPlaying":
    case "PlayerLyrics":
    case "Messages":
    case "WordWall":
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

const TRANSITION_DURATIONS: Record<TransitionKind, number> = {
  diveZoom: 18,
  whiteFlash: 12,
  windowPop: 16,
  slideShove: 16,
  buttonFlood: 15,
  sliceGlitch: 12,
  blurCross: 14,
  pixelStretch: 12,
};

function chooseTransition(
  fromScene: SceneKind,
  toScene: SceneKind,
  fromTone: ToneKind,
  toTone: ToneKind,
  prevTrans: TransitionKind | null
): { kind: TransitionKind; durationFrames: number } {
  let list: TransitionKind[] = ["slideShove", "blurCross", "sliceGlitch"];

  if (fromScene === "LogoSting" || toScene === "LogoSting") {
    list = ["whiteFlash", "sliceGlitch"];
  } else if (fromScene === "PlayerNowPlaying" && toScene === "PlayerLyrics") {
    list = ["blurCross", "diveZoom"];
  } else if (fromScene === "AIPrompt") {
    list = ["buttonFlood", "whiteFlash"];
  } else if (fromScene === "FileManager") {
    list = ["diveZoom", "sliceGlitch"];
  } else if (toScene === "SearchPage") {
    list = ["windowPop", "whiteFlash"];
  } else if (toScene === "PosterCard" || toScene === "Extrude3D") {
    list = ["sliceGlitch", "diveZoom", "whiteFlash"];
  } else if (fromTone === "dark" && toTone === "light") {
    list = ["whiteFlash", "diveZoom"];
  } else if (fromTone === "light" && toTone === "dark") {
    list = ["sliceGlitch", "diveZoom", "pixelStretch"];
  } else if (fromTone === "light" && toTone === "light") {
    list = ["windowPop", "buttonFlood", "slideShove"];
  } else if (fromTone === "dark" && toTone === "dark") {
    list = ["slideShove", "blurCross", "sliceGlitch"];
  }

  const chosen = list.find((k) => k !== prevTrans) ?? list[0];
  return { kind: chosen, durationFrames: TRANSITION_DURATIONS[chosen] };
}

/**
 * PRD Section 11: Plans fast-paced UI Hop Moments (1.5-4s each), enforces tone alternation,
 * no consecutive duplicate scenes or transitions, and beat-snapped transition scheduling.
 */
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
  let lastTrans: TransitionKind | null = null;
  let lastExtrudeSec = -99;
  let searchCount = 0;
  let sameToneRun = 0;
  let lastTone: ToneKind | null = null;

  const firstVocalFrame =
    lyrics.length > 0
      ? Math.max(0, secToFrame(lyrics[0].start + song.offsetSec, fps) - LEAD_FRAMES)
      : 90;

  // 1. Intro LogoSting (28 frames) + PlayerNowPlaying (until first vocal)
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
    lastTone = "light";
    sameToneRun = 1;

    moments.push({
      id: "m-intro-player",
      scene: "PlayerNowPlaying",
      tone: "dark",
      section: "intro",
      lines: [],
      chunks: [],
      startFrame: 20,
      endFrame: firstVocalFrame,
      transitionIn: { kind: "whiteFlash", startFrame: 20, durationFrames: 8 },
    });
    prevScene = "PlayerNowPlaying";
    lastTrans = "whiteFlash";
    lastTone = "dark";
    sameToneRun = 1;
  }

  // 2. Group short lines (<1.4s) with next line if same section
  const lineGroups: LyricLine[][] = [];
  for (let i = 0; i < lyrics.length; i++) {
    const cur = lyrics[i];
    const dur = cur.end - cur.start;
    if (
      dur < 1.45 &&
      i + 1 < lyrics.length &&
      lyrics[i + 1].section === cur.section
    ) {
      lineGroups.push([cur, lyrics[i + 1]]);
      i++;
    } else {
      lineGroups.push([cur]);
    }
  }

  const sectionRotation: Record<SectionType, SceneKind[]> = {
    intro: ["PlayerNowPlaying", "PlayerLyrics"],
    verse: ["PlayerLyrics", "Messages", "FileManager", "CleanType", "SearchPage"],
    prechorus: ["AIPrompt", "CleanType"],
    chorus: ["PosterCard", "Messages", "AIPrompt", "Extrude3D", "FileManager", "WordWall", "SearchPage", "CleanType"],
    bridge: ["CleanType", "WordWall", "AIPrompt"],
    interlude: ["CleanType"],
    outro: ["PlayerLyrics"],
  };
  const rotCursor: Partial<Record<SectionType, number>> = {};

  const heavyScenes = new Set<SceneKind>(["SearchPage", "AIPrompt", "FileManager"]);

  // 3. Assign scene per group obeying all PRD 11.2 constraints
  lineGroups.forEach((grp, idx) => {
    const sec = grp[0].section;
    const textJoined = grp.map((l) => l.text).join(" ").toLowerCase();
    const startSec = grp[0].start;
    const endSec = grp[grp.length - 1].end;
    const durSec = endSec - startSec;

    // Candidate list: explicit -> chorus climax typographic priority -> keyword match -> section rotation
    const candidates: SceneKind[] = [];
    if (grp[0].scene) candidates.push(grp[0].scene);
    if (sec === "chorus" && idx % 3 === 2) {
      candidates.push("Extrude3D", "PosterCard");
    } else if (sec === "chorus" && idx % 3 === 0 && idx > 0) {
      candidates.push("PosterCard", "Extrude3D");
    }
    for (const rule of keywords) {
      if (rule.keywords.some((kw) => textJoined.includes(kw.toLowerCase()))) {
        candidates.push(rule.scene);
      }
    }
    const rot = sectionRotation[sec] ?? sectionRotation.verse;
    const rIdx = rotCursor[sec] ?? 0;
    for (let k = 0; k < rot.length; k++) {
      candidates.push(rot[(rIdx + k) % rot.length]);
    }
    rotCursor[sec] = (rIdx + 1) % rot.length;

    const isAllowed = (cand: SceneKind): boolean => {
      if (cand === prevScene) return false;
      if (heavyScenes.has(cand) && durSec < 1.8) return false;
      if (cand === "Extrude3D" && startSec - lastExtrudeSec < 8.0) return false;
      if (cand === "SearchPage" && searchCount >= 2) return false;
      const t = getSceneTone(cand);
      if (t !== "mid" && t === lastTone && sameToneRun >= 2) return false;
      return true;
    };

    const chosenScene = candidates.find(isAllowed) ?? (prevScene === "CleanType" ? "Messages" : "CleanType");
    const tone = getSceneTone(chosenScene);

    if (chosenScene === "Extrude3D") lastExtrudeSec = startSec;
    if (chosenScene === "SearchPage") searchCount++;
    if (tone === "mid") {
      sameToneRun = 0;
      lastTone = "mid";
    } else if (tone === lastTone) {
      sameToneRun++;
    } else {
      sameToneRun = 1;
      lastTone = tone;
    }

    const firstWordF = Math.max(
      0,
      secToFrame(startSec + song.offsetSec, fps) - LEAD_FRAMES
    );
    const lastWordF = secToFrame(endSec + song.offsetSec, fps);

    let transitionIn: Moment["transitionIn"] = null;
    if (moments.length > 0) {
      const prevM = moments[moments.length - 1];
      const tr = chooseTransition(prevM.scene, chosenScene, prevM.tone, tone, lastTrans);
      lastTrans = tr.kind;

      const latestStart = Math.max(prevM.startFrame + 6, firstWordF - tr.durationFrames - 2);
      const snapped = snapToBeatFrame(latestStart, beats.beats, fps, 3);
      const tStart = Math.min(snapped, latestStart);

      transitionIn = {
        kind: tr.kind,
        startFrame: tStart,
        durationFrames: tr.durationFrames,
      };
      prevM.endFrame = tStart + tr.durationFrames;
    }

    const keyWord = pickKeyWord(
      grp.map((l) => l.text).join(" "),
      grp[0].keyWord
    );

    moments.push({
      id: `m-${idx + 1}`,
      scene: chosenScene,
      tone,
      section: sec,
      lines: grp,
      chunks: buildChunks(grp, chosenScene),
      startFrame: transitionIn ? transitionIn.startFrame : firstWordF,
      endFrame: lastWordF + 16,
      keyWord,
      transitionIn,
    });
    prevScene = chosenScene;
  });

  // 4. Outro LogoSting (54 frames, includes 12 black trailing frames)
  if (song.outro && moments.length > 0) {
    const outroStart = Math.max(
      moments[moments.length - 1].startFrame + 36,
      totalFrames - 56
    );
    const prevM = moments[moments.length - 1];
    const tDur = 10;
    prevM.endFrame = outroStart + tDur;

    moments.push({
      id: "m-outro-logo",
      scene: "LogoSting",
      tone: "light",
      section: "outro",
      lines: [],
      chunks: [],
      startFrame: outroStart,
      endFrame: totalFrames,
      transitionIn: {
        kind: "whiteFlash",
        startFrame: outroStart,
        durationFrames: tDur,
      },
    });
  } else if (moments.length > 0) {
    moments[moments.length - 1].endFrame = totalFrames;
  }

  return moments;
}
