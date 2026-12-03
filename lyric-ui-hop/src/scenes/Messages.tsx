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
import { StatusBar } from "../ui-kit/StatusBar";

interface MessagesProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD 8.4: Dark Messages app — 3D tilted bubble stack (rotateX 8°, rotateZ -4°),
 * blue gradient outgoing bubbles, gray incoming bubbles, older bubbles blurred/faded,
 * typing dots indicator, and bottom input pill.
 */
export const Messages: React.FC<MessagesProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const chunks = moment.chunks;
  const visibleChunks = chunks
    .map((c, i) => ({
      chunk: c,
      idx: i,
      popFrame: secToFrame(c.start + song.offsetSec, fps) - LEAD_FRAMES,
    }))
    .filter((item) => globalFrame >= item.popFrame);

  // Next upcoming chunk for typing preview inside bottom pill
  const nextChunk = chunks.find(
    (c) => globalFrame < secToFrame(c.start + song.offsetSec, fps) - LEAD_FRAMES
  );
  const showTypingDots =
    nextChunk !== undefined &&
    secToFrame(nextChunk.start + song.offsetSec, fps) - globalFrame >= 10;

  const driftY = Math.sin(localFrame * 0.04) * 14;
  const zoom = interpolate(localFrame, [0, 90], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.darkBg, fontFamily: FONTS.ui }}>
      <StatusBar tone="dark" />

      {/* Top contact bar */}
      <div
        style={{
          position: "absolute",
          top: 120,
          left: stage.safe.x,
          right: stage.W - (stage.safe.x + stage.safe.w),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${THEME.uiBlueStart}, #6366f1)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 30,
            fontWeight: 700,
            color: THEME.textOnDark,
          }}
        >
          Y
        </div>
        <div style={{ fontSize: 24, fontWeight: 600, color: THEME.textOnDark }}>
          Messages · {song.title}
        </div>
      </div>

      {/* 3D tilted bubble stack inside safe zone */}
      <SceneCamera rx={8} ry={0} rz={-4} zoom={zoom} ty={driftY}>
        <div
          style={{
            position: "absolute",
            left: stage.safe.x,
            top: stage.safe.y + 40,
            width: stage.safe.w,
            height: stage.safe.h - 160,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            gap: 22,
          }}
        >
          {/* Timestamp marker */}
          <div
            style={{
              textAlign: "center",
              fontSize: 22,
              color: THEME.textOnDark,
              opacity: 0.4,
              marginBottom: 8,
            }}
          >
            Today 6:07 AM
          </div>

          {visibleChunks.map(({ chunk, idx, popFrame }, visIdx) => {
            const age = visibleChunks.length - 1 - visIdx;
            const pop = spring({
              frame: globalFrame - popFrame,
              fps,
              config: SPRING.pop,
            });
            const isReply = chunk.role === "reply";
            const blurPx = age === 0 ? 0 : Math.min(3, age * 0.9);
            const opacity = age === 0 ? 1 : Math.max(0.5, 1 - age * 0.14);

            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: isReply ? "flex-start" : "flex-end",
                  opacity,
                  filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : "none",
                  transform: `scale(${(0.65 + 0.35 * pop).toFixed(3)}) translateY(${(38 * (1 - pop)).toFixed(1)}px)`,
                  transformOrigin: isReply ? "left bottom" : "right bottom",
                }}
              >
                <div
                  style={{
                    maxWidth: "84%",
                    padding: "24px 36px",
                    borderRadius: RADIUS.bubble,
                    borderBottomRightRadius: !isReply && age === 0 ? 12 : RADIUS.bubble,
                    borderBottomLeftRadius: isReply && age === 0 ? 12 : RADIUS.bubble,
                    background: isReply
                      ? THEME.bubbleIncoming
                      : `linear-gradient(160deg, ${THEME.uiBlueStart}, ${THEME.uiBlueEnd})`,
                    color: THEME.textOnDark,
                    fontSize: TYPO.chatBubble,
                    fontWeight: 600,
                    lineHeight: 1.18,
                    boxShadow: SHADOWS.darkUi,
                  }}
                >
                  {chunk.text}
                </div>
              </div>
            );
          })}

          {/* Typing indicator 3 animated dots (PRD 6.5) */}
          {showTypingDots && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div
                style={{
                  padding: "20px 28px",
                  borderRadius: 40,
                  backgroundColor: THEME.bubbleIncoming,
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                {[0, 1, 2].map((dot) => {
                  const dy = Math.sin((localFrame - dot * 4) * 0.35) * 6;
                  return (
                    <span
                      key={dot}
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: "50%",
                        backgroundColor: "rgba(255,255,255,0.7)",
                        transform: `translateY(${dy.toFixed(1)}px)`,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </SceneCamera>

      {/* Bottom input bar pill */}
      <div
        style={{
          position: "absolute",
          left: stage.safe.x,
          bottom: stage.H - (stage.safe.y + stage.safe.h) - 20,
          width: stage.safe.w,
          height: 82,
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            backgroundColor: THEME.darkBg2,
            color: THEME.textOnDarkMuted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 36,
          }}
        >
          +
        </div>
        <div
          style={{
            flex: 1,
            height: 68,
            borderRadius: 99,
            border: "2px solid rgba(255,255,255,0.16)",
            backgroundColor: "rgba(255,255,255,0.05)",
            padding: "0 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: THEME.textOnDarkMuted,
            fontSize: 30,
          }}
        >
          <span>{nextChunk ? nextChunk.text.slice(0, 14) : "Message"}</span>
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              backgroundColor: THEME.uiBlueStart,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            ↑
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
