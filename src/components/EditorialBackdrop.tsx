import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { noise2D } from "@remotion/noise";
import {
  ACT_FRAMES,
  BEATMAP,
  EASINGS,
  FONTS,
  PALETTE,
  SAFE_ZONE,
  ThemeMode,
  VIDEO_CONFIG,
} from "../presets/mvConfig";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";

interface BackdropProps {
  frame: number;
  theme: {
    mode: ThemeMode;
    bg: string;
    fg: string;
    accent: string;
  };
}

function getBgEchoPhrase(frame: number): [string, string] {
  if (frame < ACT_FRAMES.drop1) return ["SOMEBODY", "TO YOU"];
  if (frame < ACT_FRAMES.act2Start) return ["WANNA BE", "SOMEBODY"];
  if (frame < ACT_FRAMES.act3Start) return ["ALL I EVER", "WANNA BE"];
  if (frame < ACT_FRAMES.act4Start) return ["BILLIONAIRE", "DON'T CARE"];
  if (frame < ACT_FRAMES.act5Start) return ["SOMEBODY", "TO YOU"];
  return ["YEAH YOU", "SIDE A"];
}

/**
 * Layer BG (Z: -420px):
 * Full-bleed paper-zine dot-grid, registration rules, and giant slow-parallax
 * Fill-vs-Stroke Echo outline typography. Designed to be wrapped in MotionTile.
 */
