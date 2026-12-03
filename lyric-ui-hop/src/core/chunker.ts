import { resolveWords } from "./timing";
import type { Chunk, LyricLine, LyricWord, SceneKind } from "./types";

/**
 * PRD 10.4: Scene-aware lyric chunker.
 */
export function buildChunks(lines: LyricLine[], scene: SceneKind): Chunk[] {
  const allWords: LyricWord[] = lines.flatMap((l) => resolveWords(l));
  if (allWords.length === 0) return [];

  if (scene === "FileManager") {
    // 1 word = 1 folder (max 5); remaining words merged into last folder
    const maxFolders = 5;
    if (allWords.length <= maxFolders) {
      return allWords.map((w) => ({
        text: w.text.replace(/[.,!?]+$/, ""),
        start: w.start,
        end: w.end,
        role: "normal",
        words: [w],
      }));
    }
    const out: Chunk[] = [];
    for (let i = 0; i < maxFolders - 1; i++) {
      const w = allWords[i];
      out.push({
        text: w.text.replace(/[.,!?]+$/, ""),
        start: w.start,
        end: w.end,
        role: "normal",
        words: [w],
      });
    }
    const tail = allWords.slice(maxFolders - 1);
    out.push({
      text: tail.map((w) => w.text).join(" "),
      start: tail[0].start,
      end: tail[tail.length - 1].end,
      role: "normal",
      words: tail,
    });
    return out;
  }

  if (scene === "Messages" || scene === "WordWall") {
    // Group into 1-3 word bubbles, breaking on punctuation or gap >= 0.18s or long words
    const chunks: Chunk[] = [];
    let buf: LyricWord[] = [];
    const flush = () => {
      if (buf.length === 0) return;
      const isReply = lines.some((l) => l.reply) || chunks.length % 3 === 1;
      chunks.push({
        text: buf.map((w) => w.text).join(" "),
        start: buf[0].start,
        end: buf[buf.length - 1].end,
        role: scene === "Messages" && isReply ? "reply" : "normal",
        words: buf,
      });
      buf = [];
    };

    for (let i = 0; i < allWords.length; i++) {
      const w = allWords[i];
      const prev = buf[buf.length - 1];
      const gap = prev ? w.start - prev.end : 0;
      const prevPunct = prev ? /[,;:.!?]$/.test(prev.text) : false;

      if (
        buf.length >= 3 ||
        (buf.length >= 2 && w.text.length > 7) ||
        (buf.length > 0 && (gap >= 0.18 || prevPunct))
      ) {
        flush();
      }
      buf.push(w);
    }
    flush();
    return chunks;
  }

  // Default (AIPrompt, SearchPage, PosterCard, Extrude3D, CleanType, PlayerLyrics): 1 chunk per line
  return lines.map((l) => {
    const ws = resolveWords(l);
    return {
      text: l.text,
      start: l.start,
      end: l.end,
      role: "normal",
      words: ws,
    };
  });
}

