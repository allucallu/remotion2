/**
 * Hand-drawn doodle character SVG part geometry and joint attachment pivots.
 *
 * Coordinate convention (facing LEFT by default, matching referensi.png):
 * - Root (0, 0) is the pelvis/hip center.
 * - Upward parts (torso, neck, head) extend toward -Y.
 * - Downward limbs (upperArm, lowerArm, upperLeg, lowerLeg) extend toward +Y.
 * - Every Bezier control point is slightly nudged off-symmetry so lines feel
 *   genuinely hand-drawn rather than mechanically geometric.
 * - Limb outlines leave the elbow/knee cap open while fillPath stays closed,
 *   so upper + lower limbs blend seamlessly at any bend angle.
 */

export type PartKey =
  | "head"
  | "neck"
  | "torso"
  | "upperArmL"
  | "lowerArmL"
  | "upperArmR"
  | "lowerArmR"
  | "upperLegL"
  | "lowerLegL"
  | "upperLegR"
  | "lowerLegR";

export interface PartGeometry {
  /** Closed silhouette path used for both the outer gray halo and interior light-gray fill */
  fillPath: string;
  /** Hand-drawn thin black outline path(s) layered on top */
  outlinePaths: readonly string[];
}

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Hierarchical joint attachment points in parent-local coordinates.
 */
export const RIG_PIVOTS = {
  /** Neck base attached near top of torso */
  neckOnTorso: { x: 0.5, y: -80 } as Point2D,
  /** Head base attached to top of neck */
  headOnNeck: { x: -0.5, y: -13 } as Point2D,
  /** Far (left-side) shoulder on torso */
  shoulderL: { x: -17.5, y: -71 } as Point2D,
  /** Near (right-side) shoulder on torso */
  shoulderR: { x: 18.5, y: -70 } as Point2D,
  /** Elbow attached to end of upperArm */
  elbowL: { x: -0.5, y: 47 } as Point2D,
  elbowR: { x: 0.5, y: 47 } as Point2D,
  /** Far (left-side) hip on torso */
  hipL: { x: -11.5, y: 4 } as Point2D,
  /** Near (right-side) hip on torso */
  hipR: { x: 12.5, y: 5 } as Point2D,
  /** Knee attached to end of upperLeg */
  kneeL: { x: -0.5, y: 56 } as Point2D,
  kneeR: { x: 0.5, y: 56 } as Point2D,
} as const;

/**
 * Hand-crafted slightly-imperfect doodle paths for every rigged body part.
 */
