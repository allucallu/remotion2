import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { E, SPRING } from "../core/easing";
import { planMoments } from "../core/planner";
import { StageProvider } from "../core/stage";
import { latestBeatFrameAtOrBefore } from "../core/timing";
import type { BeatsData, KeywordRule, LyricLine, Moment, SongMeta } from "../core/types";
import { Grain } from "../fx/Effects";
import { AIPrompt } from "../scenes/AIPrompt";
import { CleanType } from "../scenes/CleanType";
import { Extrude3D } from "../scenes/Extrude3D";
import { FileManager } from "../scenes/FileManager";
import { LogoSting } from "../scenes/LogoSting";
import { Messages } from "../scenes/Messages";
import { PlayerLyrics } from "../scenes/PlayerLyrics";
import { PlayerNowPlaying } from "../scenes/PlayerNowPlaying";
import { PosterCard } from "../scenes/PosterCard";
import { SearchPage } from "../scenes/SearchPage";
import { WordWall } from "../scenes/WordWall";
import { UITransition } from "../transitions";

export type LyricUIHopProps = {
  song: SongMeta;
  lyrics: LyricLine[];
  beats: BeatsData;
  keywords: KeywordRule[];
};

const SceneView: React.FC<{ moment: Moment; song: SongMeta }> = ({
  moment,
  song,
}) => {
  switch (moment.scene) {
    case "LogoSting":
      return <LogoSting moment={moment} isOutro={moment.section === "outro"} />;
    case "PlayerNowPlaying":
      return <PlayerNowPlaying moment={moment} song={song} />;
    case "PlayerLyrics":
      return <PlayerLyrics moment={moment} song={song} />;
    case "Messages":
      return <Messages moment={moment} song={song} />;
    case "FileManager":
      return <FileManager moment={moment} song={song} />;
    case "AIPrompt":
      return <AIPrompt moment={moment} song={song} />;
    case "SearchPage":
      return <SearchPage moment={moment} song={song} />;
    case "PosterCard":
      return <PosterCard moment={moment} song={song} />;
    case "Extrude3D":
      return <Extrude3D moment={moment} />;
    case "WordWall":
      return <WordWall moment={moment} song={song} />;
    case "CleanType":
    default:
      return <CleanType moment={moment} song={song} />;
  }
};

export const LyricUIHop: React.FC<LyricUIHopProps> = ({
  song,
  lyrics,
  beats,
  keywords,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const moments = useMemo(
    () => planMoments(lyrics, beats, song, fps, durationInFrames, keywords),
    [lyrics, beats, song, fps, durationInFrames, keywords]
  );

  // Detect active transition overlap
  const activeTransIdx = moments.findIndex(
    (m) =>
      m.transitionIn &&
      frame >= m.transitionIn.startFrame &&
      frame <= m.transitionIn.startFrame + m.transitionIn.durationFrames
  );

  const activeMoment =
    activeTransIdx >= 0
      ? moments[activeTransIdx]
      : moments.find((m) => frame >= m.startFrame && frame <= m.endFrame) ??
        moments[moments.length - 1];

  // Stage-level subtle beat punch in chorus/prechorus only (PRD 12.3)
  let beatZoom = 1;
  if (
    activeMoment &&
    (activeMoment.section === "chorus" || activeMoment.section === "prechorus") &&
    activeMoment.scene !== "LogoSting"
  ) {
    const lastBeat = latestBeatFrameAtOrBefore(frame, beats.downbeats, fps);
    const since = frame - lastBeat;
    if (since >= 0 && since < 14) {
      const k = spring({ frame: since, fps, config: SPRING.punch });
      beatZoom = 1 + 0.018 * (1 - k);
    }
  }

  const renderStage = () => {
    if (activeTransIdx > 0) {
      const incoming = moments[activeTransIdx];
      const outgoing = moments[activeTransIdx - 1];
      const tr = incoming.transitionIn!;
      const progress = interpolate(
        frame,
        [tr.startFrame, tr.startFrame + tr.durationFrames],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      return (
        <UITransition
          kind={tr.kind}
          progress={progress}
          seed={`${incoming.id}-${tr.kind}`}
          outgoing={
            <Sequence from={outgoing.startFrame} layout="none">
              <SceneView moment={outgoing} song={song} />
            </Sequence>
          }
          incoming={
            <Sequence from={incoming.startFrame} layout="none">
              <SceneView moment={incoming} song={song} />
            </Sequence>
          }
        />
      );
    }

    if (!activeMoment) return null;
    return (
      <Sequence from={activeMoment.startFrame} layout="none">
        <SceneView moment={activeMoment} song={song} />
      </Sequence>
    );
  };

  return (
    <StageProvider format={song.format}>
      <AbsoluteFill style={{ backgroundColor: "#000000" }}>
        <Audio
          src={staticFile(song.audioFile)}
          volume={(f) => {
            const vIn = interpolate(f, [0, 8], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: E.soft,
            });
            const vOut = interpolate(
              f,
              [durationInFrames - Math.round(fps * 2.4), durationInFrames],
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

        <AbsoluteFill style={{ transform: `scale(${beatZoom.toFixed(4)})` }}>
          {renderStage()}
        </AbsoluteFill>

        <Grain />
      </AbsoluteFill>
    </StageProvider>
  );
};
