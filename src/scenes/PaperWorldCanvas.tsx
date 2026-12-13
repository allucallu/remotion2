import React from "react";
import { interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import {
  EASINGS,
  FONTS,
  PALETTE,
  WORLD_STATIONS,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";

interface CanvasProps {
  frame: number;
  cam: SampledCamera;
}

const BG_SERIF_ECHOES: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  rot: number;
  size: number;
}> = [
  { id: "ze0", text: "datang", x: 390, y: 290, rot: -5, size: 220 },
  { id: "ze1", text: "senyum", x: 900, y: 520, rot: 4, size: 220 },
  { id: "ze2", text: "berjumpa", x: 1420, y: 830, rot: -5, size: 210 },
  { id: "ze3", text: "tertunda", x: 870, y: 1170, rot: 4, size: 215 },
  { id: "ze4", text: "bicara", x: 1460, y: 1570, rot: -5, size: 225 },
  { id: "ze5", text: "suara", x: 860, y: 1940, rot: 4, size: 230 },
  { id: "ze6", text: "ladang", x: 1450, y: 2285, rot: -4, size: 220 },
  { id: "ze7", text: "lagi!", x: 870, y: 2600, rot: 4, size: 235 },
];

/**
 * Layer BG (0.35x parallax):
 * Soft pastel watercolor paper blotches (Sage, Lavender, Butter, Blush)
 * + whisper-soft giant Fraunces outline editorial echoes.
 */
export const ZineBgLayer: React.FC<CanvasProps> = ({ frame, cam }) => {
  const kick = getKickPulse(frame);
  const bgCamX = cam.x * 0.35;
  const bgCamY = cam.y * 0.35;
  const washColors = [
    PALETTE.pastelSage,
    PALETTE.dustyLavender,
    PALETTE.warmButter,
    PALETTE.softBlush,
  ];

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {WORLD_STATIONS.map((s, idx) => {
        const sx = s.x * 0.35;
        const sy = s.y * 0.35;
        if (Math.abs(sx - bgCamX) > 2000 || Math.abs(sy - bgCamY) > 2200) {
          return null;
        }
        return (
          <div
            key={`wc_${s.id}`}
            style={{
              position: "absolute",
              left: sx + (idx % 2 === 0 ? 150 : -150),
              top: sy - 90,
              width: 680,
              height: 680,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${washColors[idx % washColors.length]} 0%, transparent 72%)`,
              opacity: 0.44,
              transform: `translate(-50%, -50%) scale(${(1 + kick.energy * 0.035).toFixed(4)})`,
            }}
          />
        );
      })}

      {BG_SERIF_ECHOES.map((e) => {
        if (Math.abs(e.x - bgCamX) > 1950 || Math.abs(e.y - bgCamY) > 2150) {
          return null;
        }
        return (
          <div
            key={e.id}
            style={{
              position: "absolute",
              left: e.x,
              top: e.y,
              transform: `translate(-50%, -50%) rotate(${e.rot}deg)`,
              fontFamily: FONTS.headline,
              fontWeight: 900,
              fontSize: e.size,
              lineHeight: 0.94,
              color: "transparent",
              WebkitTextStroke: "2px rgba(45, 35, 33, 0.075)",
              whiteSpace: "nowrap",
            }}
          >
            {e.text}
          </div>
        );
      })}
    </div>
  );
};

// Continuous hand-drawn Soft Terracotta Coral marker path weaving across ALL 8 stations (6000x8000 px world!)
const CONTINUOUS_MARKER_PATH =
  "M 520 720 C 820 740, 960 880, 1100 900 C 1760 1000, 2020 1440, 2560 1520 C 3180 1610, 3580 2180, 4040 2380 C 4460 2560, 3120 2940, 2480 3340 C 1940 3680, 3560 4040, 4160 4480 C 4640 4840, 3120 5120, 2460 5520 C 1940 5840, 3520 6120, 4120 6520 C 4580 6820, 3140 7180, 2480 7420";

// Editorial World-Space Print Details & Registration Crosshairs (move strictly in World Space, NEVER viewport HUD!)
const WORLD_EDITORIAL_NOTES: Array<{
  id: string;
  label: string;
  x: number;
  y: number;
  rot?: number;
}> = [
  { id: "n0", label: "+  P. 01 // SCRAPBOOK", x: 740, y: 470 },
  { id: "n1", label: "FOLD LINE --->", x: 1760, y: 1180, rot: 14 },
  { id: "n2", label: "+  P. 02 // SENYUM", x: 2220, y: 1090 },
  { id: "n3", label: "FOLD LINE --->", x: 3260, y: 1920, rot: 20 },
  { id: "n4", label: "+  P. 03 // BERJUMPA", x: 3720, y: 1930 },
  { id: "n5", label: "+  P. 04 // TERTUNDA", x: 2140, y: 2900 },
  { id: "n6", label: "ACT II // REFF --->", x: 3280, y: 3890, rot: 26 },
  { id: "n7", label: "+  P. 05 // BICARA", x: 3820, y: 4030 },
  { id: "n8", label: "+  P. 06 // SUARA", x: 2120, y: 5080 },
  { id: "n9", label: "+  P. 07 // PANTUN", x: 3780, y: 6070 },
  { id: "n10", label: "FOLD LINE --->", x: 3250, y: 6960, rot: -18 },
  { id: "n11", label: "+  P. 08 // FINALE", x: 2140, y: 6980 },
];

// Physical paper fold crease coordinates across the 6000x8000 px Warm Ivory paper canvas
const PAPER_FOLDS_Y = [1200, 2900, 4950, 6950];
const PAPER_FOLDS_X = [1800, 3300];

/**
 * Physical 6000x8000 px Tactile Warm Ivory Paper Surface in World Space:
 * - Physical paper fold crease shadows (horizontal & vertical)
 * - Subtle scrapbook dot matrix
 * - World-Space IBM Plex Mono editorial print labels & registration marks (+)
 * - Continuous Soft Terracotta Coral marker path (evolvePath) that the camera literally chases!
 */
export const ZinePaperAndMarkerLayer: React.FC<CanvasProps> = ({ frame, cam }) => {
  // Piecewise-synced progress so the coral marker tip stays right ahead of the camera across all 8 stations!
  const markerProgress = interpolate(
    frame,
    [0, 330, 560, 840, 1095, 1345, 1615, 1885, 2140],
    [0.06, 0.17, 0.30, 0.44, 0.56, 0.68, 0.80, 0.91, 1.0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.drift,
    }
  );
  const evo = evolvePath(markerProgress, CONTINUOUS_MARKER_PATH);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {/* 6000x8000 px Subtle Scrapbook Dot Grid on Warm Ivory Sheet */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 6000,
          height: 8400,
          backgroundImage:
            "radial-gradient(rgba(45, 35, 33, 0.11) 1.5px, transparent 1.5px)",
          backgroundSize: "52px 52px",
        }}
      />

      {/* Physical Horizontal Paper Fold Crease Shadows */}
      {PAPER_FOLDS_Y.map((fy) => (
        <div
          key={`fy_${fy}`}
          style={{
            position: "absolute",
            left: 0,
            top: fy,
            width: 6000,
            height: 28,
            background:
              "linear-gradient(180deg, rgba(45,35,33,0.09) 0%, rgba(255,255,255,0.45) 48%, rgba(45,35,33,0.04) 100%)",
          }}
        />
      ))}

      {/* Physical Vertical Paper Fold Crease Shadows */}
      {PAPER_FOLDS_X.map((fx) => (
        <div
          key={`fx_${fx}`}
          style={{
            position: "absolute",
            left: fx,
            top: 0,
            width: 28,
            height: 8400,
            background:
              "linear-gradient(90deg, rgba(45,35,33,0.08) 0%, rgba(255,255,255,0.42) 50%, rgba(45,35,33,0.03) 100%)",
          }}
        />
      ))}

      {/* World-Space Editorial Print Marks & Registration Crosshairs (+) */}
      {WORLD_EDITORIAL_NOTES.map((n) => {
        if (Math.abs(n.x - cam.x) > 1700 || Math.abs(n.y - cam.y) > 2000) {
          return null;
        }
        return (
          <div
            key={n.id}
            style={{
              position: "absolute",
              left: n.x,
              top: n.y,
              fontFamily: FONTS.mono,
              fontWeight: 600,
              fontSize: 15,
              letterSpacing: "0.2em",
              color: PALETTE.mutedCocoa,
              opacity: 0.65,
              transform: n.rot ? `rotate(${n.rot}deg)` : undefined,
              whiteSpace: "nowrap",
            }}
          >
            {n.label}
          </div>
        );
      })}

      {/* Continuous Soft Terracotta Coral Marker Line (@remotion/paths evolvePath) */}
      <svg
        width={6000}
        height={8400}
        viewBox="0 0 6000 8400"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          overflow: "visible",
        }}
        aria-hidden="true"
      >
        {/* Soft Marker Ink Bleed Halo */}
        <path
          d={CONTINUOUS_MARKER_PATH}
          fill="none"
          stroke={PALETTE.coralMarker}
          strokeWidth={18}
          strokeLinecap="round"
          strokeDasharray={evo.strokeDasharray}
          strokeDashoffset={evo.strokeDashoffset}
          opacity={0.22}
        />
        {/* Crisp Felt-Tip Coral Marker Core */}
        <path
          d={CONTINUOUS_MARKER_PATH}
          fill="none"
          stroke={PALETTE.coralMarker}
          strokeWidth={7.5}
          strokeLinecap="round"
          strokeDasharray={evo.strokeDasharray}
          strokeDashoffset={evo.strokeDashoffset}
          opacity={0.88}
        />
      </svg>
    </div>
  );
};

// Foreground DOF-blurred paper cutout stars, coral '+' marks, and confetti dots at 1.8x parallax
const FG_CUTOUTS: Array<{
  id: string;
  x: number;
  y: number;
  size: number;
  kind: "star" | "plus" | "dot";
  color: string;
  rot: number;
}> = WORLD_STATIONS.flatMap((s, idx) => [
  {
    id: `fgz_${idx}_a`,
    x: s.x * 1.8 - 430 + ((idx * 107) % 180),
    y: s.y * 1.8 - 490 + ((idx * 89) % 180),
    size: 42 + (idx % 3) * 12,
    kind: idx % 2 === 0 ? "star" : "plus",
    color: idx % 2 === 0 ? PALETTE.coralMarker : PALETTE.pastelSage,
    rot: (idx * 23) % 40,
  },
  {
    id: `fgz_${idx}_b`,
    x: s.x * 1.8 + 440 - ((idx * 91) % 180),
    y: s.y * 1.8 + 470 - ((idx * 97) % 180),
    size: 46 + (idx % 3) * 10,
    kind: idx % 3 === 0 ? "dot" : "star",
    color: idx % 3 === 0 ? PALETTE.dustyLavender : PALETTE.warmButter,
    rot: -16 + (idx % 4) * 11,
  },
]);

/**
 * Layer FG (1.8x parallax + 3.6px DOF blur):
 * Cut-out pastel paper stars, coral '+' cross marks, and paper dots.
 */
export const ZineFgLayer: React.FC<CanvasProps> = ({ frame, cam }) => {
  const fgCamX = cam.x * 1.8;
  const fgCamY = cam.y * 1.8;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {FG_CUTOUTS.map((c, idx) => {
        if (Math.abs(c.x - fgCamX) > 2000 || Math.abs(c.y - fgCamY) > 2400) {
          return null;
        }
        const rot = c.rot + frame * (idx % 2 === 0 ? 0.35 : -0.3);

        return (
          <div
            key={c.id}
            style={{
              position: "absolute",
              left: c.x,
              top: c.y,
              transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
              opacity: 0.62,
            }}
          >
            {c.kind === "dot" && (
              <div
                style={{
                  width: c.size * 0.72,
                  height: c.size * 0.72,
                  borderRadius: "50%",
                  backgroundColor: c.color,
                }}
              />
            )}
            {c.kind === "plus" && (
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontWeight: 600,
                  fontSize: c.size,
                  color: PALETTE.coralMarker,
                  lineHeight: 1,
                }}
              >
                +
              </div>
            )}
            {c.kind === "star" && (
              <svg width={c.size} height={c.size} viewBox="0 0 64 64" aria-hidden="true">
                <path
                  d="M32 3 C34 22 42 30 61 32 C42 34 34 42 32 61 C30 42 22 34 3 32 C22 30 30 22 32 3 Z"
                  fill={c.color}
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};
