import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Camera } from "../components/Camera";
import { DebugOverlay } from "../components/DebugOverlay";
import { DeskBackground } from "../components/DeskBackground";
import { DeskProps } from "../components/DeskProps";
import { Doodle, SquiggleUnderline } from "../components/Doodle";
import { FilmGrain } from "../components/FilmGrain";
import { getWordFrameRange, HandwrittenLine } from "../components/HandwrittenLine";
import { Highlighter } from "../components/Highlighter";
import { JournalDetails } from "../components/JournalDetails";
import { LightFx } from "../components/LightFx";
import { PageSketch, type SketchVariant } from "../components/PageSketch";
import { Paper } from "../components/Paper";
import { Pen } from "../components/Pen";
import { ScribbleOut } from "../components/ScribbleOut";
import { Sfx } from "../components/Sfx";
import { Sticker } from "../components/Sticker";
import { Washi } from "../components/Washi";
import { buildCameraTrack } from "../core/cameraTrack";
import { FONT_SIZES, PARALLAX } from "../core/constants";
import { E } from "../core/easing";
import { FONT_FAMILIES } from "../core/fonts";
import { buildPenTrack } from "../core/penTrack";
import { planScenes, type PlannedScene } from "../core/planner";
import { getTheme, type ThemeTokens } from "../core/theme";
import type { BeatsData, LyricLine, PaperTemplate, SongMeta } from "../core/types";
import { TransitionLayer } from "../transitions";

export type LyricDiaryProps = {
  song: SongMeta;
  lyrics: LyricLine[];
  beats: BeatsData;
  previewTemplate?: PaperTemplate;
};

