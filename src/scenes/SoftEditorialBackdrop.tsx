import React from "react";
import { AbsoluteFill } from "remotion";
import { PALETTE } from "../presets/mvConfig";

/**
 * Serene Soft Editorial Gradient Backdrop:
 * Smoothly shifts between Warm Pearl (#FAF6F2), Soft Blush Mist (#F5E5EA),
 * and Muted Lavender Silk (#EAE6F7) with calm cinema poise (ZERO harsh flashing).
 */
export const SoftEditorialBackdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame * 0.008;
  const blushX = 24 + Math.sin(t) * 14;
  const blushY = 26 + Math.cos(t * 0.85) * 12;
  const lavX = 78 + Math.cos(t * 0.9) * 14;
  const lavY = 74 + Math.sin(t * 0.75) * 12;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.warmPearl,
        backgroundImage: `
          radial-gradient(ellipse 84% 64% at ${blushX.toFixed(1)}% ${blushY.toFixed(1)}%, ${PALETTE.blushMist} 0%, transparent 72%),
          radial-gradient(ellipse 82% 66% at ${lavX.toFixed(1)}% ${lavY.toFixed(1)}%, ${PALETTE.lavenderSilk} 0%, transparent 72%)
        `,
      }}
    />
  );
};

const BG_SILK_WASHES = [
  { x: 0, y: 0, size: 840, bg: "radial-gradient(circle, rgba(245, 229, 234, 0.72) 0%, transparent 68%)" },
  { x: 520, y: 0, size: 920, bg: "radial-gradient(circle, rgba(234, 230, 247, 0.74) 0%, transparent 68%)" },
  { x: 520, y: 600, size: 860, bg: "radial-gradient(circle, rgba(245, 229, 234, 0.70) 0%, transparent 68%)" },
  { x: 940, y: 720, size: 880, bg: "radial-gradient(circle, rgba(234, 230, 247, 0.72) 0%, transparent 68%)" },
  { x: 470, y: 1290, size: 940, bg: "radial-gradient(circle, rgba(245, 229, 234, 0.74) 0%, transparent 68%)" },
  { x: 870, y: 1650, size: 880, bg: "radial-gradient(circle, rgba(234, 230, 247, 0.72) 0%, transparent 68%)" },
  { x: 1245, y: 1965, size: 880, bg: "radial-gradient(circle, rgba(245, 229, 234, 0.72) 0%, transparent 68%)" },
  { x: 1620, y: 2280, size: 900, bg: "radial-gradient(circle, rgba(234, 230, 247, 0.74) 0%, transparent 68%)" },
];

const BG_EDITORIAL_LINES = [
  { x: -160, y: -220, w: 1, h: 640, color: "rgba(122, 62, 82, 0.12)" },
  { x: 560, y: -120, w: 1, h: 720, color: "rgba(42, 31, 45, 0.08)" },
  { x: 740, y: 580, w: 480, h: 1, color: "rgba(122, 62, 82, 0.12)" },
  { x: 420, y: 1280, w: 560, h: 1, color: "rgba(42, 31, 45, 0.09)" },
  { x: 1280, y: 1840, w: 1, h: 680, color: "rgba(122, 62, 82, 0.12)" },
];

/**
 * Calm World-Space BG Layer (0.35x parallax):
 * Subtle silk radial washes + ultra-thin architectural hairlines (never muddies typography!).
 */
export const SoftEditorialBgLayer: React.FC = () => {
  return (
    <>
      {BG_SILK_WASHES.map((w, idx) => (
        <div
          key={`wash_${idx}`}
          style={{
            position: "absolute",
            left: w.x,
            top: w.y,
            width: w.size,
            height: w.size,
            borderRadius: "50%",
            background: w.bg,
            transform: "translate3d(-50%, -50%, 0px)",
            pointerEvents: "none",
          }}
        />
      ))}
      {BG_EDITORIAL_LINES.map((l, idx) => (
        <div
          key={`line_${idx}`}
          style={{
            position: "absolute",
            left: l.x,
            top: l.y,
            width: l.w,
            height: l.h,
            backgroundColor: l.color,
            transform: "translate3d(-50%, -50%, 0px)",
            pointerEvents: "none",
          }}
        />
      ))}
    </>
  );
};

const FG_SOFT_BOKEH = [
  { x: -420, y: -420, size: 190, bg: "radial-gradient(circle, rgba(245, 229, 234, 0.56) 0%, transparent 72%)" },
  { x: 460, y: 480, size: 220, bg: "radial-gradient(circle, rgba(234, 230, 247, 0.52) 0%, transparent 72%)" },
  { x: 1820, y: -380, size: 200, bg: "radial-gradient(circle, rgba(245, 229, 234, 0.50) 0%, transparent 72%)" },
  { x: 2560, y: 460, size: 230, bg: "radial-gradient(circle, rgba(234, 230, 247, 0.52) 0%, transparent 72%)" },
  { x: 1740, y: 2140, size: 210, bg: "radial-gradient(circle, rgba(245, 229, 234, 0.52) 0%, transparent 72%)" },
  { x: 4220, y: 3340, size: 220, bg: "radial-gradient(circle, rgba(234, 230, 247, 0.54) 0%, transparent 72%)" },
  { x: 1540, y: 5020, size: 230, bg: "radial-gradient(circle, rgba(245, 229, 234, 0.54) 0%, transparent 72%)" },
  { x: 4040, y: 6960, size: 220, bg: "radial-gradient(circle, rgba(234, 230, 247, 0.54) 0%, transparent 72%)" },
  { x: 6320, y: 9240, size: 230, bg: "radial-gradient(circle, rgba(245, 229, 234, 0.54) 0%, transparent 72%)" },
];

/**
 * Serene World-Space FG Layer (1.45x parallax + soft 5px DOF blur):
 * Gentle floating pearl-blush bokeh spheres near the outer edges of the lens.
 */
export const SoftEditorialFgLayer: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <>
      {FG_SOFT_BOKEH.map((b, idx) => {
        const dy = Math.sin(frame * 0.02 + idx * 1.4) * 18;
        const dx = Math.cos(frame * 0.016 + idx * 0.9) * 14;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: b.x + dx,
              top: b.y + dy,
              width: b.size,
              height: b.size,
              borderRadius: "50%",
              background: b.bg,
              transform: "translate3d(-50%, -50%, 0px)",
              pointerEvents: "none",
            }}
          />
        );
      })}
    </>
  );
};
