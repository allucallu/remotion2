import React from "react";
import { AbsoluteFill } from "remotion";
import { FONTS, PALETTE } from "../presets/mvConfig";
import { getKickPulse } from "../rig/beatHelpers";

/**
 * Living Iridescent Pearl & Golden-Rose Backdrop (NEVER blank/flat):
 * Continuously shifts luminous mesh gradients (#FAF8FF, #E4DBFF, #FFE4CF, #F7D4E4)
 * with drifting aurora pearl orbs pulsing softly on 132.51 BPM kicks.
 */
export const IridescentLivingBackdrop: React.FC<{ frame: number }> = ({
  frame,
}) => {
  const kick = getKickPulse(frame);
  const t = frame * 0.014;

  const orb1X = 24 + Math.sin(t) * 18;
  const orb1Y = 22 + Math.cos(t * 0.85) * 14;
  const orb2X = 78 + Math.cos(t * 0.9) * 16;
  const orb2Y = 66 + Math.sin(t * 1.1) * 16;
  const orb3X = 48 + Math.sin(t * 1.25 + 1.4) * 22;
  const orb3Y = 82 + Math.cos(t * 0.75) * 12;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.pearlWhite,
        backgroundImage: `
          radial-gradient(ellipse 78% 60% at ${orb1X.toFixed(1)}% ${orb1Y.toFixed(1)}%, rgba(228, 219, 255, ${(0.86 + kick.energy * 0.14).toFixed(3)}) 0%, transparent 66%),
          radial-gradient(ellipse 76% 62% at ${orb2X.toFixed(1)}% ${orb2Y.toFixed(1)}%, rgba(255, 228, 207, ${(0.84 + kick.energy * 0.14).toFixed(3)}) 0%, transparent 68%),
          radial-gradient(ellipse 84% 58% at ${orb3X.toFixed(1)}% ${orb3Y.toFixed(1)}%, rgba(247, 212, 228, ${(0.82 + kick.energy * 0.16).toFixed(3)}) 0%, transparent 66%)
        `,
      }}
    />
  );
};

interface BgWordSpec {
  text: string;
  x: number;
  y: number;
  size: number;
  rot: number;
  color: string;
}

const BG_WORDS: BgWordSpec[] = [
  { text: "CANTIK", x: 10, y: -120, size: 320, rot: -6, color: "rgba(140, 111, 232, 0.22)" },
  { text: "WAJAHMU", x: 580, y: -160, size: 300, rot: 5, color: "rgba(232, 141, 174, 0.24)" },
  { text: "LIPSTIK", x: 1140, y: 170, size: 310, rot: -5, color: "rgba(140, 111, 232, 0.22)" },
  { text: "LEMBUT", x: 540, y: 520, size: 300, rot: 4, color: "rgba(232, 141, 174, 0.24)" },
  { text: "CINTA", x: -40, y: 780, size: 340, rot: -6, color: "rgba(140, 111, 232, 0.24)" },
  { text: "PEDULI", x: 570, y: 1210, size: 320, rot: 5, color: "rgba(232, 141, 174, 0.24)" },
  { text: "LANGIT", x: 1160, y: 1000, size: 310, rot: -5, color: "rgba(140, 111, 232, 0.22)" },
  { text: "MENCURI", x: 1160, y: 1560, size: 310, rot: 4, color: "rgba(232, 141, 174, 0.24)" },
  { text: "RINDUKU", x: 570, y: 1920, size: 320, rot: -4, color: "rgba(140, 111, 232, 0.24)" },
  { text: "SEGALANYA", x: 570, y: 2540, size: 330, rot: 5, color: "rgba(255, 255, 255, 0.42)" },
];

