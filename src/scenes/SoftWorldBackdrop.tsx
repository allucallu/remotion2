import React from "react";
import { interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import {
  EASINGS,
  FONTS,
  PALETTE,
  SoftThemeSpec,
  WORLD_STATIONS,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";

interface SoftWorldLayerProps {
  frame: number;
  cam: SampledCamera;
  theme: SoftThemeSpec;
}

// Pure lyric Fill-vs-Stroke Echo words living in BG World Space (0.35x parallax)
const BG_LYRIC_ECHOES: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  rot: number;
  size: number;
}> = [
  { id: "e0", text: "MAKIN GILA", x: -40, y: -120, rot: -8, size: 255 },
  { id: "e1", text: "PENASARAN", x: 460, y: -180, rot: 7, size: 250 },
  { id: "e2", text: "KEPIKIRAN", x: 440, y: 360, rot: -7, size: 255 },
  { id: "e3", text: "OH MY GOD", x: -60, y: 480, rot: 9, size: 265 },
  { id: "e4", text: "TAHAN HATI", x: 520, y: 780, rot: -8, size: 255 },
  { id: "e5", text: "KAKA SAYANG", x: 960, y: 540, rot: 7, size: 245 },
  { id: "e6", text: "CINTA MATI", x: 940, y: 1020, rot: -7, size: 255 },
  { id: "e7", text: "NONA SAYANG", x: 460, y: 1180, rot: 7, size: 245 },
  { id: "e8", text: "STENGA MATI", x: 20, y: 1480, rot: -6, size: 250 },
];

// Soft luminous pastel bokeh orbs anchored in BG World Space (0.35x parallax)
const BG_BOKEH_ORBS: Array<{
  id: string;
  x: number;
  y: number;
  size: number;
  colorKey: "a" | "b";
}> = WORLD_STATIONS.flatMap((s, idx) => [
  {
    id: `orb_${idx}_a`,
    x: s.x * 0.35 - 240 + ((idx * 73) % 180),
    y: s.y * 0.35 - 280 + ((idx * 61) % 180),
    size: 560 + (idx % 3) * 140,
    colorKey: "a",
  },
  {
    id: `orb_${idx}_b`,
    x: s.x * 0.35 + 260 - ((idx * 59) % 160),
    y: s.y * 0.35 + 240 - ((idx * 83) % 160),
    size: 500 + (idx % 2) * 180,
    colorKey: "b",
  },
]);

/**
 * Layer BG (0.35x parallax):
 * Luminous soft pastel bokeh orbs + transparent Fill-vs-Stroke Echo lyric typography.
 */
export const SoftBgLayer: React.FC<SoftWorldLayerProps> = ({
  frame,
  cam,
  theme,
}) => {
  const kick = getKickPulse(frame);
  const bgCamX = cam.x * 0.35;
  const bgCamY = cam.y * 0.35;

  const strokeColor =
    theme.mode === "plum"
      ? "rgba(247, 221, 230, 0.14)"
      : "rgba(42, 36, 56, 0.085)";

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {/* Soft Pastel Bokeh Blooms moving slowly in World Space */}
      {BG_BOKEH_ORBS.map((orb) => {
        if (
          Math.abs(orb.x - bgCamX) > 2000 ||
          Math.abs(orb.y - bgCamY) > 2200
        ) {
          return null;
        }
        const col = orb.colorKey === "a" ? theme.bokehA : theme.bokehB;
        return (
          <div
            key={orb.id}
            style={{
              position: "absolute",
              left: orb.x,
              top: orb.y,
              width: orb.size,
              height: orb.size,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${col} 0%, transparent 70%)`,
              transform: `translate(-50%, -50%) scale(${(1 + kick.energy * 0.06).toFixed(4)})`,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Giant Transparent Fill-vs-Stroke Echo Lyric Typography */}
      {BG_LYRIC_ECHOES.map((echo) => {
        if (
          Math.abs(echo.x - bgCamX) > 1900 ||
          Math.abs(echo.y - bgCamY) > 2100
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
              transform: `translate(-50%, -50%) rotate(${echo.rot}deg) scale(${(1 + kick.energy * 0.03).toFixed(4)})`,
              fontFamily: FONTS.display,
              fontSize: echo.size,
              fontWeight: 900,
              lineHeight: 0.9,
              color: "transparent",
              WebkitTextStroke: `3px ${strokeColor}`,
              whiteSpace: "nowrap",
              letterSpacing: "-0.02em",
            }}
          >
            {echo.text}
          </div>
        );
      })}
    </div>
  );
};

// Portal break where W3 "OH MY GOD!" uses Z-Axis Zoom-Through Iris into W4 DROP!
const PORTAL_BREAKS = new Set([3]);

/**
 * Layer Mid Companion (1.0x parallax):
 * Waving pastel Bezier ribbons (@remotion/paths evolvePath) drawn in real time
 * guiding the camera from station to station + cute 4-point sparkles in World Space.
 */
export const SoftBezierSpine: React.FC<SoftWorldLayerProps> = ({
  frame,
  cam,
  theme,
}) => {
  const penColor = theme.mode === "plum" ? PALETTE.blush : theme.ribbon;
  const glowColor =
    theme.mode === "plum"
      ? "rgba(247, 221, 230, 0.32)"
      : "rgba(217, 92, 138, 0.24)";

  return (
    <div style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {WORLD_STATIONS.slice(0, -1).map((a, idx) => {
        if (PORTAL_BREAKS.has(idx)) return null;
        const b = WORLD_STATIONS[idx + 1];

        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        if (Math.abs(midX - cam.x) > 2600 || Math.abs(midY - cam.y) > 2800) {
          return null;
        }

        const drawStart = Math.max(a.enterFrame + 14, b.enterFrame - 24);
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
        const bow = (idx % 2 === 0 ? 1 : -1) * 260;
        const cx1 = a.x + dx * 0.34 - (dy / len) * bow;
        const cy1 = a.y + dy * 0.34 + (dx / len) * bow;
        const cx2 = a.x + dx * 0.66 + (dy / len) * (bow * 0.78);
        const cy2 = a.y + dy * 0.66 - (dx / len) * (bow * 0.78);

        const minX = Math.min(a.x, b.x, cx1, cx2) - 90;
        const minY = Math.min(a.y, b.y, cy1, cy2) - 90;
        const maxX = Math.max(a.x, b.x, cx1, cx2) + 90;
        const maxY = Math.max(a.y, b.y, cy1, cy2) + 90;
        const w = maxX - minX;
        const h = maxY - minY;

        const d = `M ${(a.x - minX).toFixed(1)} ${(a.y - minY).toFixed(1)} C ${(cx1 - minX).toFixed(1)} ${(cy1 - minY).toFixed(1)}, ${(cx2 - minX).toFixed(1)} ${(cy2 - minY).toFixed(1)}, ${(b.x - minX).toFixed(1)} ${(b.y - minY).toFixed(1)}`;
        const evolved = evolvePath(progress, d);

        return (
          <svg
            key={`ribbon_${a.id}_${b.id}`}
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            fill="none"
            style={{
              position: "absolute",
              left: minX,
              top: minY,
              overflow: "visible",
              opacity: 0.85,
            }}
          >
            <path
              d={d}
              stroke={glowColor}
              strokeWidth={28}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={evolved.strokeDasharray}
              strokeDashoffset={evolved.strokeDashoffset}
            />
            <path
              d={d}
              stroke={penColor}
              strokeWidth={10}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={evolved.strokeDasharray}
              strokeDashoffset={evolved.strokeDashoffset}
            />
          </svg>
        );
      })}
    </div>
  );
};

// Foreground DOF-blurred 4-point pastel stars & dreamy pearls in 1.8x World Space
const FG_SPARKLES: Array<{
  id: string;
  x: number;
  y: number;
  size: number;
  kind: "star" | "pearl";
  rot: number;
}> = WORLD_STATIONS.flatMap((s, idx) => [
  {
    id: `fgs_${idx}_a`,
    x: s.x * 1.8 - 440 + ((idx * 127) % 240),
    y: s.y * 1.8 - 520 + ((idx * 91) % 220),
    size: 40 + (idx % 3) * 14,
    kind: "star",
    rot: (idx * 25) % 45,
  },
  {
    id: `fgs_${idx}_b`,
    x: s.x * 1.8 + 460 - ((idx * 89) % 240),
    y: s.y * 1.8 + 500 - ((idx * 107) % 220),
    size: 46 + (idx % 3) * 18,
    kind: idx % 2 === 0 ? "pearl" : "star",
    rot: -18 + (idx % 4) * 13,
  },
]);

/**
 * Layer FG (1.8x parallax, DOF blurred 4.2px by WorldCamera):
 * Soft floating 4-point pastel stars & pearl bokeh spheres streaking rapidly past the lens.
 */
export const SoftFgLayer: React.FC<SoftWorldLayerProps> = ({
  frame,
  cam,
  theme,
}) => {
  const fgCamX = cam.x * 1.8;
  const fgCamY = cam.y * 1.8;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {FG_SPARKLES.map((p, idx) => {
        if (Math.abs(p.x - fgCamX) > 2000 || Math.abs(p.y - fgCamY) > 2400) {
          return null;
        }
        const color =
          theme.mode === "plum"
            ? idx % 2 === 0
              ? PALETTE.blush
              : PALETTE.lilac
            : idx % 2 === 0
            ? PALETTE.berry
            : PALETTE.lavender;
        const rot = p.rot + frame * (idx % 2 === 0 ? 0.55 : -0.45);

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
              opacity: p.kind === "pearl" ? 0.42 : 0.62,
            }}
          >
            {p.kind === "star" ? (
              <svg width={p.size} height={p.size} viewBox="0 0 36 36">
                <path
                  d="M18 1 L22.2 13.8 L35 18 L22.2 22.2 L18 35 L13.8 22.2 L1 18 L13.8 13.8 Z"
                  fill={color}
                />
              </svg>
            ) : (
              <div
                style={{
                  width: p.size,
                  height: p.size,
                  borderRadius: "50%",
                  background: `radial-gradient(circle at 35% 35%, #FFFFFF, ${color})`,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
