import React, { useMemo } from "react";
import { Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Character } from "./character/Character";
import { useSteppedFrame } from "./character/useSteppedFrame";
import { Boil } from "./components/Boil";
import { Controls, type ButtonPressEvent } from "./components/Controls";
import { Doodles } from "./components/Doodles";
import { Lyrics } from "./components/Lyrics";
import { PlayerFrame } from "./components/PlayerFrame";
import { ProgressBar } from "./components/ProgressBar";
import { ScreenAtmosphere, StoryPropsLayer } from "./components/StoryProps";
import { VolumeSlider } from "./components/VolumeSlider";
import { AUDIO_FILE, PLAYER_LAYOUT, SONG_START_SECONDS } from "./config";
import {
  STORY_CUES,
  getAllUiPressEvents,
  getDoodleDensityAtTime,
  getSceneStateAtFrame,
} from "./data/scenes";

export interface MVProps {
  /** Override Pause (true) vs Play (false); defaults to scenes.ts timeline */
  isPlaying?: boolean;
  /** Override base volume slider position (0..1); defaults to scenes.ts timeline */
  volume?: number;
  /** Enable audio-energy modulation on the volume slider knob */
  audioReactive?: boolean;
  /** Toggle hand-drawn <Boil> filter on character & doodles (false for faster preview) */
  enableBoil?: boolean;
  /** Additional manual UI button press events merged with scenes.ts moments */
  pressEvents?: readonly ButtonPressEvent[];
}

// Pelvis root origin inside Character SVG viewBox (-165 -210 330 390)
const CHARACTER_ORIGIN_X = 165;
const CHARACTER_ORIGIN_Y = 210;

export const MV: React.FC<MVProps> = ({
  isPlaying: isPlayingOverride,
  volume: volumeOverride,
  audioReactive = true,
  enableBoil = true,
  pressEvents = [],
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const steppedFrame = useSteppedFrame();

  const audioStartFrame = Math.round(SONG_START_SECONDS * fps);

  // Full 30 fps scene state for crisp UI moments & volume envelope
  const uiSceneState = getSceneStateAtFrame(frame, fps);
  // 8 fps quantized scene state for hand-drawn character poses & motion (prevents foot sliding)
  const charSceneState = getSceneStateAtFrame(steppedFrame, fps);

  const mergedPressEvents = useMemo(
    () => [...getAllUiPressEvents(fps), ...pressEvents],
    [fps, pressEvents],
  );

  const effectiveIsPlaying = isPlayingOverride ?? uiSceneState.isPlaying;
  const effectiveVolume = volumeOverride ?? uiSceneState.volumeBase;
  const charScale = charSceneState.characterScale;

  return (
    <>
      <Audio
        src={staticFile(AUDIO_FILE)}
        startFrom={audioStartFrame}
        endAt={audioStartFrame + durationInFrames}
      />

      <PlayerFrame
        controls={
          <>
            <ProgressBar />

            <div style={{ marginTop: PLAYER_LAYOUT.progressToControlsGap }}>
              <Controls
                isPlaying={effectiveIsPlaying}
                pressEvents={mergedPressEvents}
              />
            </div>

            <div style={{ marginTop: PLAYER_LAYOUT.controlsToVolumeGap }}>
              <VolumeSlider
                volume={effectiveVolume}
                audioReactive={audioReactive}
                audioOffsetSeconds={SONG_START_SECONDS}
              />
            </div>
          </>
        }
      >
        {/* Subtle monochrome sketchbook atmosphere, section micro-bar & leaning contact shadow */}
        <ScreenAtmosphere
          sectionTag={uiSceneState.sectionTag}
          isPlaying={effectiveIsPlaying}
          enableBoil={enableBoil}
        />

        {/* Background storytelling symbols (cracked heart, pencil rain, hope star, mended heart) */}
        <StoryPropsLayer cues={STORY_CUES} enableBoil={enableBoil} />

        {/* Background doodles layer driven by beats.json & scenes.ts density, wrapped in <Boil> */}
        <Doodles
          enableBoil={enableBoil}
          getDensityAtTime={getDoodleDensityAtTime}
        />

        {/* Upper-screen hand-drawn synced lyrics filling the negative space */}
        <Lyrics enableBoil={enableBoil} />

        {/* Foreground hand-drawn character (8 fps stepped, leaning against right frame corner, permanent headphones) */}
        <div
          style={{
            position: "absolute",
            left: `${charSceneState.characterX}%`,
            top: charSceneState.characterY,
            transform: `translate(${-CHARACTER_ORIGIN_X * charScale}px, ${-CHARACTER_ORIGIN_Y * charScale}px)`,
            pointerEvents: "none",
          }}
        >
          <Boil enabled={enableBoil}>
            <Character
              pose={charSceneState.scene.pose}
              fromPose={charSceneState.previousScene?.pose}
              transitionProgress={charSceneState.transitionProgress}
              facing={charSceneState.facing}
              gazeOffset={charSceneState.gazeOffset}
              showHeadphones={charSceneState.showHeadphones}
              showHeadphoneWaves={
                charSceneState.showHeadphoneWaves && effectiveIsPlaying
              }
              scale={charScale}
              enableIdle
            />
          </Boil>
        </div>
      </PlayerFrame>
    </>
  );
};
