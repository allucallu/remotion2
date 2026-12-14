import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { EASINGS, FONTS, PALETTE } from "../presets/mvConfig";
import { getKickPulse } from "../rig/beatHelpers";

/**
 * Bright-Soft Porcelain & Silk Rose Ambient Stage Floor (NEVER Dark Mode):
 * Transitions seamlessly across Soft Porcelain (#F7F4F1), Warm Silk Sand (#EAE0D5),
 * Soft Dusty Rose (#ECC3CC), and Muted Periwinkle Mist (#D6DFF2) with soft editorial warmth.
 */
export const EditorialStageFloor: React.FC<{ frame: number }> = ({ frame }) => {
  const kick = getKickPulse(frame);

  // Determine soft architectural color-block tint per musical phrase (always bright & warm)
  const isAct3 = frame >= 1916;
  const sandWash =
    (frame >= 360 && frame < 588) || (frame >= 1236 && frame < 1446) ? 1 : 0;
  const periwinkleWash =
    (frame >= 588 && frame < 786) || (frame >= 1446 && frame < 1662) ? 1 : 0;
  const roseWash =
    (frame >= 786 && frame < 1020) || (frame >= 1916 && frame < 2112) ? 1 : 0;

  const chorusBlend = interpolate(frame, [1910, 1924], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });

  const baseBg = isAct3
    ? PALETTE.porcelain
    : sandWash
      ? PALETTE.silkSand
      : periwinkleWash
        ? "#EEF2FA"
        : roseWash
          ? "#F8ECEF"
          : PALETTE.porcelain;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: baseBg,
      }}
    >
      {/* Soft Silk Ambient Radial Glows (Porcelain / Dusty Rose / Periwinkle Mist) */}
      <AbsoluteFill
        style={{
          background: isAct3
            ? `radial-gradient(ellipse 92% 72% at 22% 20%, rgba(236, 195, 204, ${(0.58 + kick.energy * 0.16).toFixed(3)}) 0%, transparent 64%),
               radial-gradient(ellipse 88% 74% at 80% 78%, rgba(214, 223, 242, ${(0.62 + kick.energy * 0.15).toFixed(3)}) 0%, transparent 66%),
               radial-gradient(circle at 50% 48%, ${PALETTE.porcelainPure} 0%, ${PALETTE.porcelain} 78%)`
            : `radial-gradient(ellipse 84% 64% at 24% 24%, rgba(236, 195, 204, ${(0.32 + kick.energy * 0.08).toFixed(3)}) 0%, transparent 64%),
               radial-gradient(ellipse 82% 66% at 82% 76%, rgba(214, 223, 242, ${(0.34 + kick.energy * 0.08).toFixed(3)}) 0%, transparent 64%),
               radial-gradient(ellipse 72% 52% at 50% 50%, rgba(234, 224, 213, 0.35) 0%, transparent 74%)`,
          opacity: isAct3 ? Number((0.4 + chorusBlend * 0.6).toFixed(3)) : 1,
        }}
      />
    </AbsoluteFill>
  );
};

interface BgEchoWord {
  text: string;
  x: number;
  y: number;
  size: number;
  rot: number;
}

const BG_ECHOES: BgEchoWord[] = [
  { text: "WAJAHMU", x: 320, y: -120, size: 320, rot: -4 },
  { text: "LIPSTIK", x: 960, y: 180, size: 310, rot: 4 },
  { text: "LEMBUT", x: 460, y: 460, size: 300, rot: -3 },
  { text: "CINTA", x: -80, y: 690, size: 340, rot: 3 },
  { text: "PEDULI", x: 520, y: 1020, size: 320, rot: -4 },
  { text: "LANGIT", x: 1020, y: 860, size: 310, rot: 4 },
  { text: "MENCURI", x: 1020, y: 1380, size: 310, rot: -3 },
  { text: "RINDUKU", x: 480, y: 1680, size: 320, rot: 3 },
  { text: "CANTIK", x: 490, y: 2140, size: 360, rot: -3 },
  { text: "SEGALANYA", x: 1010, y: 2310, size: 330, rot: 3 },
];

/**
 * BG World Layer (0.35x parallax):
 * Subtle monumental architectural outline echoes + soft Silk Sand / Dusty Rose architectural
 * planes anchored in World Space (NO HUD, NO stars, NO circles/dots).
 */
export const EditorialBgLayer: React.FC<{ frame: number }> = ({ frame }) => {
  const isChorus = frame >= 1916;
  const strokeColor = isChorus
    ? "rgba(51, 40, 46, 0.085)"
    : "rgba(51, 40, 46, 0.06)";

  return (
    <>
      {BG_ECHOES.map((w, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            left: w.x,
            top: w.y,
            transform: `translate3d(-50%, -50%, 0px) rotateZ(${w.rot}deg)`,
            fontFamily: FONTS.architect,
            fontWeight: 900,
            fontSize: w.size,
            lineHeight: 0.86,
            letterSpacing: "-0.03em",
            whiteSpace: "nowrap",
            color: "transparent",
            WebkitTextStroke: `1.6px ${strokeColor}`,
            pointerEvents: "none",
          }}
        >
          {w.text}
        </div>
      ))}
    </>
  );
};

interface FgPlaneSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  color: string;
}

const FG_SILK_SLITS: FgPlaneSpec[] = [
  { x: -420, y: -220, w: 6, h: 170, rot: 14, color: "rgba(201, 124, 142, 0.28)" },
  { x: 2560, y: -420, w: 180, h: 5, rot: -11, color: "rgba(126, 147, 196, 0.26)" },
  { x: 4720, y: 740, w: 6, h: 190, rot: 16, color: "rgba(201, 124, 142, 0.28)" },
  { x: 2440, y: 2120, w: 170, h: 5, rot: -14, color: "rgba(51, 40, 46, 0.14)" },
  { x: -240, y: 3180, w: 6, h: 185, rot: 12, color: "rgba(126, 147, 196, 0.28)" },
  { x: 2580, y: 5040, w: 180, h: 5, rot: -13, color: "rgba(201, 124, 142, 0.30)" },
  { x: 5160, y: 4220, w: 6, h: 190, rot: 15, color: "rgba(126, 147, 196, 0.30)" },
  { x: 5200, y: 6840, w: 180, h: 5, rot: -12, color: "rgba(201, 124, 142, 0.30)" },
  { x: 2480, y: 8280, w: 6, h: 180, rot: 14, color: "rgba(126, 147, 196, 0.28)" },
  { x: 2520, y: 10840, w: 190, h: 6, rot: -11, color: "rgba(201, 124, 142, 0.32)" },
  { x: 5140, y: 11620, w: 6, h: 195, rot: 15, color: "rgba(51, 40, 46, 0.18)" },
];

/**
 * FG Parallax World Layer (1.8x parallax + DOF blur):
 * Ultra-minimal architectural silk light slits (ZERO stars, ZERO hearts, ZERO pills).
 */
export const EditorialFgLayer: React.FC = () => {
  return (
    <>
      {FG_SILK_SLITS.map((slit, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            left: slit.x,
            top: slit.y,
            width: slit.w,
            height: slit.h,
            backgroundColor: slit.color,
            transform: `translate3d(-50%, -50%, 0px) rotateZ(${slit.rot}deg)`,
            pointerEvents: "none",
          }}
        />
      ))}
    </>
  );
};
