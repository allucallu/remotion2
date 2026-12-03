import { measureText } from "@remotion/layout-utils";
import {
  CONTENT_BOX,
  FONT_SIZES,
  PAPER_RECT,
  RULE_SPACING,
} from "./constants";
import { FONT_FAMILIES } from "./fonts";
import { seededRange } from "./rng";
import type { LineStyle, LyricLine, LyricWord, SectionType } from "./types";

export interface WordLayout {
  text: string;
  x: number;         // paper-local x
  baselineY: number; // paper-local baseline y
  w: number;
  h: number;
  start: number;
  end: number;
  emphasis: boolean;
  rowIndex: number;
  lineId: string;
  wordIndex: number;
  jitterY: number;
}

export interface LineLayout {
  line: LyricLine;
  style: LineStyle;
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  rotationDeg: number;
  words: WordLayout[];
  bbox: { x: number; y: number; w: number; h: number };
}

export interface PageLayout {
  lines: LineLayout[];
  ruleSpacing: number;
  firstRuleY: number;
  allWords: WordLayout[];
}

export function resolveLineWords(line: LyricLine): LyricWord[] {
  if (line.words && line.words.length > 0) {
    return line.words;
  }
  const tokens = line.text.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const totalChars = tokens.reduce((acc, t) => acc + Math.max(1, t.length), 0);
  const span = Math.max(0.2, line.end - line.start - 0.08);
  let cursor = line.start;
  return tokens.map((tok, i) => {
    const dur = span * (Math.max(1, tok.length) / totalChars);
    const start = cursor;
    const end = i === tokens.length - 1 ? Math.max(start + 0.08, line.end) : start + dur;
    cursor = end;
    return { text: tok, start, end };
  });
}

function getStyleFont(style: LineStyle, section: SectionType): {
  baseSize: number;
  fontFamily: string;
  fontWeight: number;
} {
  const normalSize = section === "chorus" ? FONT_SIZES.chorus : FONT_SIZES.verse;
  switch (style) {
    case "emphasis":
      return {
        baseSize: Math.round(normalSize * FONT_SIZES.emphasisMul),
        fontFamily: FONT_FAMILIES.main,
        fontWeight: 700,
      };
    case "whisper":
      return {
        baseSize: Math.round(normalSize * FONT_SIZES.whisperMul),
        fontFamily: FONT_FAMILIES.whisper,
        fontWeight: 400,
      };
    case "shout":
      return {
        baseSize: Math.round(normalSize * 1.28),
        fontFamily: FONT_FAMILIES.shout,
        fontWeight: 400,
      };
    case "echo":
    case "normal":
    default:
      return {
        baseSize: normalSize,
        fontFamily: FONT_FAMILIES.main,
        fontWeight: 600,
      };
  }
}

function safeMeasureWidth(
  text: string,
  fontFamily: string,
  fontSize: number,
  fontWeight: number
): number {
  try {
    const m = measureText({
      text,
      fontFamily,
      fontSize,
      fontWeight: String(fontWeight),
    });
    if (m.width > 0) return m.width;
  } catch {
    // Fallback heuristic if measureText runs outside DOM context
  }
  return text.length * fontSize * 0.44;
}

/**
 * Computes deterministic word-level page layout once (PRD 9.1).
 * All coordinates are paper-local, strictly inside CONTENT_BOX.
 */
