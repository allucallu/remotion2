import React from "react";
import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { LyricDiary, type LyricDiaryProps } from "./compositions/LyricDiary";
import { FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "./core/constants";
import type { BeatsData, LyricLine, SongMeta } from "./core/types";
import songData from "../data/song.json";
import lyricsData from "../data/lyrics.json";
import beatsData from "../data/beats.json";

const defaultProps: LyricDiaryProps = {
  song: songData as SongMeta,
  lyrics: lyricsData as LyricLine[],
  beats: beatsData as BeatsData,
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LyricDiary"
      component={LyricDiary}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      fps={FPS}
      durationInFrames={80 * FPS}
      defaultProps={defaultProps}
      calculateMetadata={async ({ props }) => {
        try {
          const durationSec = await getAudioDurationInSeconds(
            staticFile(props.song.audioFile)
          );
          return {
            durationInFrames: Math.max(FPS, Math.round(durationSec * FPS)),
            fps: FPS,
            width: VIDEO_WIDTH,
            height: VIDEO_HEIGHT,
          };
        } catch {
          return {
            durationInFrames: 80 * FPS,
            fps: FPS,
            width: VIDEO_WIDTH,
            height: VIDEO_HEIGHT,
          };
        }
      }}
    />
  );
};
