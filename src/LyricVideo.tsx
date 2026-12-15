import React from "react";
import { AbsoluteFill, Audio, staticFile, useVideoConfig } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Line, SceneKind, song, TransitionKind } from "./data/song";
import { toFrame } from "./lib/timing";
import {
  cameraOrbit3D,
  glitchStretch,
  slidePanelStack,
  whipPan,
  zoomPunch,
} from "./components/transitions/presentations";
import {
  AvatarSwingScene,
  BurstScene,
  PhotoFrameScene,
  PillStackScene,
  SearchScene,
  SignScene,
  SceneProps,
} from "./scenes/PopScenesPart1";
import {
  CloseupChorusScene,
  HeartStealScene,
  LaughingSkyScene,
  OutroScene,
  PanelStackChorusScene,
  PendulumBurstScene,
} from "./scenes/PopScenesPart2";

const SCENES: Record<SceneKind, React.FC<SceneProps>> = {
  avatarSwing: AvatarSwingScene,
  sign: SignScene,
  pill: PillStackScene,
  photoFrame: PhotoFrameScene,
  search: SearchScene,
  burst: BurstScene,
  laughingSky: LaughingSkyScene,
  heartSteal: HeartStealScene,
  pendulumBurst: PendulumBurstScene,
  closeup: CloseupChorusScene,
  panelStack: PanelStackChorusScene,
  outro: OutroScene,
};

function getPresentation(kind: TransitionKind | undefined) {
  switch (kind) {
    case "whip-right":
      return whipPan({ direction: "from-right" });
    case "whip-left":
      return whipPan({ direction: "from-left" });
    case "whip-top":
      return whipPan({ direction: "from-top" });
    case "whip-bottom":
      return whipPan({ direction: "from-bottom" });
    case "orbit3d-left":
      return cameraOrbit3D({ direction: "left" });
    case "orbit3d-right":
      return cameraOrbit3D({ direction: "right" });
    case "zoomPunch":
      return zoomPunch();
    case "glitch":
      return glitchStretch();
    case "slidePanel":
      return slidePanelStack();
    case "fade":
    default:
      return fade();
  }
}

/**
 * Main Composition (`Lyric`) built with `@remotion/transitions` TransitionSeries:
 * Compensates every transition overlap on the preceding sequence so every scene starts
 * on its exact vocal/beat timestamp with zero cumulative drift (exact 40.00s = 1200f @ 30fps).
 */
export const LyricVideo: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#EFE2FB" }}>
      <Audio src={staticFile(song.audio)} />

      <TransitionSeries>
        {song.lines.map((line: Line, idx: number) => {
          const baseDur = toFrame(line.end, fps) - toFrame(line.start, fps);
          const nextLine = song.lines[idx + 1];
          const nextOverlap = nextLine?.transitionFrames ?? 0;
          // Add outgoing transition overlap to this sequence so next scene hits its exact vocal start!
          const seqDur = Math.max(18, baseDur + nextOverlap);
          const Scene = SCENES[line.scene];

          return (
            <React.Fragment key={line.id}>
              {idx > 0 && line.transitionFrames && line.transitionFrames > 0 && (
                <TransitionSeries.Transition
                  presentation={getPresentation(line.transitionIn) as never}
                  timing={linearTiming({
                    durationInFrames: line.transitionFrames,
                  })}
                />
              )}
              <TransitionSeries.Sequence durationInFrames={seqDur}>
                <Scene line={line} />
              </TransitionSeries.Sequence>
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
