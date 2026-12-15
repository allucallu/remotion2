import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { clamp } from "../../lib/easing";
import { BG_THEMES, BgThemeKey, COLORS } from "../../lib/theme";

/**
 * Archetype C Pastel Pop Backdrop Art Overlay (SKILL.md §14.3):
 * When `transparent` is true (default inside SceneShell), renders ONLY drifting grid & halftone
 * so the shared outer `<BackgroundTimeline>` morphs seamlessly underneath during overlaps!
 */
export const PopGridBackground: React.FC<{
  theme: BgThemeKey;
  showGrid?: boolean;
  showHalftone?: boolean;
  transparent?: boolean;
}> = ({ theme, showGrid = true, showHalftone = true, transparent = true }) => {
  const frame = useCurrentFrame();
  const cfg = BG_THEMES[theme];
  const drift = (frame * 1.25) % 64;
  const driftY = (frame * 0.65) % 64;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : cfg.bg,
        overflow: "hidden",
      }}
    >
      {showGrid && (
        <div
          style={{
            position: "absolute",
            inset: -120,
            backgroundImage: `
              linear-gradient(to right, ${cfg.grid} 2px, transparent 2px),
              linear-gradient(to bottom, ${cfg.grid} 2px, transparent 2px)
            `,
            backgroundSize: "64px 64px",
            transform: `translate3d(${drift.toFixed(1)}px, ${driftY.toFixed(1)}px, 0px) rotate(-2deg)`,
            opacity: 0.78,
          }}
        />
      )}

      {/* Subtle corner halftone dots per SKILL.md §9.6 */}
      {showHalftone && (
        <>
          <div
            style={{
              position: "absolute",
              left: -20,
              top: -20,
              width: 340,
              height: 340,
              backgroundImage: `radial-gradient(circle, ${cfg.accent} 4px, transparent 4.5px)`,
              backgroundSize: "24px 24px",
              opacity: 0.22,
              maskImage:
                "radial-gradient(circle at 0% 0%, black 0%, transparent 72%)",
              WebkitMaskImage:
                "radial-gradient(circle at 0% 0%, black 0%, transparent 72%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -20,
              bottom: -20,
              width: 360,
              height: 360,
              backgroundImage: `radial-gradient(circle, ${cfg.accent} 4px, transparent 4.5px)`,
              backgroundSize: "24px 24px",
              opacity: 0.22,
              maskImage:
                "radial-gradient(circle at 100% 100%, black 0%, transparent 72%)",
              WebkitMaskImage:
                "radial-gradient(circle at 100% 100%, black 0%, transparent 72%)",
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

/**
 * Manga / Anime Pop Radial Speed Lines (SKILL.md §9.6, 15fps deterministic flicker)
 */
export const SpeedLines: React.FC<{
  w?: number;
  h?: number;
  n?: number;
  inner?: number;
  color?: string;
  opacity?: number;
}> = ({
  w = 1080,
  h = 1920,
  n = 34,
  inner = 0.34,
  color = COLORS.purple,
  opacity = 0.28,
}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2); // 15 fps flicker at 30 fps
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.hypot(w, h) / 2 + 40;

  return (
    <svg
      width={w}
      height={h}
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (random(`sl-a-${i}-${seed}`) - 0.5) * 0.08;
        const r0 = R * (inner + random(`sl-r-${i}-${seed}`) * 0.22);
        const half = 0.022 + random(`sl-hw-${i}-${seed}`) * 0.022;
        const p = (ang: number, r: number) =>
          `${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`;
        return (
          <polygon
            key={i}
            points={`${p(a - half, R)} ${p(a + half, R)} ${p(a, r0)}`}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

/**
 * Short Impact White Flash (SKILL.md §9.14)
 */
export const Flash: React.FC<{ at: number; peak?: number }> = ({
  at,
  peak = 0.45,
}) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [at, at + 1, at + 4], [0, peak, 0], clamp);
  if (op <= 0.01) return null;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        opacity: Number(op.toFixed(3)),
        pointerEvents: "none",
      }}
    />
  );
};

/**
 * Twinkling & Gently Orbiting 4-Point Sparkle Cluster (Section 14.5: orbiting near-layer sparkles)
 */
export const SparkleCluster: React.FC<{
  points: Array<{ x: number; y: number; size: number; color: string; orbitR?: number }>;
}> = ({ points }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {points.map((pt, idx) => {
        const pulse = 0.78 + Math.sin(frame * 0.2 + idx * 1.4) * 0.24;
        const rot = Math.sin(frame * 0.12 + idx) * 18;
        const r = pt.orbitR ?? 14;
        const angle = (frame / 42) * Math.PI * 2 + idx * 1.65;
        const ox = Math.cos(angle) * r;
        const oy = Math.sin(angle) * (r * 0.65);
        return (
          <svg
            key={idx}
            width={pt.size}
            height={pt.size}
            viewBox="0 0 60 60"
            style={{
              position: "absolute",
              left: pt.x + ox,
              top: pt.y + oy,
              transform: `translate(-50%, -50%) scale(${pulse.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`,
              filter: "drop-shadow(0 5px 0 rgba(27,27,27,0.2))",
            }}
            aria-hidden="true"
          >
            <path
              d="M30 2 C33 21 39 27 58 30 C39 33 33 39 30 58 C27 39 21 33 2 30 C21 27 27 21 30 2 Z"
              fill={pt.color}
              stroke={COLORS.ink}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};
