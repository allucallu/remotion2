import { Easing, interpolate } from "remotion";
import type { PoseName } from "../character/poses";
import type { ButtonPressEvent, ControlButtonType } from "../components/Controls";
import type { StoryCue } from "../components/StoryProps";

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
  /** Short monochrome tag for the top-left sketchbook micro-header */
  sectionTag: string;
  /** Section start time in seconds (inclusive, 0..90s) */
  startSec: number;
  /** Section end time in seconds (exclusive, 0..90s) */
  endSec: number;
  /** Target character pose for this section */
  pose: PoseName;
  /** Horizontal anchor inside content screen (0..100%) */
  characterX: number;
  /** Optional ending horizontal anchor */
  characterEndX?: number;
  /** Vertical pelvis root anchor in px inside the 870px content screen */
  characterY: number;
  /** Character facing direction */
  facing: "left" | "right";
  /** Uniform character scale */
  characterScale?: number;
  /** Head crosshair gaze shift (y < 0 gazes up at lyrics/stars, y > 0 looks down) */
  gazeX?: number;
  gazeY?: number;
  /** Show minimalist hand-drawn headphones on the character's head (always true — character identity) */
  showHeadphones?: boolean;
  /** Subtle pulsing sound-wave arcs beside the headphone cup during chorus peaks */
  showHeadphoneWaves?: boolean;
  /** Doodle density multiplier for beats.json */
  doodleDensity: number;
  /** Base volume slider level (0..1) */
  volumeBase: number;
  /** Joint-rotation & gaze transition duration from previous scene (seconds) */
  transitionSec?: number;
  /** Scheduled UI button press moments inside this section */
  uiMoments?: readonly SceneUiMoment[];
}

/**
 * Lo-Fi Seated Storytelling Arc (Opsi 1 + Opsi 3) for Ali Gatie - "It's You" (00:05 - 01:35).
 * The character leans snugly against the bottom-right corner of the content screen frame
 * wearing its signature headphones permanently, reacting subtly to every lyric and mood.
 */
const SEATED_X = 85;
const SEATED_Y = 791;
const HERO_SCALE = 1.54;

export const SCENES: readonly SceneDefinition[] = [
  {
    id: "intro",
    label: "INTRO (Leaning calmly against right frame corner)",
    sectionTag: "01 // INTRO",
    startSec: 0,
    endSec: 5.45,
    pose: "sittingRelaxed",
    characterX: SEATED_X,
    characterY: SEATED_Y,
    facing: "left",
    characterScale: HERO_SCALE,
    gazeX: -2,
    gazeY: -1,
    showHeadphones: true,
    showHeadphoneWaves: false,
    doodleDensity: 0.65,
    volumeBase: 0.42,
    transitionSec: 0,
    uiMoments: [{ time: 0.3, button: "playPause" }],
  },
  {
    id: "chorus-1a",
    label: "CHORUS 1A (It's you, it's always you — listening, gazing up)",
    sectionTag: "02 // CHORUS",
    startSec: 5.45,
    endSec: 15.5,
    pose: "sittingListening",
    characterX: SEATED_X,
    characterY: SEATED_Y,
    facing: "left",
    characterScale: HERO_SCALE,
    gazeX: -3,
    gazeY: -7,
    showHeadphones: true,
    showHeadphoneWaves: true,
    doodleDensity: 1.25,
    volumeBase: 0.56,
    transitionSec: 0.75,
  },
  {
    id: "chorus-1b",
    label: "CHORUS 1B (Nobody feels like you — hand softly over heart)",
    sectionTag: "02 // CHORUS",
    startSec: 15.5,
    endSec: 25.6,
    pose: "sittingHandOnHeart",
    characterX: SEATED_X,
    characterY: SEATED_Y,
    facing: "left",
    characterScale: HERO_SCALE,
    gazeX: -2,
    gazeY: -6,
    showHeadphones: true,
    showHeadphoneWaves: true,
    doodleDensity: 1.2,
    volumeBase: 0.6,
    transitionSec: 0.85,
  },
  {
    id: "hook-1a",
    label: "HOOK 1A (Please don't break my heart — curling up, heart cracks)",
    sectionTag: "03 // HOOK",
    startSec: 25.6,
    endSec: 36.3,
    pose: "sittingCurled",
    characterX: SEATED_X,
    characterY: SEATED_Y,
    facing: "left",
    characterScale: HERO_SCALE,
    gazeX: -1,
    gazeY: 7,
    showHeadphones: true,
    showHeadphoneWaves: false,
    doodleDensity: 0.45,
    volumeBase: 0.48,
    transitionSec: 0.9,
  },
  {
    id: "hook-1b",
    label: "HOOK 1B (I am delicate — quiet stillness + pause beat)",
    sectionTag: "03 // HOOK",
    startSec: 36.3,
    endSec: 46.5,
    pose: "sittingCurled",
    characterX: SEATED_X,
    characterY: SEATED_Y,
    facing: "left",
    characterScale: HERO_SCALE,
    gazeX: -1,
    gazeY: 8,
    showHeadphones: true,
    showHeadphoneWaves: false,
    doodleDensity: 0.35,
    volumeBase: 0.4,
    transitionSec: 0.6,
    // Subtle dramatic pause beat right before Verse 1 enters
    uiMoments: [{ time: 45.4, button: "playPause", pauseDurationSeconds: 0.8 }],
  },
  {
    id: "verse-1a",
    label: "VERSE 1A (I've been broken / still hurtin' inside — quiet pencil rain)",
    sectionTag: "04 // VERSE",
    startSec: 46.5,
    endSec: 61.5,
    pose: "sittingRelaxed",
    characterX: SEATED_X,
    characterY: SEATED_Y,
    facing: "left",
    characterScale: HERO_SCALE,
    gazeX: -2,
    gazeY: 5,
    showHeadphones: true,
    showHeadphoneWaves: false,
    doodleDensity: 0.25,
    volumeBase: 0.34,
    transitionSec: 1.0,
  },
  {
    id: "verse-1b",
    label: "VERSE 1B (But if it's you then I'll try — reaching gently toward hope star)",
    sectionTag: "04 // VERSE",
    startSec: 61.5,
    endSec: 66.15,
    pose: "sittingReaching",
    characterX: SEATED_X,
    characterY: SEATED_Y,
    facing: "left",
    characterScale: HERO_SCALE,
    gazeX: -4,
    gazeY: -8,
    showHeadphones: true,
    showHeadphoneWaves: false,
    doodleDensity: 0.65,
    volumeBase: 0.5,
    transitionSec: 0.9,
    // Subtle rewind tap cue leading back into Chorus 2
    uiMoments: [{ time: 65.65, button: "rewind" }],
  },
  {
    id: "chorus-2a",
    label: "CHORUS 2A (It's you, it's always you — mended heart, hand on chest)",
    sectionTag: "05 // CHORUS",
    startSec: 66.15,
    endSec: 78.7,
    pose: "sittingHandOnHeart",
    characterX: SEATED_X,
    characterY: SEATED_Y,
    facing: "left",
    characterScale: HERO_SCALE,
    gazeX: -3,
    gazeY: -7,
    showHeadphones: true,
    showHeadphoneWaves: true,
    doodleDensity: 1.45,
    volumeBase: 0.68,
    transitionSec: 0.8,
  },
  {
    id: "chorus-2b-outro",
    label: "CHORUS 2B / OUTRO (Full-circle calm return + pause at end)",
    sectionTag: "06 // OUTRO",
    startSec: 78.7,
    endSec: 90,
    pose: "sittingRelaxed",
    characterX: SEATED_X,
    characterY: SEATED_Y,
    facing: "left",
    characterScale: HERO_SCALE,
    gazeX: -2,
    gazeY: -2,
    showHeadphones: true,
    showHeadphoneWaves: false,
    doodleDensity: 0.85,
    volumeBase: 0.44,
    transitionSec: 1.0,
    uiMoments: [{ time: 89.1, button: "playPause", pauseDurationSeconds: 1.2 }],
  },
];

