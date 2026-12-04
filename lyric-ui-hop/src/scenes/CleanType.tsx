import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { LEAD_FRAMES } from "../core/constants";
import { E } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import { resolveWords, secToFrame } from "../core/timing";
import type { Moment, SongMeta } from "../core/types";

interface CleanTypeProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD 8.10: Minimal mid-tone CleanType — words fade/rise/unblur sequentially at exact vocal start,
 * newest word tinted #cfe3ff then shifts to crisp white, gentle slow scale 1->1.03.
 */
export const CleanType: React.FC<CleanTypeProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const words = moment.lines.flatMap((l) => resolveWords(l));
  const idleZoom = interpolate(localFrame, [0, 90], [1.0, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.slateBg, fontFamily: FONTS.ui }}>
      <SceneCamera zoom={idleZoom}>
        <div
          style={{
            position: "absolute",
            left: stage.safe.x,
            top: stage.safe.y,
            width: stage.safe.w,
            height: stage.safe.h,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              columnGap: 20,
              rowGap: 14,
              fontSize: scaledPx(HIERARCHY.CleanType.lyric, stage.W),
              fontWeight: 600,
              lineHeight: 1.18,
              letterSpacing: "-0.02em",
            }}
          >
            {words.map((w, i) => {
              const sf = secToFrame(w.start + song.offsetSec, fps) - LEAD_FRAMES;
              const p = interpolate(globalFrame, [sf, sf + 6], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: E.settle,
              });
              const tintP = interpolate(globalFrame, [sf + 4, sf + 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const color = interpolateColors(tintP, [0, 1], ["#cfe3ff", "#ffffff"]);
              const blur = (1 - p) * 6;
              return (
                <span
                  key={i}
                  style={{
                    color,
                    opacity: p,
                    transform: `translateY(${((1 - p) * 14).toFixed(1)}px)`,
                    filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none",
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};

