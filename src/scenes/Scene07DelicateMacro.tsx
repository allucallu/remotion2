import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig, ParallaxLayer } from "../engine/CameraRig";
import { WhipPanWrapper } from "../engine/Transitions";
import { useAudioReactive } from "../engine/AudioReactiveContext";
import {
  DreamcoreBackground,
  DreamcoreForegroundDust,
} from "../components/DreamcoreBackdrop";
import { SCENE_7_BEATS, songSecToClipFrame } from "../data/lyrics";
import { isEmotionalWord, theme } from "../theme";

const SCENE_START_FRAME = 1090; // song 41.34s
const SCENE_DURATION = 306; // ends at clip frame 1396 (song 51.54s)

/**
 * Scene 7 — The "I Am Delicate" Moment (Song 41.34s – 51.54s)
 *
 * Archetype: `delicate-invert-macro`
 * - Beat 1 (41.34–43.95s): "Don't break me again," (obsidian + crimson RGB impact)
 * - Beat 2 (43.95–46.24s): "I am delicate" — ULTRA-CALM slow dolly-in, high-contrast
 *   warm off-white soft flash-invert (#F2EDE7 bg / #0A0A0A ink / #B81D29 accent),
 *   glowing outline serif echo behind "delicate", and subtle deterministic micro-boil!
 * - Beat 3 (46.24–51.54s): Snaps back to deep obsidian crimson for
 *   "Please don't break my heart / trust me, I've been broken before" with sharp
 *   4-frame RGB split on "break" and "broken", exiting via Whip-Pan Left into Verse 2!
 */
