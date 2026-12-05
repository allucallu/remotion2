import React, { useMemo } from "react";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DarkChatBubble } from "../components/dark/DarkChatBubble";
import { DarkLockscreen } from "../components/dark/DarkLockscreen";
import { DarkMacroEditorial } from "../components/dark/DarkMacroEditorial";
import { DarkPlayerCard } from "../components/dark/DarkPlayerCard";
import { DarkStageFrame } from "../components/dark/DarkStageFrame";
import { DARK_SCENES, LYRIC_EVENTS, MV_CONFIG } from "../data/mvTimeline";
import {
  cameraPoseToTransform,
  computeTransitionStyles,
  evalCameraMoves,
} from "../lib/kmp";
import { DarkEditorialScene, LyricEvent } from "../types/mv";

// Strictly ONE font family locked across the entire Dark Editorial composition
const { fontFamily: INTER_FONT } = loadInter("normal", {
  weights: ["300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

export interface DarkEditorialMVProps {
  enableAudio?: boolean;
}

const RenderDarkScene: React.FC<{
  scene: DarkEditorialScene;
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
    <DarkStageFrame
      sceneNumber={scene.sceneNumber}
      totalScenes={DARK_SCENES.length}
      role={scene.role}
      accentGlow={scene.accentGlow}
      tSec={tSec}
      bpm={MV_CONFIG.bpm}
      beatOffset={MV_CONFIG.beatOffsetSec}
      fontFamily={INTER_FONT}
    >
      <div
        style={{
          width: "100%",
          transformStyle: "preserve-3d",
          transform: cameraPoseToTransform(cam),
        }}
      >
        {scene.type === "lockscreen" && (
          <DarkLockscreen
            lyrics={lyrics}
            sceneStartSec={scene.startSec}
            tSec={tSec}
            fps={fps}
            typeAnim={scene.typeAnim}
            fontFamily={INTER_FONT}
            sender={scene.sender}
            clockTime={scene.clockTime}
            dateLabel={scene.dateLabel}
            statusTag={scene.statusTag}
          />
        )}

        {(scene.type === "chat" || scene.type === "note") && (
          <DarkChatBubble
            lyrics={lyrics}
            sceneStartSec={scene.startSec}
            tSec={tSec}
            fps={fps}
            variant={scene.type}
            fontFamily={INTER_FONT}
            sender={scene.sender}
            statusTag={scene.statusTag}
          />
        )}

        {scene.type === "player" && (
          <DarkPlayerCard
            lyrics={lyrics}
            sceneStartSec={scene.startSec}
            tSec={tSec}
            globalFrame={globalFrame}
            totalDurationFrames={totalDurationFrames}
            fps={fps}
            typeAnim={scene.typeAnim}
            trackTitle={MV_CONFIG.trackTitle}
            artist={MV_CONFIG.artist}
            statusTag={scene.statusTag}
            isClimax={scene.role === "climax" || scene.role === "drop"}
            fontFamily={INTER_FONT}
          />
        )}

        {scene.type === "macro-editorial" && (
          <DarkMacroEditorial
            lyrics={lyrics}
            sceneStartSec={scene.startSec}
            tSec={tSec}
            role={scene.role}
            typeAnim={scene.typeAnim}
            fontFamily={INTER_FONT}
            subLabel={scene.subLabel}
          />
        )}
      </div>
    </DarkStageFrame>
  );
};

export const DarkEditorialMV: React.FC<DarkEditorialMVProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const tSec = frame / Math.max(1, fps);

  const lyricsMap = useMemo(() => {
    const m = new Map<string, LyricEvent>();
    for (const l of LYRIC_EVENTS) m.set(l.id, l);
    return m;
  }, []);

  let activeIdx = DARK_SCENES.findIndex((s) => tSec >= s.startSec && tSec < s.endSec);
  if (activeIdx < 0) activeIdx = DARK_SCENES.length - 1;
  const current = DARK_SCENES[activeIdx];
  const prev = activeIdx > 0 ? DARK_SCENES[activeIdx - 1] : null;

  const tr = current.transitionIn;
  const trProgress =
    tr && prev && tSec >= current.startSec && tSec < current.startSec + tr.durationSec
      ? (tSec - current.startSec) / tr.durationSec
      : null;

  const getLyrics = (s: DarkEditorialScene) =>
    s.lyricIds.map((id) => lyricsMap.get(id)).filter((x): x is LyricEvent => Boolean(x));

  // Deterministic 24fps film grain shift (lightweight CSS pattern — zero SVG CPU bottleneck)
  const grainK = Math.floor(tSec * 24);
  const gx = (grainK * 11) % 23;
  const gy = (grainK * 17) % 19;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070709", overflow: "hidden" }}>
      {enableAudio ? <Audio src={staticFile(MV_CONFIG.audioFile)} /> : null}

      {tr && prev && trProgress !== null ? (
        (() => {
          const st = computeTransitionStyles(tr.kind, trProgress, {
            dir: tr.dir,
            w: width,
            h: height,
          });
          // Strictly separate blur wrapper from clipPath wrapper (common-mistakes #23)
          return (
            <AbsoluteFill>
              <AbsoluteFill style={{ filter: st.aBlurPx > 0.3 ? `blur(${st.aBlurPx.toFixed(1)}px)` : undefined }}>
                <AbsoluteFill style={st.aStyle}>
                  <RenderDarkScene
                    scene={prev}
                    lyrics={getLyrics(prev)}
                    tSec={tSec}
                    globalFrame={frame}
                    totalDurationFrames={durationInFrames}
                    fps={fps}
                  />
                </AbsoluteFill>
              </AbsoluteFill>

              <AbsoluteFill style={{ clipPath: st.bClipPath }}>
                <AbsoluteFill style={{ filter: st.bBlurPx > 0.3 ? `blur(${st.bBlurPx.toFixed(1)}px)` : undefined }}>
                  <AbsoluteFill style={st.bStyle}>
                    <RenderDarkScene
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
        <RenderDarkScene
          scene={current}
          lyrics={getLyrics(current)}
          tSec={tSec}
          globalFrame={frame}
          totalDurationFrames={durationInFrames}
          fps={fps}
        />
      )}

      {/* Subtle Radial Vignette Framing */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 76% 76% at 50% 50%, transparent 48%, rgba(0, 0, 0, 0.52) 100%)",
        }}
      />

      {/* Deterministic Fine Film Grain (opacity 0.045) */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.045,
          mixBlendMode: "overlay",
          backgroundImage:
            "repeating-radial-gradient(circle at 18% 32%, rgba(255,255,255,0.6) 0, rgba(255,255,255,0.6) 1px, transparent 1px, transparent 3px), repeating-radial-gradient(circle at 82% 68%, rgba(0,0,0,0.75) 0, rgba(0,0,0,0.75) 1px, transparent 1px, transparent 4px)",
          backgroundSize: "19px 19px, 23px 23px",
          backgroundPosition: `${gx}px ${gy}px, ${-gy}px ${gx}px`,
        }}
      />
    </AbsoluteFill>
  );
};
