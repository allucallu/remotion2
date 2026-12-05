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
import { SCENE_5_GROUPS, songSecToClipFrame } from "../data/lyrics";
import { isEmotionalWord, theme } from "../theme";

const SCENE_START_FRAME = 606; // song 25.20s
const SCENE_DURATION = 166; // ends at clip frame 772 (song 30.74s)

interface MemoryShard {
  label: string;
  x: number;
  y: number;
  z: number;
  width: number;
  rotate: number;
  blurPx: number;
  delay: number;
}

const MEMORY_SHARDS: MemoryShard[] = [
  {
    label: "crowds · 11:42 PM",
    x: -240,
    y: -380,
    z: -210,
    width: 310,
    rotate: -6,
    blurPx: 3.2,
    delay: 4,
  },
  {
    label: "strangers",
    x: 260,
    y: -250,
    z: -150,
    width: 240,
    rotate: 5,
    blurPx: 2.2,
    delay: 10,
  },
  {
    label: "familiar faces",
    x: -260,
    y: 290,
    z: -140,
    width: 290,
    rotate: 4,
    blurPx: 2.6,
    delay: 16,
  },
  {
    label: "passing noise",
    x: 250,
    y: 340,
    z: -220,
    width: 270,
    rotate: -5,
    blurPx: 3.5,
    delay: 22,
  },
];

/**
 * Scene 5 — Spatial 3D Floating Elements with Parallax (Song 25.20s – 30.74s)
 *
 * Archetype: `spatial-floating-parallax`
 * - Enters via fast Whip-Pan Right from Scene 4.
 * - Floating blurred memory shards drift across deep Z-planes during
 *   "Met a lot of people," then part gracefully outward into stark obsidian
 *   negative space when "but nobody" isolates in focus.
 * - "feels like you" pulls forward with crimson bloom and punches via
 *   Zoom-Through straight into Pre-Chorus Scene 6.
 */
