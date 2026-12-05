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
import { SCENE_4_LINES } from "../data/lyrics";
import { theme } from "../theme";

const SCENE_START_FRAME = 478; // song 20.94s
const SCENE_DURATION = 128; // ends at clip frame 606 (song 25.20s)

/**
 * Scene 4 — Dark Dreamcore Spatial 3D Hero (20.94s – 25.20s)
 *
 * Archetype: `dreamcore-3d-kinetic`
 * - Breaks COMPLETELY out of the Phone UI!
 * - Enters via fast directional Whip-Pan Left with SVG motion blur.
 * - Colossal kinetic typography centered in 3D space with layered
 *   ghost/echo italic serif floating deep behind at translateZ(-180px).
 * - Audio-reactive crimson optical bloom halo + foreground bokeh dust.
 * - Clean 2-frame high-contrast warm off-white flash-invert (#F2EDE7 / #0A0A0A)
 *   right on "always" (23.42s, frame 703) paired with 4-frame RGB chromatic
 *   aberration on "always" and "you" (23.72s, frame 712).
 */
export const Scene04DreamcoreHero: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass, mids } = useAudioReactive();
  const globalFrame = SCENE_START_FRAME + localFrame;

  // Exact word timestamps from whisper-raw2.json
  const line1 = SCENE_4_LINES[0]; // "It's" (20.94), "you," (21.36)
  const line2 = SCENE_4_LINES[1]; // "it's" (23.16), "always" (23.42), "you" (23.72)

  const w1Its = line1[0]?.startFrame ?? 478;
  const w1You = line1[1]?.startFrame ?? 491;
  const w2Its = line2[0]?.startFrame ?? 545;
  const w2Always = line2[1]?.startFrame ?? 553;
  const w2You = line2[2]?.startFrame ?? 562;

  const isBeat2 = globalFrame >= w2Its - 3;

  // Hard 2-frame warm off-white polarity invert right on "always" (frames 703–704)
  const isLightInvert = globalFrame >= w2Always && globalFrame < w2Always + 2;

  // Dramatic 3D orbit-tilt camera movement
  const orbitRY = interpolate(localFrame, [0, SCENE_DURATION], [-9.5, 7.5], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const orbitRX = interpolate(localFrame, [0, SCENE_DURATION], [4.5, -3.2], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dollyZ = interpolate(localFrame, [0, SCENE_DURATION], [-40, 80], {
    easing: theme.ease.premium,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Beat 1 springs & rapid exit before Beat 2 hits
  const b1ItsSpring = spring({
    frame: Math.max(0, globalFrame - w1Its),
    fps,
    config: theme.spring.snappy,
  });
  const b1YouSpring = spring({
    frame: Math.max(0, globalFrame - w1You),
    fps,
    config: theme.spring.impact,
  });
  const b1Exit = interpolate(globalFrame, [w2Its - 10, w2Its - 2], [0, 1], {
    easing: theme.ease.exitFast,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Beat 2 springs ("it's" -> "always" -> "you") — +2 frame pre-bias so impact frame is immediately legible
  const b2ItsSpring = spring({
    frame: Math.max(0, globalFrame - w2Its + 2),
    fps,
    config: theme.spring.snappy,
  });
  const b2AlwaysSpring = spring({
    frame: Math.max(0, globalFrame - w2Always + 3),
    fps,
    config: theme.spring.impact,
  });
  const b2YouSpring = spring({
    frame: Math.max(0, globalFrame - w2You + 3),
    fps,
    config: theme.spring.impact,
  });

  // Audio-reactive crimson halo behind hero word
  const haloScale = 0.94 + bass * 0.22 + mids * 0.12;
  const haloOpacity = isLightInvert
    ? 0.14
    : Math.min(0.68, 0.28 + bass * 0.24 + (globalFrame >= w2Always ? 0.16 : 0));

  // Color tokens that flip safely with >= 4.5:1 contrast during warm light-invert frames
  const primaryTextColor = isLightInvert
    ? theme.colors.invertInk
    : theme.colors.ivory;
  const accentTextColor = isLightInvert
    ? theme.colors.invertAccent
    : theme.colors.crimson;
  const echoColor = isLightInvert
    ? "rgba(10, 10, 10, 0.12)"
    : "rgba(230, 57, 70, 0.16)";

  // Subtle idle breathing during the vocal sustain on final "you"
  const sustainBreath =
    globalFrame >= w2You + 8
      ? 1 + Math.sin((globalFrame - w2You) * 0.16) * 0.018
      : 1;

  return (
    <WhipPanWrapper
      filterId="scene04-whip-io"
      inStartFrame={0}
      inDuration={10}
      inDirection="left"
      outStartFrame={SCENE_DURATION - 9}
      outDuration={9}
      outDirection="right"
    >
      <CameraRig
        offset={{
          z: dollyZ,
          rotateX: orbitRX,
          rotateY: orbitRY,
          rotateZ: interpolate(localFrame, [0, SCENE_DURATION], [1.2, -1.0], {
            easing: theme.ease.slowInOut,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
        handheldIntensity={1.15}
        audioShakeIntensity={0.65}
      >
        {/* Layer 1: Deep Dark Dreamcore Background (flips cleanly on 2-frame flash-invert) */}
        <DreamcoreBackground
          crimsonBoost={1.35}
          lightInvert={isLightInvert}
        />

        {/* Layer 1.5 (translateZ(-180px)): Layered 3D Ghost / Echo Typography + Optical Bloom Halo */}
        <ParallaxLayer z={-180} compensateScale={false}>
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              pointerEvents: "none",
            }}
          >
            {/* Expanding audio-reactive optical bloom core */}
            <div
              style={{
                position: "absolute",
                width: 820,
                height: 820,
                borderRadius: "50%",
                transform: `scale(${haloScale.toFixed(3)})`,
                opacity: haloOpacity,
                background: isLightInvert
                  ? "radial-gradient(circle, rgba(184, 29, 41, 0.22) 0%, transparent 65%)"
                  : `radial-gradient(circle, ${theme.colors.crimsonGlow} 0%, rgba(42, 13, 20, 0.45) 44%, transparent 72%)`,
              }}
            />

            {/* Delicate geometric orbital ring behind hero type */}
            <div
              style={{
                position: "absolute",
                width: 720,
                height: 720,
                borderRadius: "50%",
                border: `1px solid ${isLightInvert ? "rgba(10,10,10,0.12)" : "rgba(244, 239, 234, 0.1)"}`,
                transform: `scale(${(0.96 + bass * 0.08).toFixed(3)}) rotate(${(localFrame * 0.25).toFixed(1)}deg)`,
              }}
            />

            {/* Colossal Ghost / Echo Text 1 (upper offset) */}
            <div
              style={{
                position: "absolute",
                top: "27%",
                fontFamily: theme.fonts.serif,
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 220,
                lineHeight: 0.9,
                letterSpacing: "-0.03em",
                color: echoColor,
                whiteSpace: "nowrap",
                transform: `translateX(${interpolate(localFrame, [0, SCENE_DURATION], [-40, 45]).toFixed(1)}px)`,
              }}
            >
              {isBeat2 ? "always you" : "it's you"}
            </div>

            {/* Colossal Ghost / Echo Text 2 (lower mirrored depth offset) */}
            <div
              style={{
                position: "absolute",
                bottom: "25%",
                fontFamily: theme.fonts.serif,
                fontStyle: "italic",
                fontWeight: 400,
                fontSize: 196,
                lineHeight: 0.9,
                letterSpacing: "-0.02em",
                color: isLightInvert
                  ? "rgba(184, 29, 41, 0.12)"
                  : "rgba(244, 239, 234, 0.08)",
                whiteSpace: "nowrap",
                transform: `translateX(${interpolate(localFrame, [0, SCENE_DURATION], [50, -45]).toFixed(1)}px)`,
              }}
            >
              {isBeat2 ? "always" : "always"}
            </div>
          </AbsoluteFill>
        </ParallaxLayer>

        {/* Layer 2 (translateZ(0px)): Hero Kinetic Typography inside 9:16 Safe Area */}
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
            {/* BEAT 1: "It's" / "you," (20.94s – 23.10s) */}
            {!isBeat2 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  maxWidth: 840,
                  opacity: 1 - b1Exit,
                  transform: `translateY(${(-b1Exit * 55).toFixed(1)}px) scale(${(1 - b1Exit * 0.08).toFixed(3)})`,
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fonts.sans,
                    fontSize: 54,
                    fontWeight: 400,
                    letterSpacing: "0.24em",
                    textTransform: "uppercase",
                    color: theme.colors.ivoryMuted,
                    wordBreak: "keep-all",
                    opacity: b1ItsSpring,
                    transform: `translateY(${interpolate(b1ItsSpring, [0, 1], [34, 0]).toFixed(1)}px)`,
                  }}
                >
                  IT&apos;S
                </div>

                {globalFrame >= w1You && (
                  <div
                    style={{
                      fontFamily: theme.fonts.serif,
                      fontStyle: "italic",
                      fontWeight: 700,
                      fontSize: 204,
                      lineHeight: 0.94,
                      letterSpacing: "-0.03em",
                      color: primaryTextColor,
                      wordBreak: "keep-all",
                      textShadow:
                        "0 0 55px rgba(244, 239, 234, 0.25), 0 0 110px rgba(230, 57, 70, 0.35)",
                      opacity: b1YouSpring,
                      transform: `translateY(${interpolate(b1YouSpring, [0, 1], [52, 0]).toFixed(1)}px) scale(${interpolate(b1YouSpring, [0, 1], [0.84, 1]).toFixed(4)})`,
                    }}
                  >
                    you.
                  </div>
                )}

                {/* Minimal Editorial Hairline Accent */}
                <div
                  style={{
                    marginTop: 24,
                    width: interpolate(b1YouSpring, [0, 1], [0, 140]),
                    height: 2,
                    background: `linear-gradient(90deg, transparent, ${theme.colors.crimson}, transparent)`,
                    opacity: 0.85,
                  }}
                />
              </div>
            )}

            {/* BEAT 2: "it's" / "always" / "you" (23.16s – 25.20s) */}
            {isBeat2 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  maxWidth: 850,
                  transform: `scale(${sustainBreath.toFixed(4)})`,
                }}
              >
                {/* "it's" */}
                {globalFrame >= w2Its && (
                  <div
                    style={{
                      fontFamily: theme.fonts.sans,
                      fontSize: 48,
                      fontWeight: 500,
                      letterSpacing: "0.28em",
                      textTransform: "uppercase",
                      color: isLightInvert
                        ? "rgba(10, 10, 10, 0.72)"
                        : theme.colors.ivoryMuted,
                      wordBreak: "keep-all",
                      opacity: b2ItsSpring,
                      transform: `translateY(${interpolate(b2ItsSpring, [0, 1], [28, 0]).toFixed(1)}px)`,
                    }}
                  >
                    IT&apos;S
                  </div>
                )}

                {/* "always" (Hero Impact + 2-frame Light Invert + 4-frame RGB Split) */}
                {globalFrame >= w2Always && (
                  <div
                    style={{
                      fontFamily: theme.fonts.serif,
                      fontStyle: "italic",
                      fontWeight: 700,
                      fontSize: 168,
                      lineHeight: 0.96,
                      letterSpacing: "-0.03em",
                      color: primaryTextColor,
                      wordBreak: "keep-all",
                      textShadow: isLightInvert
                        ? "none"
                        : "0 0 42px rgba(244, 239, 234, 0.28)",
                      opacity: b2AlwaysSpring,
                      transform: `translateY(${interpolate(b2AlwaysSpring, [0, 1], [46, 0]).toFixed(1)}px) scale(${interpolate(b2AlwaysSpring, [0, 1], [0.88, 1]).toFixed(4)})`,
                    }}
                  >
                    always
                  </div>
                )}

                {/* "you" (Crimson Optical Bloom Climax + 4-frame RGB Split) */}
                {globalFrame >= w2You && (
                  <div
                    style={{
                      fontFamily: theme.fonts.serif,
                      fontStyle: "italic",
                      fontWeight: 700,
                      fontSize: 216,
                      lineHeight: 0.88,
                      letterSpacing: "-0.035em",
                      color: accentTextColor,
                      wordBreak: "keep-all",
                      marginTop: -6,
                      textShadow: isLightInvert
                        ? "none"
                        : `0 0 58px ${theme.colors.crimsonGlow}, 0 0 130px rgba(230, 57, 70, 0.48)`,
                      opacity: b2YouSpring,
                      transform: `translateY(${interpolate(b2YouSpring, [0, 1], [54, 0]).toFixed(1)}px) scale(${interpolate(b2YouSpring, [0, 1], [0.82, 1]).toFixed(4)})`,
                    }}
                  >
                    you
                  </div>
                )}
              </div>
            )}
          </AbsoluteFill>
        </ParallaxLayer>

        {/* Layer 3 (translateZ(+140px)): Foreground Floating Bokeh Light Dust */}
        <DreamcoreForegroundDust
          intensity={1.2}
          lightInvert={isLightInvert}
        />
      </CameraRig>
    </WhipPanWrapper>
  );
};
