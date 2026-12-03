import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { TYPO } from "../core/constants";
import { E } from "../core/easing";
import { FONTS } from "../core/fonts";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import type { Moment, SongMeta } from "../core/types";

interface PosterCardProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD 8.8: Mid-tone editorial PosterCard — white card with giant Anton keyword + Space Mono meta,
 * bottom posterBlue condensed lyric block, 3D rotateY(-14°->0°) + RGB entry split.
 */
export const PosterCard: React.FC<PosterCardProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const stage = useStage();

  const keyWord = (moment.keyWord ?? moment.lines[0]?.text.split(" ")[0] ?? "YOU").toUpperCase();
  const fullLine = moment.lines.map((l) => l.text).join(" ").toUpperCase();

  // Fit font size dynamically so keyword stays strictly inside stage.safe
  const fontSize = Math.min(
    TYPO.posterWord,
    Math.max(110, Math.floor((stage.safe.w - 80) / Math.max(3.2, keyWord.length * 0.56)))
  );

  const entryRotY = interpolate(localFrame, [0, 12], [-14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });
  const rgbShift = interpolate(localFrame, [0, 10], [8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });
  const idleZoom = interpolate(localFrame, [10, 90], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.slateBg, fontFamily: FONTS.ui }}>
      <SceneCamera ry={entryRotY} zoom={idleZoom}>
        <div
          style={{
            position: "absolute",
            left: stage.safe.x,
            top: stage.safe.y + 40,
            width: stage.safe.w,
            height: stage.safe.h - 80,
            display: "flex",
            flexDirection: "column",
            gap: 28,
            justifyContent: "center",
          }}
        >
          {/* Top White Poster Card */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: 14,
              padding: "44px 44px 48px 44px",
              boxShadow: "0 24px 60px rgba(15,20,35,0.28)",
              display: "flex",
              flexDirection: "column",
              gap: 18,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <span
                style={{
                  fontSize: 32,
                  fontWeight: 600,
                  color: THEME.textOnLightMuted,
                }}
              >
                {song.artist}
              </span>
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 18,
                  color: THEME.textOnLightMuted,
                  textAlign: "right",
                  lineHeight: 1.4,
                }}
              >
                TRACK 01
                <br />
                95.7 BPM
              </span>
            </div>

            {/* Giant condensed keyword with subtle RGB entry split */}
            <div style={{ position: "relative" }}>
              {rgbShift > 0.3 && (
                <>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      fontFamily: FONTS.poster,
                      fontSize,
                      lineHeight: 0.94,
                      letterSpacing: "-0.02em",
                      color: "rgba(255, 45, 85, 0.45)",
                      transform: `translateX(${rgbShift.toFixed(1)}px)`,
                    }}
                  >
                    {keyWord}
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      fontFamily: FONTS.poster,
                      fontSize,
                      lineHeight: 0.94,
                      letterSpacing: "-0.02em",
                      color: "rgba(0, 195, 255, 0.45)",
                      transform: `translateX(${(-rgbShift).toFixed(1)}px)`,
                    }}
                  >
                    {keyWord}
                  </div>
                </>
              )}
              <div
                style={{
                  fontFamily: FONTS.poster,
                  fontSize,
                  lineHeight: 0.94,
                  letterSpacing: "-0.02em",
                  color: THEME.textOnLight,
                }}
              >
                {keyWord}
              </div>
            </div>
          </div>

          {/* Bottom PosterBlue Condensed Lyric Block */}
          <div
            style={{
              backgroundColor: THEME.posterBlue,
              borderRadius: 10,
              padding: "32px 40px",
              boxShadow: "0 18px 40px rgba(15,20,35,0.22)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.poster,
                fontSize: 70,
                lineHeight: 1.06,
                color: "#ffffff",
                letterSpacing: "0.01em",
              }}
            >
              {fullLine}
            </div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 18,
                color: "rgba(255,255,255,0.78)",
                letterSpacing: "0.1em",
              }}
            >
              {song.title.toUpperCase()} · {moment.section.toUpperCase()}
            </div>
          </div>
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};

