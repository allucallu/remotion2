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
import { SCENE_6_BEATS, songSecToClipFrame } from "../data/lyrics";
import { isEmotionalWord, theme } from "../theme";

const SCENE_START_FRAME = 768; // 4-frame overlap beneath Scene 5 zoom-through (song 30.60s)
const SCENE_DURATION = 322; // ends at clip frame 1090 (song 41.34s)

/**
 * Scene 6 — Pre-Chorus 1 Emotional Swell (Song 30.60s – 41.34s)
 *
 * Archetype: `dreamcore-3d-kinetic`
 * - Completely outside Phone UI: colossal 3D typography + layered ghost/echo
 *   italic serif at translateZ(-180px) + thick crimson optical bloom.
 * - Sharp 4-frame chromatic aberration (RGB split) & micro fracture offset
 *   precisely on "break" (32.52s) and "broken" (40.08s).
 * - Four rhythmic emotional sub-beats:
 *   1. "So please, don't BREAK my heart"
 *   2. "don't TEAR me APART" (tension pull-apart motion)
 *   3. "I know how it starts,"
 *   4. "trust me, I've been BROKEN before"
 */
export const Scene06PreChorusBreak: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass, mids } = useAudioReactive();
  const clipFrame = SCENE_START_FRAME + localFrame;

  const beat2Start = songSecToClipFrame(34.02); // 871 ("don't tear me apart")
  const beat3Start = songSecToClipFrame(36.26); // 938 ("I know how it starts,")
  const beat4Start = songSecToClipFrame(38.78); // 1013 ("trust me, I've been broken before")
  const breakHit = songSecToClipFrame(32.52); // 826
  const tearHit = songSecToClipFrame(34.74); // 892
  const brokenHit = songSecToClipFrame(40.08); // 1052

  const activeBeat =
    clipFrame >= beat4Start
      ? 4
      : clipFrame >= beat3Start
        ? 3
        : clipFrame >= beat2Start
          ? 2
          : 1;

  // Dynamic 3D orbit-tilt that builds tension toward "broken before"
  const camZ = interpolate(localFrame, [0, SCENE_DURATION], [-65, 110], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camRY =
    interpolate(localFrame, [0, SCENE_DURATION], [-9, 9], {
      easing: theme.ease.slowInOut,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    (clipFrame >= breakHit && clipFrame < breakHit + 6 ? 2.8 : 0) +
    (clipFrame >= brokenHit && clipFrame < brokenHit + 6 ? -3.2 : 0);
  const camRX = interpolate(localFrame, [0, SCENE_DURATION], [5, -4], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Tension pull-apart spread during "don't tear me apart"
  const tearSpread = interpolate(clipFrame, [tearHit, tearHit + 36], [0, 38], {
    easing: theme.ease.premium,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Fracture micro-kick on "break" & "broken"
  const breakShock = interpolate(clipFrame, [breakHit, breakHit + 12], [1, 0], {
    easing: theme.ease.premium,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const brokenShock = interpolate(
    clipFrame,
    [brokenHit, brokenHit + 14],
    [1, 0],
    {
      easing: theme.ease.premium,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Echo text for deep -180px parallax plane
  const echoMain =
    activeBeat === 1
      ? "break my heart"
      : activeBeat === 2
        ? "tear apart"
        : activeBeat === 3
          ? "how it starts"
          : "broken before";

  return (
    <ZoomThroughWrapper inStartFrame={0} inDuration={14} transformOrigin="50% 50%">
      <CameraRig
        offset={{
          z: camZ + (breakShock + brokenShock) * 42,
          rotateX: camRX,
          rotateY: camRY,
          rotateZ: interpolate(localFrame, [0, SCENE_DURATION], [-1.2, 1.4], {
            easing: theme.ease.slowInOut,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
        handheldIntensity={1.1}
        audioShakeIntensity={0.65}
      >
        {/* Layer 1: Dark Wine-Crimson Swell */}
        <DreamcoreBackground
          crimsonBoost={1.25 + (breakShock + brokenShock) * 0.6}
        />

        {/* Layer 1.5 (translateZ(-180px)): Layered Ghost / Echo Italic Serif + Optical Bloom */}
        <ParallaxLayer z={-180} compensateScale={false}>
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              pointerEvents: "none",
            }}
          >
            {/* Heavy optical bloom core pulsing with bass & impact */}
            <div
              style={{
                position: "absolute",
                width: 900,
                height: 900,
                borderRadius: "50%",
                transform: `scale(${(0.95 + bass * 0.24 + (breakShock + brokenShock) * 0.25).toFixed(3)})`,
                opacity: Math.min(
                  0.72,
                  0.28 + mids * 0.2 + (breakShock + brokenShock) * 0.3,
                ),
                background: `radial-gradient(circle, ${theme.colors.crimsonGlow} 0%, rgba(42, 13, 20, 0.5) 42%, transparent 72%)`,
              }}
            />

            {/* Deep Ghost Echo Upper */}
            <div
              style={{
                position: "absolute",
                top: "26%",
                fontFamily: theme.fonts.serif,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 196,
                letterSpacing: "-0.03em",
                color: "rgba(230, 57, 70, 0.16)",
                whiteSpace: "nowrap",
                transform: `translateX(${interpolate(localFrame, [0, SCENE_DURATION], [55, -65]).toFixed(1)}px)`,
              }}
            >
              {echoMain}
            </div>

            {/* Deep Ghost Echo Lower */}
            <div
              style={{
                position: "absolute",
                bottom: "24%",
                fontFamily: theme.fonts.serif,
                fontStyle: "italic",
                fontWeight: 400,
                fontSize: 174,
                letterSpacing: "-0.02em",
                color: "rgba(244, 239, 234, 0.08)",
                whiteSpace: "nowrap",
                transform: `translateX(${interpolate(localFrame, [0, SCENE_DURATION], [-65, 55]).toFixed(1)}px)`,
              }}
            >
              {activeBeat >= 4 ? "broken" : "don't break"}
            </div>
          </AbsoluteFill>
        </ParallaxLayer>

        {/* Layer 2: Colossal 3D Pre-Chorus Typography inside Safe Area */}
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
            {/* BEAT 1: "So please, don't break my heart," */}
            {activeBeat === 1 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  maxWidth: 840,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    alignItems: "baseline",
                    columnGap: 20,
                    rowGap: 14,
                  }}
                >
                  {SCENE_6_BEATS.breakHeart.map((w, i) => {
                    if (clipFrame < w.startFrame) return null;
                    const p = spring({
                      frame: Math.max(0, clipFrame - w.startFrame + 3),
                      fps,
                      config: isEmotionalWord(w.word)
                        ? theme.spring.impact
                        : theme.spring.snappy,
                    });
                    const isBreak = isEmotionalWord(w.word);
                    const isHeart = w.word.toLowerCase().includes("heart");
                    return (
                      <span
                        key={i}
                        style={{
                          display: "inline-block",
                          wordBreak: "keep-all",
                          fontFamily:
                            isBreak || isHeart
                              ? theme.fonts.serif
                              : theme.fonts.sans,
                          fontStyle: isBreak || isHeart ? "italic" : "normal",
                          fontWeight: isBreak ? 700 : isHeart ? 600 : 400,
                          fontSize: isBreak ? 164 : isHeart ? 114 : 62,
                          lineHeight: 0.98,
                          letterSpacing: isBreak ? "-0.03em" : "-0.02em",
                          color: isBreak
                            ? theme.colors.crimson
                            : theme.colors.ivory,
                          textShadow: isBreak
                            ? `0 0 58px ${theme.colors.crimsonGlow}, 0 0 120px rgba(230, 57, 70, 0.45)`
                            : undefined,
                          opacity: p,
                          transform: `translateY(${interpolate(p, [0, 1], [44, 0]).toFixed(1)}px) scale(${interpolate(p, [0, 1], [0.84, 1]).toFixed(3)}) translateX(${isBreak ? (breakShock * 12).toFixed(1) : "0"}px)`,
                        }}
                      >
                        {w.word}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* BEAT 2: "don't tear me apart" (with dramatic horizontal pull-apart) */}
            {activeBeat === 2 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  maxWidth: 840,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    alignItems: "baseline",
                    columnGap: 22,
                    rowGap: 12,
                  }}
                >
                  {SCENE_6_BEATS.tearApart.map((w, i) => {
                    if (clipFrame < w.startFrame) return null;
                    const p = spring({
                      frame: Math.max(0, clipFrame - w.startFrame + 3),
                      fps,
                      config: theme.spring.impact,
                    });
                    const lower = w.word.toLowerCase();
                    const isTear = lower.includes("tear");
                    const isApart = lower.includes("apart");
                    const pullX = isTear ? -tearSpread * 0.45 : isApart ? tearSpread * 0.65 : 0;

                    return (
                      <span
                        key={i}
                        style={{
                          display: "inline-block",
                          wordBreak: "keep-all",
                          fontFamily:
                            isTear || isApart
                              ? theme.fonts.serif
                              : theme.fonts.sans,
                          fontStyle: isTear || isApart ? "italic" : "normal",
                          fontWeight: isTear || isApart ? 700 : 400,
                          fontSize: isTear ? 148 : isApart ? 142 : 58,
                          lineHeight: 0.96,
                          color: isTear
                            ? theme.colors.crimson
                            : theme.colors.ivory,
                          textShadow: isTear
                            ? `0 0 54px ${theme.colors.crimsonGlow}`
                            : "0 0 32px rgba(244, 239, 234, 0.22)",
                          opacity: p,
                          transform: `translate3d(${pullX.toFixed(1)}px, ${interpolate(p, [0, 1], [42, 0]).toFixed(1)}px, 0) scale(${interpolate(p, [0, 1], [0.86, 1]).toFixed(3)})`,
                        }}
                      >
                        {w.word}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* BEAT 3: "I know how it starts," */}
            {activeBeat === 3 && (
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
                {SCENE_6_BEATS.howItStarts.map((w, i) => {
                  if (clipFrame < w.startFrame) return null;
                  const p = spring({
                    frame: Math.max(0, clipFrame - w.startFrame + 2),
                    fps,
                    config: theme.spring.snappy,
                  });
                  const isStarts = w.word.toLowerCase().includes("starts");
                  return (
                    <span
                      key={i}
                      style={{
                        display: "inline-block",
                        wordBreak: "keep-all",
                        fontFamily: isStarts
                          ? theme.fonts.serif
                          : theme.fonts.sans,
                        fontStyle: isStarts ? "italic" : "normal",
                        fontWeight: isStarts ? 700 : 400,
                        fontSize: isStarts ? 132 : 64,
                        lineHeight: 1.04,
                        letterSpacing: "-0.02em",
                        color: theme.colors.ivory,
                        textShadow: isStarts
                          ? "0 0 40px rgba(244, 239, 234, 0.32)"
                          : undefined,
                        opacity: p,
                        transform: `translateY(${interpolate(p, [0, 1], [32, 0]).toFixed(1)}px)`,
                      }}
                    >
                      {w.word}
                    </span>
                  );
                })}
              </div>
            )}

            {/* BEAT 4: "trust me, I've been BROKEN before" */}
            {activeBeat === 4 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 16,
                  maxWidth: 850,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    alignItems: "baseline",
                    columnGap: 18,
                    rowGap: 10,
                  }}
                >
                  {SCENE_6_BEATS.brokenBefore.map((w, i) => {
                    if (clipFrame < w.startFrame) return null;
                    const isBroken = isEmotionalWord(w.word);
                    const p = spring({
                      frame: Math.max(0, clipFrame - w.startFrame + 3),
                      fps,
                      config: isBroken
                        ? theme.spring.impact
                        : theme.spring.snappy,
                    });
                    return (
                      <span
                        key={i}
                        style={{
                          display: "inline-block",
                          wordBreak: "keep-all",
                          fontFamily: isBroken
                            ? theme.fonts.serif
                            : theme.fonts.sans,
                          fontStyle: isBroken ? "italic" : "normal",
                          fontWeight: isBroken ? 700 : 500,
                          fontSize: isBroken ? 162 : 56,
                          lineHeight: 0.98,
                          letterSpacing: isBroken ? "-0.03em" : "-0.015em",
                          color: isBroken
                            ? theme.colors.crimson
                            : theme.colors.ivory,
                          textShadow: isBroken
                            ? `0 0 64px ${theme.colors.crimsonGlow}, 0 0 130px rgba(230, 57, 70, 0.5)`
                            : undefined,
                          opacity: p,
                          transform: `translateY(${interpolate(p, [0, 1], [46, 0]).toFixed(1)}px) scale(${interpolate(p, [0, 1], [0.82, 1]).toFixed(3)}) rotate(${isBroken ? (-brokenShock * 3.5).toFixed(2) : "0"}deg)`,
                        }}
                      >
                        {w.word}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </AbsoluteFill>
        </ParallaxLayer>

        {/* Layer 3: Foreground Bokeh Dust */}
        <DreamcoreForegroundDust intensity={1.15} />
      </CameraRig>
    </ZoomThroughWrapper>
  );
};
