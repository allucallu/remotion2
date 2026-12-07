import { Easing, interpolate } from "remotion";
import type { PoseName } from "../character/poses";
import type { ButtonPressEvent, ControlButtonType } from "../components/Controls";

export interface SceneUiMoment {
  /** Timestamp in seconds relative to MV start (0..90s) */
  time: number;
  /** Player control button pressed */
  button: ControlButtonType;
  /** Optional pause hold in seconds (toggles pause icon to play, then resumes) */
  pauseDurationSeconds?: number;
}

export interface SceneDefinition {
  id: string;
  /** Human-readable section name (INTRO, VERSE, CHORUS, etc.) */
  label: string;
  /** Section start time in seconds (inclusive, 0..90s) */
  startSec: number;
  /** Section end time in seconds (exclusive, 0..90s) */
  endSec: number;
  /** Target character pose for this section */
  pose: PoseName;
  /** Horizontal anchor inside content screen (0..100%) at section start */
  characterX: number;
  /** Optional ending horizontal anchor (used for walking across screen) */
  characterEndX?: number;
  /** Vertical pelvis root anchor in px inside the 870px content screen */
  characterY: number;
  /** Character facing direction */
  facing: "left" | "right";
  /** Uniform character scale (1 = ~35% content screen height) */
  characterScale?: number;
  /** Doodle density multiplier for beats.json (0 = off, 1 = normal, 1.8 = lush) */
  doodleDensity: number;
  /** Base volume slider level (0..1) */
  volumeBase: number;
  /** Joint-rotation & position transition duration from previous scene (seconds) */
  transitionSec?: number;
  /** Scheduled UI button press moments inside this section */
  uiMoments?: readonly SceneUiMoment[];
}

/**
 * Editable MV storyboard timeline for Ali Gatie - "It's You" (clip 00:05 - 01:35 => MV 0s - 90s).
 * Placeholder choreography aligned to vocal phrases in calon/whisper-raw2.json — ready to revise.
 */
export const SCENES: readonly SceneDefinition[] = [
  {
    id: "intro",
    label: "INTRO",
    startSec: 0,
    endSec: 5.45,
    pose: "sitting",
    characterX: 70,
    // At scale 1.52, pelvis at y=792 places seated hips directly on the 870px screen bottom border
    characterY: 792,
    facing: "left",
    characterScale: 1.52,
    doodleDensity: 0.75,
    volumeBase: 0.42,
    transitionSec: 0,
    uiMoments: [{ time: 0.3, button: "playPause" }],
  },
  {
    id: "chorus-1a",
    label: "CHORUS 1A (It's you, it's always you)",
    startSec: 5.45,
    endSec: 15.5,
    pose: "listening",
    characterX: 54,
    // At scale 1.52, pelvis at y=668 places standing feet right on the 870px screen floor
    characterY: 668,
    facing: "left",
    characterScale: 1.52,
    doodleDensity: 1.35,
    volumeBase: 0.56,
    transitionSec: 0.55,
    uiMoments: [{ time: 5.45, button: "forward" }],
  },
  {
    id: "chorus-1b",
    label: "CHORUS 1B (Nobody feels like you)",
    startSec: 15.5,
    endSec: 25.6,
    pose: "waving",
    characterX: 52,
    characterY: 668,
    facing: "left",
    characterScale: 1.52,
    doodleDensity: 1.45,
    volumeBase: 0.62,
    transitionSec: 0.5,
  },
  {
    id: "hook-1a",
    label: "HOOK 1A (Please don't break my heart)",
    startSec: 25.6,
    endSec: 36.3,
    pose: "walking",
    characterX: 74,
    characterEndX: 28,
    characterY: 668,
    facing: "left",
    characterScale: 1.52,
    doodleDensity: 1.0,
    volumeBase: 0.52,
    transitionSec: 0.5,
    uiMoments: [{ time: 25.6, button: "forward" }],
  },
  {
    id: "hook-1b",
    label: "HOOK 1B (Don't break me again, I am delicate)",
    startSec: 36.3,
    endSec: 46.5,
    pose: "sitting",
    characterX: 70,
    characterY: 792,
    facing: "left",
    characterScale: 1.52,
    doodleDensity: 0.8,
    volumeBase: 0.44,
    transitionSec: 0.6,
    // Dramatic brief pause beat right before Verse 1 enters
    uiMoments: [{ time: 45.4, button: "playPause", pauseDurationSeconds: 0.8 }],
  },
  {
    id: "verse-1a",
    label: "VERSE 1A (I've been broken, yeah)",
    startSec: 46.5,
    endSec: 56.6,
    pose: "lying",
    characterX: 50,
    characterY: 744,
    facing: "left",
    characterScale: 1.52,
    doodleDensity: 0.65,
    volumeBase: 0.36,
    transitionSec: 0.7,
  },
  {
    id: "verse-1b",
    label: "VERSE 1B (But if it's you then I'll try)",
    startSec: 56.6,
    endSec: 66.15,
    pose: "standing",
    characterX: 48,
    characterY: 668,
    facing: "right",
    characterScale: 1.52,
    doodleDensity: 0.95,
    volumeBase: 0.5,
    transitionSec: 0.6,
    // Rewind tap as musical transition cue into Chorus 2
    uiMoments: [{ time: 65.65, button: "rewind" }],
  },
  {
    id: "chorus-2a",
    label: "CHORUS 2A (Peak — It's you, it's always you)",
    startSec: 66.15,
    endSec: 78.7,
    pose: "jumping",
    characterX: 50,
    characterY: 656,
    facing: "left",
    characterScale: 1.46,
    doodleDensity: 1.8,
    volumeBase: 0.72,
    transitionSec: 0.45,
  },
  {
    id: "chorus-2b-outro",
    label: "CHORUS 2B / OUTRO (Full-circle return)",
    startSec: 78.7,
    endSec: 90,
    pose: "sitting",
    characterX: 70,
    characterY: 792,
    facing: "left",
    characterScale: 1.52,
    doodleDensity: 1.05,
    volumeBase: 0.46,
    transitionSec: 0.65,
    // Pause icon press as the 90-second clip finishes
    uiMoments: [{ time: 89.1, button: "playPause", pauseDurationSeconds: 1.2 }],
  },
];

