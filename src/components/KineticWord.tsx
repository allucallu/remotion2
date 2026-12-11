import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { EASINGS, FONTS, PALETTE } from "../presets/mvConfig";
import { SampledCamera } from "../rig/CameraRig";
import { WorldStation } from "../presets/worldMap";

export interface StationAnchorProps {
  station: WorldStation;
  cam: SampledCamera;
  children: React.ReactNode;
}

/**
 * Anchors a lyric station physically in World Space at (station.x, station.y).
 * Automatically culls stations more than 2800px away from the camera so Chromium
 * renders the 5800x8600 canvas at blazing speed while preserving seamless whip-pans.
 */
export const StationAnchor: React.FC<StationAnchorProps> = ({
  station,
  cam,
  children,
}) => {
  if (
    Math.abs(station.x - cam.x) > 2800 ||
    Math.abs(station.y - cam.y) > 3000
  ) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: station.x,
        top: station.y,
        transform: `translate(-50%, -50%) rotate(${station.angleDeg}deg)`,
        transformOrigin: "50% 50%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {children}
    </div>
  );
};

export interface KineticTokenProps {
  text: string;
  frame: number;
  startFrame: number;
  fontSize: number;
  color: string;
  variant?: "display" | "script" | "outline" | "halftone";
  strokeColor?: string;
  slideY?: number;
  slideX?: number;
  rotateFrom?: number;
  activeBoost?: number;
  letterSpacing?: string;
}

/**
 * Single kinetic word token with strict whiteSpace: 'nowrap' so words never break mid-letter.
 * Supports Expo-Out punch-in, anticipation squish, Fill-vs-Stroke outline, and Halftone Track Matte text!
 */
