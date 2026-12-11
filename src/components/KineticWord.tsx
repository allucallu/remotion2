import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { EASINGS, FONTS, PALETTE } from "../presets/mvConfig";

export interface KineticTokenProps {
  text: string;
  frame: number;
  startFrame: number;
  fontSize: number;
  color: string;
  variant?: "display" | "script" | "outline";
  strokeColor?: string;
  slideY?: number;
  rotateFrom?: number;
  activeBoost?: number;
  letterSpacing?: string;
}

/**
 * Single kinetic word token with strict whiteSpace: 'nowrap' so words never break mid-letter.
 * Uses punch-in cubic-bezier (never linear) with subtle anticipation overshoot.
 */
export const KineticToken: React.FC<KineticTokenProps> = ({
  text,
  frame,
  startFrame,
  fontSize,
  color,
  variant = "display",
  strokeColor,
  slideY = 58,
  rotateFrom = -5,
  activeBoost = 0,
  letterSpacing,
}) => {
  const local = frame - startFrame;
  if (local < -3) return null;

  // 3-frame anticipation pre-squish -> crisp expo-out punch-in
  const opacity = interpolate(local, [-1, 2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const enterProgress = interpolate(local, [0, 13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const overshoot = interpolate(local, [-2, 0, 5, 14], [0.84, 0.92, 1.07, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snapOut,
  });

  const y = interpolate(enterProgress, [0, 1], [slideY, 0]);
  const rot = interpolate(enterProgress, [0, 1], [rotateFrom, 0]);
  const scale = overshoot + activeBoost * 0.045;

  const isScript = variant === "script";
  const isOutline = variant === "outline";

  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "nowrap",
        fontFamily: isScript ? FONTS.script : FONTS.display,
        fontSize,
        fontWeight: isScript ? 700 : 400,
        lineHeight: isScript ? 0.92 : 0.94,
        letterSpacing:
          letterSpacing ?? (isScript ? "0.01em" : "0.015em"),
        color: isOutline ? "transparent" : color,
        WebkitTextStroke: isOutline
          ? `3px ${strokeColor ?? color}`
          : undefined,
        opacity,
        transform: `translate3d(0px, ${y.toFixed(2)}px, 0px) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        transformOrigin: "50% 65%",
        willChange: "transform, opacity",
      }}
    >
      {text}
    </span>
  );
};

export interface SpringPillProps {
  text: string;
  frame: number;
  startFrame: number;
  bgColor: string;
  textColor: string;
  borderColor: string;
  fontSize?: number;
  rotateDeg?: number;
}

/**
 * Bouncy spring pill capsule (mass 0.78, stiffness 235, damping 13) with tactile print offset shadow.
 */
export const SpringPill: React.FC<SpringPillProps> = ({
  text,
  frame,
  startFrame,
  bgColor,
  textColor,
  borderColor,
  fontSize = 66,
  rotateDeg = -3,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: {
      mass: 0.78,
      stiffness: 235,
      damping: 13,
    },
  });

  const scale = interpolate(pop, [0, 1], [0.25, 1]);
  const rot = interpolate(pop, [0, 1], [rotateDeg * 3.2, rotateDeg]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap",
        padding: "14px 40px",
        borderRadius: 999,
        backgroundColor: bgColor,
        color: textColor,
        border: `4px solid ${borderColor}`,
        boxShadow: `8px 8px 0px ${borderColor}`,
        fontFamily: FONTS.display,
        fontSize,
        lineHeight: 1,
        letterSpacing: "0.04em",
        transform: `scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        transformOrigin: "50% 50%",
      }}
    >
      {text}
    </div>
  );
};

export interface InkPathProps {
  d: string;
  frame: number;
  startFrame: number;
  durationFrames: number;
  stroke: string;
  strokeWidth?: number;
  width: number;
  height: number;
  style?: React.CSSProperties;
}

/**
 * Deterministic SVG path evolution (@remotion/paths evolvePath) for red editorial
 * marker circles, underlines, strikethroughs, and sweeping visual guide lines.
 */
export const InkPath: React.FC<InkPathProps> = ({
  d,
  frame,
  startFrame,
  durationFrames,
  stroke,
  strokeWidth = 9,
  width,
  height,
  style,
}) => {
  const progress = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.snapOut,
    }
  );

  if (progress <= 0.001) return null;

  const evolved = evolvePath(progress, d);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      style={{
        overflow: "visible",
        pointerEvents: "none",
        ...style,
      }}
    >
      <path
        d={d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={evolved.strokeDasharray}
        strokeDashoffset={evolved.strokeDashoffset}
      />
    </svg>
  );
};

export interface PerspectiveFloorEchoProps {
  text: string;
  frame: number;
  startFrame: number;
  fontSize: number;
  color: string;
  opacity?: number;
}

/**
 * 3D Perspective Floor Echo duplicating a punchline word into tilted ground plane.
 */
export const PerspectiveFloorEcho: React.FC<PerspectiveFloorEchoProps> = ({
  text,
  frame,
  startFrame,
  fontSize,
  color,
  opacity = 0.24,
}) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const reveal = interpolate(local, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const driftY = interpolate(local, [0, 70], [0, 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.glide,
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `perspective(520px) rotateX(62deg) translate3d(0px, ${(-14 + driftY).toFixed(1)}px, 0px)`,
        transformOrigin: "50% 0%",
        opacity: reveal * opacity,
        pointerEvents: "none",
      }}
    >
      {[0, 1, 2].map((idx) => (
        <span
          key={idx}
          style={{
            display: "block",
            whiteSpace: "nowrap",
            fontFamily: FONTS.display,
            fontSize,
            lineHeight: 0.82,
            color: idx === 0 ? color : "transparent",
            WebkitTextStroke: idx > 0 ? `2.5px ${color}` : undefined,
            opacity: 1 - idx * 0.28,
          }}
        >
          {text}
        </span>
      ))}
    </div>
  );
};

export interface ComicBurstProps {
  frame: number;
  triggerFrame: number;
  color?: string;
  size?: number;
  rays?: number;
}

/**
 * Radial comic/editorial impact burst lines triggered on kicks & snares.
 */
export const ComicBurst: React.FC<ComicBurstProps> = ({
  frame,
  triggerFrame,
  color = PALETTE.vermilion,
  size = 640,
  rays = 16,
}) => {
  const local = frame - triggerFrame;
  if (local < 0 || local > 26) return null;

  const progress = interpolate(local, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });
  const fadeOut = interpolate(local, [10, 26], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.glide,
  });

  const cx = size / 2;
  const cy = size / 2;
  const rInner = interpolate(progress, [0, 1], [size * 0.16, size * 0.36]);
  const rOuter = interpolate(progress, [0, 1], [size * 0.26, size * 0.5]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        position: "absolute",
        pointerEvents: "none",
        opacity: fadeOut * 0.85,
      }}
    >
      {Array.from({ length: rays }).map((_, idx) => {
        const angle = (idx / rays) * Math.PI * 2 + 0.12;
        const longRay = idx % 2 === 0;
        const inner = rInner * (longRay ? 0.92 : 1.06);
        const outer = rOuter * (longRay ? 1.0 : 0.84);
        const x1 = cx + Math.cos(angle) * inner;
        const y1 = cy + Math.sin(angle) * inner;
        const x2 = cx + Math.cos(angle) * outer;
        const y2 = cy + Math.sin(angle) * outer;
        return (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth={longRay ? 5.5 : 3}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};
