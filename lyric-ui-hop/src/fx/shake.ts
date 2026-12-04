import { random } from "remotion";

export interface ShakeOffset {
  x: number;
  y: number;
  rot: number;
}

/**
 * PRD-REV2 D2: Exponentially damped impact camera shake: A(dt) = A0 * exp(-dt / 4).
 * 100% deterministic via Remotion random(seed).
 */
export function computeDampedShake(
  dt: number,
  amplitude: number,
  seed: string
): ShakeOffset {
  if (dt < 0 || dt > 18 || amplitude <= 0.1) {
    return { x: 0, y: 0, rot: 0 };
  }
  const decay = amplitude * Math.exp(-dt / 4);
  if (decay < 0.25) {
    return { x: 0, y: 0, rot: 0 };
  }
  const p1 = random(`${seed}-sx`) * Math.PI * 2;
  const p2 = random(`${seed}-sy`) * Math.PI * 2;
  const p3 = random(`${seed}-sr`) * Math.PI * 2;

  const jitterX = (random(`${seed}-jx-${Math.floor(dt)}`) - 0.5) * 0.6;
  const jitterY = (random(`${seed}-jy-${Math.floor(dt)}`) - 0.5) * 0.6;

  const x = decay * (Math.sin(dt * 2.85 + p1) + jitterX);
  const y = decay * (Math.cos(dt * 3.45 + p2) + jitterY);
  const rot = (decay / Math.max(1, amplitude)) * 1.45 * Math.sin(dt * 2.4 + p3);
  return { x, y, rot };
}
