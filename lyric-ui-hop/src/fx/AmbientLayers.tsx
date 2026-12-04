import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { useStage } from "../core/stage";

/**
 * PRD-REV2 Part E: Layered text-shadow helper for accent lyric typography.
 */
export function glowTextShadow(tone: "teal" | "yellow" | "cyan" | "red"): string {
  switch (tone) {
    case "yellow":
      return "0 0 18px rgba(255, 227, 106, 0.55), 0 0 42px rgba(240, 180, 0, 0.35), 0 10px 28px rgba(0, 0, 0, 0.35)";
    case "cyan":
      return "0 0 18px rgba(79, 216, 255, 0.60), 0 0 44px rgba(26, 111, 140, 0.40), 0 10px 28px rgba(0, 0, 0, 0.40)";
    case "red":
      return "0 0 18px rgba(224, 48, 42, 0.50), 0 0 38px rgba(122, 20, 16, 0.32), 0 10px 26px rgba(0, 0, 0, 0.30)";
    case "teal":
    default:
      return "0 0 18px rgba(63, 183, 198, 0.58), 0 0 42px rgba(63, 183, 198, 0.32), 0 12px 36px rgba(0, 0, 0, 0.45)";
  }
}

/**
 * PRD-REV2 Part E: BeatVignette — radial edge vignette whose opacity breathes 0.25 -> 0.40 on beat.
 */
export const BeatVignette: React.FC<{
  beatStrength: number; // 0..1
  tone?: "dark" | "light" | "mid";
  disabled?: boolean;
}> = ({ beatStrength, tone = "dark", disabled = false }) => {
  if (disabled) return null;
  const clamped = Math.max(0, Math.min(1, beatStrength));
  // Keep light UI scenes crisp and clean (no muddy dark gray corners); full cinematic vignette on dark scenes
  const opacity =
    tone === "light"
      ? 0.03 + 0.04 * clamped
      : tone === "mid"
      ? 0.14 + 0.1 * clamped
      : 0.25 + 0.15 * clamped;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background:
          "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 54%, rgba(6,8,14,0.85) 100%)",
        opacity: Number(opacity.toFixed(3)),
      }}
    />
  );
};

/**
 * PRD-REV2 Part E: Dust — 24 subtle deterministic drifting dust motes across the 9:16 stage.
 */
export const Dust: React.FC<{
  tone?: "dark" | "light" | "mid";
  disabled?: boolean;
}> = ({ tone = "dark", disabled = false }) => {
  const frame = useCurrentFrame();
  const stage = useStage();
  if (disabled) return null;

  const count = 24;
  const fill = tone === "light" ? "rgba(22, 23, 26, 0.18)" : "rgba(255, 255, 255, 0.32)";

  return (
    <svg
      width={stage.W}
      height={stage.H}
      viewBox={`0 0 ${stage.W} ${stage.H}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {Array.from({ length: count }, (_, i) => {
        const x0 = random(`dust-x-${i}`) * stage.W;
        const y0 = random(`dust-y-${i}`) * stage.H;
        const speedY = 0.35 + random(`dust-vy-${i}`) * 0.85;
        const speedX = (random(`dust-vx-${i}`) - 0.5) * 0.5;
        const phase = random(`dust-ph-${i}`) * Math.PI * 2;
        const radius = 2.2 + random(`dust-r-${i}`) * 4.2;

        const x = ((x0 + frame * speedX + Math.sin(frame * 0.03 + phase) * 18) % stage.W + stage.W) % stage.W;
        const y = ((y0 - frame * speedY) % stage.H + stage.H) % stage.H;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame * 0.09 + phase));

        return (
          <circle
            key={i}
            cx={x.toFixed(1)}
            cy={y.toFixed(1)}
            r={radius.toFixed(1)}
            fill={fill}
            opacity={(twinkle * 0.72).toFixed(2)}
          />
        );
      })}
    </svg>
  );
};
