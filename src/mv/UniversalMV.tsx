import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BackgroundEffectsLayer, EffectId, PaletteSpec, PostFxOverlayLayer } from "../../catalog/effects/effects";
import { CameraRigId, clamp01, computeCameraRig } from "../../catalog/motion/easings";
import { TransitionId, TransitionPair } from "../../catalog/transitions/transitions";
import { KineticTypography, TimedWord, TypographyPresetId } from "../../catalog/typography/typography";

export interface PlannedScene {
  id: string;
  kind: "intro_hook" | "lyric" | "interlude" | "outro";
  section_role: string;
  is_climax: boolean;
  start_sec: number;
  end_sec: number;
  start_frame: number;
  end_frame: number;
  duration_frames: number;
  text: string;
  wrapped_lines: string[];
  hero_word: string;
  prev_line: string;
  next_line: string;
  words: TimedWord[];
  typography_preset: TypographyPresetId;
  palette: PaletteSpec;
  is_light_mode: boolean;
  camera_rig: CameraRigId;
  effects: EffectId[];
  transition_in: null | {
    id: TransitionId;
    family: string;
    scale: string;
    duration_ms: number;
    duration_frames: number;
    beat_sync: string;
    anchor_sec: number;
  };
}

export interface CreativePlan {
  version: string;
  meta: {
    title: string;
    artist: string;
    source_audio: string;
    aspect: string;
    width: number;
    height: number;
    fps: number;
    duration_sec: number;
    total_frames: number;
  };
  creative_direction: {
    mood: string;
    genre_estimate: string;
    archetype: string;
    energy_tier: number;
    primary_palette_id: string;
    alt_palette_id: string;
    bpm: number;
  };
  beats_sec: number[];
  curves_30hz: {
    energy: number[];
    bass: number[];
    flux: number[];
  };
  scenes: PlannedScene[];
}

export interface UniversalMVProps {
  plan: CreativePlan;
  audioPublicFile?: string; // file inside public/
}

const computeBeatPulse = (tSec: number, beats: number[]): number => {
  if (!beats || beats.length === 0) return 0;
  // Find most recent beat <= tSec
  let lastBeat = -10;
  for (let i = 0; i < beats.length; i++) {
    if (beats[i] <= tSec + 0.015) {
      lastBeat = beats[i];
    } else {
      break;
    }
  }
  const dt = tSec - lastBeat;
  if (dt < 0 || dt > 0.35) return 0;
  return Math.exp(-dt * 9.5);
};