export function computePageLayout(
  lines: LyricLine[],
  section: SectionType,
  resolveStyle: (line: LyricLine, idx: number) => LineStyle = (l) => l.style ?? "normal"
): PageLayout {
  const ruleSpacing = section === "chorus" ? RULE_SPACING.chorus : RULE_SPACING.verse;
  const firstRuleY = 148;

  // Paper-local safe horizontal bounds inside CONTENT_BOX (screen x:80..960 -> paper x:20..900)
  // Keep right of the red margin line (x=110) with comfortable padding
  const leftBase = 132;
  const rightLimit = CONTENT_BOX.x + CONTENT_BOX.w - PAPER_RECT.x - 24; // 876
  const maxBoxWidth = rightLimit - leftBase; // 744px

  // Vertical safe bottom inside paper (screen y:1400 -> paper y:1230)
  const bottomLimit = CONTENT_BOX.y + CONTENT_BOX.h - PAPER_RECT.y - 30; // 1200

  let scaleFactor = 1.0;

  const tryLayout = (scale: number): PageLayout & { maxY: number } => {
    const outLines: LineLayout[] = [];
    const allWords: WordLayout[] = [];
    let currentRow = 1; // Start on row 1 (y = 148 + ruleSpacing = 248..264 in paper -> screen y ~ 418, well inside CONTENT_BOX y>=240)

    lines.forEach((line, lineIdx) => {
      const style = resolveStyle(line, lineIdx);
      const spec = getStyleFont(style, section);
      const fontSize = Math.max(FONT_SIZES.minFontSize, Math.round(spec.baseSize * scale));
      const spaceW = safeMeasureWidth(" ", spec.fontFamily, fontSize, spec.fontWeight) || fontSize * 0.26;
      const lineIndent = seededRange(`${line.id}-indent`, -12, 18);
      const rotationDeg =
        style === "shout" ? -3.2 : seededRange(`${line.id}-rot`, -0.55, 0.55);

      const words = resolveLineWords(line);
      const wordLayouts: WordLayout[] = [];
      let cursorX = leftBase + Math.max(0, lineIndent);
      const rowStartX = cursorX;

      words.forEach((w, wIdx) => {
        const wWidth = safeMeasureWidth(w.text, spec.fontFamily, fontSize, spec.fontWeight);
        if (cursorX > rowStartX && cursorX + wWidth > rightLimit) {
          currentRow += 1;
          cursorX = leftBase + seededRange(`${line.id}-wrap-${wIdx}`, 0, 14);
        }

        // Sit baseline right on the ruled line (±2px calibration)
        const baselineY = firstRuleY + currentRow * ruleSpacing - 4;
        const jitterY = seededRange(`${line.id}-wy-${wIdx}`, -2, 2);

        const wl: WordLayout = {
          text: w.text,
          x: cursorX,
          baselineY,
          w: wWidth,
          h: fontSize,
          start: w.start,
          end: w.end,
          emphasis: Boolean(w.emphasis) || style === "emphasis",
          rowIndex: currentRow,
          lineId: line.id,
          wordIndex: wIdx,
          jitterY,
        };

        wordLayouts.push(wl);
        allWords.push(wl);
        cursorX += wWidth + spaceW;
      });

      const minX = Math.min(...wordLayouts.map((w) => w.x), leftBase);
      const maxX = Math.max(...wordLayouts.map((w) => w.x + w.w), leftBase + 100);
      const minY = Math.min(...wordLayouts.map((w) => w.baselineY - w.h), firstRuleY);
      const maxY = Math.max(...wordLayouts.map((w) => w.baselineY + 12), firstRuleY + ruleSpacing);

      outLines.push({
        line,
        style,
        fontSize,
        fontFamily: spec.fontFamily,
        fontWeight: spec.fontWeight,
        rotationDeg,
        words: wordLayouts,
        bbox: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
      });

      // Advance to next ruled line for next lyric line
      currentRow += 1;
    });

    const maxY = allWords.length > 0 ? Math.max(...allWords.map((w) => w.baselineY)) : firstRuleY;
    return { lines: outLines, ruleSpacing, firstRuleY, allWords, maxY };
  };

  let result = tryLayout(scaleFactor);
  while (result.maxY > bottomLimit && scaleFactor > 0.72) {
    scaleFactor -= 0.08;
    result = tryLayout(scaleFactor);
  }

  return {
    lines: result.lines,
    ruleSpacing: result.ruleSpacing,
    firstRuleY: result.firstRuleY,
    allWords: result.allWords,
  };
}
