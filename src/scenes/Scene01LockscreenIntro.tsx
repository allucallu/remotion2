import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig, ParallaxLayer } from "../engine/CameraRig";
import { ZoomThroughWrapper } from "../engine/Transitions";
import { useAudioReactive } from "../engine/AudioReactiveContext";
import {
  DreamcoreBackground,
  DreamcoreForegroundDust,
} from "../components/DreamcoreBackdrop";
import { SCENE_2_LINES, songSecToClipFrame } from "../data/lyrics";
import { isEmotionalWord, theme } from "../theme";

/**
 * Scenes 1 & 2 Continuous Shot (Song 00:05.00 – 00:15.14, Clip Frames 0 – 304):
 *
 * - Scene 1 (00:05.00 – 00:10.44, clip frames 0–163): Instrumental Intro.
 *   NO premature lyrics! Late-night 02:14 3D tilted lockscreen
 *   (rotateY -12deg, rotateX 8deg), audio-reactive crimson bloom,
 *   minimalist Now Playing spectrum pill, incoming glass message
 *   notification dropping in at 00:07.60 (clip frame 78) with typing dots.
 *
 * - Scene 2 (00:10.44 – 00:15.14, clip frames 163–304): Vocal Hook
 *   "It's you, it's always you" illuminates word-by-word inside
 *   the glowing notification banner as camera dollies tightly in,
 *   culminating in an explosive Zoom-Through right through the
 *   notification glass at 00:14.52–00:15.14 into Scene 3.
 */
