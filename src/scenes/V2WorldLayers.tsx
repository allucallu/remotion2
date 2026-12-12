import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import {
  EASINGS,
  FONTS_V2,
  PALETTE_V2,
  V2ThemeSpec,
  WORLD_STATIONS_V2,
} from "../presets/v2Config";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";

interface V2WorldLayerProps {
  frame: number;
  cam: SampledCamera;
  theme: V2ThemeSpec;
}

const BG_ARCHITECTURAL_WORDS: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  rot: number;
  size: number;
}> = [
  { id: "w0", text: "MAKIN GILA", x: 30, y: -110, rot: 4, size: 390 },
  { id: "w1", text: "PENASARAN", x: -460, y: -160, rot: -6, size: 380 },
  { id: "w2", text: "KEPIKIRAN", x: -460, y: 380, rot: 5, size: 390 },
  { id: "w3", text: "OH MY GOD", x: 40, y: 500, rot: -5, size: 400 },
  { id: "w4", text: "TAHAN HATI", x: -500, y: 840, rot: 5, size: 390 },
  { id: "w5", text: "KAKA SAYANG", x: -980, y: 610, rot: -5, size: 380 },
  { id: "w6", text: "CINTA MATI", x: -980, y: 1120, rot: 6, size: 390 },
  { id: "w7", text: "NONA SAYANG", x: -480, y: 1280, rot: -5, size: 380 },
  { id: "w8", text: "STENGA MATI", x: 20, y: 1580, rot: 4, size: 390 },
];

/**
 * Layer BG (0.35x parallax):
 * Minimalist Swiss architectural frosted grid + soft translucent frosted glass rings
 * + colossal ultra-condensed Bebas Neue Fill-vs-Stroke Echo typography.
 */
