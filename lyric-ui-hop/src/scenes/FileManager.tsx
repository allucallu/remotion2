import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { LEAD_FRAMES } from "../core/constants";
import { SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import { secToFrame } from "../core/timing";
import type { Moment, SongMeta } from "../core/types";
import { FolderIcon, WindowChrome } from "../ui-kit/Icons";
import { TypedText } from "../ui-kit/TypedText";

interface FileManagerProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD-REV2 Part B.3: Full-bleed File Manager window (no floating card, tilt <= 1.5deg),
 * 340px blue folder icon, 96px Inter 800 pill label (#e6f0ff, radius 28),
 * neighbor folders at scale 0.8 with 72px label.
 */
export const FileManager: React.FC<FileManagerProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const spec = HIERARCHY.FileManager;
  const labelPx = scaledPx(spec.lyric, stage.W);
  const neighborPx = scaledPx(spec.lyricInactive ?? 72, stage.W);
  const titlePx = scaledPx(spec.meta[0], stage.W);
  const footerPx = scaledPx(spec.meta[1], stage.W);

  const folders = moment.chunks.slice(0, 5);
  const activeIdx = Math.max(
    0,
    folders.reduce((best, ch, idx) => {
      const sf = secToFrame(ch.start + song.offsetSec, fps) - LEAD_FRAMES;
      return globalFrame >= sf ? idx : best;
    }, 0)
  );

  const spacing = 560;
  const targetPanX = -activeIdx * spacing;
  const panSpring = spring({
    frame: Math.max(0, localFrame - 2),
    fps,
    config: SPRING.settle,
  });
  const panX = targetPanX * panSpring;
  // Max 3D tilt <= 2deg (PRD-REV2 O3)
  const ry = Math.sin(localFrame * 0.04) * 1.4;

  const fullLinePreview = moment.lines.map((l) => l.text).join(" ");

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff", fontFamily: FONTS.ui }}>
      <SceneCamera ry={ry} zoom={1.0}>
        {/* Full-bleed app chrome (edge-to-edge width) */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 120,
            width: stage.W,
            height: stage.safe.y + stage.safe.h - 40,
            backgroundColor: "#ffffff",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ backgroundColor: THEME.lightBg }}>
            <WindowChrome title="Files · Documents" tone="light" titleSize={titlePx} />
          </div>

          {/* Breadcrumb path bar */}
          <div
            style={{
              padding: "20px 48px",
              borderBottom: "1px solid rgba(22,23,26,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: footerPx,
              fontWeight: 600,
              color: THEME.textOnLightMuted,
              backgroundColor: "#fafaf8",
            }}
          >
            <span>Documents / {song.title}</span>
            <span>{activeIdx + 1} of {folders.length}</span>
          </div>

          {/* Centered folder carousel stage */}
          <div
            style={{
              flex: 1,
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {folders.map((ch, idx) => {
              const isActive = idx === activeIdx;
              const offsetX = idx * spacing + panX;
              const scale = isActive ? 1.0 : 0.8;
              const blurPx = isActive ? 0 : 2.5;
              const opacity = isActive ? 1 : 0.58;

              const pop = spring({
                frame: Math.max(
                  0,
                  globalFrame - (secToFrame(ch.start + song.offsetSec, fps) - LEAD_FRAMES)
                ),
                fps,
                config: SPRING.pop,
              });

              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    transform: `translateX(${offsetX.toFixed(1)}px) scale(${(scale * (0.92 + 0.08 * pop)).toFixed(3)})`,
                    opacity,
                    filter: blurPx > 0 ? `blur(${blurPx}px)` : "none",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 32,
                    width: 680,
                  }}
                >
                  <FolderIcon size={340} />
                  <div
                    style={{
                      padding: isActive ? "22px 44px" : "14px 28px",
                      borderRadius: 28,
                      backgroundColor: isActive ? THEME.folderPillBg : "rgba(22,23,26,0.05)",
                      border: isActive
                        ? `3px solid ${THEME.uiBlueStart}`
                        : "2px solid transparent",
                      fontSize: isActive ? labelPx : neighborPx,
                      fontWeight: 800,
                      color: THEME.textOnLight,
                      textAlign: "center",
                      lineHeight: 1.08,
                      letterSpacing: "-0.02em",
                      minHeight: isActive ? 124 : 90,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: isActive ? "0 18px 40px rgba(31,139,255,0.18)" : "none",
                    }}
                  >
                    {isActive ? (
                      <TypedText
                        words={ch.words}
                        offsetSec={song.offsetSec}
                        baseFrame={moment.startFrame}
                        caretColor={THEME.uiBlueStart}
                      />
                    ) : (
                      ch.text
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full-bleed bottom footer strip inside safe bottom */}
          <div
            style={{
              height: 84,
              padding: "0 48px",
              borderTop: "1px solid rgba(22,23,26,0.08)",
              backgroundColor: THEME.lightBg,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: footerPx,
              fontWeight: 600,
              color: THEME.textOnLightMuted,
            }}
          >
            <span>{folders.length} items selected</span>
            <span style={{ maxWidth: "60%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {fullLinePreview}
            </span>
          </div>
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};
