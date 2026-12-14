import React from "react";
import { FONTS, PALETTE, WORLD_STATIONS } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";

interface LayerProps {
  frame: number;
  cam: SampledCamera;
  isInvertedChorus: boolean;
}

const BG_CINEMA_ECHOES: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  rot: number;
  size: number;
}> = [
  { id: "be0", text: "WAJAHMU", x: 10, y: -90, rot: -4, size: 320 },
  { id: "be1", text: "LIPSTIK", x: 480, y: -115, rot: 4, size: 320 },
  { id: "be2", text: "LEMBUT", x: 480, y: 395, rot: -4, size: 320 },
  { id: "be3", text: "CINTA", x: -40, y: 560, rot: 4, size: 350 },
  { id: "be4", text: "PEDULI", x: 500, y: 925, rot: -4, size: 340 },
  { id: "be5", text: "LANGIT", x: 1000, y: 775, rot: 4, size: 330 },
  { id: "be6", text: "MENCURI", x: 1000, y: 1280, rot: -4, size: 320 },
  { id: "be7", text: "RINDUKU", x: 485, y: 1565, rot: 4, size: 330 },
  { id: "be8", text: "CANTIK", x: 0, y: 1925, rot: -4, size: 370 },
  { id: "be9", text: "SEGALANYA", x: 520, y: 2180, rot: 3, size: 310 },
];

/**
 * Layer BG (0.35x parallax):
 * Soft theatrical concert-stage radial spotlights (Velvet Dusty Rose & Periwinkle Mist)
 * + colossal architectural Barlow Condensed whisper-stroke echoes in World Space.
 */
export const CinemaBgLayer: React.FC<LayerProps> = ({
  frame,
  cam,
  isInvertedChorus,
}) => {
  const kick = getKickPulse(frame);
  const bgCamX = cam.x * 0.35;
  const bgCamY = cam.y * 0.35;

  const strokeColor = isInvertedChorus
    ? "rgba(22, 18, 28, 0.085)"
    : "rgba(245, 230, 211, 0.075)";

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {/* Soft Warm Stage Halation Spotlights anchored in World Space */}
      {WORLD_STATIONS.map((s, idx) => {
        const sx = s.x * 0.35;
        const sy = s.y * 0.35;
        if (Math.abs(sx - bgCamX) > 2000 || Math.abs(sy - bgCamY) > 2200) {
          return null;
        }
        const spot =
          isInvertedChorus
            ? idx % 2 === 0
              ? "rgba(232, 152, 168, 0.32)"
              : "rgba(255, 255, 255, 0.45)"
            : idx % 2 === 0
            ? "rgba(232, 152, 168, 0.16)"
            : "rgba(169, 184, 248, 0.14)";

        return (
          <div
            key={`spot_${s.id}`}
            style={{
              position: "absolute",
              left: sx + (idx % 2 === 0 ? 180 : -180),
              top: sy - 110,
              width: 780,
              height: 780,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${spot} 0%, transparent 70%)`,
              transform: `translate(-50%, -50%) scale(${(1 + kick.energy * 0.07).toFixed(4)})`,
            }}
          />
        );
      })}

      {/* Giant Architectural Outline Typography Echoes */}
      {BG_CINEMA_ECHOES.map((e) => {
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
              fontFamily: FONTS.architect,
              fontWeight: 900,
              fontSize: e.size,
              lineHeight: 0.88,
              letterSpacing: "-0.02em",
              color: "transparent",
              WebkitTextStroke: `2px ${strokeColor}`,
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

// Foreground DOF-blurred anamorphic cinema light slits & hairline beams (ZERO stars/hearts/pills!)
const FG_SLITS: Array<{
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  rot: number;
}> = WORLD_STATIONS.flatMap((s, idx) => [
  {
    id: `fgs_${idx}_a`,
    x: s.x * 1.8 - 440 + ((idx * 107) % 180),
    y: s.y * 1.8 - 520 + ((idx * 89) % 180),
    w: idx % 2 === 0 ? 150 : 6,
    h: idx % 2 === 0 ? 5 : 160,
    color: idx % 2 === 0 ? PALETTE.dustyRose : PALETTE.periwinkleMist,
    rot: idx % 2 === 0 ? -12 : 8,
  },
  {
    id: `fgs_${idx}_b`,
    x: s.x * 1.8 + 450 - ((idx * 91) % 180),
    y: s.y * 1.8 + 490 - ((idx * 101) % 180),
    w: idx % 2 === 0 ? 6 : 165,
    h: idx % 2 === 0 ? 145 : 5,
    color: idx % 2 === 0 ? PALETTE.champagne : PALETTE.dustyRose,
    rot: idx % 2 === 0 ? 10 : -14,
  },
]);

/**
 * Layer FG (1.8x parallax + 3.6px DOF blur):
 * Crisp anamorphic light-slit bars streaking across foreground cinema depth.
 */
export const CinemaFgLayer: React.FC<LayerProps> = ({
  cam,
  isInvertedChorus,
}) => {
  const fgCamX = cam.x * 1.8;
  const fgCamY = cam.y * 1.8;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {FG_SLITS.map((slit) => {
        if (Math.abs(slit.x - fgCamX) > 2000 || Math.abs(slit.y - fgCamY) > 2400) {
          return null;
        }
        return (
          <div
            key={slit.id}
            style={{
              position: "absolute",
              left: slit.x,
              top: slit.y,
              width: slit.w,
              height: slit.h,
              backgroundColor: isInvertedChorus ? PALETTE.velvetPlum : slit.color,
              opacity: isInvertedChorus ? 0.25 : 0.48,
              transform: `translate(-50%, -50%) rotate(${slit.rot}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};