export const Scene05SpatialParallax: React.FC = () => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass } = useAudioReactive();
  const clipFrame = SCENE_START_FRAME + localFrame;

  const nobodyFrame = songSecToClipFrame(28.02); // 691
  const feelsFrame = songSecToClipFrame(29.16); // 725
  const youFrame = songSecToClipFrame(30.38); // 761
  const zoomOutStart = SCENE_DURATION - 14; // clip 758 -> 772

  // When "but nobody" arrives, background crowd shards scatter outward & dim
  const partCrowd = spring({
    frame: Math.max(0, clipFrame - nobodyFrame),
    fps,
    config: theme.spring.smooth,
  });

  // Camera slow dolly-in + subtle horizontal arc
  const camZ = interpolate(localFrame, [0, SCENE_DURATION], [-80, 125], {
    easing: theme.ease.premium,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camRY = interpolate(localFrame, [0, SCENE_DURATION], [8.5, -6.5], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camRX = interpolate(localFrame, [0, SCENE_DURATION], [-3.5, 4.0], {
    easing: theme.ease.slowInOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Beat 1 ("Met a lot of people,") dims/rises gently once "but nobody" hits
  const crowdExit = interpolate(
    clipFrame,
    [nobodyFrame - 4, nobodyFrame + 8],
    [0, 1],
    {
      easing: theme.ease.premium,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Beat 3 ("feels like you") bloom intensity
  const youBloom = interpolate(clipFrame, [youFrame - 2, youFrame + 8], [0, 1], {
    easing: theme.ease.premium,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <ZoomThroughWrapper
      outStartFrame={zoomOutStart}
      outDuration={14}
      transformOrigin="50% 52%"
    >
      <WhipPanWrapper
        filterId="scene05-whip-in"
        inStartFrame={0}
        inDuration={9}
        inDirection="right"
      >
        <CameraRig
          offset={{
            z: camZ,
            rotateX: camRX,
            rotateY: camRY,
          }}
          handheldIntensity={0.95}
          audioShakeIntensity={0.45}
        >
          {/* Layer 1: Deep Obsidian & Wine Space */}
          <DreamcoreBackground crimsonBoost={0.75 + youBloom * 0.65} />

          {/* Layer 1.5: Spatial Floating Memory Shards at Multiple Z-Depths */}
          {MEMORY_SHARDS.map((shard, idx) => {
            const enter = spring({
              frame: Math.max(0, localFrame - shard.delay),
              fps,
              config: theme.spring.smooth,
            });
            const scatterX = (shard.x > 0 ? 1 : -1) * partCrowd * 260;
            const scatterY = (shard.y > 0 ? 1 : -1) * partCrowd * 140;
            const floatY = Math.sin((localFrame + idx * 25) * 0.05) * 14;
            const shardOpacity =
              enter * interpolate(partCrowd, [0, 1], [0.46, 0.08]);

            return (
              <ParallaxLayer
                key={idx}
                z={shard.z}
                compensateScale={false}
              >
                <AbsoluteFill
                  style={{
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: shard.width,
                      padding: "20px 26px",
                      borderRadius: 22,
                      background: "rgba(22, 14, 19, 0.72)",
                      border: "1px solid rgba(244, 239, 234, 0.12)",
                      transform: `translate3d(${(shard.x + scatterX).toFixed(1)}px, ${(shard.y + scatterY + floatY).toFixed(1)}px, 0) rotate(${shard.rotate}deg)`,
                      opacity: shardOpacity,
                      filter: `blur(${shard.blurPx}px)`,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: theme.fonts.sans,
                        fontSize: 22,
                        fontWeight: 500,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        color: theme.colors.ivoryMuted,
                      }}
                    >
                      {shard.label}
                    </span>
                  </div>
                </AbsoluteFill>
              </ParallaxLayer>
            );
          })}

          {/* Layer 2: Hero 3D Spatial Typography inside 9:16 Safe Area */}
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
                  gap: 32,
                  maxWidth: 840,
                }}
              >
                {/* Line 1: "Met a lot of people," */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    alignItems: "baseline",
                    columnGap: 18,
                    rowGap: 8,
                    opacity: interpolate(crowdExit, [0, 1], [1, 0.24]),
                    transform: `translateY(${(-crowdExit * 22).toFixed(1)}px) scale(${(1 - crowdExit * 0.08).toFixed(3)})`,
                  }}
                >
                  {SCENE_5_GROUPS.crowd.map((w, i) => {
                    if (clipFrame < w.startFrame) return null;
                    const p = spring({
                      frame: Math.max(0, clipFrame - w.startFrame + 2),
                      fps,
                      config: theme.spring.snappy,
                    });
                    return (
                      <span
                        key={i}
                        style={{
                          display: "inline-block",
                          wordBreak: "keep-all",
                          fontFamily: theme.fonts.sans,
                          fontSize: 52,
                          fontWeight: 400,
                          letterSpacing: "-0.02em",
                          color: theme.colors.ivory,
                          opacity: p,
                          transform: `translateY(${interpolate(p, [0, 1], [24, 0]).toFixed(1)}px)`,
                        }}
                      >
                        {w.word}
                      </span>
                    );
                  })}
                </div>

                {/* Line 2: "but nobody" — stark negative-space focus */}
                {clipFrame >= nobodyFrame && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      justifyContent: "center",
                      alignItems: "baseline",
                      columnGap: 22,
                      opacity: interpolate(
                        clipFrame,
                        [feelsFrame, feelsFrame + 10],
                        [1, 0.52],
                        {
                          extrapolateLeft: "clamp",
                          extrapolateRight: "clamp",
                        },
                      ),
                    }}
                  >
                    {SCENE_5_GROUPS.nobody.map((w, i) => {
                      if (clipFrame < w.startFrame) return null;
                      const p = spring({
                        frame: Math.max(0, clipFrame - w.startFrame + 2),
                        fps,
                        config: theme.spring.impact,
                      });
                      const isNobody = w.word.toLowerCase().includes("nobody");
                      return (
                        <span
                          key={i}
                          style={{
                            display: "inline-block",
                            wordBreak: "keep-all",
                            fontFamily: isNobody
                              ? theme.fonts.serif
                              : theme.fonts.sans,
                            fontStyle: isNobody ? "italic" : "normal",
                            fontWeight: isNobody ? 700 : 400,
                            fontSize: isNobody ? 128 : 54,
                            lineHeight: 0.98,
                            letterSpacing: isNobody ? "-0.025em" : "-0.01em",
                            color: theme.colors.ivory,
                            textShadow: isNobody
                              ? "0 0 42px rgba(244, 239, 234, 0.3)"
                              : undefined,
                            opacity: p,
                            transform: `translateY(${interpolate(p, [0, 1], [36, 0]).toFixed(1)}px) scale(${interpolate(p, [0, 1], [0.88, 1]).toFixed(3)})`,
                          }}
                        >
                          {w.word}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Line 3: "feels like you" -> Zoom-Through Crimson Focal Point */}
                {clipFrame >= feelsFrame && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      justifyContent: "center",
                      alignItems: "baseline",
                      columnGap: 20,
                      marginTop: 4,
                    }}
                  >
                    {SCENE_5_GROUPS.feelsLikeYou.map((w, i) => {
                      if (clipFrame < w.startFrame) return null;
                      const p = spring({
                        frame: Math.max(0, clipFrame - w.startFrame + 3),
                        fps,
                        config: theme.spring.impact,
                      });
                      const emotional = isEmotionalWord(w.word);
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
                            fontSize: emotional ? 156 : 62,
                            lineHeight: 0.94,
                            letterSpacing: emotional ? "-0.03em" : "-0.02em",
                            color: emotional
                              ? theme.colors.crimson
                              : theme.colors.ivory,
                            textShadow: emotional
                              ? `0 0 ${48 + bass * 35}px ${theme.colors.crimsonGlow}, 0 0 110px rgba(230, 57, 70, 0.45)`
                              : undefined,
                            opacity: p,
                            transform: `translateY(${interpolate(p, [0, 1], [38, 0]).toFixed(1)}px) scale(${interpolate(p, [0, 1], [0.85, 1]).toFixed(3)})`,
                          }}
                        >
                          {w.word}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </AbsoluteFill>
          </ParallaxLayer>

          {/* Layer 3: Foreground Bokeh Dust */}
          <DreamcoreForegroundDust intensity={0.95} />
        </CameraRig>
      </WhipPanWrapper>
    </ZoomThroughWrapper>
  );
};
