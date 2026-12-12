import React from "react";
import { interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import {
  DreamyMood,
  EASINGS_V3,
  FONTS_V3,
  PALETTE_V3,
  WORLD_STATIONS_V3,
} from "../presets/v3Config";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";

interface V3LayerProps {
  frame: number;
  cam: SampledCamera;
  mood: DreamyMood;
}

const BG_DREAM_ECHOES: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  rot: number;
  size: number;
  useRomantic?: boolean;
}> = [
  { id: "bg0", text: "makin gila", x: 10, y: -120, rot: -5, size: 220, useRomantic: true },
  { id: "bg1", text: "penasaran", x: 380, y: 155, rot: 4, size: 230 },
  { id: "bg2", text: "kepikiran", x: 750, y: 330, rot: -4, size: 225, useRomantic: true },
  { id: "bg3", text: "oh my god", x: 390, y: 625, rot: 5, size: 220 },
  { id: "bg4", text: "tahan hati", x: 790, y: 895, rot: -4, size: 230, useRomantic: true },
  { id: "bg5", text: "kaka sayang", x: 395, y: 1125, rot: 4, size: 225 },
  { id: "bg6", text: "cinta mati", x: 20, y: 1345, rot: -4, size: 230, useRomantic: true },
  { id: "bg7", text: "nona sayang", x: 420, y: 1555, rot: 4, size: 220 },
  { id: "bg8", text: "stenga mati", x: 795, y: 1730, rot: -3, size: 230, useRomantic: true },
];

/**
 * Layer BG (0.35x parallax):
 * Living Cotton-Candy Dreamy Bokeh Clouds + Delicate Soft Rounded/Serif Outline Echoes.
 */
