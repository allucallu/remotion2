import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { LEAD_FRAMES } from "../core/constants";
import { E } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { COLORWAYS } from "../core/theme";
import { resolveWords, secToFrame } from "../core/timing";
import type { Moment, SongMeta } from "../core/types";
import { glowTextShadow } from "../fx/AmbientLayers";

interface KineticTypeProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD-REV2 Part B.10: KineticType — words fly in from alternating directions at varied sizes
 * (110-260px), deterministic rotation ±6deg, snappy overshoot spring, and whip exit.
 */
export const KineticType: React.FC<KineticTypeProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;
  const totalDur = Math.max(18, moment.endFrame - moment.startFrame);

  const spec = HIERARCHY.KineticType;
  const basePx = scaledPx(spec.lyric, stage.W);
  const accentPx = scaledPx(spec.accent ?? 210, stage.W);
  const cw = COLORWAYS[moment.colorway ?? "C"];

  const allWords = moment.lines.flatMap((l) => resolveWords(l));
  const kwUpper = (moment.keyWord ?? allWords[allWords.length - 1]?.text ?? "YOU")
    .replace(/[^a-zA-Z0-9']/g, "")
    .toUpperCase();

  // Whip exit on final 7 frames of the moment
  const exitT = interpolate(localFrame, [totalDur - 7, totalDur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.snap,
  });
  const whipX = -exitT * stage.W * 0.9;
  const whipBlur = exitT * 14;

  const idleZoom = interpolate(localFrame, [0, totalDur], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  // Group into 2-4 kinetic rows to fill 9:16 vertical rhythm cleanly (3 words/row if >=6 words)
  const maxPerRow = allWords.length >= 6 ? 3 : 2;
  const rows: typeof allWords[] = [];
  let buf: typeof allWords = [];
  for (const w of allWords) {
    const clean = w.text.replace(/[^a-zA-Z0-9']/g, "").toUpperCase();
    const isKey = clean === kwUpper;
    if (isKey && buf.length > 0 && allWords.length < 6) {
      rows.push(buf);
      rows.push([w]);
      buf = [];
    } else if (isKey && allWords.length < 6) {
      rows.push([w]);
    } else {
      buf.push(w);
      if (buf.length >= maxPerRow) {
        rows.push(buf);
        buf = [];
      }
    }
  }
  if (buf.length > 0) rows.push(buf);

  const primaryTextColor = cw.id === "B" ? "#141518" : "#ffffff";
  const accentColor = cw.extrudeFront;

  return (
    <AbsoluteFill style={{ backgroundColor: cw.bg, fontFamily: FONTS.poster }}>
      <SceneCamera zoom={idleZoom} tx={whipX}>
        <AbsoluteFill
          style={{
            filter: whipBlur > 0.3 ? `blur(${whipBlur.toFixed(1)}px)` : "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: Math.round(stage.W * 0.06),
              top: stage.safe.y,
              width: Math.round(stage.W * 0.88),
              height: stage.safe.h,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
            }}
          >
            {rows.map((rowWords, rIdx) => {
              const rowText = rowWords.map((w) => w.text.toUpperCase()).join(" ");
              const hasKey = rowWords.some(
                (w) => w.text.replace(/[^a-zA-Z0-9']/g, "").toUpperCase() === kwUpper
              );
              // Fit dramatically up to 300px (PRD-REV2 B.10: 110-300px) so kinetic words fill >=82% safe.w
              const fitted = Math.floor((stage.W * 0.86) / Math.max(2.5, rowText.length * 0.44));
              const desired = hasKey ? Math.min(300, Math.round(accentPx * 1.35)) : Math.min(240, Math.round(basePx * 1.35));
              const fontSize = Math.max(115, Math.min(300, Math.min(desired, fitted)));

              const rot = (random(`${moment.id}-krot-${rIdx}`) - 0.5) * 10; // ±5deg (within ±6deg)
              const staggerX = (rIdx % 2 === 0 ? -1 : 1) * Math.round(stage.W * 0.045);

              return (
                <div
                  key={rIdx}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    columnGap: 26,
                    transform: `translateX(${staggerX}px) rotate(${rot.toFixed(2)}deg)`,
                  }}
                >
                  {rowWords.map((w, wIdx) => {
                    const seedIdx = rIdx * 7 + wIdx;
                    const sf = secToFrame(w.start + song.offsetSec, fps) - LEAD_FRAMES;
                    // Guarantee visible by mid-scene even if timestamp slightly trails
                    const effectiveStart = Math.min(sf, moment.startFrame + seedIdx * 3);
                    const p = spring({
                      frame: Math.max(0, globalFrame - effectiveStart),
                      fps,
                      config: { damping: 10, stiffness: 220, mass: 0.7 },
                    });

                    // Enter from 4 alternating directions
                    const dir = seedIdx % 4;
                    const fromX = dir === 0 ? -240 : dir === 1 ? 240 : 0;
                    const fromY = dir === 2 ? -180 : dir === 3 ? 180 : 0;
                    const tx = fromX * (1 - p);
                    const ty = fromY * (1 - p);
                    const sc = 0.75 + 0.25 * p;

                    const isWordKey =
                      w.text.replace(/[^a-zA-Z0-9']/g, "").toUpperCase() === kwUpper;

                    return (
                      <span
                        key={wIdx}
                        style={{
                          display: "inline-block",
                          fontSize,
                          lineHeight: 0.96,
                          letterSpacing: "-0.02em",
                          color: isWordKey ? accentColor : primaryTextColor,
                          opacity: Math.min(1, p * 1.4),
                          transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${sc.toFixed(3)})`,
                          textShadow: isWordKey
                            ? glowTextShadow(cw.id === "B" ? "red" : cw.id === "C" ? "cyan" : "yellow")
                            : "0 10px 28px rgba(0,0,0,0.28)",
                        }}
                      >
                        {w.text.toUpperCase()}
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </SceneCamera>
    </AbsoluteFill>
  );
};
