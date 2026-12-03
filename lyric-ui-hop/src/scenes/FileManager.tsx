import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { LEAD_FRAMES, RADIUS, SHADOWS, TYPO } from "../core/constants";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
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
 * PRD 8.5: Light generic File Manager ("Berkas") — 1 word = 1 blue folder (max 5),
 * active folder label typed in real time, horizontal spring pan, inactive folders blurred & scaled down.
 */
export const FileManager: React.FC<FileManagerProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const folders = moment.chunks.slice(0, 5);
  const activeIdx = Math.max(
    0,
    folders.reduce((best, ch, idx) => {
      const sf = secToFrame(ch.start + song.offsetSec, fps) - LEAD_FRAMES;
      return globalFrame >= sf ? idx : best;
    }, 0)
  );

  const spacing = 480;
  const targetPanX = -activeIdx * spacing;
  const panSpring = spring({
    frame: Math.max(0, localFrame - 2),
    fps,
    config: SPRING.settle,
  });
  const panX = targetPanX * panSpring;
  const ry = Math.sin(localFrame * 0.04) * 3;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.lightBg, fontFamily: FONTS.ui }}>
      <SceneCamera ry={ry} zoom={1.01}>
        <div
          style={{
            position: "absolute",
            left: stage.safe.x - 24,
            top: stage.safe.y - 20,
            width: stage.safe.w + 48,
            height: stage.safe.h + 40,
            borderRadius: RADIUS.window,
            backgroundColor: "#ffffff",
            boxShadow: SHADOWS.lightUi,
            border: "1px solid rgba(22,23,26,0.08)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <WindowChrome title="Files · Documents" tone="light" />

          {/* Folder carousel */}
          <div
            style={{
              flex: 1,
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {folders.map((ch, idx) => {
              const isActive = idx === activeIdx;
              const offsetX = idx * spacing + panX;
              const scale = isActive ? 1.05 : 0.78;
              const blurPx = isActive ? 0 : 4;
              const opacity = isActive ? 1 : 0.55;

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
                    transform: `translateX(${offsetX.toFixed(1)}px) scale(${(scale * (0.9 + 0.1 * pop)).toFixed(3)})`,
                    opacity,
                    filter: blurPx > 0 ? `blur(${blurPx}px)` : "none",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 24,
                    width: 400,
                  }}
                >
                  <FolderIcon size={240} />
                  <div
                    style={{
                      padding: "10px 24px",
                      borderRadius: 16,
                      backgroundColor: isActive ? "rgba(31, 139, 255, 0.14)" : "transparent",
                      border: isActive ? "2px solid rgba(31, 139, 255, 0.55)" : "2px solid transparent",
                      fontSize: TYPO.folderLabel,
                      fontWeight: 600,
                      color: THEME.textOnLight,
                      textAlign: "center",
                      minHeight: 68,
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

          {/* Subtle footer breadcrumb */}
          <div
            style={{
              height: 56,
              padding: "0 28px",
              borderTop: "1px solid rgba(22,23,26,0.06)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 20,
              color: THEME.textOnLightMuted,
            }}
          >
            <span>{folders.length} items</span>
            <span>{song.title}</span>
          </div>
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};

