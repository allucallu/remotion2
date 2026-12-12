import React from "react";
import { Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import {
  EASINGS,
  FONTS,
  PALETTE,
  PhotoSlotSpec,
  WorldStation,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { MotionTile } from "../rig/MotionTile";
import { getImpactShake, getKickPulse, getSnarePulse } from "../rig/beatHelpers";

export interface StationAnchorProps {
  station: WorldStation;
  cam: SampledCamera;
  children: React.ReactNode;
}

/**
 * Places any station at its true World-Space coordinate (station.x, station.y)
 * with proximity culling for fast rendering while preserving whip-pan continuity.
 */
export const StationAnchor: React.FC<StationAnchorProps> = ({
  station,
  cam,
  children,
}) => {
  if (
    Math.abs(station.x - cam.x) > 2700 ||
    Math.abs(station.y - cam.y) > 2900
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
  variant?: "display" | "script" | "outline";
  strokeColor?: string;
  slideY?: number;
  rotateFrom?: number;
  activeBoost?: number;
}

export const KineticToken: React.FC<KineticTokenProps> = ({
  text,
  frame,
  startFrame,
  fontSize,
  color,
  variant = "display",
  strokeColor,
  slideY = 66,
  rotateFrom = -6,
  activeBoost = 0,
}) => {
  const local = frame - startFrame;
  if (local < -3) return null;

  const opacity = interpolate(local, [-2, 2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const enter = interpolate(local, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const overshoot = interpolate(local, [-2, 0, 4, 13], [0.84, 0.92, 1.08, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snapOut,
  });

  const y = interpolate(enter, [0, 1], [slideY, 0]);
  const rot = interpolate(enter, [0, 1], [rotateFrom, 0]);
  const scale = overshoot + activeBoost * 0.05;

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
        lineHeight: isScript ? 0.9 : 0.92,
        letterSpacing: isScript ? "0.01em" : "0.015em",
        color: isOutline ? "transparent" : color,
        WebkitTextStroke: isOutline ? `3.5px ${strokeColor ?? color}` : undefined,
        opacity,
        transform: `translate3d(0px, ${y.toFixed(1)}px, 0px) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        transformOrigin: "50% 62%",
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

export const SpringPill: React.FC<SpringPillProps> = ({
  text,
  frame,
  startFrame,
  bgColor,
  textColor,
  borderColor,
  fontSize = 96,
  rotateDeg = -4,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.8, stiffness: 230, damping: 13 },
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
        padding: "12px 42px",
        borderRadius: 999,
        backgroundColor: bgColor,
        color: textColor,
        border: `4.5px solid ${borderColor}`,
        boxShadow: `10px 10px 0px ${borderColor}`,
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
  strokeWidth = 10,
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

export const PerspectiveFloorEcho: React.FC<PerspectiveFloorEchoProps> = ({
  text,
  frame,
  startFrame,
  fontSize,
  color,
  opacity = 0.32,
}) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const reveal = interpolate(local, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const driftY = interpolate(local, [0, 75], [0, 20], {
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
        transform: `perspective(500px) rotateX(58deg) translate3d(0px, ${(-14 + driftY).toFixed(1)}px, 0px)`,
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

export const KineticMarqueeBand: React.FC<KineticMarqueeBandProps> = ({
  text,
  separator = "★",
  frame,
  direction = -1,
  speed = 20,
  bgColor,
  textColor,
  accentColor = PALETTE.cobalt,
  fontSize = 86,
  rotateDeg = -3,
  widthPx = 2250,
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
        padding: "10px 0",
        transform: `rotate(${rotateDeg}deg)`,
        borderTop: `4px solid ${textColor}`,
        borderBottom: `4px solid ${textColor}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 50,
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
  color = PALETTE.cobalt,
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
        const angle = (idx / rays) * Math.PI * 2 + 0.12;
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
            strokeWidth={longRay ? 6 : 3.2}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

export interface Polaroid3DCardProps {
  slot: PhotoSlotSpec;
  frame: number;
  startFrame: number;
  photoSize?: number;
  tiltZ?: number;
  orbitYDeg?: number;
  shadowColor?: string;
  tapeColor?: string;
  indexLabel?: string;
}

/**
 * Archetype C 3D Orbiting Polaroid Card:
 * - Strict 1:1 square photo window (aspectRatio: '1 / 1', overflow: 'hidden', objectFit: 'cover')
 * - Individual per-photo focalPoint (objectPosition) & symmetric cropZoom centered on face
 * - Wrapped in 3x3 mirrored MotionTile for zero black edge leaks during beat shake / recoil
 * - Bouncy spring entrance + gentle continuous 3D orbit tilt + handwritten Caveat chin caption
 */
export const Polaroid3DCard: React.FC<Polaroid3DCardProps> = ({
  slot,
  frame,
  startFrame,
  photoSize = 480,
  tiltZ = -3,
  orbitYDeg = 10,
  shadowColor = PALETTE.ink,
  tapeColor = PALETTE.cobalt,
  indexLabel,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < -2) return null;

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const shake = getImpactShake(frame);

  const pop = spring({
    frame: Math.max(0, local),
    fps,
    config: { mass: 0.82, stiffness: 220, damping: 14 },
  });

  const enterScale = interpolate(pop, [0, 1], [0.55, 1]);
  const enterY = interpolate(pop, [0, 1], [110, 0]);
  const liveOrbitY =
    Math.sin(local * 0.045) * orbitYDeg + snare.energy * snare.signedDirection * 5;
  const liveOrbitX = Math.cos(local * 0.038) * 5;
  const liveRotZ = tiltZ + snare.energy * snare.signedDirection * 2.5;

  // Inner mirrored MotionTile transform responds dynamically to beat impact shake without leaking edges
  const innerZoom = slot.cropZoom * (1 + kick.energy * 0.045);
  const innerTileTransform = `translate3d(${(shake.x * 0.65).toFixed(1)}px, ${(shake.y * 0.65).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.85).toFixed(2)}deg)`;

  const borderPad = Math.round(photoSize * 0.055);
  const chinHeight = Math.round(photoSize * 0.21);

  return (
    <div
      style={{
        position: "relative",
        backgroundColor: "#FFFFFF",
        padding: `${borderPad}px ${borderPad}px 0px ${borderPad}px`,
        border: `4px solid ${PALETTE.ink}`,
        boxShadow: `16px 18px 0px ${shadowColor}`,
        transform: `perspective(820px) translate3d(0px, ${enterY.toFixed(1)}px, 0px) rotateX(${liveOrbitX.toFixed(2)}deg) rotateY(${liveOrbitY.toFixed(2)}deg) rotateZ(${liveRotZ.toFixed(2)}deg) scale(${(enterScale * (1 + kick.energy * 0.04)).toFixed(4)})`,
        transformOrigin: "50% 50%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Translucent Cobalt Drafting Tape Strip pinned at top edge */}
      <div
        style={{
          position: "absolute",
          top: -22,
          left: "50%",
          width: Math.round(photoSize * 0.34),
          height: 36,
          backgroundColor: tapeColor,
          opacity: 0.86,
          transform: "translateX(-50%) rotate(-3.5deg)",
          border: `2px solid ${PALETTE.ink}`,
          zIndex: 3,
        }}
      />

      {/* STRICT 1:1 SQUARE PHOTO CONTAINER WITH 3x3 MIRRORED MOTION TILE */}
      <div
        style={{
          width: photoSize,
          height: photoSize,
          aspectRatio: "1 / 1",
          overflow: "hidden",
          position: "relative",
          border: `3px solid ${PALETTE.ink}`,
          backgroundColor: PALETTE.ink,
        }}
      >
        <MotionTile
          width={photoSize}
          height={photoSize}
          transform={innerTileTransform}
          clipViewport
        >
          <Img
            src={staticFile(slot.src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: slot.focalPoint,
              transform: `scale(${innerZoom.toFixed(4)})`,
              transformOrigin: "50% 50%",
              display: "block",
            }}
          />
        </MotionTile>

        {/* Subtle glossy reflection sheen gliding across the 1:1 Polaroid glass */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(128deg, rgba(255,255,255,0.22) 0%, transparent 32%, transparent 74%, rgba(27,77,255,0.12) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Polaroid Chin: Handwritten Script Caption + World-Space Print Index */}
      <div
        style={{
          width: photoSize,
          height: chinHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 8px",
        }}
      >
        <span
          style={{
            fontFamily: FONTS.script,
            fontSize: Math.round(photoSize * 0.115),
            fontWeight: 700,
            color: PALETTE.ink,
            whiteSpace: "nowrap",
            lineHeight: 1,
          }}
        >
          {slot.caption}
        </span>
        {indexLabel && (
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: Math.round(photoSize * 0.036),
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: PALETTE.cobalt,
              whiteSpace: "nowrap",
            }}
          >
            {indexLabel}
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * Archetype C 3D Music Player UI Mockup anchored physically in World Space at W0.
 * Zero empty "?" photo slots — displays an animated Cobalt Vinyl/Waveform emblem + live lyric lines.
 */
export const MusicPlayer3DCard: React.FC<{ frame: number }> = ({ frame }) => {
  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  // Seekbar travels organically during W0 intro (f0..f180)
  const seekPct = interpolate(frame, [0, 180], [6, 36], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });

  const discSpin = frame * 2.4;

  // Deterministic beat-synced equalizer bars
  const eqHeights = [0.45, 0.82, 0.62, 1.0, 0.72, 0.9, 0.55, 0.78, 0.48].map(
    (base, idx) => {
      const wave = Math.abs(Math.sin(frame * 0.16 + idx * 0.9));
      return Math.min(1, base * 0.45 + wave * 0.35 + kick.energy * 0.38);
    }
  );

  return (
    <div
      style={{
        width: 640,
        backgroundColor: "#FFFFFF",
        border: `5px solid ${PALETTE.ink}`,
        borderRadius: 32,
        boxShadow: `18px 20px 0px ${PALETTE.cobalt}`,
        padding: "34px 36px",
        display: "flex",
        flexDirection: "column",
        gap: 24,
        transform: `scale(${(1 + kick.energy * 0.035).toFixed(4)})`,
      }}
    >
      {/* Top Player Header (inside 3D World-Space Card — flies off-screen on whip-pan!) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: FONTS.mono,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: "0.2em",
          color: PALETTE.cobalt,
        }}
      >
        <span style={{ whiteSpace: "nowrap" }}>● NOW PLAYING</span>
        <span style={{ whiteSpace: "nowrap", color: PALETTE.ink }}>00:0{(Math.min(9, Math.floor(frame / 60)))}</span>
      </div>

      {/* Cobalt Vinyl & Live Audio Waveform Strip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 26,
          backgroundColor: PALETTE.ink,
          borderRadius: 20,
          padding: "22px 24px",
        }}
      >
        {/* Spinning Cobalt Record Disc */}
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: "50%",
            backgroundColor: PALETTE.cobalt,
            border: `4px solid ${PALETTE.cream}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(${discSpin.toFixed(1)}deg) scale(${(1 + snare.energy * 0.08).toFixed(4)})`,
            flexShrink: 0,
            position: "relative",
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              backgroundColor: PALETTE.cream,
              border: `4px solid ${PALETTE.ink}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 10,
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: PALETTE.cream,
            }}
          />
        </div>

        {/* Live Equalizer Bars + Track Title */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: 44,
              color: PALETTE.cream,
              lineHeight: 0.95,
              whiteSpace: "nowrap",
            }}
          >
            SI TIPEKU
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 42 }}>
            {eqHeights.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 14,
                  height: Math.max(8, Math.round(h * 42)),
                  borderRadius: 99,
                  backgroundColor: i % 2 === 0 ? PALETTE.cobalt : PALETTE.cream,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Active Synchronized Lyrics Inside 3D Player */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 6,
          padding: "4px 6px",
        }}
      >
        <KineticToken
          text="DI KEPALA"
          frame={frame}
          startFrame={15}
          fontSize={96}
          color={PALETTE.ink}
          rotateFrom={-3}
          activeBoost={kick.energy}
        />
        <KineticToken
          text="KATA ANTRI"
          frame={frame}
          startFrame={105}
          fontSize={106}
          color={PALETTE.cobalt}
          rotateFrom={4}
          activeBoost={snare.energy}
        />
      </div>

      {/* Player Seekbar + Controls */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            width: "100%",
            height: 10,
            borderRadius: 99,
            backgroundColor: `${PALETTE.ink}1F`,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${seekPct.toFixed(1)}%`,
              height: "100%",
              backgroundColor: PALETTE.cobalt,
              borderRadius: 99,
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 36,
          }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill={PALETTE.ink}>
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
          </svg>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              backgroundColor: PALETTE.cobalt,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${(1 + kick.energy * 0.1).toFixed(4)})`,
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill={PALETTE.cream}>
              <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
            </svg>
          </div>
          <svg width="30" height="30" viewBox="0 0 24 24" fill={PALETTE.ink}>
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
          </svg>
        </div>
      </div>
    </div>
  );
};