export const CHARACTER_PARTS: Record<PartKey, PartGeometry> = {
  // Slightly imperfect round doodle head with 3/4-angled crosshair lines (no face)
  head: {
    fillPath:
      "M -2 -71 " +
      "C 19 -73, 37 -56, 36 -34 " +
      "C 35 -12, 18 3, -1 2 " +
      "C -21 1, -37 -14, -36 -36 " +
      "C -35 -58, -21 -70, -2 -71 Z",
    outlinePaths: [
      // Outer imperfect head contour with tiny hand-drawn overlap feel
      "M -2 -71 " +
        "C 19 -73, 37 -56, 36 -34 " +
        "C 35 -12, 18 3, -1 2 " +
        "C -21 1, -37 -14, -36 -36 " +
        "C -35 -58, -21 -70, -2 -71 Z",
    ],
  },

  // Short doodle neck bridging torso and head
  neck: {
    fillPath:
      "M -8.5 3 " +
      "C -8 -4, -7.5 -10, -7 -16 " +
      "C -2 -18, 4 -18, 8.5 -15.5 " +
      "C 8.5 -9, 9.5 -3, 9.5 3 " +
      "C 4 6, -3 6, -8.5 3 Z",
    outlinePaths: [
      "M -8 0 C -7.8 -5, -7.2 -10, -6.8 -14.5",
      "M 8.5 0 C 8.4 -5, 8.2 -10, 8 -14.5",
    ],
  },

  // Simple cute mannequin torso: soft rounded shoulders, slightly plump waist/hip
  torso: {
    fillPath:
      "M -21 -73 " +
      "C -10 -83, 12 -83, 22 -72 " +
      "C 26 -54, 24 -27, 26 -5 " +
      "C 27 8, 17 16, 0 15.5 " +
      "C -17 15, -26 7, -25 -6 " +
      "C -23 -28, -25 -55, -21 -73 Z",
    outlinePaths: [
      // Left & right torso sides + shoulder curve and hip base
      "M -19 -74 C -10 -82, 11 -82, 20 -73",
      "M 22 -64 C 25 -46, 23 -24, 25 -4 C 26 7, 16 15, 0 15 C -16 14.5, -25 7, -24 -5 C -22 -25, -24 -47, -21 -65",
    ],
  },

  // Far upper arm (pivot at shoulder 0,0; elbow at -0.5, 47)
  upperArmL: {
    fillPath:
      "M -8.5 -2 " +
      "C -7 -10, 7 -10, 8.5 -1 " +
      "C 9.5 15, 8 32, 7.5 48 " +
      "C 6 55, -6.5 55, -8 48 " +
      "C -8.5 32, -9.5 15, -8.5 -2 Z",
    outlinePaths: [
      "M -8.5 1 C -9.2 17, -8.2 33, -7.8 47",
      "M 8.2 1 C 9 17, 7.8 33, 7.2 47",
      "M -8.5 1 C -7 -9.5, 6.8 -9.5, 8.2 1",
    ],
  },

  // Far lower arm + cute doodle mitten hand (pivot at elbow 0,0; tip around y=54)
  lowerArmL: {
    fillPath:
      "M -7.5 -2 " +
      "C -5 -9, 5.5 -9, 7.5 -1.5 " +
      "C 8.2 14, 7.5 29, 7.8 41 " +
      "C 9.5 47, 7.5 54, 1.5 55.5 " +
      "C -4.5 57, -11 52.5, -10.5 46 " +
      "C -10 42.5, -8 41, -7.5 37 " +
      "C -8 24, -8.5 12, -7.5 -2 Z",
    outlinePaths: [
      "M -7.4 1 C -8.2 14, -7.8 27, -7.3 38 C -9.8 42.5, -11.2 47.5, -8.5 52.2 C -5.5 56.5, 3 56.2, 6.8 52 C 9.2 49, 8.5 44.5, 7.4 40 C 7.2 27, 8 14, 7.2 1",
    ],
  },

  // Near upper arm (pivot at shoulder 0,0; elbow at 0.5, 47)
  upperArmR: {
    fillPath:
      "M -8.5 -1.5 " +
      "C -7 -10, 7.5 -10, 9 -1 " +
      "C 9.8 15, 8.5 32, 8 48 " +
      "C 6.5 55, -6 55, -7.5 48 " +
      "C -8.2 32, -9.2 15, -8.5 -1.5 Z",
    outlinePaths: [
      "M -8.2 1 C -9 17, -8 33, -7.2 47",
      "M 8.6 1 C 9.4 17, 8.2 33, 7.6 47",
      "M -8.2 1 C -6.8 -9.5, 7.2 -9.5, 8.6 1",
    ],
  },

  // Near lower arm + cute doodle mitten hand (pivot at elbow 0,0; tip around y=55)
  lowerArmR: {
    fillPath:
      "M -7.5 -1.5 " +
      "C -5.5 -9, 5.5 -9, 7.8 -1 " +
      "C 8.5 14, 8 29, 8 40.5 " +
      "C 9.8 46.5, 8 54, 2 55.5 " +
      "C -4 57, -11 53, -10.5 46.5 " +
      "C -10 43, -8.2 41, -7.6 37.5 " +
      "C -8.2 24.5, -8.2 12, -7.5 -1.5 Z",
    outlinePaths: [
      "M -7.3 1 C -8 14, -8 27, -7.4 38.5 C -9.8 43, -11.2 48, -8.2 52.5 C -5 56.8, 3.5 56.2, 7.2 51.8 C 9.4 48.8, 8.8 44.2, 7.6 39.8 C 7.6 27, 8.2 14, 7.4 1",
    ],
  },

  // Far upper leg (pivot at hip 0,0; knee at -0.5, 56)
  upperLegL: {
    fillPath:
      "M -11 -2 " +
      "C -9 -12, 9.5 -12, 11.5 -1.5 " +
      "C 12 18, 10 38, 9.5 57 " +
      "C 8 65.5, -8.5 65.5, -10 57 " +
      "C -10.5 38, -12 18, -11 -2 Z",
    outlinePaths: [
      "M -10.8 2 C -11.8 20, -10.2 39, -9.6 56",
      "M 11.2 2 C 11.6 20, 9.8 39, 9.2 56",
    ],
  },

  // Far lower leg + rounded doodle foot pointing slightly forward (-X)
  lowerLegL: {
    fillPath:
      "M -9.2 -2 " +
      "C -7 -11, 7 -11, 9.2 -1.5 " +
      "C 10 18, 9.5 38, 9.5 54 " +
      "C 10.5 61.5, 6 67, -2 67.5 " +
      "C -10.5 68, -17 65, -16.5 59.5 " +
      "C -16 55.5, -11.5 53.5, -9.2 51.5 " +
      "C -9.5 35, -10.2 17, -9.2 -2 Z",
    outlinePaths: [
      "M -9 1 C -9.8 18, -9.4 36, -9 51.5 C -12.5 53.8, -16.8 56.2, -16.2 60.5 C -15.6 65.5, -8.8 67.8, -1.5 67.2 C 6.2 66.6, 10.2 61.8, 9.4 54 C 9.2 38, 9.8 18, 9 1",
    ],
  },

  // Near upper leg (pivot at hip 0,0; knee at 0.5, 56)
  upperLegR: {
    fillPath:
      "M -11 -1.5 " +
      "C -9 -12, 9.5 -12, 11.5 -1 " +
      "C 12.2 18, 10.2 38, 9.8 57 " +
      "C 8.2 65.5, -8 65.5, -9.8 57 " +
      "C -10.4 38, -11.8 18, -11 -1.5 Z",
    outlinePaths: [
      "M -10.8 2 C -11.6 20, -10 39, -9.4 56",
      "M 11.2 2 C 11.8 20, 10 39, 9.4 56",
    ],
  },

  // Near lower leg + rounded doodle foot pointing slightly forward (-X)
  lowerLegR: {
    fillPath:
      "M -9.2 -1.5 " +
      "C -7 -11, 7.2 -11, 9.5 -1 " +
      "C 10.2 18, 9.8 38, 9.8 54 " +
      "C 10.6 61.5, 6.2 67, -1.8 67.5 " +
      "C -10.2 68, -17.2 65, -16.6 59.5 " +
      "C -16 55.5, -11.5 53.5, -9.2 51.5 " +
      "C -9.6 35, -10 17, -9.2 -1.5 Z",
    outlinePaths: [
      "M -9 1 C -9.8 18, -9.4 36, -9 51.5 C -12.6 54, -17 56.5, -16.2 60.8 C -15.4 65.5, -8.5 67.8, -1.2 67.2 C 6.5 66.5, 10.4 61.8, 9.6 54 C 9.5 38, 10 18, 9.2 1",
    ],
  },
};