export const Scene07DelicateMacro: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass } = useAudioReactive();
  const clipFrame = SCENE_START_FRAME + localFrame;

  const delicateStart = songSecToClipFrame(44.0); // 1170
  const delicateWordFrame = songSecToClipFrame(45.1); // 1203
  const pleaseBreakStart = songSecToClipFrame(46.24); // 1237
  const brokenLineStart = songSecToClipFrame(48.84); // 1315

  const isDelicatePhase =
    clipFrame >= delicateStart && clipFrame < pleaseBreakStart;
  const activeBeat =
    clipFrame >= brokenLineStart
      ? 4
      : clipFrame >= pleaseBreakStart
        ? 3
        : isDelicatePhase
          ? 2
          : 1;

  // Deterministic fragile micro-boil (updates subtly every 3 frames during "I am delicate")
  const boilTick = Math.floor(localFrame / 3);
  const boilX = isDelicatePhase ? Math.sin(boilTick * 17.3) * 1.6 : 0;
  const boilY = isDelicatePhase ? Math.cos(boilTick * 23.7) * 1.4 : 0;
  const boilRot = isDelicatePhase ? Math.sin(boilTick * 11.9) * 0.32 : 0;

  // Super-calm slow dolly-in during Delicate, more kinetic tilt on break/broken
  const camZ = isDelicatePhase
    ? interpolate(clipFrame, [delicateStart, pleaseBreakStart], [-20, 68], {
        easing: theme.ease.slowInOut,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(localFrame, [0, SCENE_DURATION], [-40, 85], {
        easing: theme.ease.slowInOut,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const camRY = isDelicatePhase
    ? interpolate(clipFrame, [delicateStart, pleaseBreakStart], [-1.6, 1.6], {
        easing: theme.ease.slowInOut,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : interpolate(localFrame, [0, SCENE_DURATION], [6, -7], {
        easing: theme.ease.slowInOut,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const delicateSpring = spring({
    frame: Math.max(0, clipFrame - delicateWordFrame + 2),
    fps,
    config: theme.spring.smooth,
  });

  return (
    <WhipPanWrapper
      filterId="scene07-whip-out"
      outStartFrame={SCENE_DURATION - 10}
      outDuration={10}
      outDirection="left"
    >
      <CameraRig
        offset={{
          z: camZ,
          rotateY: camRY,
          rotateX: isDelicatePhase ? 0.8 : 2.5,
        }}
        handheldIntensity={isDelicatePhase ? 0.35 : 0.95}
        audioShakeIntensity={isDelicatePhase ? 0.12 : 0.55}
      >
        {/* Layer 1: Switches cleanly to Warm Off-White (#F2EDE7) during "I am delicate" */}
        <DreamcoreBackground
          crimsonBoost={isDelicatePhase ? 0.6 : 1.25}
          lightInvert={isDelicatePhase}
        />

        {/* Layer 1.5 (translateZ(-180px)): Delicate Hairline Frame / Ghost Outline Echo */}
        <ParallaxLayer z={-180} compensateScale={false}>
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              pointerEvents: "none",
            }}
          >
            {isDelicatePhase ? (
              <>
                {/* Crisp minimalist hairline portrait frame echoing fragility */}
                <div
                  style={{
                    position: "absolute",
                    width: 680,
                    height: 980,
                    border: "1px solid rgba(10, 10, 10, 0.14)",
                    transform: `scale(${(0.98 + delicateSpring * 0.03).toFixed(3)})`,
                  }}
                />
                {/* Soft crimson watercolor halo behind "delicate" */}
                <div
                  style={{
                    position: "absolute",
                    width: 640,
                    height: 640,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle, rgba(184, 29, 41, 0.16) 0%, transparent 66%)",
                  }}
                />
              </>
            ) : (
              <div
                style={{
                  fontFamily: theme.fonts.serif,
                  fontStyle: "italic",
                  fontWeight: 700,
                  fontSize: 210,
                  color: "rgba(230, 57, 70, 0.13)",
                  letterSpacing: "-0.03em",
                  whiteSpace: "nowrap",
                  transform: `translateX(${interpolate(localFrame, [0, SCENE_DURATION], [-40, 45]).toFixed(1)}px)`,
                }}
              >
                {activeBeat >= 4 ? "broken before" : "don't break"}
              </div>
            )}
          </AbsoluteFill>
        </ParallaxLayer>

        {/* Layer 2: Main Typography inside 9:16 Safe Area */}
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
            {/* BEAT 1: "Don't break me again," */}
            {activeBeat === 1 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  alignItems: "baseline",
                  columnGap: 20,
                  rowGap: 14,
                  maxWidth: 820,
                }}
              >
                {SCENE_7_BEATS.dontBreakAgain.map((w, i) => {
                  if (clipFrame < w.startFrame) return null;
                  const emotional = isEmotionalWord(w.word);
                  const p = spring({
                    frame: Math.max(0, clipFrame - w.startFrame + 3),
                    fps,
                    config: emotional
                      ? theme.spring.impact
                      : theme.spring.snappy,
                  });
                  return (
                    <span
                      key={i}
                      style={{
                        display: "inline-block",
                        wordBreak: "keep-all",
                        fontFamily: emotional
                          ? theme.fonts.serif
                          : theme.fonts.sans,
                        fontStyle: emotional ? "italic" : "normal",
                        fontWeight: emotional ? 700 : 400,
                        fontSize: emotional ? 156 : 64,
                        lineHeight: 0.98,
                        color: emotional
                          ? theme.colors.crimson
                          : theme.colors.ivory,
                        textShadow: emotional
                          ? `0 0 55px ${theme.colors.crimsonGlow}`
                          : undefined,
                        opacity: p,
                        transform: `translateY(${interpolate(p, [0, 1], [38, 0]).toFixed(1)}px) scale(${interpolate(p, [0, 1], [0.86, 1]).toFixed(3)})`,
                      }}
                    >
                      {w.word}
                    </span>
                  );
                })}
              </div>
            )}

            {/* BEAT 2: "I am delicate" — High-Contrast Warm Invert + Glowing Outline Serif + Micro-Boil */}
            {activeBeat === 2 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  maxWidth: 840,
                  transform: `translate3d(${boilX.toFixed(2)}px, ${boilY.toFixed(2)}px, 0) rotate(${boilRot.toFixed(2)}deg)`,
                }}
              >
                {/* "I am" */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 18,
                  }}
                >
                  {SCENE_7_BEATS.delicate.slice(0, 2).map((w, i) => {
                    if (clipFrame < w.startFrame) return null;
                    const p = spring({
                      frame: Math.max(0, clipFrame - w.startFrame + 2),
                      fps,
                      config: theme.spring.smooth,
                    });
                    return (
                      <span
                        key={i}
                        style={{
                          display: "inline-block",
                          wordBreak: "keep-all",
                          fontFamily: theme.fonts.sans,
                          fontSize: 48,
                          fontWeight: 500,
                          letterSpacing: "0.22em",
                          textTransform: "uppercase",
                          color: "rgba(10, 10, 10, 0.72)",
                          opacity: p,
                          transform: `translateY(${interpolate(p, [0, 1], [20, 0]).toFixed(1)}px)`,
                        }}
                      >
                        {w.word}
                      </span>
                    );
                  })}
                </div>

                {/* "delicate" with layered glowing outline serif */}
                {clipFrame >= delicateWordFrame && (
                  <div
                    style={{
                      position: "relative",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    {/* Glowing Outline Serif Offset Layer */}
                    <span
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        fontFamily: theme.fonts.serif,
                        fontStyle: "italic",
                        fontWeight: 700,
                        fontSize: 174,
                        lineHeight: 0.94,
                        letterSpacing: "-0.03em",
                        color: "transparent",
                        WebkitTextStroke: `2px ${theme.colors.invertAccent}`,
                        opacity: delicateSpring * 0.45,
                        transform: `translate3d(${(boilX * -1.8 + 6).toFixed(1)}px, ${(boilY * -1.8 + 6).toFixed(1)}px, 0)`,
                        filter: "drop-shadow(0 0 18px rgba(184, 29, 41, 0.35))",
                      }}
                    >
                      delicate
                    </span>

                    {/* Primary High-Contrast Obsidian Ink Word */}
                    <span
                      style={{
                        position: "relative",
                        display: "inline-block",
                        wordBreak: "keep-all",
                        fontFamily: theme.fonts.serif,
                        fontStyle: "italic",
                        fontWeight: 700,
                        fontSize: 174,
                        lineHeight: 0.94,
                        letterSpacing: "-0.03em",
                        color: theme.colors.invertInk,
                        opacity: delicateSpring,
                        transform: `translateY(${interpolate(delicateSpring, [0, 1], [28, 0]).toFixed(1)}px) scale(${interpolate(delicateSpring, [0, 1], [0.92, 1]).toFixed(4)})`,
                      }}
                    >
                      delicate
                    </span>
                  </div>
                )}

                {/* Delicate thin horizontal hairline */}
                <div
                  style={{
                    marginTop: 18,
                    width: interpolate(delicateSpring, [0, 1], [0, 220]),
                    height: 1.5,
                    background: `linear-gradient(90deg, transparent, ${theme.colors.invertAccent}, transparent)`,
                  }}
                />
              </div>
            )}

            {/* BEAT 3: "Please don't break my heart," */}
            {activeBeat === 3 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  alignItems: "baseline",
                  columnGap: 20,
                  rowGap: 14,
                  maxWidth: 840,
                }}
              >
                {SCENE_7_BEATS.pleaseBreak.map((w, i) => {
                  if (clipFrame < w.startFrame) return null;
                  const emotional = isEmotionalWord(w.word);
                  const isHeart = w.word.toLowerCase().includes("heart");
                  const p = spring({
                    frame: Math.max(0, clipFrame - w.startFrame + 3),
                    fps,
                    config: emotional
                      ? theme.spring.impact
                      : theme.spring.snappy,
                  });
                  return (
                    <span
                      key={i}
                      style={{
                        display: "inline-block",
                        wordBreak: "keep-all",
                        fontFamily:
                          emotional || isHeart
                            ? theme.fonts.serif
                            : theme.fonts.sans,
                        fontStyle: emotional || isHeart ? "italic" : "normal",
                        fontWeight: emotional ? 700 : 500,
                        fontSize: emotional ? 164 : isHeart ? 112 : 60,
                        lineHeight: 0.96,
                        color: emotional
                          ? theme.colors.crimson
                          : theme.colors.ivory,
                        textShadow: emotional
                          ? `0 0 ${54 + bass * 35}px ${theme.colors.crimsonGlow}`
                          : undefined,
                        opacity: p,
                        transform: `translateY(${interpolate(p, [0, 1], [40, 0]).toFixed(1)}px) scale(${interpolate(p, [0, 1], [0.86, 1]).toFixed(3)})`,
                      }}
                    >
                      {w.word}
                    </span>
                  );
                })}
              </div>
            )}

            {/* BEAT 4: "trust me, I've been broken before" */}
            {activeBeat === 4 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  alignItems: "baseline",
                  columnGap: 18,
                  rowGap: 12,
                  maxWidth: 840,
                }}
              >
                {SCENE_7_BEATS.brokenBefore.map((w, i) => {
                  if (clipFrame < w.startFrame) return null;
                  const emotional = isEmotionalWord(w.word);
                  const p = spring({
                    frame: Math.max(0, clipFrame - w.startFrame + 3),
                    fps,
                    config: emotional
                      ? theme.spring.impact
                      : theme.spring.snappy,
                  });
                  return (
                    <span
                      key={i}
                      style={{
                        display: "inline-block",
                        wordBreak: "keep-all",
                        fontFamily: emotional
                          ? theme.fonts.serif
                          : theme.fonts.sans,
                        fontStyle: emotional ? "italic" : "normal",
                        fontWeight: emotional ? 700 : 500,
                        fontSize: emotional ? 160 : 56,
                        lineHeight: 0.98,
                        color: emotional
                          ? theme.colors.crimson
                          : theme.colors.ivory,
                        textShadow: emotional
                          ? `0 0 60px ${theme.colors.crimsonGlow}, 0 0 120px rgba(230, 57, 70, 0.42)`
                          : undefined,
                        opacity: p,
                        transform: `translateY(${interpolate(p, [0, 1], [42, 0]).toFixed(1)}px) scale(${interpolate(p, [0, 1], [0.85, 1]).toFixed(3)})`,
                      }}
                    >
                      {w.word}
                    </span>
                  );
                })}
              </div>
            )}
          </AbsoluteFill>
        </ParallaxLayer>

        {/* Layer 3: Foreground Bokeh Dust */}
        <DreamcoreForegroundDust
          intensity={isDelicatePhase ? 0.6 : 1.05}
          lightInvert={isDelicatePhase}
        />
      </CameraRig>
    </WhipPanWrapper>
  );
};
