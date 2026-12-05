import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig, ParallaxLayer } from "../engine/CameraRig";
import { WhipPanWrapper, ZoomThroughWrapper } from "../engine/Transitions";
import { useAudioReactive } from "../engine/AudioReactiveContext";
import {
  DreamcoreBackground,
  DreamcoreForegroundDust,
} from "../components/DreamcoreBackdrop";
import { SCENE_3_LINES, songSecToClipFrame } from "../data/lyrics";
import { isEmotionalWord, theme } from "../theme";

const SCENE_START_FRAME = 300; // 4-frame seamless overlap beneath Scene 2 zoom-through (song 15.00s)
const SCENE_DURATION = 178; // ends cleanly at clip frame 478 (song 20.94s)

interface CursorTarget {
  frame: number;
  x: number;
  y: number;
}

/**
 * Scene 3 — Macro 3D Unsent Note / Late-Night Chat UI (15.14s – 20.94s)
 *
 * Archetype: `macro-3d-chat`
 * - Enters directly out of Scene 2's Zoom-Through glass portal.
 * - 1.3x macro zoom, angled 3D perspective (rotateY +8.5deg, rotateX +5deg).
 * - Spring-tracked camera smoothly glides to follow the active typing cursor
 *   as each word lands at its exact Whisper timestamp.
 * - Shallow depth-of-field soft blur bands on top & bottom viewport edges.
 * - Exits via rapid directional Whip-Pan Left with SVG motion blur into Scene 4.
 */
