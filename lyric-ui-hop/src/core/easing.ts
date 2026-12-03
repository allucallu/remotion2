import { Easing } from "remotion";

export const E = {
  soft: Easing.bezier(0.45, 0, 0.2, 1),
  snap: Easing.bezier(0.7, 0, 0.2, 1),
  settle: Easing.bezier(0.16, 1, 0.3, 1),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
} as const;

export const SPRING = {
  pop: { damping: 12, stiffness: 190, mass: 0.7 },
  punch: { damping: 14, stiffness: 260, mass: 0.6 },
  settle: { damping: 20, stiffness: 120, mass: 1.0 },
  press: { damping: 18, stiffness: 320, mass: 0.5 },
} as const;