const ScenePage: React.FC<{
  scene: PlannedScene;
  isLastScene: boolean;
  theme: ThemeTokens;
  song: SongMeta;
  fps: number;
  frame: number;
  durationInFrames: number;
  titleLabelOpacity: number;
  previewTemplate?: PaperTemplate;
}> = ({
  scene,
  isLastScene,
  theme,
  song,
  fps,
  frame,
  durationInFrames,
  titleLabelOpacity,
  previewTemplate,
}) => {
  // Outro sign-off reveal in last 2.8 seconds (PRD 12.8)
  const signStart = durationInFrames - Math.round(fps * 2.8);
  const signProgress = isLastScene
    ? interpolate(frame, [signStart, signStart + 36], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: E.writing,
      })
    : 0;

  // Per-page thematic journal enrichment (strictly below all lyrics)
  const pageThemes: Array<{
    time: string;
    mood: string;
    sketch: SketchVariant;
    sketchX: number;
    note?: string;
    coffee?: boolean;
  }> = [
    { time: "11:14 PM", mood: "thinking of you", sketch: "moon-night", sketchX: 580, note: "23:14 — still awake" },
    { time: "11:17 PM", mood: "fragile", sketch: "mended-heart", sketchX: 600, coffee: true },
    { time: "11:20 PM", mood: "delicate", sketch: "heartbeat", sketchX: 240, note: "p.s. please be gentle" },
    { time: "11:24 PM", mood: "honest", sketch: "cassette", sketchX: 520, note: "note: don't fall too fast", coffee: true },
    { time: "11:28 PM", mood: "hopeful", sketch: "flower-stem", sketchX: 610 },
    { time: "11:32 PM", mood: "always you", sketch: "mini-polaroid", sketchX: 156 },
  ];
  const meta = pageThemes[scene.index % pageThemes.length];

  const maxTextBottomY = scene.layout.lines.reduce(
    (acc, ll) => Math.max(acc, ll.bbox.y + ll.bbox.h),
    420
  );
  const sketchTopY = Math.min(1060, Math.max(760, maxTextBottomY + 54));
  const lastLineEndF =
    scene.lines.length > 0
      ? Math.round((scene.lines[scene.lines.length - 1].start + song.offsetSec) * fps)
      : scene.startFrame + 30;
  const sketchStartFrame =
    scene.index === 0 ? 45 : Math.max(scene.startFrame + 16, lastLineEndF - 18);

  return (
    <Paper
      template={previewTemplate ?? scene.template}
      theme={theme}
      pageId={scene.id}
      ruleSpacing={scene.layout.ruleSpacing}
    >
      {/* Journal header, page number, subtle coffee ring & whisper margin note */}
      <JournalDetails
        pageNumber={scene.index + 1}
        timeStampLabel={meta.time}
        moodLabel={meta.mood}
        marginNote={meta.note}
        marginNoteY={Math.min(1190, sketchTopY + 135)}
        showCoffeeStain={meta.coffee}
        startFrame={scene.startFrame}
        theme={theme}
      />

      {/* Thematic hand-drawn sketch filling lower open paper space */}
      <PageSketch
        variant={meta.sketch}
        x={meta.sketchX}
        y={sketchTopY}
        startFrame={sketchStartFrame}
        theme={theme}
      />
      {/* Intro title sticker label (0.0s - 4.0s, centered safely inside 1.24x settle zoom) */}
      {scene.index === 0 && titleLabelOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 66,
            padding: "6px 20px",
            backgroundColor: theme.stickyBg,
            color: theme.inkBlack,
            fontFamily: FONT_FAMILIES.label,
            fontSize: FONT_SIZES.label,
            transform: "translateX(-50%) rotate(-1.2deg)",
            opacity: titleLabelOpacity,
            boxShadow: "2px 4px 10px rgba(0,0,0,0.18)",
            borderRadius: 3,
            whiteSpace: "nowrap",
          }}
        >
          {song.title} — {song.artist}
        </div>
      )}

      {/* Marker highlights behind emphasis words */}
      {scene.layout.lines.map((ll) =>
        ll.style === "emphasis"
          ? ll.words.map((w) => (
              <Highlighter
                key={`hl-${w.lineId}-${w.wordIndex}`}
                word={w}
                color={scene.section === "chorus" ? theme.hlPink : theme.hlYellow}
                offsetSec={song.offsetSec}
              />
            ))
          : null
      )}

      {/* Squiggle underline under emphasis last word */}
      {scene.layout.lines.map((ll) => {
        if (ll.style !== "emphasis" || ll.words.length === 0) return null;
        const lastW = ll.words[ll.words.length - 1];
        const { sf } = getWordFrameRange(lastW, song.offsetSec, fps, false);
        return (
          <SquiggleUnderline
            key={`sq-${ll.line.id}`}
            x={lastW.x}
            y={lastW.baselineY + 6}
            width={lastW.w}
            color={theme.inkRed}
            startFrame={sf + 4}
          />
        );
      })}

      {/* Handwritten lyric lines */}
      {scene.layout.lines.map((ll) => (
        <React.Fragment key={ll.line.id}>
          <HandwrittenLine
            layout={ll}
            theme={theme}
            offsetSec={song.offsetSec}
          />
          {ll.line.correction && ll.words.length > 0 && (
            <ScribbleOut
              word={ll.words[ll.words.length - 1]}
              rightText={ll.line.correction.right}
              startFrame={
                getWordFrameRange(
                  ll.words[ll.words.length - 1],
                  song.offsetSec,
                  fps,
                  false
                ).ef + 2
              }
              theme={theme}
            />
          )}
        </React.Fragment>
      ))}

      {/* Layer 5: Beat-timed Washi tapes, Stickers, and Doodles (AABB-safe) */}
      {scene.decorations.map((d) => {
        if (d.kind === "washi") {
          return (
            <Washi
              key={d.id}
              x={d.x}
              y={d.y}
              color={theme.washi[d.colorIndex % 4]}
              rotationDeg={d.rotationDeg}
              startFrame={d.startFrame}
              pattern={d.colorIndex % 2 === 0 ? "stripes" : "dots"}
            />
          );
        }
        if (d.kind === "sticker" && d.stickerLabel) {
          return (
            <Sticker
              key={d.id}
              x={d.x}
              y={d.y}
              label={d.stickerLabel}
              color={theme.washi[(d.colorIndex + 1) % 4]}
              rotationDeg={d.rotationDeg}
              startFrame={d.startFrame}
              theme={theme}
            />
          );
        }
        if (d.kind === "doodle" && d.doodleKind) {
          return (
            <Doodle
              key={d.id}
              kind={d.doodleKind}
              x={d.x}
              y={d.y}
              size={68}
              color={d.colorIndex % 2 === 0 ? theme.inkRed : theme.inkBlue}
              startFrame={d.startFrame}
              rotationDeg={d.rotationDeg}
            />
          );
        }
        return null;
      })}

      {/* Outro Sign-off: — {artist} in Homemade Apple at bottom-right (PRD 12.8) */}
      {isLastScene && signProgress > 0 && (
        <div
          style={{
            position: "absolute",
            right: 90,
            bottom: 150,
            textAlign: "right",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILIES.signature,
              fontSize: FONT_SIZES.signature,
              color: theme.inkBlue,
              paddingRight: 12,
              clipPath:
                signProgress >= 0.999
                  ? "none"
                  : `inset(-20% ${((1 - signProgress) * 100).toFixed(1)}% -20% -5%)`,
            }}
          >
            — {song.artist}
          </div>
          {song.handle && song.handle.trim().length > 0 && (
            <div
              style={{
                marginTop: 8,
                fontFamily: FONT_FAMILIES.label,
                fontSize: FONT_SIZES.handle,
                color: theme.pencil,
                opacity: signProgress,
              }}
            >
              {song.handle}
            </div>
          )}
        </div>
      )}
    </Paper>
  );
};

