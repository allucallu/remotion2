import React from "react";
import { interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import {
  EASINGS,
  FONTS,
  PALETTE,
  ThemeSpec,
  WORLD_STATIONS,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";

interface WorldLayerProps {
  frame: number;
  cam: SampledCamera;
  theme: ThemeSpec;
}

const BG_ECHOES: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  rot: number;
  size: number;
}> = [
  { id: "e0", text: "DI KEPALA", x: -40, y: -120, rot: -9, size: 370 },
  { id: "e1", text: "SALTING", x: 460, y: -500, rot: 11, size: 410 },
  { id: "e2", text: "SEBAHU", x: 960, y: -460, rot: -8, size: 420 },
  { id: "e3", text: "PONI LUCU", x: 1420, y: -180, rot: 10, size: 390 },
  { id: "e4", text: "GINGSUL", x: 1260, y: 260, rot: -10, size: 400 },
  { id: "e5", text: "MALU-MALU", x: 1740, y: 390, rot: 8, size: 380 },
  { id: "e6", text: "TOLONG AKU", x: 1180, y: 760, rot: -11, size: 370 },
  { id: "e7", text: "JANTUNGKU", x: 740, y: 920, rot: 9, size: 390 },
  { id: "e8", text: "DI DEPANKU", x: 240, y: 1260, rot: -8, size: 410 },
  { id: "e9", text: "SI TIPEKU", x: 840, y: 1520, rot: 9, size: 430 },
  { id: "e10", text: "TIPEKU", x: 1260, y: 1740, rot: -6, size: 420 },
];

const FOLD_X = [-900, 120, 1140, 2160];
const FOLD_Y = [-1100, -100, 900, 1900, 2900];

/**
 * Layer BG (0.35x parallax):
 * Tactile dot-grid, physical studio fold creases, soft cobalt bokeh circles,
 * and giant Fill-vs-Stroke Echo words living in World Space.
 */
export const WorldBgLayer: React.FC<WorldLayerProps> = ({
  frame,
  cam,
  theme,
}) => {
  const kick = getKickPulse(frame);
  const bgCamX = cam.x * 0.35;
  const bgCamY = cam.y * 0.35;

  const dotColor =
    theme.mode === "cream"
      ? "rgba(20, 24, 40, 0.12)"
      : theme.mode === "ink"
      ? "rgba(246, 243, 236, 0.11)"
      : "rgba(246, 243, 236, 0.18)";

  const strokeColor =
    theme.mode === "cream"
      ? "rgba(27, 77, 255, 0.13)"
      : theme.mode === "ink"
      ? "rgba(246, 243, 236, 0.11)"
      : "rgba(20, 24, 40, 0.24)";

  const foldDark =
    theme.mode === "ink"
      ? "rgba(0, 0, 0, 0.42)"
      : theme.mode === "cobalt"
      ? "rgba(10, 22, 95, 0.34)"
      : "rgba(20, 24, 40, 0.12)";

  const foldLight =
    theme.mode === "ink"
      ? "rgba(246, 243, 236, 0.08)"
      : "rgba(255, 255, 255, 0.48)";

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {/* World-Space Architectural Dot Matrix */}
      <div
        style={{
          position: "absolute",
          left: -2600,
          top: -2400,
          width: 6800,
          height: 6400,
          backgroundImage: `radial-gradient(${dotColor} 2.2px, transparent 2.2px)`,
          backgroundSize: "50px 50px",
        }}
      />

      {/* World-Space Paper Fold Creases */}
      {FOLD_X.map((fx) => {
        if (Math.abs(fx - bgCamX) > 2200) return null;
        return (
          <div
            key={`fx_${fx}`}
            style={{
              position: "absolute",
              left: fx - 44,
              top: -2200,
              width: 92,
              height: 6000,
              background: `linear-gradient(90deg, transparent 0%, ${foldDark} 46%, ${foldLight} 50%, transparent 100%)`,
            }}
          />
        );
      })}
      {FOLD_Y.map((fy) => {
        if (Math.abs(fy - bgCamY) > 2400) return null;
        return (
          <div
            key={`fy_${fy}`}
            style={{
              position: "absolute",
              left: -2400,
              top: fy - 44,
              width: 6200,
              height: 92,
              background: `linear-gradient(180deg, transparent 0%, ${foldDark} 46%, ${foldLight} 50%, transparent 100%)`,
            }}
          />
        );
      })}

      {/* Giant BG Stroke Echo Typography */}
      {BG_ECHOES.map((echo) => {
        if (
          Math.abs(echo.x - bgCamX) > 2100 ||
          Math.abs(echo.y - bgCamY) > 2300
        ) {
          return null;
        }
        return (
          <div
            key={echo.id}
            style={{
              position: "absolute",
              left: echo.x,
              top: echo.y,
              transform: `translate(-50%, -50%) rotate(${echo.rot}deg) scale(${(1 + kick.energy * 0.045).toFixed(4)})`,
              fontFamily: FONTS.display,
              fontSize: echo.size,
              lineHeight: 0.88,
              color: "transparent",
              WebkitTextStroke: `4px ${strokeColor}`,
              whiteSpace: "nowrap",
              letterSpacing: "0.02em",
            }}
          >
            {echo.text}
          </div>
        );
      })}
    </div>
  );
};

