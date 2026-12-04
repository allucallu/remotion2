import { Easing } from "remotion";

export type EasingName =
  | "expoIn"
  | "expoOut"
  | "expoInOut"
  | "snappyWhip"
  | "cinematicEase"
  | "backOut"
  | "heavyImpact"
  | "smoothSettle"
  | "elasticSnap";

export const EASINGS: Record<EasingName, (t: number) => number> = {
  expoIn: Easing.bezier(0.7, 0, 0.84, 0),
  expoOut: Easing.bezier(0.16, 1, 0.3, 1),
  expoInOut: Easing.bezier(0.87, 0, 0.13, 1),
  snappyWhip: Easing.bezier(0.85, 0, 0.15, 1),
  cinematicEase: Easing.bezier(0.22, 1, 0.36, 1),
  backOut: Easing.bezier(0.34, 1.56, 0.64, 1),
  heavyImpact: Easing.bezier(0.12, 0.92, 0.18, 1),
  smoothSettle: Easing.bezier(0.25, 0.8, 0.25, 1),
  elasticSnap: (t: number) => {
    const x = Math.max(0, Math.min(1, t));
    if (x === 0 || x === 1) return x;
    return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
  },
};

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const mapRange = (
  v: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  ease?: EasingName
): number => {
  if (inMax === inMin) return outMax;
  const raw = clamp01((v - inMin) / (inMax - inMin));
  const t = ease ? EASINGS[ease](raw) : raw;
  return outMin + (outMax - outMin) * t;
};

/**
 * 3-phase transition kinematic envelope:
 * - anticipation (0.00 -> 0.18): slight pullback before cut
 * - action (0.18 -> 0.62): high-velocity transition peak + blur/bloom
 * - settle (0.62 -> 1.00): elastic overshoot landing
 */
export const threePhaseEnvelope = (progress: number) => {
  const p = clamp01(progress);
  const anticipation = p < 0.18 ? Math.sin((p / 0.18) * Math.PI) : 0;
  const action = mapRange(p, 0.14, 0.62, 0, 1, "snappyWhip");
  const peak = Math.sin(clamp01((p - 0.12) / 0.72) * Math.PI);
  const settle = p > 0.5 ? mapRange(p, 0.5, 1.0, 0, 1, "backOut") : 0;
  return { p, anticipation, action, peak, settle };
};

export type CameraRigId =
  | "static_breathe"
  | "slow_dolly_in"
  | "orbit_drift"
  | "handheld_organic"
  | "beat_punch_zoom"
  | "ide_3d_tilt_pan"
  | "whip_bank_hype"
  | "drop_impact_shake";

export interface CameraTransform {
  scale: number;
  tx: number;
  ty: number;
  rotZ: number;
  rotX: number;
  rotY: number;
}

export const computeCameraRig = (
  rig: CameraRigId,
  frame: number,
  fps: number,
  beatPulse: number,
  energy: number,
  seedOffset = 0
): CameraTransform => {
  const t = (frame + seedOffset * 17) / Math.max(1, fps);
  const bp = clamp01(beatPulse);
  const en = clamp01(energy);

  switch (rig) {
    case "static_breathe":
      return {
        scale: 1 + 0.014 * Math.sin(t * 1.1) + bp * 0.012,
        tx: Math.sin(t * 0.7) * 5,
        ty: Math.cos(t * 0.9) * 4,
        rotZ: Math.sin(t * 0.5) * 0.35,
        rotX: 0,
        rotY: 0,
      };
    case "slow_dolly_in":
      return {
        scale: 1 + Math.min(0.14, t * 0.018) + bp * 0.02,
        tx: Math.sin(t * 0.45) * 8,
        ty: Math.cos(t * 0.6) * 6,
        rotZ: Math.sin(t * 0.35) * 0.6,
        rotX: 0,
        rotY: 0,
      };
    case "orbit_drift":
      return {
        scale: 1.03 + 0.02 * Math.sin(t * 0.8) + bp * 0.018,
        tx: Math.sin(t * 0.9) * 16,
        ty: Math.cos(t * 0.75) * 12,
        rotZ: Math.sin(t * 0.6) * 1.1,
        rotX: Math.sin(t * 0.5) * 2.5,
        rotY: Math.cos(t * 0.55) * 3.5,
      };
    case "handheld_organic":
      return {
        scale: 1.02 + bp * 0.022,
        tx: Math.sin(t * 2.1) * 7 + Math.sin(t * 4.7) * 3,
        ty: Math.cos(t * 1.8) * 6 + Math.cos(t * 3.9) * 3,
        rotZ: Math.sin(t * 1.5) * 0.9,
        rotX: 0,
        rotY: 0,
      };
    case "beat_punch_zoom":
      return {
        scale: 1 + bp * (0.045 + en * 0.045),
        tx: Math.sin(t * 1.2) * 6,
        ty: Math.cos(t * 1.1) * 5,
        rotZ: Math.sin(t * 2.4) * bp * 1.6,
        rotX: 0,
        rotY: 0,
      };
    case "ide_3d_tilt_pan":
      return {
        scale: 1.04 + bp * 0.018,
        tx: Math.sin(t * 0.65) * 18,
        ty: Math.cos(t * 0.5) * 8,
        rotZ: -1.4 + Math.sin(t * 0.4) * 0.7,
        rotX: 6 + Math.sin(t * 0.45) * 2,
        rotY: -8 + Math.cos(t * 0.55) * 3.5,
      };
    case "whip_bank_hype":
      return {
        scale: 1.04 + bp * 0.075,
        tx: Math.sin(t * 3.2) * (10 + bp * 16),
        ty: Math.cos(t * 2.9) * (8 + bp * 12),
        rotZ: Math.sin(t * 2.2) * (1.8 + bp * 2.6),
        rotX: Math.sin(t * 1.6) * 3,
        rotY: Math.cos(t * 1.7) * 5,
      };
    case "drop_impact_shake":
      return {
        scale: 1.03 + bp * 0.095,
        tx: Math.sin(frame * 1.9) * bp * 18,
        ty: Math.cos(frame * 2.3) * bp * 15,
        rotZ: Math.sin(frame * 1.5) * bp * 2.8,
        rotX: bp * 3.5,
        rotY: -bp * 4.5,
      };
  }
};