const BG_AURAS = [
  { x: 0, y: 0, size: 780, bg: "radial-gradient(circle, rgba(228,219,255,0.62) 0%, transparent 70%)" },
  { x: 580, y: -110, size: 840, bg: "radial-gradient(circle, rgba(255,228,207,0.62) 0%, transparent 70%)" },
  { x: 1140, y: 170, size: 820, bg: "radial-gradient(circle, rgba(247,212,228,0.62) 0%, transparent 70%)" },
  { x: 550, y: 510, size: 860, bg: "radial-gradient(circle, rgba(228,219,255,0.65) 0%, transparent 70%)" },
  { x: -40, y: 780, size: 860, bg: "radial-gradient(circle, rgba(255,228,207,0.65) 0%, transparent 70%)" },
  { x: 570, y: 1210, size: 920, bg: "radial-gradient(circle, rgba(247,212,228,0.66) 0%, transparent 70%)" },
  { x: 1160, y: 1000, size: 880, bg: "radial-gradient(circle, rgba(228,219,255,0.66) 0%, transparent 70%)" },
  { x: 1160, y: 1560, size: 920, bg: "radial-gradient(circle, rgba(255,228,207,0.66) 0%, transparent 70%)" },
  { x: 570, y: 1920, size: 920, bg: "radial-gradient(circle, rgba(247,212,228,0.68) 0%, transparent 70%)" },
];

/**
 * LAYER 1 (DEPTH SANDWICH BG — 0.35x Parallax):
 * Giant monumental Syne ExtraBold outline typography + luminous iridescent pearl aura orbs
 * moving continuously behind all 3D hero stations.
 */
export const IridescentBgLayer: React.FC<{ frame: number }> = ({ frame }) => {
  const driftX = Math.sin(frame * 0.018) * 54;

  return (
    <>
      {BG_AURAS.map((a, idx) => (
        <div
          key={`aura_${idx}`}
          style={{
            position: "absolute",
            left: a.x,
            top: a.y,
            width: a.size,
            height: a.size,
            borderRadius: "50%",
            background: a.bg,
            transform: "translate3d(-50%, -50%, 0px)",
            pointerEvents: "none",
          }}
        />
      ))}

      {BG_WORDS.map((w, idx) => (
        <div
          key={`bgw_${idx}`}
          style={{
            position: "absolute",
            left: w.x + (idx % 2 === 0 ? driftX : -driftX),
            top: w.y,
            transform: `translate3d(-50%, -50%, 0px) rotateZ(${w.rot}deg)`,
            fontFamily: FONTS.syne,
            fontWeight: 800,
            fontSize: w.size,
            lineHeight: 0.88,
            letterSpacing: "-0.03em",
            whiteSpace: "nowrap",
            color: "transparent",
            WebkitTextStroke: `2.4px ${w.color}`,
            pointerEvents: "none",
          }}
        >
          {w.text}
        </div>
      ))}
    </>
  );
};

interface FgBokehSpec {
  x: number;
  y: number;
  size: number;
  kind: "orb" | "prism";
  rot: number;
  bg: string;
}

/**
 * LAYER 3 (DEPTH SANDWICH FG — 1.8x Parallax + real 5px optical DOF blur):
 * Luminous translucent bokeh spheres & diagonal iridescent glass light-leak prisms
 * gliding directly in front of the camera lens across ALL 10 stations!
 */
