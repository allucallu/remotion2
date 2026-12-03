import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { evolvePath } from "@remotion/paths";
import { SceneCamera } from "../components/SceneCamera";
import { TYPO } from "../core/constants";
import { E } from "../core/easing";
import { FONTS } from "../core/fonts";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import type { Moment } from "../core/types";

interface Extrude3DProps {
  moment: Moment;
}

const LAYERS = 18; // Solid 3D depth with fast CI render speed (PRD 20)

/**
 * PRD 8.9: Mid-tone 3D Extruded Anton climax word — 18 offset gold layers + yellow face,
 * gentle 3D sway, slides in from right with E.back, caption + evolvePath white underline below.
 */
export const Extrude3D: React.FC<Extrude3DProps> = ({ moment }) => {
  const localFrame = useCurrentFrame();
  const stage = useStage();

  const keyWord = (moment.keyWord ?? moment.lines[0]?.text.split(" ")[0] ?? "ALWAYS").toUpperCase();
  const caption = moment.lines.map((l) => l.text).join(" ");

  const fontSize = Math.min(
    TYPO.extrudeWord,
    Math.max(120, Math.floor((stage.safe.w - 70) / Math.max(3.2, keyWord.length * 0.56)))
  );

  const slideX = interpolate(localFrame, [0, 12], [stage.W * 0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.back,
  });

  const ry = Math.sin(localFrame * 0.06) * 12;
  const strokeP = interpolate(localFrame, [10, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });

  const underlineD = "M 10 18 Q 160 4, 310 18";
  const ev = evolvePath(strokeP, underlineD);

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.slateBg, fontFamily: FONTS.ui }}>
      <SceneCamera rx={-6} ry={ry} zoom={1.02} tx={slideX}>
        <div
          style={{
            position: "absolute",
            left: stage.safe.x,
            top: stage.safe.y,
            width: stage.safe.w,
            height: stage.safe.h,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 44,
          }}
        >
          {/* 3D Extruded Word Stack */}
          <div style={{ position: "relative", display: "inline-block" }}>
            {Array.from({ length: LAYERS }, (_, idx) => {
              const depth = LAYERS - idx; // render back-to-front
              const col = interpolateColors(
                depth / LAYERS,
                [0, 1],
                [THEME.extrudeSideLight, THEME.extrudeSideDark]
              );
              return (
                <div
                  key={depth}
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    fontFamily: FONTS.poster,
                    fontSize,
                    lineHeight: 0.96,
                    color: col,
                    transform: `translate(${(-1.4 * depth).toFixed(1)}px, ${(1.4 * depth).toFixed(1)}px)`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {keyWord}
                </div>
              );
            })}

            {/* Front yellow face */}
            <div
              style={{
                position: "relative",
                fontFamily: FONTS.poster,
                fontSize,
                lineHeight: 0.96,
                color: THEME.extrudeFront,
                WebkitTextStroke: "2px #fff6c9",
                whiteSpace: "nowrap",
              }}
            >
              {keyWord}
            </div>
          </div>

          {/* White evolvePath flourish stroke */}
          <svg width={320} height={32} viewBox="0 0 320 32" style={{ overflow: "visible" }}>
            <path
              d={underlineD}
              fill="none"
              stroke="#ffffff"
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray={ev.strokeDasharray}
              strokeDashoffset={ev.strokeDashoffset}
            />
          </svg>

          {/* Prominent lyric caption */}
          <div
            style={{
              maxWidth: stage.safe.w - 40,
              textAlign: "center",
              fontSize: 54,
              fontWeight: 700,
              color: "#ffffff",
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              textShadow: "0 8px 28px rgba(10, 14, 28, 0.38)",
            }}
          >
            {caption}
          </div>
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};