export const LyricDiary: React.FC<LyricDiaryProps> = ({
  song,
  lyrics,
  beats,
  previewTemplate,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = getTheme(song.theme);

  const { scenes, penTrack, cameraTrack } = useMemo(() => {
    const planned = planScenes(lyrics, beats, song, fps, durationInFrames);
    const pTrack = buildPenTrack(
      planned.map((s) => ({
        startFrame: s.startFrame,
        endFrame: s.endFrame,
        layout: s.layout,
        hideRanges: s.transitionIn
          ? [
              {
                start:
                  s.transitionIn.startFrame +
                  Math.floor(s.transitionIn.durationFrames * 0.35),
                end:
                  s.transitionIn.startFrame +
                  Math.floor(s.transitionIn.durationFrames * 0.65),
              },
            ]
          : [],
      })),
      durationInFrames,
      song.offsetSec,
      fps
    );
    const cTrack = buildCameraTrack(planned, pTrack, beats, durationInFrames, fps);
    return { scenes: planned, penTrack: pTrack, cameraTrack: cTrack };
  }, [lyrics, beats, song, fps, durationInFrames]);

  const cam = cameraTrack[Math.min(frame, cameraTrack.length - 1)] ?? {
    cx: 540,
    cy: 920,
    zoom: 1,
    rot: 0,
    beatActive: false,
    macroZoomActive: false,
  };

  const penPoint = penTrack[Math.min(frame, penTrack.length - 1)] ?? {
    x: 240,
    y: 420,
    state: "idle" as const,
    lift: 0.2,
  };

  const activeTransitionScene = scenes.find(
    (s) =>
      s.transitionIn &&
      frame >= s.transitionIn.startFrame &&
      frame <= s.transitionIn.startFrame + s.transitionIn.durationFrames
  );

  const activeScene =
    activeTransitionScene ??
    scenes.find((s) => frame >= s.startFrame && frame <= s.endFrame) ??
    scenes[scenes.length - 1];

  const titleLabelOpacity =
    frame < 130
      ? interpolate(frame, [0, 18, 96, 126], [0.45, 0.94, 0.94, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: E.soft,
        })
      : 0;

  const outroVig = interpolate(
    frame,
    [durationInFrames - 72, durationInFrames - 1],
    [0, 0.42],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E.soft }
  );

  const renderPages = () => {
    if (activeTransitionScene && activeTransitionScene.transitionIn) {
      const prevScene = scenes[activeTransitionScene.index - 1];
      const tr = activeTransitionScene.transitionIn;
      const progress = interpolate(
        frame,
        [tr.startFrame, tr.startFrame + tr.durationFrames],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );

      if (prevScene) {
        return (
          <TransitionLayer
            type={tr.type}
            progress={progress}
            theme={theme}
            seed={activeTransitionScene.id}
            outgoing={
              <ScenePage
                scene={prevScene}
                isLastScene={prevScene.index === scenes.length - 1}
                theme={theme}
                song={song}
                fps={fps}
                frame={frame}
                durationInFrames={durationInFrames}
                titleLabelOpacity={titleLabelOpacity}
                previewTemplate={previewTemplate}
              />
            }
            incoming={
              <ScenePage
                scene={activeTransitionScene}
                isLastScene={activeTransitionScene.index === scenes.length - 1}
                theme={theme}
                song={song}
                fps={fps}
                frame={frame}
                durationInFrames={durationInFrames}
                titleLabelOpacity={0}
                previewTemplate={previewTemplate}
              />
            }
          />
        );
      }
    }

    if (!activeScene) return null;
    return (
      <ScenePage
        scene={activeScene}
        isLastScene={activeScene.index === scenes.length - 1}
        theme={theme}
        song={song}
        fps={fps}
        frame={frame}
        durationInFrames={durationInFrames}
        titleLabelOpacity={titleLabelOpacity}
        previewTemplate={previewTemplate}
      />
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.deskBase,
        filter: "sepia(0.06) saturate(1.04) contrast(1.03)",
      }}
    >
      {/* Audio Track with smooth fade-in and natural 2.5s fade-out */}
      <Audio
        src={staticFile(song.audioFile)}
        volume={(f) => {
          const vIn = interpolate(f, [0, 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: E.soft,
          });
          const vOut = interpolate(
            f,
            [durationInFrames - Math.round(fps * 2.5), durationInFrames],
            [1, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: E.soft,
            }
          );
          return vIn * vOut;
        }}
      />

      {/* Optional SFX (disabled per settings) */}
      <Sfx enabled={song.enableSfx} cues={[]} />

      {/* Layer 0: Desk (parallax 0.90) */}
      <Camera cam={cam} parallax={PARALLAX.desk}>
        <DeskBackground theme={theme} />
      </Camera>

      {/* Layer 1: Far Props (parallax 0.85) */}
      <Camera cam={cam} parallax={PARALLAX.farProps}>
        <DeskProps theme={theme} layer="far" />
      </Camera>

      {/* Layers 2, 3, 4, 5: Pages + Decorations + Transitions (parallax 1.00) */}
      <Camera cam={cam} parallax={PARALLAX.page}>
        {renderPages()}
      </Camera>

      {/* Layer 6: Pen (parallax 1.04, controlled by song.showPen) */}
      <Camera cam={cam} parallax={PARALLAX.pen}>
        <Pen point={penPoint} theme={theme} visible={song.showPen} />
      </Camera>

      {/* Layer 7: Near Props (parallax 1.15) */}
      <Camera cam={cam} parallax={PARALLAX.nearProps}>
        <DeskProps theme={theme} layer="near" />
      </Camera>

      {/* Layer 8: LightFx + FilmGrain */}
      <LightFx theme={theme} extraVignette={outroVig} />
      <FilmGrain />

      {/* Layer 9: Debug Overlay */}
      <DebugOverlay enabled={song.debug} cam={cam} scene={activeScene} />
    </AbsoluteFill>
  );
};