export const Scene01And02Lockscreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass, mids, bars } = useAudioReactive();

  // Keyframe timestamps mapped cleanly to 00:05 clip start
  const NOTIF_IN_FRAME = songSecToClipFrame(7.6); // 78 (2.6s into clip)
  const VOCAL_START_FRAME = songSecToClipFrame(10.44); // 163
  const ALWAYS_FRAME = songSecToClipFrame(13.34); // 250
  const ZOOM_OUT_START = songSecToClipFrame(14.52); // 286
  const ZOOM_OUT_DURATION = 18; // ends at clip frame 304 (15.14s)

  // Wake-up entrance (first 28 frames)
  const wakeSpring = spring({
    frame,
    fps,
    config: theme.spring.smooth,
  });

  // Continuous slow dolly-in across Scene 1 -> tight push onto notification in Scene 2
  const dollyScene1 = interpolate(frame, [0, VOCAL_START_FRAME], [0, 1], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dollyScene2 = interpolate(
    frame,
    [VOCAL_START_FRAME, ZOOM_OUT_START],
    [0, 1],
    {
      easing: theme.ease.premium,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Camera pose: starts at classic tilted lockscreen (-12deg Y, +8deg X),
  // glides smoothly closer, then centers onto the glowing notification card
  const camZ =
    interpolate(dollyScene1, [0, 1], [-150, 20]) +
    interpolate(dollyScene2, [0, 1], [0, 155]);
  const camY =
    interpolate(dollyScene1, [0, 1], [35, 0]) +
    interpolate(dollyScene2, [0, 1], [0, -78]);
  const camRY =
    interpolate(dollyScene1, [0, 1], [-12.5, -8.2]) +
    interpolate(dollyScene2, [0, 1], [0, 5.8]);
  const camRX =
    interpolate(dollyScene1, [0, 1], [8.5, 5.4]) +
    interpolate(dollyScene2, [0, 1], [0, -3.6]);
  const camRZ =
    interpolate(dollyScene1, [0, 1], [-1.4, -0.5]) +
    interpolate(dollyScene2, [0, 1], [0, 0.5]);

  // Incoming notification spring at 6.8s
  const notifSpring = spring({
    frame: Math.max(0, frame - NOTIF_IN_FRAME),
    fps,
    config: theme.spring.snappy,
  });
  const notifVisible = frame >= NOTIF_IN_FRAME;

  // Notification expands slightly once vocals start at 10.44s
  const vocalExpand = spring({
    frame: Math.max(0, frame - VOCAL_START_FRAME),
    fps,
    config: theme.spring.camera,
  });

  // Crimson glow intensifies when "always" hits at 13.34s
  const alwaysBloom = interpolate(
    frame,
    [ALWAYS_FRAME - 4, ALWAYS_FRAME + 8, ZOOM_OUT_START],
    [0, 1, 1.35],
    {
      easing: theme.ease.premium,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Specular glass light sheen gliding subtly across the obsidian bezel
  const sheenX = interpolate(frame, [0, 304], [-35, 135], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Clock dims gently as camera focuses tightly on the incoming vocal message
  const clockDim = interpolate(dollyScene2, [0, 0.7], [1, 0.34], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phone slab entrance opacity + slight lift
  const slabOpacity = interpolate(frame, [0, 18], [0, 1], {
    easing: theme.ease.premium,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const slabRise = interpolate(wakeSpring, [0, 1], [70, 0]);

  return (
    <ZoomThroughWrapper
      outStartFrame={ZOOM_OUT_START}
      outDuration={ZOOM_OUT_DURATION}
      transformOrigin="50% 54%"
    >
      <CameraRig
        offset={{
          y: camY,
          z: camZ,
          rotateX: camRX,
          rotateY: camRY,
          rotateZ: camRZ,
        }}
        handheldIntensity={0.85}
        audioShakeIntensity={0.4}
      >
        {/* Layer 1: Deep Wine / Obsidian Ambient Space */}
        <DreamcoreBackground crimsonBoost={0.9 + alwaysBloom * 0.45} />

        {/* Layer 2: Main 3D Phone Lockscreen Slab */}
        <ParallaxLayer depth="midground">
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              opacity: slabOpacity,
              transform: `translateY(${slabRise.toFixed(1)}px)`,
            }}
          >
            {/* Sculptural 3D Glass Phone Frame (within 9:16 safe visual margins) */}
            <div
              style={{
                position: "relative",
                width: 820,
                height: 1480,
                borderRadius: 72,
                background:
                  "linear-gradient(155deg, rgba(24, 15, 20, 0.92) 0%, rgba(9, 7, 10, 0.96) 52%, rgba(28, 10, 16, 0.94) 100%)",
                border: "1.5px solid rgba(244, 239, 234, 0.16)",
                boxShadow: `0 60px 140px rgba(0, 0, 0, 0.85), 0 0 ${70 + bass * 50 + alwaysBloom * 60}px rgba(230, 57, 70, ${(0.14 + bass * 0.12 + alwaysBloom * 0.18).toFixed(3)}), inset 0 1px 0 rgba(244, 239, 234, 0.22)`,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "56px 56px 64px",
              }}
            >
              {/* Moving subtle diagonal specular glass sheen */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: `linear-gradient(115deg, transparent ${sheenX - 18}%, rgba(244, 239, 234, 0.055) ${sheenX}%, transparent ${sheenX + 18}%)`,
                  pointerEvents: "none",
                }}
              />

              {/* Inner crimson nocturnal wallpaper glow */}
              <div
                style={{
                  position: "absolute",
                  width: 760,
                  height: 760,
                  borderRadius: "50%",
                  left: "50%",
                  top: "38%",
                  transform: `translate(-50%, -50%) scale(${(1 + bass * 0.12).toFixed(3)})`,
                  background: `radial-gradient(circle, rgba(230, 57, 70, ${(0.16 + mids * 0.09 + alwaysBloom * 0.12).toFixed(3)}) 0%, rgba(42, 13, 20, 0.35) 42%, transparent 72%)`,
                  pointerEvents: "none",
                }}
              />

              {/* Top Section: Status Bar + Lock Icon + 02:14 Clock */}
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                {/* Minimal Status Bar */}
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 44,
                    opacity: 0.72 * clockDim,
                  }}
                >
                  <span
                    style={{
                      fontFamily: theme.fonts.sans,
                      fontSize: 22,
                      fontWeight: 600,
                      color: theme.colors.ivory,
                      letterSpacing: "0.08em",
                    }}
                  >
                    NO SERVICE
                  </span>

                  {/* Dynamic Island pill */}
                  <div
                    style={{
                      width: 170,
                      height: 36,
                      borderRadius: 999,
                      backgroundColor: "#040305",
                      border: "1px solid rgba(244, 239, 234, 0.08)",
                    }}
                  />

                  {/* Custom SVG signal + battery (zero emoji) */}
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 14 }}
                  >
                    <svg width="26" height="18" viewBox="0 0 26 18" fill="none">
                      <rect
                        x="0"
                        y="11"
                        width="4"
                        height="7"
                        rx="1.5"
                        fill={theme.colors.ivory}
                        opacity="0.45"
                      />
                      <rect
                        x="7"
                        y="8"
                        width="4"
                        height="10"
                        rx="1.5"
                        fill={theme.colors.ivory}
                        opacity="0.65"
                      />
                      <rect
                        x="14"
                        y="4"
                        width="4"
                        height="14"
                        rx="1.5"
                        fill={theme.colors.ivory}
                        opacity="0.85"
                      />
                      <rect
                        x="21"
                        y="0"
                        width="4"
                        height="18"
                        rx="1.5"
                        fill={theme.colors.ivory}
                      />
                    </svg>
                    <svg width="36" height="18" viewBox="0 0 36 18" fill="none">
                      <rect
                        x="1"
                        y="1"
                        width="30"
                        height="16"
                        rx="4"
                        stroke={theme.colors.ivory}
                        strokeWidth="1.8"
                        opacity="0.7"
                      />
                      <rect
                        x="4"
                        y="4"
                        width="11"
                        height="10"
                        rx="2"
                        fill={theme.colors.crimson}
                      />
                      <rect
                        x="33"
                        y="5.5"
                        width="3"
                        height="7"
                        rx="1.5"
                        fill={theme.colors.ivory}
                        opacity="0.6"
                      />
                    </svg>
                  </div>
                </div>

                {/* Minimal SVG Lock Icon */}
                <div style={{ opacity: 0.72 * clockDim, marginBottom: 16 }}>
                  <svg width="24" height="30" viewBox="0 0 24 30" fill="none">
                    <path
                      d="M6 13V9C6 5.686 8.686 3 12 3C15.314 3 18 5.686 18 9V13"
                      stroke={theme.colors.ivory}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <rect
                      x="3"
                      y="13"
                      width="18"
                      height="14"
                      rx="4"
                      fill={theme.colors.ivory}
                      fillOpacity="0.88"
                    />
                  </svg>
                </div>

                {/* Date Label */}
                <div
                  style={{
                    fontFamily: theme.fonts.sans,
                    fontSize: 28,
                    fontWeight: 500,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: theme.colors.ivoryMuted,
                    opacity: clockDim,
                    marginBottom: 8,
                  }}
                >
                  LATE NIGHT · STILL AWAKE
                </div>

                {/* Iconic 02:14 Clock */}
                <div
                  style={{
                    fontFamily: theme.fonts.sans,
                    fontSize: 196,
                    fontWeight: 700,
                    lineHeight: 0.96,
                    letterSpacing: "-0.04em",
                    fontVariantNumeric: "tabular-nums",
                    color: theme.colors.ivory,
                    opacity: clockDim,
                    textShadow:
                      "0 12px 45px rgba(244, 239, 234, 0.14), 0 0 80px rgba(230, 57, 70, 0.18)",
                  }}
                >
                  02:14
                </div>
              </div>

              {/* Center Focus Stage: Incoming Glass Notification (Scene 1 -> Scene 2 Hero) */}
              <div
                style={{
                  position: "relative",
                  zIndex: 4,
                  width: "100%",
                  minHeight: 360,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {notifVisible && (
                  <div
                    style={{
                      width: "100%",
                      borderRadius: 36,
                      padding: `${32 + vocalExpand * 14}px ${38}px`,
                      background:
                        "linear-gradient(145deg, rgba(28, 16, 22, 0.88) 0%, rgba(14, 9, 13, 0.94) 100%)",
                      border: `1.5px solid rgba(230, 57, 70, ${(0.24 + vocalExpand * 0.25 + alwaysBloom * 0.3).toFixed(3)})`,
                      boxShadow: `0 28px 70px rgba(0, 0, 0, 0.72), 0 0 ${40 + vocalExpand * 40 + alwaysBloom * 65}px rgba(230, 57, 70, ${(0.18 + alwaysBloom * 0.28).toFixed(3)}), inset 0 1px 0 rgba(244, 239, 234, 0.22)`,
                      opacity: interpolate(notifSpring, [0, 0.4], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      }),
                      transform: `translateY(${interpolate(notifSpring, [0, 1], [60, 0]).toFixed(1)}px) scale(${(interpolate(notifSpring, [0, 1], [0.9, 1]) + vocalExpand * 0.045).toFixed(4)})`,
                    }}
                  >
                    {/* Notification Header */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 22,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                        }}
                      >
                        {/* Minimalist Crimson Monogram Avatar */}
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 16,
                            background:
                              "linear-gradient(135deg, #E63946 0%, #7A1421 100%)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: theme.fonts.serif,
                            fontStyle: "italic",
                            fontWeight: 700,
                            fontSize: 28,
                            color: theme.colors.ivory,
                            boxShadow: `0 0 24px ${theme.colors.crimsonGlow}`,
                          }}
                        >
                          y
                        </div>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          <span
                            style={{
                              fontFamily: theme.fonts.sans,
                              fontSize: 24,
                              fontWeight: 600,
                              color: theme.colors.ivory,
                              letterSpacing: "0.02em",
                            }}
                          >
                            Unread Message
                          </span>
                          <span
                            style={{
                              fontFamily: theme.fonts.sans,
                              fontSize: 18,
                              fontWeight: 500,
                              color: theme.colors.ivoryMuted,
                              letterSpacing: "0.08em",
                              textTransform: "uppercase",
                            }}
                          >
                            {frame < VOCAL_START_FRAME ? "TYPING" : "JUST NOW"}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: "50%",
                          backgroundColor: theme.colors.crimson,
                          boxShadow: `0 0 18px ${theme.colors.crimson}`,
                          opacity: 0.65 + 0.35 * Math.sin(frame * 0.25),
                        }}
                      />
                    </div>

                    {/* Notification Body: Typing dots (6.8s–10.44s) -> Live Synced Opening Lyrics (10.44s–15.14s) */}
                    {frame < VOCAL_START_FRAME ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          height: 54,
                          paddingLeft: 4,
                        }}
                      >
                        {[0, 1, 2].map((dotIdx) => {
                          const bounce = Math.sin(frame * 0.24 - dotIdx * 0.9);
                          return (
                            <div
                              key={dotIdx}
                              style={{
                                width: 13,
                                height: 13,
                                borderRadius: "50%",
                                backgroundColor: theme.colors.ivory,
                                opacity: 0.35 + Math.max(0, bounce) * 0.65,
                                transform: `translateY(${(-Math.max(0, bounce) * 7).toFixed(1)}px)`,
                              }}
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 12,
                          paddingTop: 4,
                        }}
                      >
                        {SCENE_2_LINES.map((line, lineIdx) => (
                          <div
                            key={lineIdx}
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "baseline",
                              columnGap: 18,
                              rowGap: 6,
                            }}
                          >
                            {line.map((w, wordIdx) => {
                              const active = frame >= w.startFrame;
                              const wordSpring = spring({
                                frame: Math.max(0, frame - w.startFrame + 2),
                                fps,
                                config: theme.spring.snappy,
                              });
                              const emotional = isEmotionalWord(w.word);
                              const isAlwaysYou =
                                lineIdx === 1 && emotional;

                              if (!active) {
                                return null;
                              }

                              return (
                                <span
                                  key={`${lineIdx}-${wordIdx}`}
                                  style={{
                                    display: "inline-block",
                                    wordBreak: "keep-all",
                                    fontFamily: emotional
                                      ? theme.fonts.serif
                                      : theme.fonts.sans,
                                    fontStyle: emotional ? "italic" : "normal",
                                    fontWeight: emotional ? 700 : 500,
                                    fontSize: isAlwaysYou
                                      ? 74
                                      : emotional
                                        ? 66
                                        : 54,
                                    lineHeight: 1.08,
                                    letterSpacing: emotional
                                      ? "-0.015em"
                                      : "-0.025em",
                                    color: isAlwaysYou
                                      ? theme.colors.crimson
                                      : theme.colors.ivory,
                                    textShadow: isAlwaysYou
                                      ? `0 0 38px ${theme.colors.crimsonGlow}, 0 0 85px rgba(230, 57, 70, 0.35)`
                                      : emotional
                                        ? "0 0 24px rgba(244, 239, 234, 0.35)"
                                        : undefined,
                                    opacity: wordSpring,
                                    transform: `translateY(${interpolate(wordSpring, [0, 1], [24, 0]).toFixed(1)}px) scale(${interpolate(wordSpring, [0, 1], [0.92, 1]).toFixed(3)})`,
                                  }}
                                >
                                  {w.word}
                                </span>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Section: Minimal Audio-Reactive Now Playing Pill */}
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  opacity: interpolate(dollyScene2, [0, 0.65], [0.92, 0.25], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <div
                  style={{
                    borderRadius: 30,
                    padding: "24px 30px",
                    background: theme.colors.glassFill,
                    border: `1px solid ${theme.colors.glassBorder}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 20,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 20 }}
                  >
                    {/* Minimalist crimson vinyl artwork badge */}
                    <div
                      style={{
                        width: 66,
                        height: 66,
                        borderRadius: 18,
                        background:
                          "radial-gradient(circle at 35% 35%, #E63946 0%, #3E0F18 55%, #0A070B 100%)",
                        border: "1px solid rgba(244, 239, 234, 0.16)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: "50%",
                          backgroundColor: theme.colors.obsidian,
                          border: "2px solid rgba(244, 239, 234, 0.45)",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: theme.fonts.sans,
                          fontSize: 28,
                          fontWeight: 700,
                          color: theme.colors.ivory,
                          letterSpacing: "-0.02em",
                        }}
                      >
                        It&apos;s You
                      </span>
                      <span
                        style={{
                          fontFamily: theme.fonts.sans,
                          fontSize: 22,
                          fontWeight: 400,
                          color: theme.colors.ivoryMuted,
                        }}
                      >
                        Ali Gatie
                      </span>
                    </div>
                  </div>

                  {/* Audio-Reactive Spectrum Bars */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      height: 42,
                    }}
                  >
                    {bars.slice(0, 10).map((val, i) => (
                      <div
                        key={i}
                        style={{
                          width: 5,
                          height: Math.max(8, val * 42),
                          borderRadius: 99,
                          backgroundColor:
                            i === 3 || i === 4
                              ? theme.colors.crimson
                              : theme.colors.ivory,
                          opacity: i === 3 || i === 4 ? 0.95 : 0.65,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Home Indicator Pill */}
                <div
                  style={{
                    width: 240,
                    height: 7,
                    borderRadius: 99,
                    backgroundColor: "rgba(244, 239, 234, 0.32)",
                    margin: "34px auto 0",
                  }}
                />
              </div>
            </div>
          </AbsoluteFill>
        </ParallaxLayer>

        {/* Layer 3: Floating Foreground Bokeh Dust */}
        <DreamcoreForegroundDust intensity={0.85} />
      </CameraRig>
    </ZoomThroughWrapper>
  );
};