// Portal jumps where Z-axis Zoom-Through replaces the pen line (W2->W3 and W8->W9)
const IRIS_BREAKS = new Set([2, 8]);

/**
 * Continuous Sweeping Cobalt/Cream Ink Spine (@remotion/paths evolvePath)
 * guiding the camera from station to station + World-Space editorial `+` stamps.
 */
export const WorldInkSpine: React.FC<WorldLayerProps> = ({
  frame,
  cam,
  theme,
}) => {
  const penColor = theme.mode === "cobalt" ? PALETTE.cream : PALETTE.cobalt;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {WORLD_STATIONS.slice(0, -1).map((a, idx) => {
        if (IRIS_BREAKS.has(idx)) return null;
        const b = WORLD_STATIONS[idx + 1];

        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        if (Math.abs(midX - cam.x) > 2700 || Math.abs(midY - cam.y) > 2900) {
          return null;
        }

        const drawStart = Math.max(a.enterFrame + 12, b.enterFrame - 24);
        const drawEnd = b.enterFrame + 10;
        const progress = interpolate(frame, [drawStart, drawEnd], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.whip,
        });
        if (progress <= 0.002) return null;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const bow = (idx % 2 === 0 ? 1 : -1) * 240;
        const cx1 = a.x + dx * 0.34 - (dy / len) * bow;
        const cy1 = a.y + dy * 0.34 + (dx / len) * bow;
        const cx2 = a.x + dx * 0.66 + (dy / len) * (bow * 0.72);
        const cy2 = a.y + dy * 0.66 - (dx / len) * (bow * 0.72);

        const minX = Math.min(a.x, b.x, cx1, cx2) - 80;
        const minY = Math.min(a.y, b.y, cy1, cy2) - 80;
        const maxX = Math.max(a.x, b.x, cx1, cx2) + 80;
        const maxY = Math.max(a.y, b.y, cy1, cy2) + 80;
        const w = maxX - minX;
        const h = maxY - minY;

        const d = `M ${(a.x - minX).toFixed(1)} ${(a.y - minY).toFixed(1)} C ${(cx1 - minX).toFixed(1)} ${(cy1 - minY).toFixed(1)}, ${(cx2 - minX).toFixed(1)} ${(cy2 - minY).toFixed(1)}, ${(b.x - minX).toFixed(1)} ${(b.y - minY).toFixed(1)}`;
        const evolved = evolvePath(progress, d);

        return (
          <svg
            key={`spine_${a.id}_${b.id}`}
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            fill="none"
            style={{
              position: "absolute",
              left: minX,
              top: minY,
              overflow: "visible",
              opacity: 0.9,
            }}
          >
            <path
              d={d}
              stroke={penColor}
              strokeWidth={13}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={evolved.strokeDasharray}
              strokeDashoffset={evolved.strokeDashoffset}
            />
          </svg>
        );
      })}

      {/* World-Space Editorial Registration Marks (+) — move with the world, never pinned to viewport */}
      {WORLD_STATIONS.map((s, idx) => {
        if (Math.abs(s.x - cam.x) > 2200 || Math.abs(s.y - cam.y) > 2400) {
          return null;
        }
        const sideX = idx % 2 === 0 ? -320 : 290;
        const sideY = idx % 3 === 0 ? -430 : 420;
        return (
          <div
            key={`reg_${s.id}`}
            style={{
              position: "absolute",
              left: s.x + sideX,
              top: s.y + sideY,
              transform: `translate(-50%, -50%) rotate(${s.angleDeg}deg)`,
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: FONTS.mono,
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: theme.fg,
              opacity: 0.62,
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: penColor, fontSize: 24, lineHeight: 1 }}>+</span>
            <span>{s.tag}</span>
          </div>
        );
      })}
    </div>
  );
};

