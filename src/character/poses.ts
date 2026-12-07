/**
 * Pose definitions as joint-rotation + root-offset data (no separate per-pose SVGs).
 *
 * Angle convention (character facing LEFT by default):
 * - Upward chain (torso, neck, head): +deg tilts backward (right), -deg tilts forward (left).
 * - Downward limbs (arms, legs): +deg swings forward (left), -deg swings backward (right).
 */

export interface CharacterPose {
  /** Root pelvis offset in rig SVG units */
  rootX: number;
  rootY: number;
  /** Whole-body rotation around pelvis root in degrees */
  rootRotate: number;
  /** Joint rotations in degrees relative to parent bone */
  torso: number;
  neck: number;
  head: number;
  upperArmL: number;
  lowerArmL: number;
  upperArmR: number;
  lowerArmR: number;
  upperLegL: number;
  lowerLegL: number;
  upperLegR: number;
  lowerLegR: number;
}

export type StaticPoseName =
  | "sitting"
  | "standing"
  | "walkingA"
  | "walkingB"
  | "lying"
  | "listening"
  | "waving"
  | "jumping";

export type PoseName = StaticPoseName | "walking";

export const POSES: Record<StaticPoseName, CharacterPose> = {
  // Cozy seated pose hugging knees (inspired by referensi.png)
  sitting: {
    rootX: 0,
    rootY: 36,
    rootRotate: 0,
    torso: 10,
    neck: -4,
    head: -10,
    upperArmL: 16,
    lowerArmL: 28,
    upperArmR: 42,
    lowerArmR: 32,
    upperLegL: 114,
    lowerLegL: -104,
    upperLegR: 122,
    lowerLegR: -112,
  },

  // Slightly awkward, charming relaxed standing pose
  standing: {
    rootX: 0,
    rootY: 0,
    rootRotate: 0,
    torso: 2,
    neck: -2,
    head: -6,
    upperArmL: 10,
    lowerArmL: 12,
    upperArmR: -9,
    lowerArmR: 15,
    upperLegL: 7,
    lowerLegL: -4,
    upperLegR: -8,
    lowerLegR: -3,
  },

  // Walk cycle frame 1 (left leg forward, right arm forward)
  walkingA: {
    rootX: 0,
    rootY: 5,
    rootRotate: 0,
    torso: -8,
    neck: 4,
    head: 4,
    upperArmL: -26,
    lowerArmL: 20,
    upperArmR: 34,
    lowerArmR: 28,
    upperLegL: 34,
    lowerLegL: -10,
    upperLegR: -28,
    lowerLegR: -20,
  },

  // Walk cycle frame 2 (right leg forward, left arm forward)
  walkingB: {
    rootX: 0,
    rootY: 5,
    rootRotate: 0,
    torso: -8,
    neck: 4,
    head: 4,
    upperArmL: 34,
    lowerArmL: 28,
    upperArmR: -26,
    lowerArmR: 20,
    upperLegL: -28,
    lowerLegL: -20,
    upperLegR: 34,
    lowerLegR: -10,
  },

  // Lying on back gazing upward, one knee propped up and one arm tucked behind head
  lying: {
    rootX: 8,
    rootY: 54,
    rootRotate: 84,
    torso: -6,
    neck: -10,
    head: -14,
    upperArmL: 142,
    lowerArmL: 58,
    upperArmR: 16,
    lowerArmR: 52,
    upperLegL: 14,
    lowerLegL: -20,
    upperLegR: 56,
    lowerLegR: -92,
  },

  // Hands cupped gently to both sides of the head (headphones / listening)
  listening: {
    rootX: 0,
    rootY: 0,
    rootRotate: 0,
    torso: -4,
    neck: 3,
    head: 9,
    upperArmL: 104,
    lowerArmL: 120,
    upperArmR: -104,
    lowerArmR: -120,
    upperLegL: 8,
    lowerLegL: -5,
    upperLegR: -8,
    lowerLegR: -6,
  },

  // Friendly waving pose (distinct bent elbow waving upward)
  waving: {
    rootX: 0,
    rootY: 0,
    rootRotate: 0,
    torso: 6,
    neck: -4,
    head: -10,
    upperArmL: 92,
    lowerArmL: 62,
    upperArmR: -14,
    lowerArmR: 22,
    upperLegL: 10,
    lowerLegL: -6,
    upperLegR: -10,
    lowerLegR: -4,
  },

  // Joyful mid-air jump with arms thrown up and asymmetric tucked knees
  jumping: {
    rootX: 0,
    rootY: -34,
    rootRotate: -4,
    torso: -6,
    neck: 4,
    head: -8,
    upperArmL: 144,
    lowerArmL: 14,
    upperArmR: -140,
    lowerArmR: -16,
    upperLegL: 52,
    lowerLegL: -78,
    upperLegR: -24,
    lowerLegR: -48,
  },
};

