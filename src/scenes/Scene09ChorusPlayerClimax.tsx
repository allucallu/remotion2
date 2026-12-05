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
import {
  CLIP_START_SEC,
  SCENE_9_KARAOKE_LINES,
  songSecToClipFrame,
} from "../data/lyrics";
import { isEmotionalWord, theme } from "../theme";

const SCENE_START_FRAME = 1980; // 4-frame overlap beneath Scene 8 zoom-through (song 70.98s)
const SCENE_DURATION = 570; // ends cleanly at clip frame 2550 (song 90.00s / 01:30)

// Rapid Whip-Pan Full-Screen Hero Drop Windows ("ALWAYS" / "YOU")
const DROP_1_START = songSecToClipFrame(73.32); // 2050
const DROP_1_END = songSecToClipFrame(74.98); // 2099
const DROP_1_ALWAYS = songSecToClipFrame(73.42); // 2053
const DROP_1_YOU = songSecToClipFrame(73.76); // 2063

const DROP_2_START = songSecToClipFrame(83.12); // 2344 (whip-in settles right before 2351 flash-invert)
const DROP_2_END = songSecToClipFrame(85.2); // 2406
const DROP_2_ALWAYS = songSecToClipFrame(83.36); // 2351
const DROP_2_YOU = songSecToClipFrame(83.8); // 2364

