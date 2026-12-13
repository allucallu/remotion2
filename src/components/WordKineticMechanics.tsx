import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { EASINGS, FONTS, PALETTE } from "../presets/mvConfig";

export type FontVariant = "display" | "punch" | "script" | "mono";

export interface WordToken {
  text: string;
  startFrame: number;
  endFrame?: number;
  fontSize?: number;
  color?: string;
  variant?: FontVariant;
  badgeBg?: string;
  badgeTextColor?: string;
  tiltDeg?: number;
}

function fontCss(variant: FontVariant = "display"): React.CSSProperties {
  switch (variant) {
    case "display":
      return {
        fontFamily: FONTS.display,
        fontWeight: 800,
        letterSpacing: "-0.02em",
        lineHeight: 1.0,
      };
    case "punch":
      return {
        fontFamily: FONTS.punch,
        fontWeight: 800,
        letterSpacing: "-0.025em",
        lineHeight: 0.96,
      };
    case "script":
      return {
        fontFamily: FONTS.script,
        fontWeight: 400,
        letterSpacing: "0.01em",
        lineHeight: 1.12,
      };
    case "mono":
      return {
        fontFamily: FONTS.mono,
        fontWeight: 500,
        letterSpacing: "0.1em",
        lineHeight: 1.05,
      };
  }
}

/**
 * MECHANIC 1 — Masked Baseline Slam-Up:
 * Each word launches up individually from behind an overflow:hidden baseline mask
 * using Easing.bezier(0.16, 1, 0.3, 1) + micro-overshoot bounce right on its beat frame.
 */
