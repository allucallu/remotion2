import React from "react";
import {
  FONTS,
  PALETTE,
  SoftOSAtmosphere,
  WORLD_STATIONS,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";
import { SoftHeartIcon, SoftSparkleIcon } from "../components/SocialUIPrimitives";

interface LayerProps {
  frame: number;
  cam: SampledCamera;
  atmo: SoftOSAtmosphere;
}

const BG_LYRIC_GHOSTS: Array<{
  id: string;
  text: string;
  x: number;
  y: number;
  rot: number;
  size: number;
}> = [
  { id: "g0", text: "ditunggu", x: 20, y: -110, rot: -4, size: 220 },
  { id: "g1", text: "senyum", x: 520, y: -40, rot: 4, size: 220 },
  { id: "g2", text: "berjumpa", x: 520, y: 295, rot: -4, size: 220 },
  { id: "g3", text: "tertunda", x: 520, y: 585, rot: 4, size: 220 },
  { id: "g4", text: "bicara", x: 1045, y: 580, rot: -4, size: 230 },
  { id: "g5", text: "suara", x: 1045, y: 1080, rot: 4, size: 240 },
  { id: "g6", text: "ladang", x: 515, y: 1255, rot: -4, size: 230 },
  { id: "g7", text: "lagi!", x: 10, y: 1405, rot: 4, size: 240 },
];

/**
 * Layer BG (0.35x parallax):
 * Soft Pastel OS glowing bokeh clouds + DOF-blurred (blur(5px)) out-of-focus glass UI
 * card silhouettes floating behind in 3D space + gentle ghost serif outlines.
 */
export const SocialBgLayer: React.FC<LayerProps> = ({ frame, cam, atmo }) => {
  const kick = getKickPulse(frame);
  const bgCamX = cam.x * 0.35;
  const bgCamY = cam.y * 0.35;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {/* Soft Pastel OS Glow Clouds */}
      {WORLD_STATIONS.map((s, idx) => {
        const sx = s.x * 0.35;
        const sy = s.y * 0.35;
        if (Math.abs(sx - bgCamX) > 2000 || Math.abs(sy - bgCamY) > 2200) {
          return null;
        }
        return (
          <React.Fragment key={`os_bg_${s.id}`}>
            <div
              style={{
                position: "absolute",
                left: sx - 180 + (idx % 2) * 340,
                top: sy - 140,
                width: 640,
                height: 640,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${idx % 2 === 0 ? atmo.glowA : atmo.glowB} 0%, transparent 72%)`,
                opacity: 0.85,
                transform: `translate(-50%, -50%) scale(${(1 + kick.energy * 0.04).toFixed(4)})`,
              }}
            />
            {/* Out-of-Focus DOF Blurred Background Frosted UI Card Silhouette */}
            <div
              style={{
                position: "absolute",
                left: sx + (idx % 2 === 0 ? 270 : -270),
                top: sy + (idx % 2 === 0 ? -240 : 210),
                width: 260,
                height: 120,
                borderRadius: 34,
                backgroundColor: "rgba(255, 255, 255, 0.56)",
                border: "2px solid rgba(255, 255, 255, 0.82)",
                filter: "blur(5.5px)",
                transform: `translate(-50%, -50%) rotate(${idx % 2 === 0 ? 9 : -8}deg)`,
              }}
            />
          </React.Fragment>
        );
      })}

      {/* Ultra-soft Serif Outline Lyric Echoes */}
      {BG_LYRIC_GHOSTS.map((g) => {
        if (Math.abs(g.x - bgCamX) > 1950 || Math.abs(g.y - bgCamY) > 2150) {
          return null;
        }
        return (
          <div
            key={g.id}
            style={{
              position: "absolute",
              left: g.x,
              top: g.y,
              transform: `translate(-50%, -50%) rotate(${g.rot}deg)`,
              fontFamily: FONTS.serif,
              fontStyle: "italic",
              fontWeight: 700,
              fontSize: g.size,
              lineHeight: 0.96,
              color: "transparent",
              WebkitTextStroke: "2px rgba(82, 116, 226, 0.11)",
              whiteSpace: "nowrap",
            }}
          >
            {g.text}
          </div>
        );
      })}
    </div>
  );
};

// Foreground shallow-DOF (4.5px blur) floating pastel hearts, sparkles, and reaction pills at 1.8x parallax
const FG_REACTIONS: Array<{
  id: string;
  x: number;
  y: number;
  size: number;
  kind: "heart" | "sparkle" | "pill";
  color: string;
  rot: number;
}> = WORLD_STATIONS.flatMap((s, idx) => [
  {
    id: `fgr_${idx}_a`,
    x: s.x * 1.8 - 430 + ((idx * 109) % 180),
    y: s.y * 1.8 - 490 + ((idx * 83) % 180),
    size: 46 + (idx % 3) * 12,
    kind: idx % 2 === 0 ? "heart" : "sparkle",
    color: idx % 2 === 0 ? PALETTE.softPeachPink : PALETTE.softPeriwinkle,
    rot: (idx * 21) % 35,
  },
  {
    id: `fgr_${idx}_b`,
    x: s.x * 1.8 + 440 - ((idx * 97) % 180),
    y: s.y * 1.8 + 470 - ((idx * 91) % 180),
    size: 52 + (idx % 3) * 12,
    kind: idx % 3 === 0 ? "pill" : idx % 3 === 1 ? "heart" : "sparkle",
    color: idx % 2 === 0 ? PALETTE.roseDeep : PALETTE.periwinkleDeep,
    rot: -18 + (idx % 4) * 12,
  },
]);

/**
 * Layer FG (1.8x parallax, 4.5px shallow DOF blur):
 * Floating pastel hearts, sparkles & frosted reaction chips gliding across the lens.
 */
export const SocialFgLayer: React.FC<LayerProps> = ({ frame, cam }) => {
  const fgCamX = cam.x * 1.8;
  const fgCamY = cam.y * 1.8;

  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {FG_REACTIONS.map((r, idx) => {
        if (Math.abs(r.x - fgCamX) > 2000 || Math.abs(r.y - fgCamY) > 2400) {
          return null;
        }
        const floatY = Math.sin(frame * 0.045 + idx * 1.2) * 18;
        const rot = r.rot + Math.sin(frame * 0.03 + idx) * 10;

        return (
          <div
            key={r.id}
            style={{
              position: "absolute",
              left: r.x,
              top: r.y + floatY,
              transform: `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`,
              opacity: 0.62,
            }}
          >
            {r.kind === "heart" && <SoftHeartIcon size={r.size} fill={r.color} />}
            {r.kind === "sparkle" && <SoftSparkleIcon size={r.size} fill={r.color} />}
            {r.kind === "pill" && (
              <div
                style={{
                  padding: "10px 18px",
                  borderRadius: 999,
                  backgroundColor: "rgba(255, 255, 255, 0.8)",
                  border: "2px solid rgba(255,255,255,0.95)",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <SoftHeartIcon size={24} fill={PALETTE.roseDeep} />
                <SoftSparkleIcon size={20} fill={PALETTE.periwinkleDeep} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
