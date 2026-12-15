export const toFrame = (s: number, fps: number) => Math.round(s * fps);

// Lead-in 2-3 frames so the peak of the spring motion lands right on the vocal syllable
export const onset = (s: number, fps: number, lead = 3) =>
  Math.max(0, toFrame(s, fps) - lead);

/**
 * Local frame offset of a global timestamp inside a scene starting at `sceneStartSec`.
 */
export const localOnset = (
  wordStartSec: number,
  sceneStartSec: number,
  fps: number,
  lead = 2
) => Math.max(0, toFrame(wordStartSec - sceneStartSec, fps) - lead);

/**
 * Exact frame-locked onset inside a `<Sequence from={seqFromFrame}>` so overlapping transitions
 * NEVER shift vocal sync by even 1 frame.
 */
export const localFrameAt = (
  globalSec: number,
  seqFromFrame: number,
  fps: number,
  lead = 2
) => Math.max(0, toFrame(globalSec, fps) - seqFromFrame - lead);
