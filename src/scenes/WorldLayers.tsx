import React from "react";
import { interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import {
  EASINGS,
  FONTS,
  NeoPopTheme,
  PALETTE,
  WORLD_STATIONS,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";

interface LayerProps {
  frame: number;
  cam: SampledCamera;
  theme: NeoPopTheme;
}

const BG_SYNE_ECHOES: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  rot: number;
  size: number;
}> = [
  { id: "e0", text: "DATANG", x: 10, y: -90, rot: -5, size: 280 },
  { id: "e1", text: "SENYUM", x: 465, y: -135, rot: 4, size: 280 },
  { id: "e2", text: "BERJUMPA", x: 470, y: 385, rot: -5, size: 270 },
  { id: "e3", text: "TERTUNDA", x: -45, y: 540, rot: 4, size: 270 },
  { id: "e4", text: "BICARA", x: 455, y: 940, rot: -5, size: 290 },
  { id: "e5", text: "BERDENDANG", x: 945, y: 780, rot: 4, size: 250 },
  { id: "e6", text: "PANTUN", x: 940, y: 1295, rot: -4, size: 290 },
  { id: "e7", text: "LAGI!", x: 435, y: 1560, rot: 4, size: 300 },
];

// Subtle DM Mono editorial registration marks living strictly in World Space (move with camera, NEVER fixed HUD!)
const WORLD_MONO_MARKS: Array<{
  id: string;
  label: string;
  x: number;
  y: number;
}> = [
  { id: "m0", label: "+ 110 BPM", x: -320, y: -440 },
  { id: "m1", label: "+ 01 // SKY", x: 1020, y: -820 },
  { id: "m2", label: "+ 02 // MINT", x: 1620, y: 620 },
  { id: "m3", label: "+ 03 // SYNC", x: -450, y: 1090 },
  { id: "m4", label: "+ ACT II // DROP", x: 950, y: 2190 },
  { id: "m5", label: "+ 05 // SUARA", x: 2350, y: 1750 },
  { id: "m6", label: "+ 06 // PANTUN", x: 2960, y: 3200 },
  { id: "m7", label: "+ FINALE // 60FPS", x: 920, y: 3960 },
];

/**
 * Layer BG (0.35x parallax):
 * Crisp Neo-Pop architectural dot/line grid + floating Sky/Mint/Buttercream orbs
 * + colossal Syne 800 outline echoes.
 */
export const NeoPopBgLayer: React.FC<LayerProps> = ({ frame, cam, theme }) => {
  const kick = getKickPulse(frame);
  const bgCamX = cam.x * 0.35;
  const bgCamY = cam.y * 0.35;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {/* Neo-Pop Architectural Grid in World Space */}
      <div
        style={{
          position: "absolute",
          left: -2600,
          top: -2200,
          width: 6800,
          height: 6400,
          backgroundImage: `linear-gradient(${theme.gridColor} 1.5px, transparent 1.5px), linear-gradient(90deg, ${theme.gridColor} 1.5px, transparent 1.5px)`,
          backgroundSize: "110px 110px",
        }}
      />

      {/* Soft Translucent Sky / Mint / Buttercream Cloud Orbs */}
      {WORLD_STATIONS.map((s, idx) => {
        const sx = s.x * 0.35;
        const sy = s.y * 0.35;
        if (Math.abs(sx - bgCamX) > 2000 || Math.abs(sy - bgCamY) > 2200) {
          return null;
        }
        const orbColor =
          idx % 3 === 0
            ? PALETTE.periwinkleSky
            : idx % 3 === 1
            ? PALETTE.mintIce
            : PALETTE.buttercream;

        return (
          <div
            key={`orb_${s.id}`}
            style={{
              position: "absolute",
              left: sx + (idx % 2 === 0 ? 170 : -170),
              top: sy - 110,
              width: 620,
              height: 620,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${orbColor} 0%, transparent 72%)`,
              opacity: 0.72,
              transform: `translate(-50%, -50%) scale(${(1 + kick.energy * 0.05).toFixed(4)})`,
            }}
          />
        );
      })}

      {/* Giant Syne Outline Stroke Echoes */}
      {BG_SYNE_ECHOES.map((echo) => {
        if (
          Math.abs(echo.x - bgCamX) > 1950 ||
          Math.abs(echo.y - bgCamY) > 2150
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
              transform: `translate(-50%, -50%) rotate(${echo.rot}deg)`,
              fontFamily: FONTS.punch,
              fontWeight: 800,
              fontSize: echo.size,
              lineHeight: 0.9,
              letterSpacing: "-0.02em",
              color: "transparent",
              WebkitTextStroke: `2.5px ${theme.strokeEcho}`,
              whiteSpace: "nowrap",
            }}
          >
            {echo.text}
          </div>
        );
      })}
    </div>
  );
};

// Continuous Bezier ribbon connecting all 8 World Stations (S0 -> S7)
const WORLD_RIBBON_PATH =
  "M -260 -120 C 420 -180, 740 -360, 1320 -360 C 1760 -360, 1520 560, 1320 1080 C 1100 1620, 420 1320, -140 1520 C -520 1660, 760 2280, 1280 2660 C 1860 3080, 2240 2220, 2680 2220 C 3140 2220, 2860 3180, 2680 3680 C 2480 4220, 1780 4240, 1240 4420";

/**
 * Mid-Layer Wavy Bezier Ribbon (@remotion/paths evolvePath) + World-Space DM Mono Markers.
 */
export const NeoPopMidDecor: React.FC<LayerProps> = ({ frame, cam, theme }) => {
  const progress = interpolate(frame, [0, 2140], [0.03, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });
  const evo = evolvePath(progress, WORLD_RIBBON_PATH);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <svg
        width={4200}
        height={5600}
        viewBox="-700 -700 4200 5600"
        style={{
          position: "absolute",
          left: -700,
          top: -700,
          overflow: "visible",
        }}
        aria-hidden="true"
      >
        <path
          d={WORLD_RIBBON_PATH}
          fill="none"
          stroke={theme.ribbonColor}
          strokeWidth={18}
          strokeLinecap="round"
          strokeDasharray={evo.strokeDasharray}
          strokeDashoffset={evo.strokeDashoffset}
          opacity={0.22}
        />
        <path
          d={WORLD_RIBBON_PATH}
          fill="none"
          stroke={theme.ribbonColor}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={evo.strokeDasharray}
          strokeDashoffset={evo.strokeDashoffset}
          opacity={0.76}
        />
      </svg>

      {/* World-Space DM Mono Editorial Micro-Details (drift past with camera, NEVER fixed HUD) */}
      {WORLD_MONO_MARKS.map((m) => {
        if (Math.abs(m.x - cam.x) > 1600 || Math.abs(m.y - cam.y) > 1900) {
          return null;
        }
        return (
          <div
            key={m.id}
            style={{
              position: "absolute",
              left: m.x,
              top: m.y,
              fontFamily: FONTS.mono,
              fontWeight: 500,
              fontSize: 22,
              letterSpacing: "0.12em",
              color: PALETTE.indigoSlate,
              opacity: 0.42,
              whiteSpace: "nowrap",
            }}
          >
            {m.label}
          </div>
        );
      })}
    </div>
  );
};

// Foreground DOF-blurred 4-point stars, pastel pills, and sky rings in 1.8x World Space
const FG_SHAPES: Array<{
  id: string;
  x: number;
  y: number;
  size: number;
  kind: "star" | "ring" | "pill";
  color: string;
  rot: number;
}> = WORLD_STATIONS.flatMap((s, idx) => [
  {
    id: `fg_${idx}_a`,
    x: s.x * 1.8 - 440 + ((idx * 113) % 190),
    y: s.y * 1.8 - 520 + ((idx * 89) % 180),
    size: 46 + (idx % 3) * 14,
    kind: idx % 2 === 0 ? "star" : "ring",
    color: idx % 2 === 0 ? PALETTE.coralRose : PALETTE.skyCobalt,
    rot: (idx * 25) % 45,
  },
  {
    id: `fg_${idx}_b`,
    x: s.x * 1.8 + 450 - ((idx * 97) % 190),
    y: s.y * 1.8 + 490 - ((idx * 103) % 180),
    size: 54 + (idx % 3) * 14,
    kind: idx % 3 === 0 ? "pill" : "star",
    color: idx % 3 === 0 ? PALETTE.buttercream : PALETTE.mintDeep,
    rot: -20 + (idx % 4) * 12,
  },
]);

/**
 * Layer FG (1.8x parallax + 3.8px DOF blur):
 * Neo-Pop stars, sky rings, and pastel capsules streaking across foreground depth.
 */
export const NeoPopFgLayer: React.FC<LayerProps> = ({ frame, cam }) => {
  const fgCamX = cam.x * 1.8;
  const fgCamY = cam.y * 1.8;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {FG_SHAPES.map((p, idx) => {
        if (Math.abs(p.x - fgCamX) > 2000 || Math.abs(p.y - fgCamY) > 2400) {
          return null;
        }
        const rot = p.rot + frame * (idx % 2 === 0 ? 0.45 : -0.35);

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
              opacity: 0.46,
            }}
          >
            {p.kind === "ring" && (
              <div
                style={{
                  width: p.size,
                  height: p.size,
                  borderRadius: "50%",
                  border: `4px solid ${p.color}`,
                }}
              />
            )}
            {p.kind === "pill" && (
              <div
                style={{
                  width: p.size * 1.75,
                  height: p.size * 0.56,
                  borderRadius: 999,
                  backgroundColor: p.color,
                  border: `3px solid ${PALETTE.indigoSlate}`,
                }}
              />
            )}
            {p.kind === "star" && (
              <svg width={p.size} height={p.size} viewBox="0 0 64 64" aria-hidden="true">
                <path
                  d="M32 3 C34 22 42 30 61 32 C42 34 34 42 32 61 C30 42 22 34 3 32 C22 30 30 22 32 3 Z"
                  fill={p.color}
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};