export const EditorialBgLayer: React.FC<BackdropProps> = ({ frame, theme }) => {
  const kick = getKickPulse(frame);
  const [topEcho, bottomEcho] = getBgEchoPhrase(frame);
  const t = frame / VIDEO_CONFIG.fps;

  const scrollX1 = ((frame * 2.2) % 900) - 450;
  const scrollX2 = -((frame * 2.6) % 900) + 450;
  const gridShiftY = (frame * 0.9) % 48;

  const gridDotColor =
    theme.mode === "ivory"
      ? "rgba(24, 24, 30, 0.11)"
      : theme.mode === "ink"
      ? "rgba(244, 239, 230, 0.11)"
      : "rgba(244, 239, 230, 0.16)";

  const strokeEchoColor =
    theme.mode === "ivory"
      ? "rgba(24, 24, 30, 0.11)"
      : theme.mode === "ink"
      ? "rgba(244, 239, 230, 0.1)"
      : "rgba(24, 24, 30, 0.22)";

  const accentRuleOpacity = 0.22 + kick.energy * 0.35;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        overflow: "hidden",
      }}
    >
      {/* Subtle Paper-Zine Architectural Dot Matrix */}
      <div
        style={{
          position: "absolute",
          inset: -96,
          backgroundImage: `radial-gradient(${gridDotColor} 2px, transparent 2px)`,
          backgroundSize: "48px 48px",
          transform: `translate3d(0px, ${gridShiftY.toFixed(1)}px, 0px)`,
        }}
      />

      {/* Editorial Column Margin Hairlines */}
      <div
        style={{
          position: "absolute",
          top: -120,
          bottom: -120,
          left: 112,
          width: 2,
          backgroundColor: theme.accent,
          opacity: accentRuleOpacity,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -120,
          bottom: -120,
          right: 174,
          width: 2,
          backgroundColor: theme.accent,
          opacity: accentRuleOpacity,
        }}
      />

      {/* Giant BG Stroke Echo Typography (Upper Band) */}
      <div
        style={{
          position: "absolute",
          top: 240,
          left: -400,
          right: -400,
          display: "flex",
          gap: 64,
          transform: `translate3d(${scrollX1.toFixed(1)}px, ${(Math.sin(t * 0.8) * 14).toFixed(1)}px, 0px) rotate(-4deg)`,
          whiteSpace: "nowrap",
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{
              fontFamily: FONTS.display,
              fontSize: 270,
              lineHeight: 0.9,
              color: "transparent",
              WebkitTextStroke: `3px ${strokeEchoColor}`,
              letterSpacing: "0.02em",
            }}
          >
            {topEcho}
          </span>
        ))}
      </div>

      {/* Giant BG Stroke Echo Typography (Lower Band) */}
      <div
        style={{
          position: "absolute",
          bottom: 290,
          left: -400,
          right: -400,
          display: "flex",
          gap: 64,
          transform: `translate3d(${scrollX2.toFixed(1)}px, ${(Math.cos(t * 0.75) * 14).toFixed(1)}px, 0px) rotate(-4deg)`,
          whiteSpace: "nowrap",
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{
              fontFamily: FONTS.display,
              fontSize: 270,
              lineHeight: 0.9,
              color: "transparent",
              WebkitTextStroke: `3px ${strokeEchoColor}`,
              letterSpacing: "0.02em",
            }}
          >
            {bottomEcho}
          </span>
        ))}
      </div>

      {/* Large Soft Geometric Print Circle responding to Kick */}
      <div
        style={{
          position: "absolute",
          left: SAFE_ZONE.centerX - 310,
          top: SAFE_ZONE.centerY - 310,
          width: 620,
          height: 620,
          borderRadius: "50%",
          border: `3px dashed ${
            theme.mode === "vermilion"
              ? "rgba(244, 239, 230, 0.28)"
              : `${theme.accent}33`
          }`,
          transform: `scale(${(0.95 + kick.energy * 0.14).toFixed(3)}) rotate(${(frame * 0.18).toFixed(1)}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};

interface FgLayerProps {
  frame: number;
  theme: {
    mode: ThemeMode;
    bg: string;
    fg: string;
    accent: string;
  };
}

const FLOATING_MARKS = [
  { id: "m1", x: 130, y: 310, size: 22, kind: "cross" as const },
  { id: "m2", x: 865, y: 350, size: 18, kind: "dot" as const },
  { id: "m3", x: 145, y: 1390, size: 20, kind: "dot" as const },
  { id: "m4", x: 855, y: 1340, size: 24, kind: "cross" as const },
  { id: "m5", x: 170, y: 760, size: 14, kind: "diamond" as const },
  { id: "m6", x: 840, y: 980, size: 16, kind: "diamond" as const },
];

/**
 * Layer FG (Z: +160px):
 * Subtle DOF-softened floating zine registration marks (+, ink dots, diamonds)
 * moving faster in foreground parallax for rich physical depth.
 */
export const EditorialFgLayer: React.FC<FgLayerProps> = ({ frame, theme }) => {
  const snare = getSnarePulse(frame);
  const t = frame / VIDEO_CONFIG.fps;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {FLOATING_MARKS.map((mark, idx) => {
        const dx = noise2D(`fgx-${mark.id}`, t * 0.55, idx * 1.3) * 28;
        const dy = noise2D(`fgy-${mark.id}`, idx * 0.9, t * 0.48) * 32;
        const rot = frame * (idx % 2 === 0 ? 0.6 : -0.6) + snare.energy * 18;
        const color = idx % 2 === 0 ? theme.accent : theme.fg;

        return (
          <div
            key={mark.id}
            style={{
              position: "absolute",
              left: mark.x,
              top: mark.y,
              transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px) rotate(${rot.toFixed(1)}deg)`,
              filter: "blur(1.4px)",
              opacity: 0.48 + snare.energy * 0.3,
            }}
          >
            {mark.kind === "cross" && (
              <svg width={mark.size} height={mark.size} viewBox="0 0 24 24">
                <path
                  d="M12 2V22M2 12H22"
                  stroke={color}
                  strokeWidth="3.2"
                  strokeLinecap="square"
                />
              </svg>
            )}
            {mark.kind === "dot" && (
              <div
                style={{
                  width: mark.size * 0.75,
                  height: mark.size * 0.75,
                  borderRadius: "50%",
                  backgroundColor: color,
                }}
              />
            )}
            {mark.kind === "diamond" && (
              <div
                style={{
                  width: mark.size,
                  height: mark.size,
                  border: `2.5px solid ${color}`,
                  transform: "rotate(45deg)",
                }}
              />
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Editorial HUD Chrome pinned strictly inside the 9:16 safe zone top/bottom borders.
 * Supplies continuous tactile print metadata (issue stamp, beat pulse bar, timecode).
 */
export const EditorialSafeChrome: React.FC<FgLayerProps> = ({ frame, theme }) => {
  const kick = getKickPulse(frame);
  const sec = frame / VIDEO_CONFIG.fps;
  const secStr = sec.toFixed(2).padStart(5, "0");
  const progress = interpolate(frame, [0, VIDEO_CONFIG.durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const actTag =
    frame < ACT_FRAMES.drop1
      ? "00 // PRE-DROP"
      : frame < ACT_FRAMES.act2Start
      ? "01 // CHORUS DROP"
      : frame < ACT_FRAMES.act3Start
      ? "02 // KINETIC REPRISE"
      : frame < ACT_FRAMES.act4Start
      ? "03 // BILLIONAIRE FLIP"
      : frame < ACT_FRAMES.act5Start
      ? "04 // PEAK ANTHEM"
      : "05 // OUTRO ECHO";

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* Top Safe-Zone Editorial Masthead Strip (y = 216px, safely below 10% = 192px) */}
      <div
        style={{
          position: "absolute",
          left: SAFE_ZONE.left,
          width: SAFE_ZONE.width,
          top: 216,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: FONTS.mono,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: "0.18em",
          color: theme.fg,
          opacity: 0.85,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              display: "inline-block",
              width: 11,
              height: 11,
              borderRadius: "50%",
              backgroundColor: theme.accent,
              transform: `scale(${(0.85 + kick.energy * 0.55).toFixed(3)})`,
            }}
          />
          <span style={{ whiteSpace: "nowrap" }}>{actTag}</span>
        </div>
        <span style={{ whiteSpace: "nowrap" }}>
          {`${Math.round(BEATMAP.meta.bpm)} BPM // ${secStr}S`}
        </span>
      </div>

      {/* Bottom Safe-Zone Tactile Progress Rail (y = 1510px, safely above 18% bottom = 1574px) */}
      <div
        style={{
          position: "absolute",
          left: SAFE_ZONE.left,
          width: SAFE_ZONE.width,
          top: 1510,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: FONTS.mono,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: theme.fg,
            opacity: 0.8,
          }}
        >
          <span style={{ whiteSpace: "nowrap" }}>SOMEBODY TO YOU</span>
          <span style={{ whiteSpace: "nowrap" }}>SIDE A // ZINE 60FPS</span>
        </div>
        <div
          style={{
            width: "100%",
            height: 5,
            backgroundColor:
              theme.mode === "ivory"
                ? `${PALETTE.ink}24`
                : `${PALETTE.ivory}2E`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${(progress * 100).toFixed(2)}%`,
              height: "100%",
              backgroundColor: theme.accent,
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Kinetic directional swipe ribbons bridging the exact midpoint frames of
 * horizontal whip-pan (f531..f545) and vertical whip-pan (f1192..f1205)
 * so high-speed transition frames stay visually rich with editorial momentum.
 */
export const TransitionStreakOverlay: React.FC<{ frame: number }> = ({
  frame,
}) => {
  const inHorizWhip = frame >= 531 && frame <= 545;
  const inVertWhip = frame >= 1192 && frame <= 1205;

  if (!inHorizWhip && !inVertWhip) return null;

  if (inHorizWhip) {
    const p = interpolate(frame, [531, 545], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.whip,
    });
    const sweepX = interpolate(p, [0, 1], [1150, -1350]);
    const fade = interpolate(frame, [531, 534, 542, 545], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });

    return (
      <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
        {[
          { top: 470, h: 110, color: PALETTE.vermilion, lag: 0, label: "REPRISE >>>" },
          { top: 760, h: 170, color: PALETTE.ink, lag: 140, label: "ALL I WANNA BE >>>" },
          { top: 1110, h: 92, color: PALETTE.vermilion, lag: -90, label: "02 // WHIP" },
        ].map((band, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: band.top,
              left: 0,
              width: 1450,
              height: band.h,
              backgroundColor: band.color,
              display: "flex",
              alignItems: "center",
              paddingLeft: 90,
              transform: `translate3d(${(sweepX + band.lag).toFixed(1)}px, 0px, 0px) skewX(-14deg)`,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.display,
                fontSize: Math.round(band.h * 0.62),
                color: PALETTE.ivory,
                letterSpacing: "0.06em",
                whiteSpace: "nowrap",
              }}
            >
              {band.label}
            </span>
          </div>
        ))}
      </AbsoluteFill>
    );
  }

  // Vertical Whip-Pan Streaks (Act 3 Dark Ink -> Act 4 Ivory Anthem)
  const p = interpolate(frame, [1192, 1205], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });
  const sweepY = interpolate(p, [0, 1], [1980, -2100]);
  const fade = interpolate(frame, [1192, 1195, 1202, 1205], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.glide,
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      {[
        { left: 120, w: 190, color: PALETTE.vermilion, lag: 0 },
        { left: 410, w: 260, color: PALETTE.ivory, lag: 160 },
        { left: 740, w: 170, color: PALETTE.vermilion, lag: -110 },
      ].map((col, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            left: col.left,
            top: 0,
            width: col.w,
            height: 1500,
            backgroundColor: col.color,
            transform: `translate3d(0px, ${(sweepY + col.lag).toFixed(1)}px, 0px)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