const SceneCanvas: React.FC<{
  scene: PlannedScene;
  globalFrame: number;
  fps: number;
  width: number;
  height: number;
  beatPulse: number;
  energy: number;
  title: string;
  artist: string;
}> = ({ scene, globalFrame, fps, width, height, beatPulse, energy, title, artist }) => {
  const localFrame = Math.max(0, globalFrame - scene.start_frame);
  const cam = computeCameraRig(scene.camera_rig, globalFrame, fps, beatPulse, energy, scene.start_frame);
  const camTransform = `perspective(1200px) translate3d(${cam.tx.toFixed(1)}px, ${cam.ty.toFixed(1)}px, 0) scale(${cam.scale.toFixed(4)}) rotateZ(${cam.rotZ.toFixed(2)}deg) rotateX(${cam.rotX.toFixed(2)}deg) rotateY(${cam.rotY.toFixed(2)}deg)`;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: scene.is_light_mode ? scene.palette.bg_alt : scene.palette.bg }}>
      <AbsoluteFill style={{ transform: camTransform }}>
        <BackgroundEffectsLayer
          effects={scene.effects}
          palette={scene.palette}
          frame={globalFrame}
          fps={fps}
          beatPulse={beatPulse}
          energy={energy}
          isLightMode={scene.is_light_mode}
          seed={scene.id}
        />

        {/* Intro / Section subtle editorial tag (non-clutter, 80-20 micro detail) */}
        {scene.kind === "intro_hook" && (
          <div
            style={{
              position: "absolute",
              top: "10%",
              left: 0,
              right: 0,
              textAlign: "center",
              fontFamily: "Consolas, monospace",
              fontSize: Math.round(Math.min(width, height) * 0.022),
              letterSpacing: "0.35em",
              textTransform: "uppercase",
              color: scene.palette.accent,
              opacity: 0.78,
            }}
          >
            {artist ? `${artist} • ` : ""}NOW PLAYING
          </div>
        )}

        <KineticTypography
          preset={scene.typography_preset}
          lines={scene.wrapped_lines}
          heroWord={scene.hero_word}
          prevLine={scene.prev_line}
          nextLine={scene.next_line}
          words={scene.words}
          localFrame={localFrame}
          durationFrames={scene.duration_frames}
          sceneStartSec={scene.start_sec}
          fps={fps}
          palette={scene.palette}
          beatPulse={beatPulse}
          energy={energy}
          isLightMode={scene.is_light_mode}
          width={width}
          height={height}
        />

        {/* Subtle kinetic beat equalizer micro-bar at bottom safe edge */}
        <div
          style={{
            position: "absolute",
            bottom: "6.5%",
            left: "12%",
            right: "12%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: 0.52,
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: "Consolas, monospace",
              fontSize: Math.round(Math.min(width, height) * 0.018),
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: scene.is_light_mode ? scene.palette.text_alt : scene.palette.text,
            }}
          >
            {title.slice(0, 26)}
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: Math.round(Math.min(width, height) * 0.026) }}>
            {[0, 1, 2, 3, 4].map((b) => {
              const hPct = 22 + 78 * clamp01(energy * 0.65 + beatPulse * 0.55 * (0.5 + 0.5 * Math.sin(globalFrame * 0.35 + b * 1.4)));
              return (
                <div
                  key={b}
                  style={{
                    width: Math.max(3, Math.round(Math.min(width, height) * 0.004)),
                    height: `${hPct.toFixed(0)}%`,
                    borderRadius: 2,
                    backgroundColor: scene.palette.accent,
                  }}
                />
              );
            })}
          </div>
        </div>
      </AbsoluteFill>

      <PostFxOverlayLayer
        effects={scene.effects}
        palette={scene.palette}
        frame={globalFrame}
        fps={fps}
        beatPulse={beatPulse}
        energy={energy}
        isLightMode={scene.is_light_mode}
      />
    </AbsoluteFill>
  );
};

export const UniversalMV: React.FC<UniversalMVProps> = ({ plan, audioPublicFile }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const tSec = frame / Math.max(1, fps);

  const energyCurve = plan.curves_30hz?.energy || [];
  const bassCurve = plan.curves_30hz?.bass || [];
  const idx30 = Math.min(Math.max(0, Math.round(tSec * 30)), Math.max(0, energyCurve.length - 1));
  const energy = energyCurve[idx30] ?? 0.5;
  const bass = bassCurve[idx30] ?? 0.4;
  const beatPulse = clamp01(computeBeatPulse(tSec, plan.beats_sec) * (0.65 + bass * 0.55));

  const scenes = plan.scenes || [];
  let activeIdx = scenes.findIndex((s) => frame >= s.start_frame && frame < s.end_frame);
  if (activeIdx < 0) activeIdx = Math.max(0, scenes.length - 1);
  const current = scenes[activeIdx];
  const prev = activeIdx > 0 ? scenes[activeIdx - 1] : null;

  const tr = current?.transition_in;
  const inTransition = Boolean(
    tr &&
      prev &&
      frame >= current.start_frame &&
      frame < current.start_frame + tr.duration_frames
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {audioPublicFile ? <Audio src={staticFile(audioPublicFile)} /> : null}

      {inTransition && prev && tr ? (
        <TransitionPair
          id={tr.id}
          progress={(frame - current.start_frame) / Math.max(1, tr.duration_frames)}
          accent={current.palette.accent}
          filterKey={`${current.id}_tr`}
          from={
            <SceneCanvas
              scene={prev}
              globalFrame={frame}
              fps={fps}
              width={width}
              height={height}
              beatPulse={beatPulse}
              energy={energy}
              title={plan.meta.title}
              artist={plan.meta.artist}
            />
          }
          to={
            <SceneCanvas
              scene={current}
              globalFrame={frame}
              fps={fps}
              width={width}
              height={height}
              beatPulse={beatPulse}
              energy={energy}
              title={plan.meta.title}
              artist={plan.meta.artist}
            />
          }
        />
      ) : current ? (
        <SceneCanvas
          scene={current}
          globalFrame={frame}
          fps={fps}
          width={width}
          height={height}
          beatPulse={beatPulse}
          energy={energy}
          title={plan.meta.title}
          artist={plan.meta.artist}
        />
      ) : null}
    </AbsoluteFill>
  );
};
