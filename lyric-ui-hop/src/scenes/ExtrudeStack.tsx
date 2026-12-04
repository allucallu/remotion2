import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, random, useCurrentFrame } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { E } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { COLORWAYS } from "../core/theme";
import type { Moment, SongMeta } from "../core/types";
import { PosterCard } from "./PosterCard";

interface ExtrudeStackProps {
  moment: Moment;
  song: SongMeta;
}

const LAYERS = 16;
const SPARKLE_COUNT = 14;

/**
 * Splits a short lyric (<=6 words) into 2-4 balanced uppercase rows of 1-2 words.
 */
function buildStackRows(words: string[]): string[] {
  const clean = words.map((w) => w.replace(/[,.;:!?]+$/, "").toUpperCase()).filter(Boolean);
  if (clean.length <= 2) return clean;
  if (clean.length === 3) return [clean[0], clean[1], clean[2]];
  if (clean.length === 4) {
    return [clean[0], `${clean[1]} ${clean[2]}`, clean[3]];
  }
  if (clean.length === 5) {
    return [`${clean[0]} ${clean[1]}`, `${clean[2]} ${clean[3]}`, clean[4]];
  }
  // 6 words -> 3 rows of 2 words
  return [
    `${clean[0]} ${clean[1]}`,
    `${clean[2]} ${clean[3]}`,
    `${clean[4]} ${clean[5]}`,
  ];
}

/**
 * PRD-REV2 Part B.7: Replaces Extrude3D — entire lyric becomes a vertical 3D extruded Anton stack
 * (1-2 words/row, fit <= 0.9*W, min 120px, keyword row 1.25x, -0.08em tight gap).
 * Includes smooth camera orbit, 14 deterministic sparkles, light sweep every 24f, and floor shadow.
 * Automatically falls back to PosterCard if lyric has > 6 words.
 */