export const MaskedSlamWords: React.FC<{
  words: WordToken[];
  frame: number;
  gap?: number;
}> = ({ words, frame, gap = 16 }) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        justifyContent: "center",
        gap,
        whiteSpace: "nowrap",
      }}
    >
      {words.map((w, idx) => {
        const local = frame - w.startFrame;
        if (local < 0) return null;

        const size = w.fontSize ?? 78;
        const slam = interpolate(local, [0, 11], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });
        const overshoot = interpolate(local, [0, 7, 13], [0, -10, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.snapOut,
        });
        const y = interpolate(slam, [0, 1], [size * 1.25, 0]) + overshoot;
        const opacity = interpolate(local, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const hasBadge = Boolean(w.badgeBg);
        return (
          <div
            key={`${w.text}_${idx}`}
            style={{
              overflow: "hidden",
              padding: hasBadge ? "6px 6px" : "10px 4px 12px 4px",
              margin: hasBadge ? "-6px -6px" : "-10px -4px -12px -4px",
            }}
          >
            <span
              style={{
                display: "inline-block",
                whiteSpace: "nowrap",
                fontSize: size,
                color: w.badgeTextColor ?? w.color ?? PALETTE.indigoSlate,
                backgroundColor: w.badgeBg,
                padding: hasBadge ? "8px 26px" : undefined,
                borderRadius: hasBadge ? 999 : undefined,
                border: hasBadge ? `2.5px solid ${PALETTE.indigoSlate}` : undefined,
                boxShadow: hasBadge
                  ? `4px 5px 0px ${PALETTE.indigoSlate}`
                  : undefined,
                opacity,
                transform: `translate3d(0px, ${y.toFixed(1)}px, 0px)`,
                ...fontCss(w.variant),
              }}
            >
              {w.text}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * MECHANIC 2 — Beat-Snap Stagger Grid (ala Alight Motion):
 * Word 1 snaps top-left, Word 2 slams mid-right on next beat, Word 3 drops bottom
 * with +/-7 deg micro-rotation and Soft Coral or Buttercream sticker box/pill!
 */
export const BeatSnapGridWords: React.FC<{
  words: WordToken[];
  frame: number;
  width?: number;
}> = ({ words, frame, width = 720 }) => {
  const { fps } = useVideoConfig();
  const alignments: Array<"flex-start" | "flex-end" | "center"> = [
    "flex-start",
    "flex-end",
    "center",
    "flex-start",
  ];
  const defaultTilts = [-6, 6.5, -3.5, 5];

  return (
    <div
      style={{
        width,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {words.map((w, idx) => {
        const local = frame - w.startFrame;
        if (local < 0) return null;

        const snap = spring({
          frame: local,
          fps,
          config: { mass: 0.65, stiffness: 280, damping: 14 },
        });
        const align = alignments[idx % alignments.length];
        const tilt = w.tiltDeg ?? defaultTilts[idx % defaultTilts.length];
        const slideDir = align === "flex-start" ? -70 : align === "flex-end" ? 70 : 0;
        const x = interpolate(snap, [0, 1], [slideDir, 0]);
        const y = interpolate(snap, [0, 1], [30, 0]);
        const scale = interpolate(snap, [0, 1], [0.68, 1]);
        const opacity = interpolate(local, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const hasBadge = Boolean(w.badgeBg);
        return (
          <div
            key={`${w.text}_${idx}`}
            style={{
              display: "flex",
              justifyContent: align,
              paddingLeft: align === "flex-start" ? 18 : 0,
              paddingRight: align === "flex-end" ? 18 : 0,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                whiteSpace: "nowrap",
                fontSize: w.fontSize ?? 72,
                color: w.badgeTextColor ?? w.color ?? PALETTE.indigoSlate,
                backgroundColor: w.badgeBg,
                padding: hasBadge ? "8px 28px" : "2px 8px",
                borderRadius: hasBadge ? 20 : undefined,
                border: hasBadge ? `3px solid ${PALETTE.indigoSlate}` : undefined,
                boxShadow: hasBadge
                  ? `5px 6px 0px ${PALETTE.indigoSlate}`
                  : undefined,
                opacity,
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0px) scale(${scale.toFixed(4)}) rotate(${tilt}deg)`,
                ...fontCss(w.variant),
              }}
            >
              {w.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * MECHANIC 3 — 3D Flip-In per Word (rotateX(-85deg -> 0deg)):
 * Each word flips forward in 3D perspective one by one synced to kick-snare beats.
 */
export const FlipIn3DWords: React.FC<{
  words: WordToken[];
  frame: number;
  gap?: number;
}> = ({ words, frame, gap = 16 }) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap,
        whiteSpace: "nowrap",
        perspective: 820,
      }}
    >
      {words.map((w, idx) => {
        const local = frame - w.startFrame;
        if (local < 0) return null;

        const p = interpolate(local, [0, 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });
        const rotX = interpolate(p, [0, 1], [-85, 0]);
        const z = interpolate(p, [0, 1], [-45, 0]);
        const opacity = interpolate(local, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const hasBadge = Boolean(w.badgeBg);
        return (
          <span
            key={`${w.text}_${idx}`}
            style={{
              display: "inline-block",
              whiteSpace: "nowrap",
              fontSize: w.fontSize ?? 74,
              color: w.badgeTextColor ?? w.color ?? PALETTE.indigoSlate,
              backgroundColor: w.badgeBg,
              padding: hasBadge ? "8px 26px" : undefined,
              borderRadius: hasBadge ? 999 : undefined,
              border: hasBadge ? `2.5px solid ${PALETTE.indigoSlate}` : undefined,
              boxShadow: hasBadge
                ? `4px 5px 0px ${PALETTE.indigoSlate}`
                : undefined,
              opacity,
              transform: `rotateX(${rotX.toFixed(2)}deg) translate3d(0px, 0px, ${z.toFixed(1)}px)`,
              transformOrigin: "50% 80%",
              ...fontCss(w.variant),
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/**
 * MECHANIC 4 — Active-Word Pop & Recede:
 * While word N is actively sung, it scales up (1.0 -> 1.22) in vibrant accent color
 * with a crisp 3D neo-pop echo shadow; once the next word starts, previous words
 * smoothly recede (scale 0.92, opacity 0.56) so the eye tracks active rhythm!
 */
export const ActiveWordPopLine: React.FC<{
  words: WordToken[];
  frame: number;
  activeColor?: string;
  activeGlow?: string;
  gap?: number;
}> = ({
  words,
  frame,
  activeColor = PALETTE.skyCobalt,
  activeGlow = PALETTE.coralRose,
  gap = 20,
}) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap,
        whiteSpace: "nowrap",
      }}
    >
      {words.map((w, idx) => {
        const local = frame - w.startFrame;
        if (local < 0) return null;

        const nextStart =
          w.endFrame ?? (idx < words.length - 1 ? words[idx + 1].startFrame : 99999);
        const isPast = frame >= nextStart;
        const pastLocal = Math.max(0, frame - nextStart);

        const enterPop = interpolate(local, [0, 8], [0.74, 1.2], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });

        const activeScale = isPast
          ? interpolate(pastLocal, [0, 10], [1.2, 0.92], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.snapOut,
            })
          : enterPop;

        const opacity = isPast
          ? interpolate(pastLocal, [0, 10], [1, 0.56], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : interpolate(local, [0, 4], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

        const isActiveNow = !isPast;
        const color = isActiveNow
          ? w.color ?? activeColor
          : PALETTE.indigoSlate;

        return (
          <span
            key={`${w.text}_${idx}`}
            style={{
              display: "inline-block",
              whiteSpace: "nowrap",
              fontSize: w.fontSize ?? 72,
              color,
              textShadow: isActiveNow
                ? `4px 5px 0px ${activeGlow}, 0 0 22px rgba(255, 158, 181, 0.55)`
                : "none",
              opacity,
              transform: `scale(${activeScale.toFixed(4)})`,
              transformOrigin: "50% 55%",
              ...fontCss(w.variant),
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/**
 * MECHANIC 5 — Ribbon-Split Word Cascade (Act 2 Reff Pantun):
 * Words shoot in one-by-one inside slanted contrasting pastel/indigo ribbons
 * (-2.8 deg / +2.8 deg) with high-energy directional slam!
 */
export const RibbonWordCascade: React.FC<{
  rows: Array<{
    bg: string;
    textColor: string;
    rotateDeg: number;
    fromSide: "left" | "right";
    words: WordToken[];
  }>;
  frame: number;
}> = ({ rows, frame }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
      }}
    >
      {rows.map((row, rIdx) => {
        const firstStart = row.words[0]?.startFrame ?? 0;
        const rowLocal = frame - firstStart;
        if (rowLocal < -2) return null;

        const ribbonP = interpolate(rowLocal, [0, 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });
        const ribbonX = interpolate(
          ribbonP,
          [0, 1],
          [row.fromSide === "left" ? -180 : 180, 0]
        );
        const ribbonOp = interpolate(rowLocal, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <div
            key={rIdx}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              padding: "10px 34px",
              borderRadius: 16,
              backgroundColor: row.bg,
              border: `3px solid ${PALETTE.indigoSlate}`,
              boxShadow: `6px 7px 0px ${PALETTE.indigoSlate}`,
              opacity: ribbonOp,
              transform: `translate3d(${ribbonX.toFixed(1)}px, 0px, 0px) rotate(${row.rotateDeg}deg)`,
            }}
          >
            {row.words.map((w, wIdx) => {
              const wl = frame - w.startFrame;
              if (wl < 0) return null;

              const wp = interpolate(wl, [0, 9], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASINGS.punchIn,
              });
              const wx = interpolate(
                wp,
                [0, 1],
                [row.fromSide === "left" ? -50 : 50, 0]
              );
              const wScale = interpolate(wl, [0, 5, 11], [0.76, 1.12, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

              return (
                <span
                  key={`${w.text}_${wIdx}`}
                  style={{
                    display: "inline-block",
                    whiteSpace: "nowrap",
                    fontSize: w.fontSize ?? 64,
                    color: w.color ?? row.textColor,
                    transform: `translate3d(${wx.toFixed(1)}px, 0px, 0px) scale(${wScale.toFixed(4)})`,
                    ...fontCss(w.variant ?? "punch"),
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Fast Opposing Syne Kinetic Marquee with subtle horizontal directional blur.
 */
export const SyneKineticMarquee: React.FC<{
  text: string;
  frame: number;
  bg?: string;
  textColor?: string;
  rotateDeg?: number;
  reverse?: boolean;
}> = ({
  text,
  frame,
  bg = PALETTE.indigoSlate,
  textColor = PALETTE.buttercream,
  rotateDeg = -2.2,
  reverse = false,
}) => {
  const span = 1220;
  const raw = (frame * 26) % span;
  const x = reverse ? raw - span : -raw;

  return (
    <div
      style={{
        width: 2300,
        overflow: "hidden",
        backgroundColor: bg,
        borderTop: `3px solid ${PALETTE.indigoSlate}`,
        borderBottom: `3px solid ${PALETTE.indigoSlate}`,
        padding: "10px 0",
        transform: `rotate(${rotateDeg}deg)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 44,
          whiteSpace: "nowrap",
          transform: `translate3d(${x.toFixed(1)}px, 0px, 0px)`,
          fontFamily: FONTS.punch,
          fontWeight: 800,
          fontSize: 44,
          letterSpacing: "0.02em",
          color: textColor,
          filter: "drop-shadow(6px 0px 0px rgba(255, 158, 181, 0.25))",
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <React.Fragment key={i}>
            <span>{text}</span>
            <span style={{ color: PALETTE.coralRose }}>✦</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