/**
 * 4-step loopable walk cycle:
 * 0: Contact A (L forward, R back)
 * 1: Passing A (R lifting through, slight upward bob)
 * 2: Contact B (R forward, L back)
 * 3: Passing B (L lifting through, slight upward bob)
 */
export const WALK_CYCLE_4_STEPS: readonly CharacterPose[] = [
  POSES.walkingA,
  {
    rootX: 0,
    rootY: -6,
    rootRotate: 0,
    torso: -5,
    neck: 2,
    head: 2,
    upperArmL: -4,
    lowerArmL: 16,
    upperArmR: 6,
    lowerArmR: 18,
    upperLegL: 6,
    lowerLegL: -4,
    upperLegR: 26,
    lowerLegR: -56,
  },
  POSES.walkingB,
  {
    rootX: 0,
    rootY: -6,
    rootRotate: 0,
    torso: -5,
    neck: 2,
    head: 2,
    upperArmL: 6,
    lowerArmL: 18,
    upperArmR: -4,
    lowerArmR: 16,
    upperLegL: 26,
    lowerLegL: -56,
    upperLegR: 6,
    lowerLegR: -4,
  },
];

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * Joint-by-joint pose interpolation (never cross-fades opacity).
 */
export const interpolatePose = (
  from: CharacterPose,
  to: CharacterPose,
  progress: number,
): CharacterPose => {
  const t = Math.max(0, Math.min(1, progress));
  return {
    rootX: lerp(from.rootX, to.rootX, t),
    rootY: lerp(from.rootY, to.rootY, t),
    rootRotate: lerp(from.rootRotate, to.rootRotate, t),
    torso: lerp(from.torso, to.torso, t),
    neck: lerp(from.neck, to.neck, t),
    head: lerp(from.head, to.head, t),
    upperArmL: lerp(from.upperArmL, to.upperArmL, t),
    lowerArmL: lerp(from.lowerArmL, to.lowerArmL, t),
    upperArmR: lerp(from.upperArmR, to.upperArmR, t),
    lowerArmR: lerp(from.lowerArmR, to.lowerArmR, t),
    upperLegL: lerp(from.upperLegL, to.upperLegL, t),
    lowerLegL: lerp(from.lowerLegL, to.lowerLegL, t),
    upperLegR: lerp(from.upperLegR, to.upperLegR, t),
    lowerLegR: lerp(from.lowerLegR, to.lowerLegR, t),
  };
};

/**
 * Evaluates a seamlessly looping 4-step walk cycle at a quantized frame.
 */
export const getWalkCyclePose = (
  steppedFrame: number,
  fps: number,
  cyclesPerSecond = 0.85,
): CharacterPose => {
  const stepCount = WALK_CYCLE_4_STEPS.length;
  const phase = ((steppedFrame / fps) * cyclesPerSecond * stepCount) % stepCount;
  const normalizedPhase = phase < 0 ? phase + stepCount : phase;
  const indexA = Math.floor(normalizedPhase);
  const indexB = (indexA + 1) % stepCount;
  const frac = normalizedPhase - indexA;

  return interpolatePose(
    WALK_CYCLE_4_STEPS[indexA],
    WALK_CYCLE_4_STEPS[indexB],
    frac,
  );
};

/**
 * Adds deterministic, pose-aware idle life:
 * gentle breathing, subtle head nod, and dangling leg / waving arm motion.
 */
