import React from "react";
import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { LyricUIHop, type LyricUIHopProps } from "./compositions/LyricUIHop";
import { FPS } from "./core/constants";
import { STAGES } from "./core/stage";
import type { BeatsData, KeywordRule, LyricLine, SongMeta } from "./core/types";
import songData from "../data/song.json";
import lyricsData from "../data/lyrics.json";
import beatsData from "../data/beats.json";
import keywordsData from "../data/keywords.json";

const defaultProps: LyricUIHopProps = {
  song: songData as SongMeta,
  lyrics: lyricsData as LyricLine[],
  beats: beatsData as BeatsData,
  keywords: keywordsData as KeywordRule[],
};

export const RemotionRoot: React.FC = () => {
  const initialStage = STAGES[defaultProps.song.format] ?? STAGES["9:16"];

  return (
    <Composition
      id="LyricUIHop"
      component={LyricUIHop}
      width={initialStage.W}
      height={initialStage.H}
      fps={FPS}
      durationInFrames={80 * FPS}
      defaultProps={defaultProps}
      calculateMetadata={async ({ props }) => {
        const st = STAGES[props.song.format] ?? STAGES["9:16"];
        try {
          const durationSec = await getAudioDurationInSeconds(
            staticFile(props.song.audioFile)
          );
          return {
            durationInFrames: Math.max(FPS, Math.round(durationSec * FPS)),
            fps: FPS,
            width: st.W,
            height: st.H,
          };
        } catch {
          return {
            durationInFrames: 80 * FPS,
            fps: FPS,
            width: st.W,
            height: st.H,
          };
        }
      }}
    />
  );
};