// Deterministic foreground DOF particles living in 1.8x World Space
const FG_PARTICLES: Array<{
  id: string;
  x: number;
  y: number;
  size: number;
  kind: "star" | "cross" | "bokeh";
  rot: number;
}> = WORLD_STATIONS.flatMap((s, idx) => [
  {
    id: `fg_${idx}_1`,
    x: s.x * 1.8 - 460 + ((idx * 131) % 240),
    y: s.y * 1.8 - 540 + ((idx * 97) % 220),
    size: 36 + (idx % 3) * 12,
    kind: idx % 2 === 0 ? "star" : "cross",
    rot: (idx * 23) % 45,
  },
  {
    id: `fg_${idx}_2`,
    x: s.x * 1.8 + 470 - ((idx * 89) % 240),
    y: s.y * 1.8 + 520 - ((idx * 107) % 220),
    size: 46 + (idx % 3) * 18,
    kind: idx % 3 === 0 ? "bokeh" : "star",
    rot: -20 + (idx % 4) * 14,
  },
]);

/**
 * Layer FG (1.8x parallax, DOF blurred by WorldCamera):
 * Soft glowing sparkles, cobalt bokeh orbs, and `+` marks streaking across the lens.
 */
export const WorldFgLayer: React.FC<WorldLayerProps> = ({
  frame,
  cam,
  theme,
}) => {
  const snare = getSnarePulse(frame);
  const fgCamX = cam.x * 1.8;
  const fgCamY = cam.y * 1.8;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {FG_PARTICLES.map((p, idx) => {
        if (Math.abs(p.x - fgCamX) > 2000 || Math.abs(p.y - fgCamY) > 2400) {
          return null;
        }
        const color =
          theme.mode === "cobalt"
            ? idx % 2 === 0
              ? PALETTE.cream
              : PALETTE.ink
            : idx % 2 === 0
            ? PALETTE.cobalt
            : theme.fg;
        const rot = p.rot + frame * (idx % 2 === 0 ? 0.55 : -0.45) + snare.energy * 20;

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
              opacity: p.kind === "bokeh" ? 0.34 : 0.62 + snare.energy * 0.25,
            }}
          >
            {p.kind === "star" && (
              <svg width={p.size} height={p.size} viewBox="0 0 32 32">
                <path
                  d="M16 1 L19.8 12.2 L31 16 L19.8 19.8 L16 31 L12.2 19.8 L1 16 L12.2 12.2 Z"
                  fill={color}
                />
              </svg>
            )}
            {p.kind === "cross" && (
              <svg width={p.size} height={p.size} viewBox="0 0 28 28">
                <path
                  d="M14 2V26M2 14H26"
                  stroke={color}
                  strokeWidth="4.5"
                  strokeLinecap="square"
                />
              </svg>
            )}
            {p.kind === "bokeh" && (
              <div
                style={{
                  width: p.size,
                  height: p.size,
                  borderRadius: "50%",
                  backgroundColor: color,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
