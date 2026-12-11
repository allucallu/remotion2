import React from "react";
import { interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import {
  EASINGS,
  FONTS,
  PALETTE,
  ThemeSpec,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/CameraRig";
import { WORLD_STATIONS } from "../presets/worldMap";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";

interface WorldLayerProps {
  frame: number;
  cam: SampledCamera;
  theme: ThemeSpec;
}

// Giant Fill-vs-Stroke Echo words anchored in BG World Space (0.35x parallax)
const BG_WORLD_ECHOES: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  rot: number;
  size: number;
}> = [
  { id: "bg0", text: "YEAH YOU", x: -120, y: -140, rot: -10, size: 390 },
  { id: "bg1", text: "NOW!", x: 460, y: -520, rot: 12, size: 420 },
  { id: "bg2", text: "WANNA BE", x: 1120, y: -380, rot: -8, size: 410 },
  { id: "bg3", text: "EVER", x: 1380, y: 120, rot: 14, size: 440 },
  { id: "bg4", text: "SOMEBODY", x: 1750, y: 480, rot: -9, size: 400 },
  { id: "bg5", text: "ALL I", x: 960, y: 740, rot: 11, size: 420 },
  { id: "bg6", text: "TO YOU", x: 240, y: 1120, rot: -12, size: 410 },
  { id: "bg7", text: "BILLIONAIRE", x: -340, y: 1620, rot: 9, size: 380 },
  { id: "bg8", text: "DON'T CARE", x: 560, y: 1820, rot: -11, size: 400 },
  { id: "bg9", text: "WANNA BE", x: 1520, y: 1580, rot: 10, size: 410 },
  { id: "bg10", text: "SOMEBODY", x: 1060, y: 2240, rot: -8, size: 440 },
  { id: "bg11", text: "YEAH YOU", x: 180, y: 2560, rot: 7, size: 390 },
];

// Physical paper-zine fold seams in BG World Space (fly past lens as camera moves!)
const PAPER_FOLDS_X = [-1200, -250, 720, 1680, 2640];
const PAPER_FOLDS_Y = [-1100, -150, 820, 1780, 2740, 3680];

/**
 * Layer BG (0.35x parallax):
 * Physical folded tactile paper world, subtle architectural halftone swatches,
 * and colossal Fill-vs-Stroke Echo typography scattered across World Space.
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
    theme.mode === "ivory"
      ? "rgba(20, 20, 23, 0.13)"
      : theme.mode === "ink"
      ? "rgba(236, 231, 220, 0.11)"
      : "rgba(236, 231, 220, 0.18)";

  const strokeColor =
    theme.mode === "ivory"
      ? "rgba(20, 20, 23, 0.12)"
      : theme.mode === "ink"
      ? "rgba(236, 231, 220, 0.11)"
      : "rgba(20, 20, 23, 0.25)";

  const foldDark =
    theme.mode === "ink"
      ? "rgba(0, 0, 0, 0.42)"
      : theme.mode === "vermilion"
      ? "rgba(70, 8, 8, 0.32)"
      : "rgba(20, 20, 23, 0.14)";

  const foldLight =
    theme.mode === "ink"
      ? "rgba(236, 231, 220, 0.08)"
      : "rgba(255, 255, 255, 0.45)";

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {/* Massive World-Space Halftone Paper Dot Matrix (moves physically with world!) */}
      <div
        style={{
          position: "absolute",
          left: -2800,
          top: -2600,
          width: 7200,
          height: 8200,
          backgroundImage: `radial-gradient(${dotColor} 2.2px, transparent 2.2px)`,
          backgroundSize: "52px 52px",
        }}
      />

      {/* Tactile Paper-Zine Fold Creases & Directional Paper Shadows (Vertical Seams) */}
      {PAPER_FOLDS_X.map((fx) => {
        if (Math.abs(fx - bgCamX) > 2200) return null;
        return (
          <div
            key={`fx_${fx}`}
            style={{
              position: "absolute",
              left: fx - 45,
              top: -2400,
              width: 96,
              height: 7600,
              background: `linear-gradient(90deg, transparent 0%, ${foldDark} 46%, ${foldLight} 50%, transparent 100%)`,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Tactile Paper-Zine Fold Creases & Directional Paper Shadows (Horizontal Seams) */}
      {PAPER_FOLDS_Y.map((fy) => {
        if (Math.abs(fy - bgCamY) > 2600) return null;
        return (
          <div
            key={`fy_${fy}`}
            style={{
              position: "absolute",
              left: -2600,
              top: fy - 45,
              width: 6800,
              height: 96,
              background: `linear-gradient(180deg, transparent 0%, ${foldDark} 46%, ${foldLight} 50%, transparent 100%)`,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Giant World-Space BG Fill-vs-Stroke Echo Typography (culled by camera proximity) */}
      {BG_WORLD_ECHOES.map((echo) => {
        if (
          Math.abs(echo.x - bgCamX) > 2200 ||
          Math.abs(echo.y - bgCamY) > 2400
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
              transform: `translate(-50%, -50%) rotate(${echo.rot}deg) scale(${(1 + kick.energy * 0.04).toFixed(4)})`,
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

// Portal jumps where camera uses Z-axis Zoom-Through instead of gliding along a pen line
const PORTAL_BREAK_INDICES = new Set([2, 11]);

/**
 * Continuous Hand-Drawn Red Marker Ink Spine (@remotion/paths evolvePath)
 * meandering across World Space from station to station so the camera physically
 * chases the growing pen tip during every whip-pan and glide!
 */
export const WorldInkSpine: React.FC<WorldLayerProps> = ({
  frame,
  cam,
  theme,
}) => {
  const penColor = theme.mode === "vermilion" ? PALETTE.ink : PALETTE.vermilion;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {WORLD_STATIONS.slice(0, -1).map((a, idx) => {
        if (PORTAL_BREAK_INDICES.has(idx)) return null;
        const b = WORLD_STATIONS[idx + 1];

        // Cull far-off segments for fast Chromium rendering
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        if (Math.abs(midX - cam.x) > 2800 || Math.abs(midY - cam.y) > 3000) {
          return null;
        }

        // Draw pen path starting slightly before leaving station A, completing as camera arrives at B
        const drawStart = Math.max(a.enterFrame + 10, b.enterFrame - 24);
        const drawEnd = b.enterFrame + 8;
        const progress = interpolate(frame, [drawStart, drawEnd], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.whip,
        });

        if (progress <= 0.002) return null;

        // Compute compact local SVG box around stations A -> B with generous Bezier curve bow
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const bow = (idx % 2 === 0 ? 1 : -1) * 260;
        const cx1 = a.x + dx * 0.32 - (dy / Math.max(1, Math.hypot(dx, dy))) * bow;
        const cy1 = a.y + dy * 0.32 + (dx / Math.max(1, Math.hypot(dx, dy))) * bow;
        const cx2 = a.x + dx * 0.68 + (dy / Math.max(1, Math.hypot(dx, dy))) * (bow * 0.7);
        const cy2 = a.y + dy * 0.68 - (dx / Math.max(1, Math.hypot(dx, dy))) * (bow * 0.7);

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
              opacity: 0.88,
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

      {/* World-Space Editorial Registration Marks (+) & Micro Metadata Stamps anchored near stations */}
      {WORLD_STATIONS.map((s, idx) => {
        if (Math.abs(s.x - cam.x) > 2200 || Math.abs(s.y - cam.y) > 2400) {
          return null;
        }
        const sideX = idx % 2 === 0 ? -340 : 310;
        const sideY = idx % 3 === 0 ? -290 : 280;
        const markColor =
          theme.mode === "vermilion" ? PALETTE.ivory : theme.accent;

        return (
          <div
            key={`meta_${s.id}`}
            style={{
              position: "absolute",
              left: s.x + sideX,
              top: s.y + sideY,
              transform: `translate(-50%, -50%) rotate(${s.angleDeg}deg)`,
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: FONTS.mono,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: theme.fg,
              opacity: 0.65,
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: markColor, fontSize: 24, lineHeight: 1 }}>+</span>
            <span>{s.tag ?? `ST.${idx}`}</span>
          </div>
        );
      })}
    </div>
  );
};

// Deterministic foreground particles anchored in 1.8x parallax World Space (culled by proximity)
const FG_WORLD_PARTICLES: Array<{
  id: string;
  x: number;
  y: number;
  size: number;
  kind: "cross" | "dot" | "tape" | "star";
  rot: number;
}> = WORLD_STATIONS.flatMap((s, idx) => [
  {
    id: `fg_${idx}_a`,
    x: s.x * 1.8 - 440 + ((idx * 137) % 260),
    y: s.y * 1.8 - 520 + ((idx * 91) % 220),
    size: 32 + (idx % 3) * 10,
    kind: idx % 2 === 0 ? "cross" : "star",
    rot: (idx * 29) % 45,
  },
  {
    id: `fg_${idx}_b`,
    x: s.x * 1.8 + 460 - ((idx * 83) % 240),
    y: s.y * 1.8 + 490 - ((idx * 113) % 210),
    size: 24 + (idx % 4) * 8,
    kind: idx % 3 === 0 ? "tape" : "dot",
    rot: -22 + (idx % 5) * 11,
  },
]);

/**
 * Layer FG (1.8x parallax, DOF blurred by WorldCamera):
 * Streaks across the camera lens 1.8x faster than Mid stations during whip-pans!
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
      {FG_WORLD_PARTICLES.map((p, idx) => {
        if (Math.abs(p.x - fgCamX) > 2000 || Math.abs(p.y - fgCamY) > 2400) {
          return null;
        }
        const color = idx % 2 === 0 ? theme.accent : theme.fg;
        const rot = p.rot + frame * (idx % 2 === 0 ? 0.5 : -0.45) + snare.energy * 22;

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
              opacity: 0.58 + snare.energy * 0.25,
            }}
          >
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
            {p.kind === "dot" && (
              <div
                style={{
                  width: p.size,
                  height: p.size,
                  borderRadius: "50%",
                  backgroundColor: color,
                }}
              />
            )}
            {p.kind === "tape" && (
              <div
                style={{
                  width: p.size * 3.4,
                  height: p.size * 0.85,
                  backgroundColor:
                    theme.mode === "ivory"
                      ? "rgba(217, 43, 43, 0.38)"
                      : "rgba(236, 231, 220, 0.28)",
                }}
              />
            )}
            {p.kind === "star" && (
              <svg width={p.size} height={p.size} viewBox="0 0 32 32">
                <path
                  d="M16 1 L19.8 12.2 L31 16 L19.8 19.8 L16 31 L12.2 19.8 L1 16 L12.2 12.2 Z"
                  fill={color}
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};
