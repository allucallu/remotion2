import React from "react";
import { AbsoluteFill, random } from "remotion";
import { useStage } from "../core/stage";

/**
 * PRD-REV2 D2: RGB Chromatic Aberration split overlay.
 * Renders subtle red/cyan offset ghost layers using screen blending.
 */
export const ChromaSplit: React.FC<{
  offsetPx: number;
  children: React.ReactNode;
}> = ({ offsetPx, children }) => {
  if (Math.abs(offsetPx) < 0.6) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }
  const dx = offsetPx;
  return (
    <AbsoluteFill>
      <AbsoluteFill>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translateX(${dx.toFixed(1)}px)`,
          opacity: Math.min(0.45, Math.abs(dx) / 22),
          mixBlendMode: "screen",
          filter: "sepia(1) saturate(6) hue-rotate(-50deg)",
          pointerEvents: "none",
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translateX(${(-dx).toFixed(1)}px)`,
          opacity: Math.min(0.45, Math.abs(dx) / 22),
          mixBlendMode: "screen",
          filter: "sepia(1) saturate(6) hue-rotate(150deg)",
          pointerEvents: "none",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * PRD-REV2 D2: 7-copy radial zoom trails around an anchor point.
 */
export const RadialTrails: React.FC<{
  intensity: number; // 0..1
  scaleBase: number;
  origin?: string;
  children: React.ReactNode;
}> = ({ intensity, scaleBase, origin = "50% 44%", children }) => {
  const copies = 7;
  if (intensity <= 0.03) {
    return (
      <AbsoluteFill style={{ transformOrigin: origin, transform: `scale(${scaleBase.toFixed(3)})` }}>
        {children}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {Array.from({ length: copies }, (_, idx) => {
        const i = copies - 1 - idx; // outer trail first, sharp core last
        const stepScale = scaleBase * (1 + i * 0.085 * intensity);
        const alpha = i === 0 ? 1 : Math.max(0.06, (0.28 / (i + 0.5)) * intensity);
        return (
          <AbsoluteFill
            key={i}
            style={{
              transformOrigin: origin,
              transform: `scale(${stepScale.toFixed(3)})`,
              opacity: alpha,
              mixBlendMode: i === 0 ? "normal" : "screen",
              pointerEvents: "none",
            }}
          >
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * PRD-REV2 D2: 48 anime/cinema speed lines (radial or directional).
 */
export const SpeedLines: React.FC<{
  intensity: number; // 0..1
  mode: "radial" | "horizontal" | "vertical";
  seed: string;
  color?: string;
  angleOffset?: number;
}> = ({ intensity, mode, seed, color = "#ffffff", angleOffset = 0 }) => {
  const stage = useStage();
  if (intensity <= 0.03) return null;

  const count = 48;
  const cx = stage.W * 0.5;
  const cy = stage.H * 0.44;

  return (
    <svg
      width={stage.W}
      height={stage.H}
      viewBox={`0 0 ${stage.W} ${stage.H}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: Math.min(0.95, intensity),
        mixBlendMode: "screen",
      }}
    >
      {Array.from({ length: count }, (_, i) => {
        const r1 = random(`${seed}-sl-a-${i}`);
        const r2 = random(`${seed}-sl-b-${i}`);
        const strokeW = 2 + r2 * 6 * intensity;

        if (mode === "radial") {
          const ang = (i / count) * Math.PI * 2 + (r1 - 0.5) * 0.1 + angleOffset;
          const innerR = 140 + r1 * 260 * (1 - intensity * 0.4);
          const outerR = 980 + r2 * 420;
          const x1 = cx + Math.cos(ang) * innerR;
          const y1 = cy + Math.sin(ang) * innerR;
          const x2 = cx + Math.cos(ang) * outerR;
          const y2 = cy + Math.sin(ang) * outerR;
          return (
            <line
              key={i}
              x1={x1.toFixed(1)}
              y1={y1.toFixed(1)}
              x2={x2.toFixed(1)}
              y2={y2.toFixed(1)}
              stroke={color}
              strokeWidth={strokeW.toFixed(1)}
              strokeLinecap="round"
              opacity={(0.35 + r2 * 0.65).toFixed(2)}
            />
          );
        }

        if (mode === "horizontal") {
          const y = (i / count) * stage.H + (r1 - 0.5) * 32;
          const len = (240 + r2 * 640) * intensity;
          const x1 = r1 * stage.W - len * 0.3;
          return (
            <line
              key={i}
              x1={x1.toFixed(1)}
              y1={y.toFixed(1)}
              x2={(x1 + len).toFixed(1)}
              y2={y.toFixed(1)}
              stroke={color}
              strokeWidth={strokeW.toFixed(1)}
              strokeLinecap="round"
              opacity={(0.3 + r2 * 0.6).toFixed(2)}
            />
          );
        }

        const x = (i / count) * stage.W + (r1 - 0.5) * 24;
        const len = (300 + r2 * 780) * intensity;
        const y1 = r1 * stage.H - len * 0.3;
        return (
          <line
            key={i}
            x1={x.toFixed(1)}
            y1={y1.toFixed(1)}
            x2={x.toFixed(1)}
            y2={(y1 + len).toFixed(1)}
            stroke={color}
            strokeWidth={strokeW.toFixed(1)}
            strokeLinecap="round"
            opacity={(0.3 + r2 * 0.6).toFixed(2)}
          />
        );
      })}
    </svg>
  );
};

/**
 * PRD-REV2 D2: Cinematic Light Leak + Anamorphic Horizontal Flare + 12 Bokeh circles.
 */
export const LightLeakOverlay: React.FC<{
  progress: number; // 0..1 across sweep
  intensity: number; // 0..1
  seed: string;
}> = ({ progress, intensity, seed }) => {
  const stage = useStage();
  if (intensity <= 0.02) return null;

  const sweepX = -stage.W * 0.6 + progress * stage.W * 2.2;
  const flareY = stage.H * 0.43;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        mixBlendMode: "screen",
        opacity: intensity,
        overflow: "hidden",
      }}
    >
      {/* Sweeping warm gold -> coral -> cyan light leak wash */}
      <div
        style={{
          position: "absolute",
          left: sweepX - 420,
          top: -120,
          width: 960,
          height: stage.H + 240,
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(255,224,130,0.92) 0%, rgba(255,112,76,0.68) 34%, rgba(79,216,255,0.42) 64%, rgba(0,0,0,0) 82%)",
          transform: "rotate(-10deg)",
        }}
      />

      {/* Horizontal anamorphic lens flare streak */}
      <div
        style={{
          position: "absolute",
          left: -100,
          top: flareY - 18,
          width: stage.W + 200,
          height: 36,
          background:
            "linear-gradient(90deg, rgba(79,216,255,0) 0%, rgba(160,240,255,0.85) 35%, rgba(255,255,255,0.98) 50%, rgba(255,204,120,0.85) 65%, rgba(255,120,80,0) 100%)",
          filter: "blur(6px)",
        }}
      />

      {/* 12 deterministic bokeh orbs */}
      {Array.from({ length: 12 }, (_, i) => {
        const bx = random(`${seed}-bk-x-${i}`) * stage.W + (progress - 0.5) * 380;
        const by = stage.safe.y - 60 + random(`${seed}-bk-y-${i}`) * (stage.safe.h + 120);
        const r = 28 + random(`${seed}-bk-r-${i}`) * 95;
        const col =
          i % 3 === 0
            ? "rgba(255, 224, 130, 0.42)"
            : i % 3 === 1
            ? "rgba(255, 130, 96, 0.36)"
            : "rgba(96, 224, 255, 0.38)";
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: bx - r,
              top: by - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${col} 0%, rgba(255,255,255,0.08) 65%, transparent 100%)`,
              border: "2px solid rgba(255,255,255,0.22)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * PRD-REV2 D2: 40 deterministic spark particles bursting outward from anchor on impact.
 */
export const BurstParticles: React.FC<{
  progress: number; // 0..1 after impact
  seed: string;
  anchorX?: number;
  anchorY?: number;
  palette?: string[];
}> = ({
  progress,
  seed,
  anchorX,
  anchorY,
  palette = ["#ffffff", "#ffe36a", "#4fd8ff", "#ff7c5c"],
}) => {
  const stage = useStage();
  if (progress <= 0 || progress >= 1) return null;

  const cx = anchorX ?? stage.W * 0.5;
  const cy = anchorY ?? stage.H * 0.44;
  const fade = Math.max(0, 1 - Math.pow(progress, 1.5));
  const count = 40;

  return (
    <svg
      width={stage.W}
      height={stage.H}
      viewBox={`0 0 ${stage.W} ${stage.H}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "screen",
      }}
    >
      {Array.from({ length: count }, (_, i) => {
        const ang = random(`${seed}-pa-${i}`) * Math.PI * 2;
        const speed = 260 + random(`${seed}-ps-${i}`) * 740;
        const sz = 4 + random(`${seed}-pz-${i}`) * 11;
        const drag = 1 - Math.pow(1 - progress, 2.4);
        const px = cx + Math.cos(ang) * speed * drag;
        const py = cy + Math.sin(ang) * speed * drag + progress * progress * 90;
        const col = palette[i % palette.length];
        return (
          <circle
            key={i}
            cx={px.toFixed(1)}
            cy={py.toFixed(1)}
            r={(sz * (0.4 + 0.6 * fade)).toFixed(1)}
            fill={col}
            opacity={(fade * (0.55 + 0.45 * random(`${seed}-po-${i}`))).toFixed(2)}
          />
        );
      })}
    </svg>
  );
};

/**
 * PRD-REV2 D2: Concentric Shockwave Ring expanding radially on impact.
 */
export const ShockwaveRing: React.FC<{
  progress: number; // 0..1
  anchorX?: number;
  anchorY?: number;
  color?: string;
}> = ({ progress, anchorX, anchorY, color = "#8ce8ff" }) => {
  const stage = useStage();
  if (progress <= 0 || progress >= 1) return null;

  const cx = anchorX ?? stage.W * 0.5;
  const cy = anchorY ?? stage.H * 0.44;
  const easeOut = 1 - Math.pow(1 - progress, 3);
  const r1 = 60 + easeOut * 1120;
  const r2 = 24 + easeOut * 860;
  const op = Math.max(0, 1 - Math.pow(progress, 1.3));
  const sw1 = Math.max(2, 34 * (1 - progress));
  const sw2 = Math.max(1.5, 16 * (1 - progress));

  return (
    <svg
      width={stage.W}
      height={stage.H}
      viewBox={`0 0 ${stage.W} ${stage.H}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "screen",
      }}
    >
      <circle
        cx={cx}
        cy={cy}
        r={r1.toFixed(1)}
        fill="none"
        stroke="#ffffff"
        strokeWidth={sw1.toFixed(1)}
        opacity={(op * 0.92).toFixed(2)}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r2.toFixed(1)}
        fill="none"
        stroke={color}
        strokeWidth={sw2.toFixed(1)}
        opacity={(op * 0.78).toFixed(2)}
      />
    </svg>
  );
};
