import { Easing } from "remotion";

export const EZ = {
  outExpo: Easing.bezier(0.16, 1, 0.3, 1), // arrivals, text slide-in
  outQuint: Easing.bezier(0.22, 1, 0.36, 1),
  inOutCubic: Easing.bezier(0.65, 0, 0.35, 1), // silky 3D camera glides
  inOutQuint: Easing.bezier(0.83, 0, 0.17, 1), // camera moves
  inExpo: Easing.bezier(0.7, 0, 0.84, 0), // exits, whip-outs
  inBack: Easing.bezier(0.36, 0, 0.66, -0.56), // anticipation before launch
};

export const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