export const V3BgLayer: React.FC<V3LayerProps> = ({ frame, cam, mood }) => {
  const kick = getKickPulse(frame);
  const bgCamX = cam.x * 0.35;
  const bgCamY = cam.y * 0.35;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {/* Soft Living Cotton-Candy Bokeh Orbs distributed across World Space */}
      {WORLD_STATIONS_V3.map((s, idx) => {
        const sx = s.x * 0.35;
        const sy = s.y * 0.35;
        if (Math.abs(sx - bgCamX) > 2000 || Math.abs(sy - bgCamY) > 2200) {
          return null;
        }
        const driftX = Math.sin(frame * 0.02 + idx * 1.4) * 28;
        const driftY = Math.cos(frame * 0.018 + idx * 1.1) * 24;
        const orbColor =
          idx % 3 === 0 ? mood.orbA : idx % 3 === 1 ? mood.orbB : mood.orbC;

        return (
          <React.Fragment key={`bokeh_${s.id}`}>
            <div
              style={{
                position: "absolute",
                left: sx - 160 + driftX,
                top: sy - 140 + driftY,
                width: 680,
                height: 680,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${orbColor} 0%, transparent 70%)`,
                opacity: 0.72,
                transform: `translate(-50%, -50%) scale(${(1 + kick.energy * 0.04).toFixed(4)})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: sx + 220 - driftX * 0.8,
                top: sy + 180 - driftY * 0.8,
                width: 560,
                height: 560,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${idx % 2 === 0 ? mood.orbB : mood.orbC} 0%, transparent 72%)`,
                opacity: 0.64,
                transform: "translate(-50%, -50%)",
              }}
            />
          </React.Fragment>
        );
      })}

      {/* Whisper-Soft Dreamy Typography Outlines in BG World Space */}
      {BG_DREAM_ECHOES.map((echo) => {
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
              transform: `translate(-50%, -50%) rotate(${echo.rot}deg)`,
              fontFamily: echo.useRomantic ? FONTS_V3.romantic : FONTS_V3.rounded,
              fontStyle: echo.useRomantic ? "italic" : "normal",
              fontWeight: 700,
              fontSize: echo.size,
              lineHeight: 0.95,
              color: "transparent",
              WebkitTextStroke: "2px rgba(226, 109, 154, 0.13)",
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

// Smooth S-curve wavy pastel Bezier ribbons connecting all 9 World Stations
const RIBBON_PATH_A =
  "M -220 -120 C 320 -160, 560 440, 1080 440 C 1640 440, 1820 960, 2120 920 C 2360 890, 1520 1320, 1120 1760 C 780 2140, 1820 2260, 2240 2540 C 2460 2690, 1660 2880, 1140 3180 C 640 3470, 260 3560, 60 3820 C -140 4080, 680 4240, 1180 4420 C 1680 4600, 1980 4840, 2480 5020";

const RIBBON_PATH_B =
  "M -200 -70 C 340 -100, 580 490, 1100 490 C 1660 490, 1840 1010, 2140 970 C 2380 940, 1540 1370, 1140 1810 C 800 2190, 1840 2310, 2260 2590 C 2480 2740, 1680 2930, 1160 3230 C 660 3520, 280 3610, 80 3870 C -120 4130, 700 4290, 1200 4470 C 1700 4650, 2000 4890, 2500 5070";

/**
 * Wavy Pastel Bezier Ribbons drawn progressively along the camera's journey
 * using @remotion/paths evolvePath().
 */
export const V3RibbonPath: React.FC<{ frame: number; mood: DreamyMood }> = ({
  frame,
  mood,
}) => {
  const progressA = interpolate(frame, [0, 1480], [0.04, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS_V3.float,
  });
  const progressB = interpolate(frame, [20, 1500], [0.02, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS_V3.float,
  });

  const evoA = evolvePath(progressA, RIBBON_PATH_A);
  const evoB = evolvePath(progressB, RIBBON_PATH_B);

  return (
    <svg
      width={3400}
      height={5800}
      viewBox="-400 -400 3400 5800"
      style={{
        position: "absolute",
        left: -400,
        top: -400,
        overflow: "visible",
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      {/* Soft Pastel Ribbon Glow */}
      <path
        d={RIBBON_PATH_A}
        fill="none"
        stroke={mood.ribbonPrimary}
        strokeWidth={22}
        strokeLinecap="round"
        strokeDasharray={evoA.strokeDasharray}
        strokeDashoffset={evoA.strokeDashoffset}
        opacity={0.28}
      />
      {/* Crisp Dreamy Ribbon Core */}
      <path
        d={RIBBON_PATH_A}
        fill="none"
        stroke={mood.ribbonPrimary}
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={evoA.strokeDasharray}
        strokeDashoffset={evoA.strokeDashoffset}
        opacity={0.68}
      />
      {/* Companion Cream-Peach Secondary Wavy Line */}
      <path
        d={RIBBON_PATH_B}
        fill="none"
        stroke={mood.ribbonSecondary}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={evoB.strokeDasharray}
        strokeDashoffset={evoB.strokeDashoffset}
        opacity={0.58}
      />
    </svg>
  );
};

// Foreground DOF-blurred 4-point sparkles, tiny pastel hearts, and luminous bokeh circles
const FG_PARTICLES: Array<{
  id: string;
  x: number;
  y: number;
  size: number;
  kind: "sparkle" | "heart" | "bokeh";
  color: string;
  rot: number;
}> = WORLD_STATIONS_V3.flatMap((s, idx) => [
  {
    id: `fgv3_${idx}_a`,
    x: s.x * 1.8 - 430 + ((idx * 107) % 180),
    y: s.y * 1.8 - 520 + ((idx * 79) % 190),
    size: 46 + (idx % 3) * 14,
    kind: idx % 2 === 0 ? "sparkle" : "heart",
    color: idx % 2 === 0 ? PALETTE_V3.butterCream : PALETTE_V3.cottonBlush,
    rot: (idx * 23) % 35,
  },
  {
    id: `fgv3_${idx}_b`,
    x: s.x * 1.8 + 440 - ((idx * 91) % 190),
    y: s.y * 1.8 + 490 - ((idx * 83) % 190),
    size: 56 + (idx % 3) * 16,
    kind: idx % 3 === 0 ? "bokeh" : idx % 3 === 1 ? "heart" : "sparkle",
    color:
      idx % 3 === 0
        ? PALETTE_V3.peachSorbet
        : idx % 3 === 1
        ? PALETTE_V3.cottonBlush
        : PALETTE_V3.babyLavender,
    rot: -18 + (idx % 4) * 12,
  },
]);

/**
 * Layer FG (1.8x parallax + 4.4px DOF blur):
 * Dreamy foreground sparkles, tiny pastel hearts, and warm bokeh orbs floating past lens.
 */
export const V3FgLayer: React.FC<V3LayerProps> = ({ frame, cam }) => {
  const fgCamX = cam.x * 1.8;
  const fgCamY = cam.y * 1.8;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {FG_PARTICLES.map((p, idx) => {
        if (Math.abs(p.x - fgCamX) > 2000 || Math.abs(p.y - fgCamY) > 2350) {
          return null;
        }
        const floatY = Math.sin(frame * 0.045 + idx * 1.3) * 18;
        const rot = p.rot + Math.sin(frame * 0.03 + idx) * 12;

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y + floatY,
              transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
              opacity: 0.72,
            }}
          >
            {p.kind === "bokeh" && (
              <div
                style={{
                  width: p.size * 1.45,
                  height: p.size * 1.45,
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${p.color} 0%, rgba(255,255,255,0.2) 65%, transparent 100%)`,
                }}
              />
            )}
            {p.kind === "sparkle" && (
              <svg width={p.size} height={p.size} viewBox="0 0 64 64" aria-hidden="true">
                <path
                  d="M32 2 C34 22 42 30 62 32 C42 34 34 42 32 62 C30 42 22 34 2 32 C22 30 30 22 32 2 Z"
                  fill={p.color}
                />
              </svg>
            )}
            {p.kind === "heart" && (
              <svg width={p.size} height={p.size} viewBox="0 0 64 64" aria-hidden="true">
                <path
                  d="M32 56 C29 53 8 38 8 22 C8 13 15 7 23 7 C28 7 31 10 32 13 C33 10 36 7 41 7 C49 7 56 13 56 22 C56 38 35 53 32 56 Z"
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
