import React, { useMemo } from "react";
import { loadFont as loadIBMPlexMono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SwissChatBubble } from "../components/swiss/SwissChatBubble";
import { SwissFrame } from "../components/swiss/SwissFrame";
import { SwissLockscreen } from "../components/swiss/SwissLockscreen";
import { SwissMacroType } from "../components/swiss/SwissMacroType";
import { SwissPlayerCard } from "../components/swiss/SwissPlayerCard";
import { LYRIC_EVENTS, MV_CONFIG, SWISS_SCENES } from "../data/mvTimeline";
import {
  cameraPoseToTransform,
  computeTransitionStyles,
  evalCameraMoves,
} from "../lib/kmp";
import { LyricEvent, SwissScene } from "../types/mv";

// Strictly locked to the 2 Swiss Grotesque font families from kinetic-motion-pack
const { fontFamily: DISPLAY_FONT } = loadInter("normal", {
  weights: ["600", "700", "900"],
  subsets: ["latin"],
});
const { fontFamily: MONO_FONT } = loadIBMPlexMono("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

export interface SwissSocialMVProps {
  enableAudio?: boolean;
}

const RenderSceneContent: React.FC<{
  scene: SwissScene;
  lyrics: LyricEvent[];
  tSec: number;
  globalFrame: number;
  totalDurationFrames: number;
  fps: number;
}> = ({ scene, lyrics, tSec, globalFrame, totalDurationFrames, fps }) => {
  const cam = evalCameraMoves(
    scene.cameraMoves,
    tSec,
    scene.startSec,
    scene.endSec,
    MV_CONFIG.bpm,
    MV_CONFIG.beatOffsetSec
  );

  return (
    <SwissFrame
      surface={scene.surface}
      sceneNumber={scene.sceneNumber}
      totalScenes={SWISS_SCENES.length}
      role={scene.role}
      tSec={tSec}
      bpm={MV_CONFIG.bpm}
      beatOffset={MV_CONFIG.beatOffsetSec}
      monoFont={MONO_FONT}
    >
      {/* KMP Camera rig wrapper (preserve-3d, clean subtle movement) */}
      <div
        style={{
          width: "100%",
          transformStyle: "preserve-3d",
          transform: cameraPoseToTransform(cam),
        }}
      >
        {scene.type === "lockscreen" && (
          <SwissLockscreen
            lyrics={lyrics}
            sceneStartSec={scene.startSec}
            tSec={tSec}
            fps={fps}
            surface={scene.surface}
            typeAnim={scene.typeAnim}
            displayFont={DISPLAY_FONT}
            monoFont={MONO_FONT}
            sender={scene.sender}
            clockTime={scene.clockTime}
            dateLabel={scene.dateLabel}
            statusTag={scene.statusTag}
          />
        )}

        {(scene.type === "chat" || scene.type === "note") && (
          <SwissChatBubble
            lyrics={lyrics}
            sceneStartSec={scene.startSec}
            tSec={tSec}
            fps={fps}
            surface={scene.surface}
            variant={scene.type}
            displayFont={DISPLAY_FONT}
            monoFont={MONO_FONT}
            sender={scene.sender}
            statusTag={scene.statusTag}
          />
        )}

        {scene.type === "player" && (
          <SwissPlayerCard
            lyrics={lyrics}
            sceneStartSec={scene.startSec}
            tSec={tSec}
            globalFrame={globalFrame}
            totalDurationFrames={totalDurationFrames}
            fps={fps}
            surface={scene.surface}
            typeAnim={scene.typeAnim}
            trackTitle={MV_CONFIG.trackTitle}
            artist={MV_CONFIG.artist}
            statusTag={scene.statusTag}
            displayFont={DISPLAY_FONT}
            monoFont={MONO_FONT}
          />
        )}

        {scene.type === "macro-swiss" && (
          <SwissMacroType
            lyrics={lyrics}
            sceneStartSec={scene.startSec}
            tSec={tSec}
            surface={scene.surface}
            typeAnim={scene.typeAnim}
            displayFont={DISPLAY_FONT}
            monoFont={MONO_FONT}
            subLabel={scene.subLabel}
          />
        )}
      </div>
    </SwissFrame>
  );
};

export const SwissSocialMV: React.FC<SwissSocialMVProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const tSec = frame / Math.max(1, fps);

  const lyricsMap = useMemo(() => {
    const m = new Map<string, LyricEvent>();
    for (const l of LYRIC_EVENTS) m.set(l.id, l);
    return m;
  }, []);

  let activeIdx = SWISS_SCENES.findIndex((s) => tSec >= s.startSec && tSec < s.endSec);
  if (activeIdx < 0) activeIdx = SWISS_SCENES.length - 1;
  const current = SWISS_SCENES[activeIdx];
  const prev = activeIdx > 0 ? SWISS_SCENES[activeIdx - 1] : null;

  const tr = current.transitionIn;
  const trProgress =
    tr && prev && tSec >= current.startSec && tSec < current.startSec + tr.durationSec
      ? (tSec - current.startSec) / tr.durationSec
      : null;

  const getLyrics = (s: SwissScene) =>
    s.lyricIds.map((id) => lyricsMap.get(id)).filter((x): x is LyricEvent => Boolean(x));

  const grainShift = (frame % 24) * 7;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D0D0D", overflow: "hidden" }}>
      {enableAudio ? <Audio src={staticFile(MV_CONFIG.audioFile)} /> : null}

      {tr && prev && trProgress !== null ? (
        (() => {
          const st = computeTransitionStyles(tr.kind, trProgress, {
            dir: tr.dir,
            w: width,
            h: height,
          });
          // KMP Pitfall Guard: ALWAYS separate filter:blur wrapper from clipPath wrapper!
          return (
            <AbsoluteFill>
              {/* Outgoing Scene A */}
              <AbsoluteFill style={{ filter: st.aBlurPx > 0.3 ? `blur(${st.aBlurPx.toFixed(1)}px)` : undefined }}>
                <AbsoluteFill style={st.aStyle}>
                  <RenderSceneContent
                    scene={prev}
                    lyrics={getLyrics(prev)}
                    tSec={tSec}
                    globalFrame={frame}
                    totalDurationFrames={durationInFrames}
                    fps={fps}
                  />
                </AbsoluteFill>
              </AbsoluteFill>

              {/* Incoming Scene B */}
              <AbsoluteFill style={{ clipPath: st.bClipPath }}>
                <AbsoluteFill style={{ filter: st.bBlurPx > 0.3 ? `blur(${st.bBlurPx.toFixed(1)}px)` : undefined }}>
                  <AbsoluteFill style={st.bStyle}>
                    <RenderSceneContent
                      scene={current}
                      lyrics={getLyrics(current)}
                      tSec={tSec}
                      globalFrame={frame}
                      totalDurationFrames={durationInFrames}
                      fps={fps}
                    />
                  </AbsoluteFill>
                </AbsoluteFill>
              </AbsoluteFill>
            </AbsoluteFill>
          );
        })()
      ) : (
        <RenderSceneContent
          scene={current}
          lyrics={getLyrics(current)}
          tSec={tSec}
          globalFrame={frame}
          totalDurationFrames={durationInFrames}
          fps={fps}
        />
      )}

      {/* Subtle Tactile Print Grain (fast deterministic CSS pattern, zero clutter) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.035,
          mixBlendMode: "overlay",
          backgroundImage:
            "repeating-radial-gradient(circle at 20% 30%, rgba(0,0,0,0.6) 0, rgba(0,0,0,0.6) 1px, transparent 1px, transparent 4px)",
          backgroundSize: "16px 16px",
          backgroundPosition: `${grainShift % 16}px ${(grainShift * 3) % 16}px`,
        }}
      />
    </AbsoluteFill>
  );
};