const formatClock = (totalSec: number): string => {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

/**
 * Full-Screen Hero Cutaway Intercut on "ALWAYS" / "YOU"
 */
const HeroWhipDrop: React.FC<{
  clipFrame: number;
  alwaysFrame: number;
  youFrame: number;
  enableLightInvert: boolean;
}> = ({ clipFrame, alwaysFrame, youFrame, enableLightInvert }) => {
  const { fps } = useVideoConfig();
  const { bass } = useAudioReactive();

  const isLightInvert =
    enableLightInvert &&
    clipFrame >= alwaysFrame &&
    clipFrame < alwaysFrame + 2;

  const alwaysSpring = spring({
    frame: Math.max(0, clipFrame - alwaysFrame + 3),
    fps,
    config: theme.spring.impact,
  });
  const youSpring = spring({
    frame: Math.max(0, clipFrame - youFrame + 3),
    fps,
    config: theme.spring.impact,
  });

  const primaryColor = isLightInvert
    ? theme.colors.invertInk
    : theme.colors.ivory;
  const accentColor = isLightInvert
    ? theme.colors.invertAccent
    : theme.colors.crimson;

  return (
    <CameraRig
      offset={{
        z: interpolate(clipFrame - alwaysFrame, [-4, 48], [-30, 95], {
          easing: theme.ease.premium,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        rotateY: interpolate(clipFrame - alwaysFrame, [-4, 48], [-8, 7], {
          easing: theme.ease.slowInOut,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
      handheldIntensity={1.2}
      audioShakeIntensity={0.8}
    >
      <DreamcoreBackground crimsonBoost={1.45} lightInvert={isLightInvert} />

      {/* Ghost Echo Serif Layer at translateZ(-180px) */}
      <ParallaxLayer z={-180} compensateScale={false}>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 860,
              height: 860,
              borderRadius: "50%",
              transform: `scale(${(0.95 + bass * 0.25).toFixed(3)})`,
              background: isLightInvert
                ? "radial-gradient(circle, rgba(184, 29, 41, 0.18) 0%, transparent 66%)"
                : `radial-gradient(circle, ${theme.colors.crimsonGlow} 0%, rgba(42, 13, 20, 0.45) 44%, transparent 72%)`,
              opacity: isLightInvert ? 0.25 : 0.62,
            }}
          />
          <div
            style={{
              fontFamily: theme.fonts.serif,
              fontStyle: "italic",
              fontWeight: 700,
              fontSize: 235,
              color: isLightInvert
                ? "rgba(10, 10, 10, 0.1)"
                : "rgba(230, 57, 70, 0.18)",
              letterSpacing: "-0.03em",
              whiteSpace: "nowrap",
            }}
          >
            ALWAYS YOU
          </div>
        </AbsoluteFill>
      </ParallaxLayer>

      {/* Main Colossal Hero Typography inside 9:16 Safe Area */}
      <ParallaxLayer depth="midground">
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingTop: theme.safeArea.top,
            paddingBottom: theme.safeArea.bottom,
            paddingLeft: theme.safeArea.left,
            paddingRight: theme.safeArea.right,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <div
              style={{
                fontFamily: theme.fonts.sans,
                fontSize: 122,
                fontWeight: 800,
                letterSpacing: "0.08em",
                lineHeight: 0.96,
                textTransform: "uppercase",
                color: primaryColor,
                wordBreak: "keep-all",
                textShadow: isLightInvert
                  ? "none"
                  : "0 0 42px rgba(244, 239, 234, 0.3)",
                opacity: alwaysSpring,
                transform: `translateY(${interpolate(alwaysSpring, [0, 1], [46, 0]).toFixed(1)}px) scale(${interpolate(alwaysSpring, [0, 1], [0.85, 1]).toFixed(3)})`,
              }}
            >
              ALWAYS
            </div>

            {clipFrame >= youFrame - 1 && (
              <div
                style={{
                  fontFamily: theme.fonts.serif,
                  fontStyle: "italic",
                  fontWeight: 700,
                  fontSize: 232,
                  lineHeight: 0.86,
                  letterSpacing: "-0.035em",
                  color: accentColor,
                  wordBreak: "keep-all",
                  textShadow: isLightInvert
                    ? "none"
                    : `0 0 ${62 + bass * 42}px ${theme.colors.crimsonGlow}, 0 0 135px rgba(230, 57, 70, 0.52)`,
                  opacity: youSpring,
                  transform: `translateY(${interpolate(youSpring, [0, 1], [54, 0]).toFixed(1)}px) scale(${interpolate(youSpring, [0, 1], [0.8, 1]).toFixed(3)})`,
                }}
              >
                you
              </div>
            )}
          </div>
        </AbsoluteFill>
      </ParallaxLayer>

      <DreamcoreForegroundDust intensity={1.3} lightInvert={isLightInvert} />
    </CameraRig>
  );
};

/**
 * Scene 9 — Chorus Climax: Cinematic 3D Music Player + Whip-Pan Hero Drops
 * (Song 01:10.98 – 01:30.00, Clip Frames 1980 – 2550)
 *
 * Archetype: `cinematic-music-player-whip`
 * - 3D orbit-tilted Cinematic Music Player with live album vinyl bloom,
 *   audio-reactive spectrum bars, real-time scrub timeline (`1:11 -> 1:30`),
 *   and vertical Karaoke Lyric Scroll with SVG directional motion blur during
 *   line shifts.
 * - Intercut with rapid Whip-Pan cutaways to full-screen hero typography on
 *   "ALWAYS / YOU" at 73.42s and 83.36s (with 2-frame warm off-white invert!).
 * - Resolves cleanly into obsidian fade right at 01:30.00 (clip frame 2550).
 */
export const Scene09ChorusPlayerClimax: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass, mids, bars } = useAudioReactive();
  const clipFrame = SCENE_START_FRAME + localFrame;
  const currentSongSec = CLIP_START_SEC + clipFrame / fps;

  // Determine whether we are currently inside one of the two full-screen Whip-Pan Hero drops
  const inDrop1 = clipFrame >= DROP_1_START && clipFrame < DROP_1_END;
  const inDrop2 = clipFrame >= DROP_2_START && clipFrame < DROP_2_END;

  // Active karaoke line index + spring scroll with directional motion blur on transitions
  let activeLineIdx = 0;
  for (let i = 0; i < SCENE_9_KARAOKE_LINES.length; i++) {
    if (clipFrame >= SCENE_9_KARAOKE_LINES[i].startFrame) {
      activeLineIdx = i;
    }
  }

  // Accumulated spring scroll offset so each line glides smoothly into center focus
  const LINE_SLOT_HEIGHT = 175;
  let scrollPos = 0;
  let scrollVelocityBlur = 0;

  for (let i = 1; i < SCENE_9_KARAOKE_LINES.length; i++) {
    const startF = SCENE_9_KARAOKE_LINES[i].startFrame;
    const p = spring({
      frame: Math.max(0, clipFrame - startF),
      fps,
      config: theme.spring.snappy,
    });
    scrollPos += p * LINE_SLOT_HEIGHT;

    // Velocity-proportional vertical motion blur during the 9-frame scroll shift
    const delta = clipFrame - startF;
    if (delta >= 0 && delta < 9) {
      const vBlur = interpolate(delta, [0, 3, 8], [14, 9, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      if (vBlur > scrollVelocityBlur) scrollVelocityBlur = vBlur;
    }
  }

  // Smooth 3D orbit-tilt camera sweep for the Cinematic Music Player
  const orbitRY = Math.sin(localFrame * 0.022) * 10.5;
  const orbitRX = 5.2 + Math.cos(localFrame * 0.018) * 2.8;
  const orbitZ = interpolate(
    localFrame,
    [0, SCENE_DURATION - 45, SCENE_DURATION],
    [-25, 45, -35],
    {
      easing: theme.ease.slowInOut,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Clean closing fade to obsidian over the final 16 frames (01:29.47 -> 01:30.00)
  const outroFade = interpolate(
    localFrame,
    [SCENE_DURATION - 16, SCENE_DURATION],
    [0, 1],
    {
      easing: theme.ease.premium,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const songProgressPct = Math.min(100, (currentSongSec / 214.41) * 100);
  const hasKaraokeBlur = scrollVelocityBlur > 0.35;

  return (
    <AbsoluteFill>
      {/* LAYER A: Cinematic 3D Music Player (visible outside Whip-Pan Hero Drops) */}
      {!inDrop1 && !inDrop2 && (
        <ZoomThroughWrapper
          inStartFrame={0}
          inDuration={14}
          transformOrigin="50% 50%"
        >
          <CameraRig
            offset={{
              z: orbitZ,
              rotateX: orbitRX,
              rotateY: orbitRY,
              rotateZ: Math.sin(localFrame * 0.016) * 1.4,
            }}
            handheldIntensity={0.85}
            audioShakeIntensity={0.55}
          >
            <DreamcoreBackground crimsonBoost={1.2 + bass * 0.35} />

            {/* Midground 3D Orbit-Tilted Music Player Slab */}
            <ParallaxLayer depth="midground">
              <AbsoluteFill
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  paddingTop: theme.safeArea.top,
                  paddingBottom: theme.safeArea.bottom - 90,
                }}
              >
                <div
                  style={{
                    width: 800,
                    height: 1290,
                    borderRadius: 56,
                    padding: "46px 48px 50px",
                    background:
                      "linear-gradient(155deg, rgba(24, 14, 19, 0.9) 0%, rgba(9, 7, 10, 0.95) 56%, rgba(30, 10, 16, 0.92) 100%)",
                    border: "1.5px solid rgba(244, 239, 234, 0.16)",
                    boxShadow: `0 60px 150px rgba(0, 0, 0, 0.88), 0 0 ${60 + bass * 55}px rgba(230, 57, 70, ${(0.18 + mids * 0.14).toFixed(3)}), inset 0 1px 0 rgba(244, 239, 234, 0.22)`,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    overflow: "hidden",
                  }}
                >
                  {/* Top Header: Vinyl Cover + Track Meta + Live Equalizer */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 20,
                      paddingBottom: 24,
                      borderBottom: "1px solid rgba(244, 239, 234, 0.09)",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 22 }}
                    >
                      {/* Rotating Crimson Vinyl Artwork */}
                      <div
                        style={{
                          width: 96,
                          height: 96,
                          borderRadius: 24,
                          background:
                            "radial-gradient(circle at 38% 36%, #E63946 0%, #52111D 48%, #090609 100%)",
                          border: "1px solid rgba(244, 239, 234, 0.2)",
                          boxShadow: `0 0 ${28 + bass * 26}px ${theme.colors.crimsonSoft}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transform: `rotate(${(localFrame * 1.4).toFixed(1)}deg)`,
                        }}
                      >
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: "50%",
                            backgroundColor: theme.colors.obsidian,
                            border: "2px solid rgba(244, 239, 234, 0.55)",
                          }}
                        />
                      </div>

                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: theme.fonts.sans,
                            fontSize: 34,
                            fontWeight: 700,
                            color: theme.colors.ivory,
                            letterSpacing: "-0.025em",
                          }}
                        >
                          It&apos;s You
                        </span>
                        <span
                          style={{
                            fontFamily: theme.fonts.sans,
                            fontSize: 22,
                            fontWeight: 500,
                            color: theme.colors.ivoryMuted,
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                          }}
                        >
                          Ali Gatie · Now Playing
                        </span>
                      </div>
                    </div>

                    {/* Audio-Reactive Bars */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                        height: 48,
                      }}
                    >
                      {bars.slice(0, 12).map((val, idx) => (
                        <div
                          key={idx}
                          style={{
                            width: 5,
                            height: Math.max(8, val * 48),
                            borderRadius: 99,
                            backgroundColor:
                              idx >= 4 && idx <= 7
                                ? theme.colors.crimson
                                : theme.colors.ivory,
                            opacity: idx >= 4 && idx <= 7 ? 0.95 : 0.65,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Center Karaoke Lyrics Scroll Viewport with Vertical Motion Blur on Shifts */}
                  <div
                    style={{
                      position: "relative",
                      flex: 1,
                      marginTop: 20,
                      marginBottom: 20,
                      overflow: "hidden",
                      maskImage:
                        "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 80%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 20%, rgba(0,0,0,1) 80%, transparent 100%)",
                    }}
                  >
                    {hasKaraokeBlur && (
                      <svg
                        width={0}
                        height={0}
                        style={{ position: "absolute", pointerEvents: "none" }}
                        aria-hidden="true"
                      >
                        <defs>
                          <filter
                            id="karaoke-scroll-blur"
                            x="-5%"
                            y="-20%"
                            width="110%"
                            height="140%"
                          >
                            <feGaussianBlur
                              in="SourceGraphic"
                              stdDeviation={`0 ${scrollVelocityBlur.toFixed(1)}`}
                            />
                          </filter>
                        </defs>
                      </svg>
                    )}

                    <div
                      style={{
                        position: "absolute",
                        top: 280,
                        left: 0,
                        right: 0,
                        transform: `translateY(${(-scrollPos).toFixed(1)}px)`,
                        filter: hasKaraokeBlur
                          ? "url(#karaoke-scroll-blur)"
                          : "none",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      {SCENE_9_KARAOKE_LINES.map((line, lIdx) => {
                        const isActive = lIdx === activeLineIdx;
                        const isPast = lIdx < activeLineIdx;
                        const rowOpacity = isActive ? 1 : isPast ? 0.24 : 0.22;

                        return (
                          <div
                            key={line.id}
                            style={{
                              height: LINE_SLOT_HEIGHT,
                              display: "flex",
                              flexWrap: "wrap",
                              alignContent: "center",
                              alignItems: "baseline",
                              columnGap: 16,
                              rowGap: 6,
                              opacity: rowOpacity,
                              transform: `scale(${isActive ? 1.03 : 0.94})`,
                              transformOrigin: "left center",
                            }}
                          >
                            {line.words.map((w, wIdx) => {
                              const spoken = clipFrame >= w.startFrame;
                              const emotional = isEmotionalWord(w.word);
                              const wordAlpha = isActive
                                ? spoken
                                  ? 1
                                  : 0.28
                                : 0.9;

                              return (
                                <span
                                  key={wIdx}
                                  style={{
                                    display: "inline-block",
                                    wordBreak: "keep-all",
                                    fontFamily: emotional
                                      ? theme.fonts.serif
                                      : theme.fonts.sans,
                                    fontStyle: emotional ? "italic" : "normal",
                                    fontWeight: emotional
                                      ? 700
                                      : isActive
                                        ? 600
                                        : 500,
                                    fontSize: emotional
                                      ? isActive
                                        ? 68
                                        : 54
                                      : isActive
                                        ? 52
                                        : 44,
                                    lineHeight: 1.14,
                                    letterSpacing: "-0.02em",
                                    color:
                                      emotional && spoken && isActive
                                        ? theme.colors.crimson
                                        : theme.colors.ivory,
                                    textShadow:
                                      emotional && spoken && isActive
                                        ? `0 0 38px ${theme.colors.crimsonGlow}`
                                        : undefined,
                                    opacity: wordAlpha,
                                  }}
                                >
                                  {w.word}
                                </span>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Timeline Scrubber + Minimal Transport Icons (Pure SVG) */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 20,
                      paddingTop: 22,
                      borderTop: "1px solid rgba(244, 239, 234, 0.09)",
                    }}
                  >
                    {/* Progress Bar */}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: 6,
                          borderRadius: 99,
                          backgroundColor: "rgba(244, 239, 234, 0.14)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${songProgressPct.toFixed(2)}%`,
                            height: "100%",
                            borderRadius: 99,
                            background: `linear-gradient(90deg, ${theme.colors.ivory}, ${theme.colors.crimson})`,
                            boxShadow: `0 0 16px ${theme.colors.crimsonGlow}`,
                          }}
                        />
                      </div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontFamily: theme.fonts.sans,
                          fontSize: 20,
                          fontWeight: 500,
                          fontVariantNumeric: "tabular-nums",
                          color: theme.colors.ivoryMuted,
                        }}
                      >
                        <span>{formatClock(currentSongSec)}</span>
                        <span>3:34</span>
                      </div>
                    </div>

                    {/* Minimal Transport Row */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 64,
                      }}
                    >
                      {/* Prev */}
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 28 28"
                        fill="none"
                      >
                        <path
                          d="M6 6V22M22 6L10 14L22 22V6Z"
                          fill={theme.colors.ivory}
                          fillOpacity="0.65"
                        />
                      </svg>
                      {/* Pause Circle */}
                      <div
                        style={{
                          width: 72,
                          height: 72,
                          borderRadius: "50%",
                          backgroundColor: theme.colors.ivory,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: `0 0 ${24 + bass * 26}px rgba(244, 239, 234, 0.28)`,
                        }}
                      >
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <rect
                            x="5"
                            y="4"
                            width="4.5"
                            height="16"
                            rx="1.5"
                            fill={theme.colors.obsidian}
                          />
                          <rect
                            x="14.5"
                            y="4"
                            width="4.5"
                            height="16"
                            rx="1.5"
                            fill={theme.colors.obsidian}
                          />
                        </svg>
                      </div>
                      {/* Next */}
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 28 28"
                        fill="none"
                      >
                        <path
                          d="M22 6V22M6 6L18 14L6 22V6Z"
                          fill={theme.colors.ivory}
                          fillOpacity="0.65"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </AbsoluteFill>
            </ParallaxLayer>

            <DreamcoreForegroundDust intensity={0.9} />
          </CameraRig>
        </ZoomThroughWrapper>
      )}

      {/* LAYER B1: Rapid Whip-Pan Hero Drop 1 ("ALWAYS YOU" @ 73.42s) */}
      {inDrop1 && (
        <WhipPanWrapper
          filterId="scene09-drop1-whip"
          inStartFrame={DROP_1_START - SCENE_START_FRAME}
          inDuration={7}
          inDirection="left"
          outStartFrame={DROP_1_END - SCENE_START_FRAME - 7}
          outDuration={7}
          outDirection="right"
        >
          <HeroWhipDrop
            clipFrame={clipFrame}
            alwaysFrame={DROP_1_ALWAYS}
            youFrame={DROP_1_YOU}
            enableLightInvert={false}
          />
        </WhipPanWrapper>
      )}

      {/* LAYER B2: Rapid Whip-Pan Hero Drop 2 ("ALWAYS YOU" @ 83.36s + 2f Warm Flash-Invert!) */}
      {inDrop2 && (
        <WhipPanWrapper
          filterId="scene09-drop2-whip"
          inStartFrame={DROP_2_START - SCENE_START_FRAME}
          inDuration={6}
          inDirection="left"
          outStartFrame={DROP_2_END - SCENE_START_FRAME - 7}
          outDuration={7}
          outDirection="right"
        >
          <HeroWhipDrop
            clipFrame={clipFrame}
            alwaysFrame={DROP_2_ALWAYS}
            youFrame={DROP_2_YOU}
            enableLightInvert
          />
        </WhipPanWrapper>
      )}

      {/* Clean Closing Fade to Obsidian right at 01:30.00 */}
      {outroFade > 0.001 && (
        <AbsoluteFill
          style={{
            backgroundColor: theme.colors.obsidian,
            opacity: outroFade,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