/**
 * Minimalist monochrome storytelling cues synced directly to key lyrics (Opsi 3).
 */
export const STORY_CUES: readonly StoryCue[] = [
  {
    id: "broken-heart",
    kind: "brokenHeart",
    startSec: 25.8,
    endSec: 46.3,
    // Zigzag fracture draws right on "don't break my heart"
    accentSec: 27.5,
  },
  {
    id: "verse-rain",
    kind: "rainLines",
    startSec: 46.6,
    endSec: 61.8,
  },
  {
    id: "hope-star",
    kind: "hopeStar",
    startSec: 61.6,
    endSec: 66.2,
  },
  {
    id: "mended-heart",
    kind: "mendedHeart",
    startSec: 66.3,
    endSec: 78.9,
  },
];

export interface ResolvedSceneState {
  scene: SceneDefinition;
  previousScene: SceneDefinition | null;
  /** Eased 0..1 transition progress from previousScene to scene */
  transitionProgress: number;
  characterX: number;
  characterY: number;
  characterScale: number;
  facing: "left" | "right";
  gazeOffset: { x: number; y: number };
  showHeadphones: boolean;
  showHeadphoneWaves: boolean;
  sectionTag: string;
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

  const transitionSec = scene.transitionSec ?? 0.75;
  const elapsedInScene = Math.max(0, timeSeconds - scene.startSec);

  const transitionProgress =
    previousScene && transitionSec > 0
      ? interpolate(elapsedInScene, [0, transitionSec], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : 1;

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

  const targetScale = scene.characterScale ?? HERO_SCALE;
  const targetGazeX = scene.gazeX ?? 0;
  const targetGazeY = scene.gazeY ?? 0;

  const isTransitioning = previousScene !== null && transitionProgress < 1;

  const characterX = isTransitioning
    ? interpolate(transitionProgress, [0, 1], [getSceneEndingX(previousScene), targetX], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : targetX;

  const characterY = isTransitioning
    ? interpolate(transitionProgress, [0, 1], [previousScene.characterY, scene.characterY], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : scene.characterY;

  const characterScale = isTransitioning
    ? interpolate(
        transitionProgress,
        [0, 1],
        [previousScene.characterScale ?? HERO_SCALE, targetScale],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )
    : targetScale;

  const gazeX = isTransitioning
    ? interpolate(transitionProgress, [0, 1], [previousScene.gazeX ?? 0, targetGazeX], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : targetGazeX;

  const gazeY = isTransitioning
    ? interpolate(transitionProgress, [0, 1], [previousScene.gazeY ?? 0, targetGazeY], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : targetGazeY;

  const volumeBase = isTransitioning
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
    gazeOffset: { x: gazeX, y: gazeY },
    showHeadphones: scene.showHeadphones ?? true,
    showHeadphoneWaves: scene.showHeadphoneWaves ?? false,
    sectionTag: scene.sectionTag,
    volumeBase,
    isPlaying: !isPausedAtTime(timeSeconds),
  };
};