export interface ResolvedSceneState {
  scene: SceneDefinition;
  previousScene: SceneDefinition | null;
  /** Eased 0..1 transition progress from previousScene to scene */
  transitionProgress: number;
  /** Horizontal position in % of content screen width */
  characterX: number;
  /** Vertical pelvis root position in px inside content screen */
  characterY: number;
  characterScale: number;
  facing: "left" | "right";
  volumeBase: number;
  /** False during scheduled pause holds; true otherwise */
  isPlaying: boolean;
}

const getSceneEndingX = (scene: SceneDefinition): number =>
  scene.characterEndX ?? scene.characterX;

export const getSceneIndexAtTime = (timeSeconds: number): number => {
  for (let i = 0; i < SCENES.length; i++) {
    const s = SCENES[i];
    if (timeSeconds >= s.startSec && timeSeconds < s.endSec) {
      return i;
    }
  }
  return timeSeconds < SCENES[0].startSec ? 0 : SCENES.length - 1;
};

export const getDoodleDensityAtTime = (timeSeconds: number): number => {
  const index = getSceneIndexAtTime(timeSeconds);
  return SCENES[index].doodleDensity;
};

export const getAllUiPressEvents = (fps: number): ButtonPressEvent[] => {
  const events: ButtonPressEvent[] = [];

  for (const scene of SCENES) {
    if (!scene.uiMoments) {
      continue;
    }
    for (const moment of scene.uiMoments) {
      events.push({
        button: moment.button,
        pressFrame: Math.round(moment.time * fps),
      });
      // When a pause hold ends within the MV, trigger a second press to resume playback
      if (moment.pauseDurationSeconds && moment.time + moment.pauseDurationSeconds < 89.8) {
        events.push({
          button: moment.button,
          pressFrame: Math.round((moment.time + moment.pauseDurationSeconds) * fps),
        });
      }
    }
  }

  return events;
};

const isPausedAtTime = (timeSeconds: number): boolean => {
  for (const scene of SCENES) {
    if (!scene.uiMoments) {
      continue;
    }
    for (const moment of scene.uiMoments) {
      if (
        moment.button === "playPause" &&
        moment.pauseDurationSeconds &&
        timeSeconds >= moment.time &&
        timeSeconds < moment.time + moment.pauseDurationSeconds
      ) {
        return true;
      }
    }
  }
  return false;
};

export const getSceneStateAtFrame = (
  frame: number,
  fps: number,
): ResolvedSceneState => {
  const timeSeconds = Math.max(0, frame / fps);
  const index = getSceneIndexAtTime(timeSeconds);
  const scene = SCENES[index];
  const previousScene = index > 0 ? SCENES[index - 1] : null;

  const transitionSec = scene.transitionSec ?? 0.5;
  const elapsedInScene = Math.max(0, timeSeconds - scene.startSec);

  const transitionProgress =
    previousScene && transitionSec > 0
      ? interpolate(elapsedInScene, [0, transitionSec], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : 1;

  // Target horizontal position (supports walking travel across scene duration)
  const sceneDuration = Math.max(0.01, scene.endSec - scene.startSec);
  const targetX =
    scene.characterEndX !== undefined
      ? interpolate(
          elapsedInScene,
          [0, sceneDuration],
          [scene.characterX, scene.characterEndX],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        )
      : scene.characterX;

  const targetScale = scene.characterScale ?? 1;

  const characterX =
    previousScene && transitionProgress < 1
      ? interpolate(transitionProgress, [0, 1], [getSceneEndingX(previousScene), targetX], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : targetX;

  const characterY =
    previousScene && transitionProgress < 1
      ? interpolate(transitionProgress, [0, 1], [previousScene.characterY, scene.characterY], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : scene.characterY;

  const characterScale =
    previousScene && transitionProgress < 1
      ? interpolate(
          transitionProgress,
          [0, 1],
          [previousScene.characterScale ?? 1, targetScale],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        )
      : targetScale;

  const volumeBase =
    previousScene && transitionProgress < 1
      ? interpolate(transitionProgress, [0, 1], [previousScene.volumeBase, scene.volumeBase], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : scene.volumeBase;

  return {
    scene,
    previousScene,
    transitionProgress,
    characterX,
    characterY,
    characterScale,
    facing: scene.facing,
    volumeBase,
    isPlaying: !isPausedAtTime(timeSeconds),
  };
};