export const applyIdleLoop = (
  base: CharacterPose,
  poseName: PoseName,
  steppedFrame: number,
  fps: number,
): CharacterPose => {
  if (poseName === "walking") {
    // Walk cycle already drives full-body motion; add only tiny head bob
    const t = steppedFrame / fps;
    return {
      ...base,
      head: base.head + Math.sin(t * Math.PI * 3.4) * 3,
    };
  }

  const t = steppedFrame / fps;
  const breath = Math.sin(t * Math.PI * 1.1); // slow calm breathing
  const nod = Math.sin(t * Math.PI * 1.6); // gentle musical head nod
  const sway = Math.sin(t * Math.PI * 2.1); // playful limb sway

  switch (poseName) {
    case "sitting":
      return {
        ...base,
        rootY: base.rootY + breath * 1.6,
        torso: base.torso + breath * 1.8,
        head: base.head + nod * 4.5,
        lowerLegL: base.lowerLegL + sway * 7,
        lowerLegR: base.lowerLegR - sway * 6,
        upperArmR: base.upperArmR + breath * 1.5,
      };

    case "standing":
      return {
        ...base,
        rootY: base.rootY + breath * 1.8,
        torso: base.torso + breath * 1.4,
        head: base.head + nod * 3.5,
        upperArmL: base.upperArmL + sway * 3,
        upperArmR: base.upperArmR - sway * 3,
        lowerLegR: base.lowerLegR + Math.sin(t * Math.PI * 1.6) * 2.5,
      };

    case "lying":
      return {
        ...base,
        torso: base.torso + breath * 1.5,
        head: base.head + nod * 4,
        lowerLegL: base.lowerLegL + sway * 5,
        upperLegR: base.upperLegR + Math.sin(t * Math.PI * 1.3) * 4,
        lowerLegR: base.lowerLegR - Math.sin(t * Math.PI * 1.3) * 5,
      };

    case "listening":
      return {
        ...base,
        rootY: base.rootY + Math.abs(nod) * 2.5,
        torso: base.torso + Math.sin(t * Math.PI * 1.6) * 3.5,
        head: base.head + Math.sin(t * Math.PI * 3.2) * 5.5,
        upperArmL: base.upperArmL + nod * 2.5,
        upperArmR: base.upperArmR - nod * 2.5,
        lowerLegL: base.lowerLegL + sway * 2,
      };

    case "waving":
      return {
        ...base,
        rootY: base.rootY + breath * 1.6,
        torso: base.torso + breath * 1.5,
        head: base.head + nod * 4,
        upperArmL: base.upperArmL + Math.sin(t * Math.PI * 3.2) * 6,
        lowerArmL: base.lowerArmL + Math.sin(t * Math.PI * 3.2) * 18,
      };

    case "jumping":
      return {
        ...base,
        rootY: base.rootY + Math.sin(t * Math.PI * 2.6) * 12,
        torso: base.torso + Math.sin(t * Math.PI * 2.6) * 3,
        head: base.head + nod * 4,
        upperArmL: base.upperArmL + Math.sin(t * Math.PI * 2.6) * 8,
        upperArmR: base.upperArmR - Math.sin(t * Math.PI * 2.6) * 8,
        lowerLegL: base.lowerLegL + sway * 8,
        lowerLegR: base.lowerLegR - sway * 8,
      };

    case "walkingA":
    case "walkingB":
      return {
        ...base,
        rootY: base.rootY + breath * 1.2,
        head: base.head + nod * 2.5,
      };
  }
};

/**
 * Resolves a pose name at a given stepped frame (supports static poses,
 * idle loops, and the 4-step walking loop).
 */
export const resolvePose = (
  poseName: PoseName,
  steppedFrame: number,
  fps: number,
  enableIdle = true,
  walkCyclesPerSecond = 0.85,
): CharacterPose => {
  const basePose =
    poseName === "walking"
      ? getWalkCyclePose(steppedFrame, fps, walkCyclesPerSecond)
      : POSES[poseName];

  if (!enableIdle) {
    return basePose;
  }

  return applyIdleLoop(basePose, poseName, steppedFrame, fps);
};