/**
 * Gently curved crosshair lines inside the head (matching referensi.png's 3/4 doodle mannequin look).
 */
export const HEAD_CROSSHAIR_PATHS: readonly string[] = [
  // Vertical meridian curved slightly left to suggest 3/4 gaze
  "M -5 -70.5 C -12 -46, -12 -22, -4 1.5",
  // Horizontal eyeline curving slightly across the face sphere
  "M -35.5 -32 C -14 -27.5, 12 -28.5, 35.5 -35.5",
];

/**
 * Generates subtly shifted head crosshair curves so the faceless mannequin
 * can visibly look upward (lyrics/stars) or downward (curled/delicate).
 */
export const getHeadCrosshairPaths = (
  gazeX = 0,
  gazeY = 0,
): readonly string[] => {
  const gx = Math.max(-8, Math.min(8, gazeX));
  const gy = Math.max(-10, Math.min(10, gazeY));
  return [
    `M ${-5 + gx * 0.4} -70.5 C ${-12 + gx} -46, ${-12 + gx} -22, ${-4 + gx * 0.4} 1.5`,
    `M -35.5 ${-32 + gy * 0.65} C -14 ${-27.5 + gy}, 12 ${-28.5 + gy}, 35.5 ${-35.5 + gy * 0.65}`,
  ];
};

/**
 * Signature hand-drawn monochrome doodle headphones permanently anchored to the head bone.
 * Includes a double-lined padded headband, cushioned earcups, subtle inner cup detail,
 * and a tiny sketchy headphone cord draping naturally downward.
 */
export const HEADPHONE_PATHS = {
  /** Outer headband arc curving snugly over top of skull */
  bandOuter: "M -36 -36 C -39 -79, 37 -81, 39 -36",
  /** Inner headband cushion line for chunky iconic headphone silhouette */
  bandInner: "M -28 -55 C -16 -72, 18 -73, 30 -55",
  /** Near padded ear-cup (right side of head, prominent in 3/4 view) */
  cupNearFill:
    "M 24 -49 C 35 -51, 45 -43, 44 -30 C 43 -18, 34 -12, 24 -15 C 18 -23, 18 -40, 24 -49 Z",
  /** Subtle inner cushion detail on near earcup */
  cupNearDetail: "M 32 -42 C 37 -41, 39 -34, 38 -27 C 37 -22, 34 -20, 31 -21",
  /** Far ear-cup peeking cleanly on the left side of head */
  cupFarFill:
    "M -36 -45 C -44 -43, -45 -25, -36 -19 C -31 -25, -31 -38, -36 -45 Z",
  /** Cute loose headphone wire dangling softly from near earcup */
  cord: "M 31 -14 C 33 -1, 24 10, 29 24 C 32 32, 26 39, 22 44",
  /** Optional subtle sound wave arcs pulsing beside the earcup during chorus */
  waveInner: "M 49 -38 C 54 -33, 54 -25, 49 -20",
  waveOuter: "M 56 -44 C 63 -36, 63 -22, 56 -14",
} as const;