export const Scene03MacroChat: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass } = useAudioReactive();
  const globalFrame = SCENE_START_FRAME + localFrame;

  // Compute word-by-word cursor anchor positions for smooth 3D camera tracking
  const allWords = SCENE_3_LINES.flatMap((line, lineIdx) =>
    line.map((w, wordIdx) => {
      const progressX =
        line.length > 1 ? wordIdx / (line.length - 1) : 0.5;
      return {
        ...w,
        lineIdx,
        wordIdx,
        // Camera shifts gently opposite to cursor movement while keeping all text inside 9:16 safe area
        targetCamX: interpolate(progressX, [0, 1], [30, -24]),
        targetCamY: interpolate(lineIdx, [0, 2], [75, -75]),
      };
    }),
  );

  const cursorTargets: CursorTarget[] = allWords.map((w) => ({
    frame: w.startFrame - SCENE_START_FRAME,
    x: w.targetCamX,
    y: w.targetCamY,
  }));

  // Smooth spring accumulation across cursor keyframes so camera glides organically
  let camTrackX = cursorTargets[0]?.x ?? 55;
  let camTrackY = cursorTargets[0]?.y ?? 95;
  for (let i = 1; i < cursorTargets.length; i++) {
    const prev = cursorTargets[i - 1];
    const curr = cursorTargets[i];
    const stepSpring = spring({
      frame: Math.max(0, localFrame - curr.frame),
      fps,
      config: theme.spring.tracking,
    });
    camTrackX += (curr.x - prev.x) * stepSpring;
    camTrackY += (curr.y - prev.y) * stepSpring;
  }

  // Slow macro push-in across the scene (~1.25x optical zoom via z=+180..240)
  const macroZ = interpolate(localFrame, [0, SCENE_DURATION], [175, 235], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slight organic tilt evolution as we track down the note
  const macroRY = interpolate(localFrame, [0, SCENE_DURATION], [8.5, 5.2], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const macroRX = interpolate(localFrame, [0, SCENE_DURATION], [5.2, 3.2], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Determine the very last visible word to attach the glowing blinking caret
  let activeLineIdx = 0;
  let activeWordIdx = -1;
  SCENE_3_LINES.forEach((line, lIdx) => {
    line.forEach((w, wIdx) => {
      if (globalFrame >= w.startFrame) {
        activeLineIdx = lIdx;
        activeWordIdx = wIdx;
      }
    });
  });

  // Caret pulse (crisp blink while typing, steady glow on final "you")
  const caretOpacity =
    0.45 + 0.55 * Math.abs(Math.sin(localFrame * 0.28));

  // Final "you" glow escalation
  const finalYouFrame = songSecToClipFrame(20.12); // 454
  const youGlow = interpolate(
    globalFrame,
    [finalYouFrame - 2, finalYouFrame + 8],
    [0, 1],
    {
      easing: theme.ease.premium,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <WhipPanWrapper
      filterId="scene03-whip-out"
      outStartFrame={SCENE_DURATION - 10}
      outDuration={10}
      outDirection="left"
    >
      <ZoomThroughWrapper
        inStartFrame={0}
        inDuration={14}
        transformOrigin="50% 50%"
      >
        <CameraRig
          offset={{
            x: camTrackX,
            y: camTrackY,
            z: macroZ,
            rotateX: macroRX,
            rotateY: macroRY,
            rotateZ: -1.3,
          }}
          handheldIntensity={0.65}
          audioShakeIntensity={0.3}
        >
          {/* Layer 1: Dark Obsidian/Wine Ambient Background */}
          <DreamcoreBackground crimsonBoost={0.75 + youGlow * 0.55} />

          {/* Layer 2: Macro 3D Unsent Note Surface */}
          <ParallaxLayer depth="midground">
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                paddingLeft: 80,
                paddingRight: 96,
              }}
            >
              <div
                style={{
                  width: 710,
                  borderRadius: 38,
                  padding: "46px 44px 52px",
                  background:
                    "linear-gradient(155deg, rgba(18, 12, 16, 0.92) 0%, rgba(9, 7, 10, 0.96) 100%)",
                  border: `1px solid rgba(244, 239, 234, ${(0.12 + youGlow * 0.1).toFixed(3)})`,
                  boxShadow: `0 50px 130px rgba(0, 0, 0, 0.88), 0 0 ${45 + bass * 35 + youGlow * 70}px rgba(230, 57, 70, ${(0.12 + youGlow * 0.24).toFixed(3)})`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 28,
                }}
              >
                {/* Minimal Draft Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingBottom: 20,
                    borderBottom: "1px solid rgba(244, 239, 234, 0.08)",
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 12 }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        backgroundColor: theme.colors.crimson,
                        boxShadow: `0 0 14px ${theme.colors.crimson}`,
                      }}
                    />
                    <span
                      style={{
                        fontFamily: theme.fonts.sans,
                        fontSize: 22,
                        fontWeight: 600,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: theme.colors.ivoryMuted,
                      }}
                    >
                      UNSENT NOTE · 02:14
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: theme.fonts.sans,
                      fontSize: 20,
                      fontWeight: 500,
                      color: theme.colors.ivoryDim,
                      letterSpacing: "0.06em",
                    }}
                  >
                    DRAFT
                  </span>
                </div>

                {/* Previous Ghosted Line for Authentic Thread Context */}
                <div
                  style={{
                    fontFamily: theme.fonts.serif,
                    fontStyle: "italic",
                    fontSize: 38,
                    color: theme.colors.ivory,
                    opacity: 0.16,
                    lineHeight: 1.25,
                    marginBottom: -4,
                  }}
                >
                  it&apos;s always you...
                </div>

                {/* Active Typed Lyric Lines (100% synced to Whisper timestamps) */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 22,
                    minHeight: 320,
                  }}
                >
                  {SCENE_3_LINES.map((line, lIdx) => {
                    const lineStarted =
                      line.length > 0 && globalFrame >= line[0].startFrame;

                    // Soft dimming of finished earlier lines so the active typing line pops
                    const isPastLine = lIdx < activeLineIdx;
                    const lineOpacity = isPastLine ? 0.56 : 1;

                    return (
                      <div
                        key={lIdx}
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "baseline",
                          columnGap: 18,
                          rowGap: 8,
                          opacity: lineStarted ? lineOpacity : 0,
                          minHeight: 74,
                        }}
                      >
                        {line.map((w, wIdx) => {
                          const visible = globalFrame >= w.startFrame;
                          if (!visible) return null;

                          const wSpring = spring({
                            frame: Math.max(0, globalFrame - w.startFrame + 2),
                            fps,
                            config: theme.spring.snappy,
                          });
                          const emotional = isEmotionalWord(w.word);
                          const isLove = w.word
                            .toLowerCase()
                            .startsWith("love");
                          const isFinalYou = lIdx === 2 && emotional;
                          const isCurrentCaretWord =
                            lIdx === activeLineIdx && wIdx === activeWordIdx;

                          return (
                            <span
                              key={`${lIdx}-${wIdx}`}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                wordBreak: "keep-all",
                                opacity: wSpring,
                                transform: `translateY(${interpolate(wSpring, [0, 1], [18, 0]).toFixed(1)}px) scale(${interpolate(wSpring, [0, 1], [0.94, 1]).toFixed(3)})`,
                              }}
                            >
                              <span
                                style={{
                                  fontFamily:
                                    emotional || isLove
                                      ? theme.fonts.serif
                                      : theme.fonts.sans,
                                  fontStyle:
                                    emotional || isLove ? "italic" : "normal",
                                  fontWeight: isFinalYou
                                    ? 700
                                    : isLove
                                      ? 600
                                      : 500,
                                  fontSize: isFinalYou
                                    ? 72
                                    : isLove
                                      ? 58
                                      : 46,
                                  lineHeight: 1.12,
                                  letterSpacing: emotional
                                    ? "-0.015em"
                                    : "-0.025em",
                                  color: isFinalYou
                                    ? theme.colors.crimson
                                    : theme.colors.ivory,
                                  textShadow: isFinalYou
                                    ? `0 0 42px ${theme.colors.crimsonGlow}, 0 0 90px rgba(230, 57, 70, 0.4)`
                                    : isLove
                                      ? "0 0 26px rgba(244, 239, 234, 0.38)"
                                      : undefined,
                                }}
                              >
                                {w.word}
                              </span>

                              {/* Glowing Macro Typing Caret attached to latest word */}
                              {isCurrentCaretWord && (
                                <span
                                  style={{
                                    display: "inline-block",
                                    width: 4,
                                    height: isFinalYou ? 68 : 50,
                                    marginLeft: 10,
                                    borderRadius: 4,
                                    backgroundColor: theme.colors.crimson,
                                    boxShadow: `0 0 18px ${theme.colors.crimson}, 0 0 36px ${theme.colors.crimsonGlow}`,
                                    opacity: caretOpacity,
                                  }}
                                />
                              )}
                            </span>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>

                {/* Subtle Bottom Unsent Action Row */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: 18,
                    borderTop: "1px solid rgba(244, 239, 234, 0.07)",
                    opacity: 0.48,
                  }}
                >
                  <span
                    style={{
                      fontFamily: theme.fonts.sans,
                      fontSize: 20,
                      letterSpacing: "0.06em",
                      color: theme.colors.ivoryMuted,
                    }}
                  >
                    iMessage · Not Delivered
                  </span>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: "50%",
                      border: `1.5px solid ${theme.colors.crimson}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M8 13V3M8 3L3.5 7.5M8 3L12.5 7.5"
                        stroke={theme.colors.crimson}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </AbsoluteFill>
          </ParallaxLayer>

          {/* Layer 3: Foreground Light Dust */}
          <DreamcoreForegroundDust intensity={0.75} />
        </CameraRig>

        {/* Shallow Depth-of-Field Soft Focus Blur Bands (Top & Bottom Optical Macro Blur) */}
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 410,
              backdropFilter: "blur(7px)",
              WebkitBackdropFilter: "blur(7px)",
              maskImage:
                "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 42%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 42%, rgba(0,0,0,0) 100%)",
              background:
                "linear-gradient(to bottom, rgba(7, 6, 8, 0.62) 0%, transparent 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 440,
              backdropFilter: "blur(7px)",
              WebkitBackdropFilter: "blur(7px)",
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 42%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 42%, rgba(0,0,0,0) 100%)",
              background:
                "linear-gradient(to top, rgba(7, 6, 8, 0.7) 0%, transparent 100%)",
            }}
          />
        </AbsoluteFill>
      </ZoomThroughWrapper>
    </WhipPanWrapper>
  );
};
