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
import { SceneMotionProvider } from "../core/motion";
import { planMoments } from "../core/planner";
import { StageProvider } from "../core/stage";
import { latestBeatFrameAtOrBefore } from "../core/timing";
import type { BeatsData, KeywordRule, LyricLine, Moment, SongMeta, TransitionDir } from "../core/types";
import { BeatVignette, Dust } from "../fx/AmbientLayers";
import { Grain } from "../fx/Effects";
import { computeDampedShake } from "../fx/shake";
import { AIPrompt } from "../scenes/AIPrompt";
import { CleanType } from "../scenes/CleanType";
import { ExtrudeStack } from "../scenes/ExtrudeStack";
import { FileManager } from "../scenes/FileManager";
import { Interlude } from "../scenes/Interlude";
import { KineticType } from "../scenes/KineticType";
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

const SceneView: React.FC<{
  moment: Moment;
  nextDir: TransitionDir;
  song: SongMeta;
  beats: BeatsData;
}> = ({ moment, nextDir, song, beats }) => {
  const totalFrames = Math.max(18, moment.endFrame - moment.startFrame);
  const motionVal = {
    dirIn: moment.transitionIn?.dir ?? ("in" as TransitionDir),
    dirOut: nextDir,
    introFrames: 10,
    outroFrames: 8,
    totalFrames,
  };

  let inner: React.ReactNode;
  switch (moment.scene) {
    case "LogoSting":
      inner = <LogoSting moment={moment} isOutro={moment.section === "outro"} />;
      break;
    case "PlayerNowPlaying":
      inner = <PlayerNowPlaying moment={moment} song={song} beats={beats} />;
      break;
    case "PlayerLyrics":
      inner = <PlayerLyrics moment={moment} song={song} />;
      break;
    case "Messages":
      inner = <Messages moment={moment} song={song} />;
      break;
    case "FileManager":
      inner = <FileManager moment={moment} song={song} />;
      break;
    case "AIPrompt":
      inner = <AIPrompt moment={moment} song={song} />;
      break;
    case "SearchPage":
      inner = <SearchPage moment={moment} song={song} />;
      break;
    case "PosterCard":
      inner = <PosterCard moment={moment} song={song} />;
      break;
    case "Extrude3D":
    case "ExtrudeStack":
      inner = <ExtrudeStack moment={moment} song={song} />;
      break;
    case "KineticType":
      inner = <KineticType moment={moment} song={song} />;
      break;
    case "Interlude":
      inner = <Interlude moment={moment} song={song} beats={beats} />;
      break;
    case "WordWall":
      inner = <WordWall moment={moment} song={song} />;
      break;
    case "CleanType":
    default:
      inner = <CleanType moment={moment} song={song} />;
      break;
  }

  return <SceneMotionProvider value={motionVal}>{inner}</SceneMotionProvider>;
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

  const activeMomentIdx =
    activeTransIdx >= 0
      ? activeTransIdx
      : Math.max(
          0,
          moments.findIndex((m) => frame >= m.startFrame && frame <= m.endFrame)
        );
  const activeMoment = moments[activeMomentIdx] ?? moments[moments.length - 1];

  // Global damped impact camera shake (PRD-REV2 D1 + D2)
  let shakeX = 0;
  let shakeY = 0;
  let shakeRot = 0;
  for (const m of moments) {
    if (!m.transitionIn) continue;
    const dt = frame - m.transitionIn.impactFrame;
    if (dt >= 0 && dt < 16) {
      const sh = computeDampedShake(dt, m.transitionIn.shakeAmp, `${m.id}-sh`);
      shakeX += sh.x;
      shakeY += sh.y;
      shakeRot += sh.rot;
    }
  }

  // PRD-REV2 Part E: KickPulse (scale = 1 + 0.02 * bass in chorus/prechorus only) + BeatVignette
  const clampAudioIdx = (idx: number, len: number) => Math.max(0, Math.min(len - 1, idx));
  const bassArr = beats.bass ?? [];
  const bassVal = bassArr.length > 0 ? bassArr[clampAudioIdx(frame, bassArr.length)] : 0;

  let kickPulseScale = 1;
  if (
    activeMoment &&
    (activeMoment.section === "chorus" || activeMoment.section === "prechorus") &&
    activeMoment.scene !== "LogoSting"
  ) {
    kickPulseScale = 1 + 0.02 * bassVal;
  }

  // Beat pulse for BeatVignette (0.25 -> 0.40 synced to beats + bass)
  const lastBeat = latestBeatFrameAtOrBefore(frame, beats.beats, fps);
  const sinceBeat = frame - lastBeat;
  const beatDecay =
    sinceBeat >= 0 && sinceBeat < 12
      ? 1 - spring({ frame: sinceBeat, fps, config: SPRING.punch })
      : 0;
  const vignetteStrength = Math.max(beatDecay, bassVal * 0.85);

  // Slight safety scale during shake so edges never reveal black borders
  const shakeSafetyScale = Math.abs(shakeX) + Math.abs(shakeY) > 0.5 ? 1.035 : 1.0;

  const renderStage = () => {
    if (activeTransIdx > 0) {
      const incoming = moments[activeTransIdx];
      const outgoing = moments[activeTransIdx - 1];
      const nextAfter = moments[activeTransIdx + 1];
      const tr = incoming.transitionIn!;
      const localF = frame - tr.startFrame;

      return (
        <UITransition
          kind={tr.kind}
          localFrame={localF}
          durationFrames={tr.durationFrames}
          anticFrames={tr.anticFrames}
          actionFrames={tr.actionFrames}
          impactFrames={tr.impactFrames}
          dir={tr.dir}
          outgoingScene={outgoing.scene}
          incomingScene={incoming.scene}
          keyword={incoming.keyWord ?? incoming.lines[0]?.text.split(" ")[0] ?? "YOU"}
          seed={`${incoming.id}-${tr.kind}`}
          outgoing={
            <Sequence from={outgoing.startFrame} layout="none">
              <SceneView
                moment={outgoing}
                nextDir={tr.dir}
                song={song}
                beats={beats}
              />
            </Sequence>
          }
          incoming={
            <Sequence from={incoming.startFrame} layout="none">
              <SceneView
                moment={incoming}
                nextDir={nextAfter?.transitionIn?.dir ?? "out"}
                song={song}
                beats={beats}
              />
            </Sequence>
          }
        />
      );
    }

    if (!activeMoment) return null;
    const nextMoment = moments[activeMomentIdx + 1];
    return (
      <Sequence from={activeMoment.startFrame} layout="none">
        <SceneView
          moment={activeMoment}
          nextDir={nextMoment?.transitionIn?.dir ?? "out"}
          song={song}
          beats={beats}
        />
      </Sequence>
    );
  };

  const isLogoSting = activeMoment?.scene === "LogoSting";

  return (
    <StageProvider format={song.format}>
      <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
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

        <AbsoluteFill
          style={{
            transform: `translate(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px) rotate(${shakeRot.toFixed(2)}deg) scale(${(kickPulseScale * shakeSafetyScale).toFixed(4)})`,
          }}
        >
          {renderStage()}
        </AbsoluteFill>

        {/* PRD-REV2 Part E Global Ambient Layers: Dust (24), BeatVignette (0.25-0.40), Grain */}
        <Dust tone={activeMoment?.tone ?? "dark"} disabled={isLogoSting} />
        <BeatVignette
          beatStrength={vignetteStrength}
          tone={activeMoment?.tone ?? "dark"}
          disabled={isLogoSting}
        />
        <Grain />
      </AbsoluteFill>
    </StageProvider>
  );
};