export const V2BgLayer: React.FC<V2WorldLayerProps> = ({
  frame,
  cam,
  theme,
}) => {
  const kick = getKickPulse(frame);
  const bgCamX = cam.x * 0.35;
  const bgCamY = cam.y * 0.35;

  const gridLine =
    theme.mode === "slate"
      ? "rgba(247, 244, 238, 0.06)"
      : "rgba(30, 34, 41, 0.055)";

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {/* Fine Architectural Glass Grid in World Space */}
      <div
        style={{
          position: "absolute",
          left: -3400,
          top: -2200,
          width: 6600,
          height: 6200,
          backgroundImage: `linear-gradient(${gridLine} 1.5px, transparent 1.5px), linear-gradient(90deg, ${gridLine} 1.5px, transparent 1.5px)`,
          backgroundSize: "120px 120px",
        }}
      />

      {/* Giant Frosted Glass Architectural Disks moving slowly in BG World Space */}
      {WORLD_STATIONS_V2.map((s, idx) => {
        const sx = s.x * 0.35;
        const sy = s.y * 0.35;
        if (Math.abs(sx - bgCamX) > 2000 || Math.abs(sy - bgCamY) > 2200) {
          return null;
        }
        return (
          <div
            key={`disk_${s.id}`}
            style={{
              position: "absolute",
              left: sx + (idx % 2 === 0 ? 180 : -180),
              top: sy - 120,
              width: 580,
              height: 580,
              borderRadius: "50%",
              background:
                theme.mode === "slate"
                  ? "radial-gradient(circle, rgba(220,227,249,0.12) 0%, transparent 72%)"
                  : "radial-gradient(circle, rgba(255,255,255,0.68) 0%, transparent 72%)",
              border: `1.5px solid ${
                theme.mode === "slate"
                  ? "rgba(247,244,238,0.10)"
                  : "rgba(255,255,255,0.85)"
              }`,
              transform: `translate(-50%, -50%) scale(${(1 + kick.energy * 0.05).toFixed(4)})`,
            }}
          />
        );
      })}

      {/* Colossal Bebas Neue Outline Stroke Echoes */}
      {BG_ARCHITECTURAL_WORDS.map((echo) => {
        if (
          Math.abs(echo.x - bgCamX) > 2000 ||
          Math.abs(echo.y - bgCamY) > 2200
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
              fontFamily: FONTS_V2.display,
              fontSize: echo.size,
              lineHeight: 0.88,
              letterSpacing: "0.03em",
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

// Foreground DOF-blurred frosted geometric prisms & thin glass rings in 1.8x World Space
const FG_GLASS_SHARDS: Array<{
  id: string;
  x: number;
  y: number;
  size: number;
  kind: "ring" | "pill" | "diamond";
  rot: number;
}> = WORLD_STATIONS_V2.flatMap((s, idx) => [
  {
    id: `fgv2_${idx}_a`,
    x: s.x * 1.8 - 440 + ((idx * 119) % 220),
    y: s.y * 1.8 - 520 + ((idx * 87) % 210),
    size: 46 + (idx % 3) * 14,
    kind: idx % 2 === 0 ? "ring" : "diamond",
    rot: (idx * 27) % 45,
  },
  {
    id: `fgv2_${idx}_b`,
    x: s.x * 1.8 + 460 - ((idx * 93) % 220),
    y: s.y * 1.8 + 510 - ((idx * 101) % 210),
    size: 56 + (idx % 3) * 16,
    kind: idx % 3 === 0 ? "pill" : "ring",
    rot: -20 + (idx % 4) * 14,
  },
]);

/**
 * Layer FG (1.8x parallax, DOF blurred 4.0px):
 * Translucent frosted geometric rings, pills, and prisms streaking across the lens.
 */
export const V2FgLayer: React.FC<V2WorldLayerProps> = ({
  frame,
  cam,
  theme,
}) => {
  const fgCamX = cam.x * 1.8;
  const fgCamY = cam.y * 1.8;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {FG_GLASS_SHARDS.map((p, idx) => {
        if (Math.abs(p.x - fgCamX) > 2000 || Math.abs(p.y - fgCamY) > 2400) {
          return null;
        }
        const stroke =
          theme.mode === "slate"
            ? PALETTE_V2.periwinkle
            : idx % 2 === 0
            ? theme.accent
            : "#FFFFFF";
        const rot = p.rot + frame * (idx % 2 === 0 ? 0.5 : -0.4);

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
              opacity: 0.45,
            }}
          >
            {p.kind === "ring" && (
              <div
                style={{
                  width: p.size,
                  height: p.size,
                  borderRadius: "50%",
                  border: `4px solid ${stroke}`,
                }}
              />
            )}
            {p.kind === "diamond" && (
              <div
                style={{
                  width: p.size * 0.75,
                  height: p.size * 0.75,
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.55)",
                  border: `3px solid ${stroke}`,
                }}
              />
            )}
            {p.kind === "pill" && (
              <div
                style={{
                  width: p.size * 1.8,
                  height: p.size * 0.55,
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.5)",
                  border: `3px solid ${stroke}`,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

interface BarWipeCue {
  start: number;
  end: number;
  orientation: "vertical" | "diagonal";
  colors: [string, string, string];
}

const BAR_WIPE_CUES: BarWipeCue[] = [
  {
    start: 201,
    end: 215,
    orientation: "vertical",
    colors: [PALETTE_V2.sage, "#FFFFFF", PALETTE_V2.forest],
  },
  {
    start: 389,
    end: 403,
    orientation: "diagonal",
    colors: [PALETTE_V2.apricot, "#FFFFFF", PALETTE_V2.terracotta],
  },
  {
    start: 883,
    end: 897,
    orientation: "diagonal",
    colors: [PALETTE_V2.sage, "#FFFFFF", PALETTE_V2.periwinkle],
  },
  {
    start: 1006,
    end: 1020,
    orientation: "vertical",
    colors: [PALETTE_V2.apricot, "#FFFFFF", PALETTE_V2.terracotta],
  },
  {
    start: 1201,
    end: 1215,
    orientation: "diagonal",
    colors: [PALETTE_V2.periwinkle, "#FFFFFF", PALETTE_V2.cobaltSoft],
  },
  {
    start: 1324,
    end: 1338,
    orientation: "vertical",
    colors: [PALETTE_V2.oat, PALETTE_V2.sage, PALETTE_V2.periwinkle],
  },
];

/**
 * Vertical & Diagonal Pastel Bar Wipe Transition Overlay:
 * Staggered 3-strip architectural bars sweeping dynamically right across
 * whip-pan midpoints (radically different from V1's Bezier silk glide!).
 */
export const PastelBarWipeOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const active = BAR_WIPE_CUES.find(
    (c) => frame >= c.start && frame <= c.end
  );
  if (!active) return null;

  const p = interpolate(frame, [active.start, active.end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });

  const fade = interpolate(
    frame,
    [active.start, active.start + 3, active.end - 3, active.end],
    [0, 0.94, 0.94, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  if (active.orientation === "vertical") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
        {active.colors.map((col, idx) => {
          const lag = (idx - 1) * 190;
          const y = interpolate(p, [0, 1], [1980, -2100]) + lag;
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: idx * 360,
                top: 0,
                width: 368,
                height: 1450,
                backgroundColor: col,
                transform: `translate3d(0px, ${y.toFixed(1)}px, 0px)`,
                boxShadow: "0 0 32px rgba(30,34,41,0.12)",
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }

  // Diagonal 3-Strip Pastel Bar Wipe
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      {active.colors.map((col, idx) => {
        const lag = (idx - 1) * 210;
        const x = interpolate(p, [0, 1], [1480, -1750]) + lag;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: 260 + idx * 450,
              left: 0,
              width: 1680,
              height: 360,
              backgroundColor: col,
              transform: `translate3d(${x.toFixed(1)}px, 0px, 0px) rotate(-14deg)`,
              boxShadow: "0 0 28px rgba(30,34,41,0.12)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