export const ExtrudeStack: React.FC<ExtrudeStackProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const stage = useStage();

  const rawWords = moment.lines
    .map((l) => l.text)
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  // PRD-REV2 B.7: fallback to PosterCard for lyrics > 6 words
  if (rawWords.length > 6) {
    return <PosterCard moment={moment} song={song} />;
  }

  const spec = HIERARCHY.ExtrudeStack;
  const minLyricPx = scaledPx(spec.lyric, stage.W);
  const metaPx = scaledPx(spec.meta[0], stage.W);
  const cw = COLORWAYS[moment.colorway ?? "A"];

  const rows = buildStackRows(rawWords.length > 0 ? rawWords : ["IT'S", "ALWAYS", "YOU"]);
  const kwUpper = (moment.keyWord ?? rawWords[rawWords.length - 1] ?? "ALWAYS")
    .replace(/[^a-zA-Z0-9']/g, "")
    .toUpperCase();

  let keyRowIdx = rows.findIndex((r) => r.includes(kwUpper));
  if (keyRowIdx < 0) keyRowIdx = rows.length - 1;

  // Smooth camera orbit (PRD-REV2 B.7)
  const slideX = interpolate(localFrame, [0, 10], [stage.W * 0.25, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.back,
  });
  const ry = Math.sin(localFrame * 0.055) * 9;
  const rx = -4 + Math.cos(localFrame * 0.04) * 2.5;
  const orbitZoom = interpolate(localFrame, [0, 90], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  // Diagonal light sweep every 24 frames
  const sweepCycle = (localFrame % 24) / 24;
  const sweepPos = interpolate(sweepCycle, [0, 1], [-40, 140]);

  const maxRowW = stage.W * 0.88;

  return (
    <AbsoluteFill style={{ backgroundColor: cw.bg, fontFamily: FONTS.ui }}>
      {/* 14 deterministic sparkle particles */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {Array.from({ length: SPARKLE_COUNT }, (_, i) => {
          const sx = stage.safe.x + random(`${moment.id}-sp-x-${i}`) * stage.safe.w;
          const sy = stage.safe.y + 40 + random(`${moment.id}-sp-y-${i}`) * (stage.safe.h - 120);
          const phase = random(`${moment.id}-sp-p-${i}`) * Math.PI * 2;
          const size = 10 + random(`${moment.id}-sp-s-${i}`) * 16;
          const twinkle = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(localFrame * 0.22 + phase), 2);
          const driftY = Math.sin(localFrame * 0.06 + phase) * 14;
          return (
            <svg
              key={i}
              width={size}
              height={size}
              viewBox="0 0 24 24"
              style={{
                position: "absolute",
                left: sx,
                top: sy + driftY,
                opacity: twinkle,
              }}
            >
              <path
                d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z"
                fill={cw.sparkleColor}
              />
            </svg>
          );
        })}
      </AbsoluteFill>

      <SceneCamera rx={rx} ry={ry} zoom={orbitZoom} tx={slideX}>
        <div
          style={{
            position: "absolute",
            left: Math.round(stage.W * 0.05),
            top: stage.safe.y,
            width: Math.round(stage.W * 0.9),
            height: stage.safe.h,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Subtle top mono tag (<= 30px) */}
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: metaPx,
              fontWeight: 700,
              letterSpacing: "0.2em",
              color: cw.id === "B" ? "rgba(20, 21, 24, 0.55)" : "rgba(255, 255, 255, 0.65)",
              marginBottom: 42,
              textTransform: "uppercase",
            }}
          >
            {song.artist} · {moment.section}
          </div>

          {/* 3D Extruded Full-Lyric Stack */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {rows.map((rowText, rIdx) => {
              const isKey = rIdx === keyRowIdx;
              const charEst = Math.max(2.8, rowText.length * 0.46);
              const fitted = Math.floor(maxRowW / charEst);
              const baseSz = Math.max(minLyricPx, Math.min(230, fitted));
              const fontSize = isKey
                ? Math.min(Math.round(baseSz * 1.25), Math.floor(maxRowW / Math.max(2.6, rowText.length * 0.45)))
                : baseSz;
              const finalSize = Math.max(minLyricPx, fontSize);

              return (
                <div
                  key={rIdx}
                  style={{
                    position: "relative",
                    display: "inline-block",
                    marginTop: rIdx === 0 ? 0 : Math.round(-finalSize * 0.04),
                    zIndex: rows.length - rIdx,
                  }}
                >
                  {/* Back-to-front 3D extrusion layers */}
                  {Array.from({ length: LAYERS }, (_, idx) => {
                    const depth = LAYERS - idx;
                    const col = interpolateColors(
                      depth / LAYERS,
                      [0, 1],
                      [cw.extrudeSideLight, cw.extrudeSideDark]
                    );
                    return (
                      <div
                        key={depth}
                        style={{
                          position: "absolute",
                          left: 0,
                          top: 0,
                          fontFamily: FONTS.poster,
                          fontSize: finalSize,
                          lineHeight: 0.96,
                          letterSpacing: "-0.015em",
                          color: col,
                          transform: `translate(${(-1.35 * depth).toFixed(1)}px, ${(1.35 * depth).toFixed(1)}px)`,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {rowText}
                      </div>
                    );
                  })}

                  {/* Front face with periodic light sweep */}
                  <div
                    style={{
                      position: "relative",
                      fontFamily: FONTS.poster,
                      fontSize: finalSize,
                      lineHeight: 0.96,
                      letterSpacing: "-0.015em",
                      color: cw.extrudeFront,
                      WebkitTextStroke: `2px ${cw.extrudeStroke}`,
                      whiteSpace: "nowrap",
                      backgroundImage: `linear-gradient(115deg, ${cw.extrudeFront} 0%, ${cw.extrudeFront} ${sweepPos - 14}%, #ffffff ${sweepPos}%, ${cw.extrudeFront} ${sweepPos + 14}%, ${cw.extrudeFront} 100%)`,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    {rowText}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Grounded 3D floor shadow ellipse (ensures depth + >=60% safe occupancy) */}
          <div
            style={{
              marginTop: 72,
              width: Math.round(stage.safe.w * 0.78),
              height: 44,
              borderRadius: "50%",
              background:
                cw.id === "B"
                  ? "radial-gradient(ellipse at center, rgba(20,21,24,0.34) 0%, rgba(20,21,24,0) 72%)"
                  : "radial-gradient(ellipse at center, rgba(8,12,24,0.52) 0%, rgba(8,12,24,0) 72%)",
              transform: `scaleX(${(1 + Math.sin(localFrame * 0.055) * 0.05).toFixed(3)})`,
            }}
          />
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};
