import { LEAD_FRAMES, PAPER_RECT } from "./constants";
import { computePageLayout, type PageLayout } from "./layout";
import { seededChoice, seededRange } from "./rng";
import { secToFrame, snapToBeatFrame } from "./timing";
import type {
  BeatsData,
  DoodleKind,
  LineStyle,
  LyricLine,
  PaperTemplate,
  SectionType,
  SongMeta,
  TransitionType,
} from "./types";

export interface DecorationItem {
  id: string;
  kind: "doodle" | "washi" | "sticker";
  doodleKind?: DoodleKind;
  stickerLabel?: string;
  x: number; // paper-local x
  y: number; // paper-local y
  w: number;
  h: number;
  rotationDeg: number;
  startFrame: number;
  colorIndex: number;
}

export interface SceneTransition {
  type: TransitionType;
  startFrame: number;
  durationFrames: number;
}

export interface PlannedScene {
  id: string;
  index: number;
  section: SectionType;
  template: PaperTemplate;
  lines: LyricLine[];
  startFrame: number;
  endFrame: number;
  layout: PageLayout;
  decorations: DecorationItem[];
  transitionIn: SceneTransition | null;
  macroZoomWord?: {
    x: number; // screen-space center x
    y: number; // screen-space center y
    startFrame: number;
  };
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function overlapsAny(candidate: Box, boxes: Box[], pad = 24): boolean {
  for (const b of boxes) {
    if (
      candidate.x < b.x + b.w + pad &&
      candidate.x + candidate.w + pad > b.x &&
      candidate.y < b.y + b.h + pad &&
      candidate.y + candidate.h + pad > b.y
    ) {
      return true;
    }
  }
  return false;
}

function pickTemplate(
  section: SectionType,
  prevTemplate: PaperTemplate | null
): PaperTemplate {
  const candidates: Record<SectionType, PaperTemplate[]> = {
    intro: ["lined", "dotgrid"],
    verse: ["lined", "dotgrid", "kraft"],
    prechorus: ["dotgrid", "lined"],
    chorus: ["torn-spiral", "dotgrid", "lined"],
    bridge: ["dotgrid", "kraft"],
    interlude: ["kraft", "dotgrid"],
    outro: ["lined", "kraft", "torn-spiral"],
  };
  const list = candidates[section] ?? ["lined", "dotgrid"];
  for (const c of list) {
    if (c !== prevTemplate) return c;
  }
  return list[0];
}

function pickTransition(
  fromSec: SectionType,
  toSec: SectionType,
  prevTrans: TransitionType | null
): { type: TransitionType; durationFrames: number } {
  const map: Record<string, TransitionType[]> = {
    "intro->verse": ["pageFlip", "deskPan"],
    "verse->verse": ["deskPan", "pageFlip"],
    "verse->prechorus": ["washiSwipe", "deskPan"],
    "verse->chorus": ["tearOff", "washiSwipe"],
    "prechorus->chorus": ["tearOff", "stickyNoteSlap"],
    "chorus->chorus": ["washiSwipe", "scribbleWipe", "pageFlip"],
    "chorus->verse": ["pageFlip", "crumpleToss"],
    "any->bridge": ["inkBloom", "pageFlip"],
    "any->outro": ["pageFlip", "inkBloom"],
  };

  const key = `${fromSec}->${toSec}`;
  const list =
    map[key] ??
    (toSec === "bridge"
      ? map["any->bridge"]
      : toSec === "outro"
        ? map["any->outro"]
        : ["pageFlip", "washiSwipe", "deskPan"]);

  const chosen = list.find((t) => t !== prevTrans) ?? list[0];
  const durations: Record<TransitionType, number> = {
    pageFlip: 18,
    tearOff: 14,
    stickyNoteSlap: 14,
    crumpleToss: 16,
    washiSwipe: 12,
    deskPan: 24,
    polaroidDrop: 18,
    inkBloom: 20,
    scribbleWipe: 12,
  };
  return { type: chosen, durationFrames: durations[chosen] };
}

/**
 * PRD Section 12: Plans pages, templates, auto line styles, AABB-safe decorations,
 * beat-snapped transitions (no consecutive repeats), and macro-zoom targets.
 */
export function planScenes(
  lyrics: LyricLine[],
  beats: BeatsData,
  song: SongMeta,
  fps: number,
  totalFrames: number
): PlannedScene[] {
  if (lyrics.length === 0) return [];

  // 1. Group lyrics into page chunks (max 4 lines per page, break on section change or gap > 2.0s)
  const groups: Array<{ section: SectionType; lines: LyricLine[] }> = [];
  for (const line of lyrics) {
    const last = groups[groups.length - 1];
    const maxPerPage = line.section === "verse" || line.section === "bridge" ? 4 : 4;
    const prevLine = last?.lines[last.lines.length - 1];
    const gapSec = prevLine ? line.start - prevLine.end : 0;

    if (
      !last ||
      last.section !== line.section ||
      last.lines.length >= maxPerPage ||
      gapSec > 2.0
    ) {
      groups.push({ section: line.section, lines: [line] });
    } else {
      last.lines.push(line);
    }
  }

  const scenes: PlannedScene[] = [];
  let prevTemplate: PaperTemplate | null = null;
  let lastTrans: TransitionType | null = null;

  const doodlePool: DoodleKind[] = [
    "heart",
    "star",
    "note",
    "sparkle",
    "spiral",
    "flower",
  ];
  const stickerLabels = ["23:14", "note", "still", "always", "midnight"];

  // Candidate decorative slots near page edges (paper-local coords)
  const edgeSlots: Array<{ x: number; y: number; w: number; h: number }> = [
    { x: 750, y: 120, w: 120, h: 90 },
    { x: 760, y: 1100, w: 120, h: 100 },
    { x: 140, y: 1140, w: 130, h: 90 },
    { x: 730, y: 860, w: 110, h: 90 },
    { x: 770, y: 420, w: 100, h: 90 },
    { x: 420, y: 1180, w: 140, h: 80 },
    { x: 160, y: 80, w: 200, h: 56 },
  ];

  groups.forEach((grp, idx) => {
    const id = `scene-${idx + 1}`;
    const template = pickTemplate(grp.section, prevTemplate);
    prevTemplate = template;

    // Auto style resolver (PRD 12.4) — precomputed once so layout retries stay pure
    const seenTexts = new Set<string>();
    let emphasisCount = 0;
    const maxEmphasis = grp.section === "chorus" ? 2 : 1;

    const resolvedStyles: LineStyle[] = grp.lines.map((line, lIdx): LineStyle => {
      if (line.style) return line.style;
      const normText = line.text.trim().toLowerCase();
      if (line.text.includes("!") || line.text === line.text.toUpperCase()) {
        return "shout";
      }
      if (seenTexts.has(normText) && grp.section === "chorus") {
        return "echo";
      }
      seenTexts.add(normText);

      if (
        grp.section === "chorus" &&
        lIdx % 2 === 1 &&
        emphasisCount < maxEmphasis
      ) {
        emphasisCount++;
        return "emphasis";
      }
      return "normal";
    });

    const layout = computePageLayout(
      grp.lines,
      grp.section,
      (_line, lIdx): LineStyle => resolvedStyles[lIdx] ?? "normal"
    );

    const firstLineStartF = Math.max(
      0,
      secToFrame(grp.lines[0].start + song.offsetSec, fps) - LEAD_FRAMES
    );
    const lastLineEndF = secToFrame(
      grp.lines[grp.lines.length - 1].end + song.offsetSec,
      fps
    );

    const startFrame = idx === 0 ? 0 : firstLineStartF;
    const endFrame =
      idx === groups.length - 1 ? totalFrames : lastLineEndF + 14;

    // Transition scheduling (PRD 12.7)
    let transitionIn: SceneTransition | null = null;
    if (idx > 0) {
      const prevScene = scenes[idx - 1];
      const chosen = pickTransition(prevScene.section, grp.section, lastTrans);
      lastTrans = chosen.type;

      const prevLastEnd = secToFrame(
        prevScene.lines[prevScene.lines.length - 1].end + song.offsetSec,
        fps
      );
      const gapStart = prevLastEnd + 10;
      const snapped = snapToBeatFrame(gapStart, beats.beats, fps, 3);
      const latest = Math.max(0, firstLineStartF - chosen.durationFrames - 2);
      // Guarantee transition always finishes >= 2 frames before new page's first word (PRD 11.1 & 16.1)
      const tStart = Math.min(snapped, latest);
      const actualDur = chosen.durationFrames;

      transitionIn = {
        type: chosen.type,
        startFrame: tStart,
        durationFrames: actualDur,
      };
      // Align previous scene end & current scene start cleanly to transition bounds
      prevScene.endFrame = tStart + actualDur;
    }

    // Place AABB-safe decorations (PRD 12.6: verse 2-3, chorus 4-6)
    const targetDecoCount = grp.section === "chorus" ? 5 : 3;
    const textBoxes: Box[] = layout.lines.map((ll) => ll.bbox);
    const occupied: Box[] = [...textBoxes];
    const decorations: DecorationItem[] = [];

    for (let s = 0; s < edgeSlots.length && decorations.length < targetDecoCount; s++) {
      const slot = edgeSlots[(s + idx * 2) % edgeSlots.length];
      const jitterX = seededRange(`${id}-dx-${s}`, -16, 16);
      const jitterY = seededRange(`${id}-dy-${s}`, -14, 14);
      const cand: Box = {
        x: Math.max(40, Math.min(PAPER_RECT.w - slot.w - 30, slot.x + jitterX)),
        y: Math.max(48, Math.min(PAPER_RECT.h - slot.h - 40, slot.y + jitterY)),
        w: slot.w,
        h: slot.h,
      };

      if (overlapsAny(cand, occupied, 24)) continue;
      occupied.push(cand);

      const isWashi = decorations.length === 0;
      const isSticker = !isWashi && decorations.length === 1 && grp.section === "chorus";
      const refLine = grp.lines[Math.min(decorations.length, grp.lines.length - 1)];
      const rawTrigger =
        idx === 0 && decorations.length === 0
          ? 24 // Hook motion early during intro
          : secToFrame(refLine.start + song.offsetSec, fps) + 8;
      const startF = snapToBeatFrame(rawTrigger, beats.beats, fps, 3);

      decorations.push({
        id: `${id}-deco-${decorations.length}`,
        kind: isWashi ? "washi" : isSticker ? "sticker" : "doodle",
        doodleKind: seededChoice(`${id}-dk-${s}`, doodlePool),
        stickerLabel: seededChoice(`${id}-st-${s}`, stickerLabels),
        x: cand.x,
        y: cand.y,
        w: cand.w,
        h: cand.h,
        rotationDeg: seededRange(`${id}-dr-${s}`, -10, 10),
        startFrame: Math.max(startFrame + 4, startF),
        colorIndex: (idx + s) % 4,
      });
    }

    // Pick at most 1 macro-zoom emphasis word per chorus page (PRD 10.6)
    let macroZoomWord: PlannedScene["macroZoomWord"];
    if (grp.section === "chorus") {
      const emLine = layout.lines.find((ll) => ll.style === "emphasis");
      if (emLine && emLine.words.length > 0) {
        const targetW = emLine.words[emLine.words.length - 1];
        const wStartF = secToFrame(targetW.start + song.offsetSec, fps);
        const safeFromTrans =
          !transitionIn || wStartF > transitionIn.startFrame + transitionIn.durationFrames + 12;
        if (safeFromTrans && wStartF + 28 < endFrame) {
          macroZoomWord = {
            x: PAPER_RECT.x + targetW.x + targetW.w / 2,
            y: PAPER_RECT.y + targetW.baselineY - targetW.h * 0.35,
            startFrame: wStartF,
          };
        }
      }
    }

    scenes.push({
      id,
      index: idx,
      section: grp.section,
      template,
      lines: grp.lines,
      startFrame: transitionIn ? transitionIn.startFrame : startFrame,
      endFrame,
      layout,
      decorations,
      transitionIn,
      macroZoomWord,
    });
  });

  return scenes;
}