const FG_GLASS_PARTICLES: FgBokehSpec[] = [
  // Station 0 (0, 0)
  { x: -340, y: -380, size: 170, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(255,228,207,0.72) 0%, rgba(255,228,207,0.12) 60%, transparent 74%)" },
  { x: 380, y: 420, size: 220, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(247,212,228,0.68) 0%, rgba(228,219,255,0.18) 58%, transparent 74%)" },
  { x: 320, y: -340, size: 240, kind: "prism", rot: 26, bg: "linear-gradient(90deg, transparent, rgba(255,255,255,0.68), rgba(228,219,255,0.45), transparent)" },
  // Station 1 (1680, -320) -> FG * 1.8 = (3024, -576)
  { x: 2660, y: -960, size: 190, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(228,219,255,0.74) 0%, transparent 72%)" },
  { x: 3420, y: -140, size: 230, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(255,228,207,0.72) 0%, transparent 72%)" },
  { x: 2740, y: -120, size: 260, kind: "prism", rot: -22, bg: "linear-gradient(90deg, transparent, rgba(255,255,255,0.66), rgba(247,212,228,0.42), transparent)" },
  // Station 2 (3260, 480) -> FG * 1.8 = (5868, 864)
  { x: 5480, y: 460, size: 200, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(247,212,228,0.74) 0%, transparent 72%)" },
  { x: 6260, y: 1280, size: 240, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(228,219,255,0.72) 0%, transparent 72%)" },
  { x: 6210, y: 480, size: 250, kind: "prism", rot: 24, bg: "linear-gradient(90deg, transparent, rgba(255,255,255,0.68), rgba(255,228,207,0.44), transparent)" },
  // Station 3 (1580, 1460) -> FG * 1.8 = (2844, 2628)
  { x: 2460, y: 2240, size: 190, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(255,228,207,0.74) 0%, transparent 72%)" },
  { x: 3240, y: 3020, size: 230, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(247,212,228,0.72) 0%, transparent 72%)" },
  // Station 4 (-120, 2240) -> FG * 1.8 = (-216, 4032)
  { x: -580, y: 3640, size: 210, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(228,219,255,0.75) 0%, transparent 72%)" },
  { x: 180, y: 4440, size: 230, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(255,228,207,0.74) 0%, transparent 72%)" },
  { x: 160, y: 3680, size: 260, kind: "prism", rot: -20, bg: "linear-gradient(90deg, transparent, rgba(255,255,255,0.68), rgba(228,219,255,0.45), transparent)" },
  // Station 5 (1640, 3480) -> FG * 1.8 = (2952, 6264)
  { x: 2560, y: 5860, size: 220, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(247,212,228,0.76) 0%, transparent 72%)" },
  { x: 3360, y: 6680, size: 250, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(228,219,255,0.74) 0%, transparent 72%)" },
  { x: 3320, y: 5900, size: 270, kind: "prism", rot: 28, bg: "linear-gradient(90deg, transparent, rgba(255,255,255,0.72), rgba(255,228,207,0.48), transparent)" },
  // Station 6 (3320, 2860) -> FG * 1.8 = (5976, 5148)
  { x: 5580, y: 4760, size: 210, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(255,228,207,0.76) 0%, transparent 72%)" },
  { x: 6380, y: 5560, size: 240, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(247,212,228,0.74) 0%, transparent 72%)" },
  // Station 7 (3320, 4460) -> FG * 1.8 = (5976, 8028)
  { x: 5580, y: 7620, size: 220, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(228,219,255,0.76) 0%, transparent 72%)" },
  { x: 6380, y: 8440, size: 250, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(255,228,207,0.74) 0%, transparent 72%)" },
  { x: 5640, y: 8420, size: 260, kind: "prism", rot: -25, bg: "linear-gradient(90deg, transparent, rgba(255,255,255,0.72), rgba(247,212,228,0.46), transparent)" },
  // Station 8 (1640, 5480) -> FG * 1.8 = (2952, 9864)
  { x: 2560, y: 9460, size: 230, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(247,212,228,0.78) 0%, transparent 72%)" },
  { x: 3360, y: 10280, size: 240, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(228,219,255,0.76) 0%, transparent 72%)" },
  // Station 9 Velocity Drop (1640, 7280) -> FG * 1.8 = (2952, 13104)
  { x: 2520, y: 12660, size: 260, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(255,228,207,0.78) 0%, transparent 72%)" },
  { x: 3380, y: 13540, size: 280, kind: "orb", rot: 0, bg: "radial-gradient(circle, rgba(247,212,228,0.76) 0%, transparent 72%)" },
  { x: 3340, y: 12720, size: 290, kind: "prism", rot: 22, bg: "linear-gradient(90deg, transparent, rgba(255,255,255,0.78), rgba(228,219,255,0.52), transparent)" },
];

export const IridescentFgLayer: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <>
      {FG_GLASS_PARTICLES.map((p, idx) => {
        const bobY = Math.sin(frame * 0.045 + idx * 1.3) * 28;
        const bobX = Math.cos(frame * 0.035 + idx * 0.9) * 20;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: p.x + bobX,
              top: p.y + bobY,
              width: p.kind === "orb" ? p.size : p.size * 1.45,
              height: p.kind === "orb" ? p.size : 24,
              borderRadius: p.kind === "orb" ? "50%" : 12,
              background: p.bg,
              transform: `translate3d(-50%, -50%, 0px) rotateZ(${p.rot}deg)`,
              pointerEvents: "none",
            }}
          />
        );
      })}
    </>
  );
};