export const KineticToken: React.FC<KineticTokenProps> = ({
  text,
  frame,
  startFrame,
  fontSize,
  color,
  variant = "display",
  strokeColor,
  slideY = 74,
  slideX = 0,
  rotateFrom = -7,
  activeBoost = 0,
  letterSpacing,
}) => {
  const local = frame - startFrame;
  if (local < -3) return null;

  const opacity = interpolate(local, [-2, 2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const enterProgress = interpolate(local, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const overshoot = interpolate(local, [-2, 0, 4, 13], [0.82, 0.92, 1.09, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snapOut,
  });

  const x = interpolate(enterProgress, [0, 1], [slideX, 0]);
  const y = interpolate(enterProgress, [0, 1], [slideY, 0]);
  const rot = interpolate(enterProgress, [0, 1], [rotateFrom, 0]);
  const scale = overshoot + activeBoost * 0.055;

  const isScript = variant === "script";
  const isOutline = variant === "outline";
  const isHalftone = variant === "halftone";

  const halftoneStyle: React.CSSProperties = isHalftone
    ? {
        backgroundImage: `repeating-radial-gradient(circle at 0 0, ${color} 0px, ${color} 4px, ${PALETTE.vermilion} 4px, ${PALETTE.vermilion} 8px)`,
        backgroundSize: "12px 12px",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextStroke: `2.5px ${color}`,
      }
    : {
        color: isOutline ? "transparent" : color,
        WebkitTextStroke: isOutline ? `4px ${strokeColor ?? color}` : undefined,
      };

  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "nowrap",
        fontFamily: isScript ? FONTS.script : FONTS.display,
        fontSize,
        fontWeight: isScript ? 700 : 400,
        lineHeight: isScript ? 0.88 : 0.9,
        letterSpacing: letterSpacing ?? (isScript ? "0.01em" : "0.015em"),
        opacity,
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0px) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        transformOrigin: "50% 62%",
        willChange: "transform, opacity",
        ...halftoneStyle,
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
 * Bouncy spring pill capsule (mass 0.8, stiffness 230, damping 13) with tactile print shadow.
 */
export const SpringPill: React.FC<SpringPillProps> = ({
  text,
  frame,
  startFrame,
  bgColor,
  textColor,
  borderColor,
  fontSize = 116,
  rotateDeg = -5,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.8, stiffness: 230, damping: 13 },
  });

  const scale = interpolate(pop, [0, 1], [0.22, 1]);
  const rot = interpolate(pop, [0, 1], [rotateDeg * 3.4, rotateDeg]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap",
        padding: "16px 48px",
        borderRadius: 999,
        backgroundColor: bgColor,
        color: textColor,
        border: `5px solid ${borderColor}`,
        boxShadow: `11px 11px 0px ${borderColor}`,
        fontFamily: FONTS.display,
        fontSize,
        lineHeight: 0.95,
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

export const InkPath: React.FC<InkPathProps> = ({
  d,
  frame,
  startFrame,
  durationFrames,
  stroke,
  strokeWidth = 11,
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
      style={{ overflow: "visible", pointerEvents: "none", ...style }}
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
 * 3D Perspective Floor Echo (rotateX(58deg)) mirrored under punchline words.
 */
export const PerspectiveFloorEcho: React.FC<PerspectiveFloorEchoProps> = ({
  text,
  frame,
  startFrame,
  fontSize,
  color,
  opacity = 0.34,
}) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const reveal = interpolate(local, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const driftY = interpolate(local, [0, 75], [0, 22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `perspective(500px) rotateX(58deg) translate3d(0px, ${(-18 + driftY).toFixed(1)}px, 0px)`,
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
            lineHeight: 0.8,
            color: idx === 0 ? color : "transparent",
            WebkitTextStroke: idx > 0 ? `3px ${color}` : undefined,
            opacity: 1 - idx * 0.28,
          }}
        >
          {text}
        </span>
      ))}
    </div>
  );
};

export interface KineticMarqueeBandProps {
  text: string;
  separator?: string;
  frame: number;
  direction?: 1 | -1;
  speed?: number;
  bgColor: string;
  textColor: string;
  accentColor?: string;
  fontSize?: number;
  rotateDeg?: number;
  widthPx?: number;
}

/**
 * Oversized (180%-220% screen width) Kinetic Marquee Band streaking aggressively
 * left or right across World Space with built-in horizontal speed streak feel.
 */
export const KineticMarqueeBand: React.FC<KineticMarqueeBandProps> = ({
  text,
  separator = "★",
  frame,
  direction = -1,
  speed = 18,
  bgColor,
  textColor,
  accentColor = PALETTE.vermilion,
  fontSize = 96,
  rotateDeg = -3,
  widthPx = 2200,
}) => {
  const span = 1100;
  const raw = (frame * speed) % span;
  const offset = direction === -1 ? -raw : raw - span;

  return (
    <div
      style={{
        width: widthPx,
        overflow: "hidden",
        backgroundColor: bgColor,
        padding: "12px 0",
        transform: `rotate(${rotateDeg}deg)`,
        borderTop: `4px solid ${textColor}`,
        borderBottom: `4px solid ${textColor}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 54,
          whiteSpace: "nowrap",
          transform: `translate3d(${offset.toFixed(1)}px, 0px, 0px)`,
          fontFamily: FONTS.display,
          fontSize,
          lineHeight: 0.94,
          color: textColor,
          letterSpacing: "0.05em",
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <React.Fragment key={i}>
            <span>{text}</span>
            <span style={{ color: accentColor }}>{separator}</span>
          </React.Fragment>
        ))}
      </div>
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

export const ComicBurst: React.FC<ComicBurstProps> = ({
  frame,
  triggerFrame,
  color = PALETTE.vermilion,
  size = 760,
  rays = 18,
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
    easing: EASINGS.drift,
  });

  const cx = size / 2;
  const cy = size / 2;
  const rInner = interpolate(progress, [0, 1], [size * 0.16, size * 0.36]);
  const rOuter = interpolate(progress, [0, 1], [size * 0.28, size * 0.5]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
        opacity: fadeOut * 0.88,
      }}
    >
      {Array.from({ length: rays }).map((_, idx) => {
        const angle = (idx / rays) * Math.PI * 2 + 0.14;
        const longRay = idx % 2 === 0;
        const inner = rInner * (longRay ? 0.9 : 1.06);
        const outer = rOuter * (longRay ? 1.0 : 0.84);
        return (
          <line
            key={idx}
            x1={cx + Math.cos(angle) * inner}
            y1={cy + Math.sin(angle) * inner}
            x2={cx + Math.cos(angle) * outer}
            y2={cy + Math.sin(angle) * outer}
            stroke={color}
            strokeWidth={longRay ? 6.5 : 3.5}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};
