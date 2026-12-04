import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { LEAD_FRAMES, RADIUS, SHADOWS } from "../core/constants";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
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
 * PRD-REV2 Part B.2: Dark Messages app scaled up for 9:16 — 92px bubbles, padding 34/52,
 * gap 20, up to 4 bubbles, stack anchored at 78% safe height, rotateX 8deg rotateZ -3deg,
 * 40px bottom input bar, 30px status/timestamp.
 */
export const Messages: React.FC<MessagesProps> = ({ moment, song }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const spec = HIERARCHY.Messages;
  const bubblePx = scaledPx(spec.lyric, stage.W);
  const inputPx = scaledPx(spec.meta[0], stage.W);
  const metaPx = scaledPx(spec.meta[1], stage.W);

  const chunks = moment.chunks;
  const revealed = chunks
    .map((c, i) => ({
      chunk: c,
      idx: i,
      popFrame: secToFrame(c.start + song.offsetSec, fps) - LEAD_FRAMES,
    }))
    .filter((item) => globalFrame >= item.popFrame);

  // Show up to 4 bubbles (always show at least the first chunk once scene begins)
  const visibleChunks = (
    revealed.length > 0
      ? revealed
      : chunks.slice(0, 1).map((c, i) => ({
          chunk: c,
          idx: i,
          popFrame: moment.startFrame,
        }))
  ).slice(-4);

  const nextChunk = chunks.find(
    (c) => globalFrame < secToFrame(c.start + song.offsetSec, fps) - LEAD_FRAMES
  );
  const showTypingDots =
    nextChunk !== undefined &&
    secToFrame(nextChunk.start + song.offsetSec, fps) - globalFrame >= 8;

  const driftY = Math.sin(localFrame * 0.04) * 10;
  const zoom = interpolate(localFrame, [0, 90], [1.0, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  // Stack bottom at 78% of safe height (PRD-REV2 B.2)
  const stackHeight = Math.round(stage.safe.h * 0.78);

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.darkBg, fontFamily: FONTS.ui }}>
      <StatusBar tone="dark" />

      {/* Top contact header */}
      <div
        style={{
          position: "absolute",
          top: 124,
          left: stage.safe.x,
          width: stage.safe.w,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 82,
            height: 82,
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${THEME.uiBlueStart}, #6366f1)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 36,
            fontWeight: 800,
            color: THEME.textOnDark,
          }}
        >
          Y
        </div>
        <div style={{ fontSize: metaPx, fontWeight: 600, color: THEME.textOnDark }}>
          Messages · {song.title}
        </div>
      </div>

      {/* 3D tilted bubble stack: rotateX 8deg, rotateZ -3deg */}
      <SceneCamera rx={8} ry={0} rz={-3} zoom={zoom} ty={driftY}>
        <div
          style={{
            position: "absolute",
            left: stage.safe.x - 16,
            top: stage.safe.y + 30,
            width: stage.safe.w + 32,
            height: stackHeight,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            gap: 20,
          }}
        >
          {/* Timestamp marker (30px) */}
          <div
            style={{
              textAlign: "center",
              fontSize: metaPx,
              color: THEME.textOnDark,
              opacity: 0.45,
              marginBottom: 8,
            }}
          >
            Today 6:07 AM
          </div>

          {visibleChunks.map(({ chunk, idx, popFrame }, visIdx) => {
            const age = visibleChunks.length - 1 - visIdx;
            const pop = spring({
              frame: Math.max(0, globalFrame - popFrame),
              fps,
              config: SPRING.pop,
            });
            const isReply = chunk.role === "reply";
            const blurPx = age === 0 ? 0 : Math.min(2.4, age * 0.8);
            const opacity = age === 0 ? 1 : Math.max(0.58, 1 - age * 0.13);

            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: isReply ? "flex-start" : "flex-end",
                  opacity,
                  filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : "none",
                  transform: `scale(${(0.72 + 0.28 * pop).toFixed(3)}) translateY(${(34 * (1 - pop)).toFixed(1)}px)`,
                  transformOrigin: isReply ? "left bottom" : "right bottom",
                }}
              >
                <div
                  style={{
                    maxWidth: "88%",
                    padding: "34px 52px",
                    borderRadius: RADIUS.bubble,
                    borderBottomRightRadius: !isReply && age === 0 ? 14 : RADIUS.bubble,
                    borderBottomLeftRadius: isReply && age === 0 ? 14 : RADIUS.bubble,
                    background: isReply
                      ? THEME.bubbleIncoming
                      : `linear-gradient(160deg, ${THEME.uiBlueStart}, ${THEME.uiBlueEnd})`,
                    color: THEME.textOnDark,
                    fontSize: bubblePx,
                    fontWeight: 700,
                    lineHeight: 1.12,
                    letterSpacing: "-0.02em",
                    boxShadow: SHADOWS.darkUi,
                  }}
                >
                  {chunk.text}
                </div>
              </div>
            );
          })}

          {showTypingDots && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div
                style={{
                  padding: "24px 36px",
                  borderRadius: 48,
                  backgroundColor: THEME.bubbleIncoming,
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                }}
              >
                {[0, 1, 2].map((dot) => {
                  const dy = Math.sin((localFrame - dot * 4) * 0.35) * 7;
                  return (
                    <span
                      key={dot}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: "50%",
                        backgroundColor: "rgba(255,255,255,0.75)",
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

      {/* Scaled-up bottom input bar pill (40px input text) */}
      <div
        style={{
          position: "absolute",
          left: stage.safe.x - 16,
          top: stage.safe.y + stage.safe.h - 104,
          width: stage.safe.w + 32,
          height: 98,
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div
          style={{
            width: 74,
            height: 74,
            borderRadius: "50%",
            backgroundColor: THEME.darkBg2,
            color: THEME.textOnDarkMuted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 44,
          }}
        >
          +
        </div>
        <div
          style={{
            flex: 1,
            height: 86,
            borderRadius: 99,
            border: "2px solid rgba(255,255,255,0.20)",
            backgroundColor: "rgba(255,255,255,0.06)",
            padding: "0 34px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: THEME.textOnDarkMuted,
            fontSize: inputPx,
            fontWeight: 500,
          }}
        >
          <span>{nextChunk ? nextChunk.text.slice(0, 16) : "Message"}</span>
          <span
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              backgroundColor: THEME.uiBlueStart,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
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
