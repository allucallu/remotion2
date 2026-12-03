import { Easing } from "remotion";

export const E = {
  soft: Easing.bezier(0.45, 0, 0.2, 1),      // camera movement, soft flip
  snap: Easing.bezier(0.7, 0, 0.2, 1),       // energetic transitions
  settle: Easing.bezier(0.16, 1, 0.3, 1),    // smooth landing
  back: Easing.bezier(0.34, 1.56, 0.64, 1),  // subtle overshoot (stickers, pop)
  writing: Easing.bezier(0.3, 0, 0.4, 1),    // pen stroke per word
  flip: Easing.bezier(0.65, 0, 0.35, 1),     // page flip curve
} as const;

export const SPRING = {
  pop: { damping: 12, stiffness: 180, mass: 0.7 },     // stickers / sticky note
  punch: { damping: 14, stiffness: 260, mass: 0.6 },   // camera beat punch
  settle: { damping: 20, stiffness: 120, mass: 1.0 },  // camera settle
} as const;

export type EasingName = keyof typeof E;
