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
import { getDropRecoilShake, getKickPulse, getSnarePulse } from "../rig/beatHelpers";

export interface StationAnchorProps {
  station: WorldStation;
  cam: SampledCamera;
  children: React.ReactNode;
}

export const StationAnchor: React.FC<StationAnchorProps> = ({
  station,
  cam,
  children,
}) => {
  if (
    Math.abs(station.x - cam.x) > 2600 ||
    Math.abs(station.y - cam.y) > 2800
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
  glowColor?: string;
}

export const KineticToken: React.FC<KineticTokenProps> = ({
  text,
  frame,
  startFrame,
  fontSize,
  color,
  variant = "display",
  strokeColor,
  slideY = 52,
  rotateFrom = -4,
  glowColor,
}) => {
  const local = frame - startFrame;
  if (local < -2) return null;

  const opacity = interpolate(local, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const enter = interpolate(local, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const overshoot = interpolate(local, [0, 4, 12], [0.88, 1.07, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snapOut,
  });

  const y = interpolate(enter, [0, 1], [slideY, 0]);
  const rot = interpolate(enter, [0, 1], [rotateFrom, 0]);
  const isScript = variant === "script";
  const isOutline = variant === "outline";

  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "nowrap",
        fontFamily: isScript ? FONTS.script : FONTS.display,
        fontSize,
        fontWeight: isScript ? 700 : 900,
        lineHeight: isScript ? 0.96 : 0.96,
        letterSpacing: isScript ? "0.01em" : "-0.02em",
        color: isOutline ? "transparent" : color,
        WebkitTextStroke: isOutline ? `3px ${strokeColor ?? color}` : undefined,
        textShadow: glowColor ? `0 0 28px ${glowColor}` : undefined,
        opacity,
        transform: `translate3d(0px, ${y.toFixed(1)}px, 0px) scale(${overshoot.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        transformOrigin: "50% 62%",
      }}
    >
      {text}
    </span>
  );
};

export interface LetterByLetterTextProps {
  text: string;
  frame: number;
  startFrame: number;
  staggerFrames?: number;
  fontSize: number;
  color: string;
  variant?: "display" | "script" | "outline";
  strokeColor?: string;
  glowColor?: string;
}

/**
 * Deterministic letter-by-letter masked reveal ("huruf muncul satu per satu"),
 * locked strictly to whiteSpace: 'nowrap'.
 */
export const LetterByLetterText: React.FC<LetterByLetterTextProps> = ({
  text,
  frame,
  startFrame,
  staggerFrames = 2.2,
  fontSize,
  color,
  variant = "display",
  strokeColor,
  glowColor,
}) => {
  const isScript = variant === "script";
  const isOutline = variant === "outline";
  const chars = Array.from(text);

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        whiteSpace: "nowrap",
        fontFamily: isScript ? FONTS.script : FONTS.display,
        fontSize,
        fontWeight: isScript ? 700 : 900,
        lineHeight: 1.0,
        letterSpacing: isScript ? "0.01em" : "-0.02em",
        textShadow: glowColor ? `0 0 26px ${glowColor}` : undefined,
      }}
    >
      {chars.map((ch, idx) => {
        const charStart = startFrame + idx * staggerFrames;
        const local = frame - charStart;
        const p = interpolate(local, [0, 11], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });
        const opacity = interpolate(local, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });
        const y = interpolate(p, [0, 1], [fontSize * 0.56, 0]);
        const scale = interpolate(p, [0, 1], [0.8, 1]);

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              overflow: "hidden",
              padding: "0.05em 0.015em",
              margin: "-0.05em -0.015em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                color: isOutline ? "transparent" : color,
                WebkitTextStroke: isOutline
                  ? `3px ${strokeColor ?? color}`
                  : undefined,
                opacity,
                transform: `translate3d(0px, ${y.toFixed(1)}px, 0px) scale(${scale.toFixed(4)})`,
                transformOrigin: "50% 75%",
              }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          </span>
        );
      })}
    </span>
  );
};

export interface WordCueToken {
  text: string;
  startFrame: number;
  color: string;
  fontSize: number;
  variant?: "display" | "script" | "outline";
  letterReveal?: boolean;
  staggerFrames?: number;
  pillBg?: string;
  pillGlow?: string;
}

export const WordByWordLine: React.FC<{
  words: WordCueToken[];
  frame: number;
  gap?: number;
}> = ({ words, frame, gap = 18 }) => {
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
        if (local < -1) return null;

        const inner = w.letterReveal ? (
          <LetterByLetterText
            text={w.text}
            frame={frame}
            startFrame={w.startFrame}
            staggerFrames={w.staggerFrames ?? 2.2}
            fontSize={w.fontSize}
            color={w.color}
            variant={w.variant}
            strokeColor={w.color}
          />
        ) : (
          <KineticToken
            text={w.text}
            frame={frame}
            startFrame={w.startFrame}
            fontSize={w.fontSize}
            color={w.color}
            variant={w.variant}
            strokeColor={w.color}
            slideY={42}
            rotateFrom={idx % 2 === 0 ? -3 : 3}
          />
        );

        if (w.pillBg) {
          const pop = interpolate(local, [0, 10], [0.76, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASINGS.punchIn,
          });
          const op = interpolate(local, [0, 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={`${w.text}_${idx}`}
              style={{
                backgroundColor: w.pillBg,
                padding: "10px 30px",
                borderRadius: 999,
                border: "3px solid rgba(255,255,255,0.9)",
                boxShadow: `0 12px 32px ${w.pillGlow ?? "rgba(217, 92, 138, 0.32)"}`,
                opacity: op,
                transform: `scale(${pop.toFixed(4)})`,
              }}
            >
              {inner}
            </div>
          );
        }

        return <React.Fragment key={`${w.text}_${idx}`}>{inner}</React.Fragment>;
      })}
    </div>
  );
};

export interface GlowingPastelPillProps {
  text: string;
  frame: number;
  startFrame: number;
  bgGradient: string;
  textColor: string;
  glowColor?: string;
  fontSize?: number;
  rotateDeg?: number;
  letterReveal?: boolean;
}

/**
 * Signature "Brutal Soft" Glowing Pastel Pill Capsule with bouncy spring entrance
 * and soft outer bloom halation.
 */
export const GlowingPastelPill: React.FC<GlowingPastelPillProps> = ({
  text,
  frame,
  startFrame,
  bgGradient,
  textColor,
  glowColor = "rgba(217, 92, 138, 0.42)",
  fontSize = 68,
  rotateDeg = -2,
  letterReveal = true,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.78, stiffness: 235, damping: 13 },
  });

  const scale = interpolate(pop, [0, 1], [0.35, 1]);
  const opacity = interpolate(local, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap",
        padding: "14px 38px",
        borderRadius: 999,
        background: bgGradient,
        color: textColor,
        border: "3px solid rgba(255, 255, 255, 0.92)",
        boxShadow: `0 16px 40px ${glowColor}, 0 0 24px ${glowColor}`,
        fontFamily: FONTS.display,
        fontSize,
        fontWeight: 900,
        lineHeight: 0.98,
        letterSpacing: "-0.015em",
        opacity,
        transform: `scale(${scale.toFixed(4)}) rotate(${rotateDeg.toFixed(2)}deg)`,
        transformOrigin: "50% 50%",
      }}
    >
      {letterReveal ? (
        <LetterByLetterText
          text={text}
          frame={frame}
          startFrame={startFrame + 2}
          staggerFrames={2.0}
          fontSize={fontSize}
          color={textColor}
        />
      ) : (
        text
      )}
    </div>
  );
};

export interface PastelRibbonPathProps {
  d: string;
  frame: number;
  startFrame: number;
  durationFrames: number;
  stroke: string;
  glowStroke?: string;
  strokeWidth?: number;
  width: number;
  height: number;
  style?: React.CSSProperties;
}

/**
 * Glowing waving pastel Bezier path evolved deterministically via @remotion/paths evolvePath.
 */
export const PastelRibbonPath: React.FC<PastelRibbonPathProps> = ({
  d,
  frame,
  startFrame,
  durationFrames,
  stroke,
  glowStroke = "rgba(217, 92, 138, 0.35)",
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
      style={{ overflow: "visible", pointerEvents: "none", ...style }}
    >
      {/* Soft luminous bloom under-stroke */}
      <path
        d={d}
        stroke={glowStroke}
        strokeWidth={strokeWidth * 2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={evolved.strokeDasharray}
        strokeDashoffset={evolved.strokeDashoffset}
      />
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

export interface PastelMarqueeBandProps {
  text: string;
  frame: number;
  direction?: 1 | -1;
  speed?: number;
  bg: string;
  textColor: string;
  starColor?: string;
  fontSize?: number;
  rotateDeg?: number;
  widthPx?: number;
}

export const PastelMarqueeBand: React.FC<PastelMarqueeBandProps> = ({
  text,
  frame,
  direction = -1,
  speed = 20,
  bg,
  textColor,
  starColor = PALETTE.berry,
  fontSize = 54,
  rotateDeg = -2.5,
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
        background: bg,
        padding: "12px 0",
        transform: `rotate(${rotateDeg}deg)`,
        borderTop: "2.5px solid rgba(255,255,255,0.85)",
        borderBottom: "2.5px solid rgba(255,255,255,0.85)",
        boxShadow: "0 10px 28px rgba(42, 36, 56, 0.12)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 48,
          whiteSpace: "nowrap",
          transform: `translate3d(${offset.toFixed(1)}px, 0px, 0px)`,
          fontFamily: FONTS.display,
          fontSize,
          fontWeight: 900,
          lineHeight: 0.96,
          color: textColor,
          letterSpacing: "0.02em",
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <React.Fragment key={i}>
            <span>{text}</span>
            <span style={{ color: starColor }}>✦</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export interface PastelStarburstProps {
  frame: number;
  triggerFrame: number;
  color?: string;
  size?: number;
  rays?: number;
}

export const PastelStarburst: React.FC<PastelStarburstProps> = ({
  frame,
  triggerFrame,
  color = PALETTE.berry,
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
  const fadeOut = interpolate(local, [9, 26], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });

  const cx = size / 2;
  const cy = size / 2;
  const rInner = interpolate(progress, [0, 1], [size * 0.18, size * 0.36]);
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
        opacity: fadeOut * 0.78,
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
            strokeWidth={longRay ? 5.5 : 3}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

export interface SoftPolaroid1x1Props {
  slot: PhotoSlotSpec;
  frame: number;
  startFrame: number;
  photoSize?: number;
  tiltZ?: number;
  orbitYDeg?: number;
  glowColor?: string;
  stickerColor?: string;
  showCaption?: boolean;
}

/**
 * "Brutal Soft" 1:1 Rounded Glowing Cream Polaroid Card:
 * - Strict 1:1 square photo window (aspectRatio: '1 / 1', overflow: 'hidden', objectFit: 'cover')
 * - Individually calibrated focalPoint, cropZoom, and optional offsetX/offsetY so every face sits dead-center
 * - Wrapped in 3x3 mirrored MotionTile so aggressive beat-drop recoil shake never leaks black edges
 * - Luminous pastel drop-shadow & soft frosted glass border + 4-point pastel sparkle sticker
 */
export const SoftPolaroid1x1: React.FC<SoftPolaroid1x1Props> = ({
  slot,
  frame,
  startFrame,
  photoSize = 460,
  tiltZ = -3,
  orbitYDeg = 8,
  glowColor = "rgba(217, 92, 138, 0.34)",
  stickerColor = PALETTE.berry,
  showCaption = false,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < -2) return null;

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const shake = getDropRecoilShake(frame);

  const pop = spring({
    frame: Math.max(0, local),
    fps,
    config: { mass: 0.78, stiffness: 230, damping: 14 },
  });

  const enterScale = interpolate(pop, [0, 1], [0.58, 1]);
  const enterY = interpolate(pop, [0, 1], [95, 0]);
  const opacity = interpolate(local, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const liveOrbitY =
    Math.sin(local * 0.04) * orbitYDeg + snare.energy * snare.signedDirection * 3.5;
  const liveOrbitX = Math.cos(local * 0.034) * 4.5;
  const liveRotZ = tiltZ + snare.energy * snare.signedDirection * 1.6;

  // Inner mirrored MotionTile transform handles beat-drop shake cleanly with zero black void!
  const innerZoom = slot.cropZoom * (1 + kick.energy * 0.04);
  const ox = slot.offsetX ?? 0;
  const oy = slot.offsetY ?? 0;
  const innerTileTransform = `translate3d(${(shake.x * 0.55).toFixed(1)}px, ${(shake.y * 0.55).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.75).toFixed(2)}deg)`;

  const pad = Math.round(photoSize * 0.055);
  const bottomPad = showCaption ? Math.round(photoSize * 0.19) : pad;

  return (
    <div
      style={{
        position: "relative",
        backgroundColor: "rgba(255, 253, 250, 0.96)",
        padding: `${pad}px ${pad}px ${bottomPad}px ${pad}px`,
        borderRadius: 28,
        border: "3px solid rgba(255, 255, 255, 0.98)",
        boxShadow: `0 26px 62px rgba(42, 36, 56, 0.18), 0 0 42px ${glowColor}`,
        opacity,
        transform: `perspective(860px) translate3d(0px, ${enterY.toFixed(1)}px, 0px) rotateX(${liveOrbitX.toFixed(2)}deg) rotateY(${liveOrbitY.toFixed(2)}deg) rotateZ(${liveRotZ.toFixed(2)}deg) scale(${(enterScale * (1 + kick.energy * 0.032)).toFixed(4)})`,
        transformOrigin: "50% 50%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Cute 4-Point Pastel Sparkle Sticker on top-right corner */}
      <svg
        width={42}
        height={42}
        viewBox="0 0 36 36"
        style={{
          position: "absolute",
          top: -16,
          right: -14,
          zIndex: 4,
          filter: `drop-shadow(0 4px 10px ${glowColor})`,
          transform: `rotate(${(frame * 0.6).toFixed(1)}deg)`,
        }}
      >
        <path
          d="M18 1 L22.2 13.8 L35 18 L22.2 22.2 L18 35 L13.8 22.2 L1 18 L13.8 13.8 Z"
          fill={stickerColor}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </svg>

      {/* STRICT 1:1 SQUARE PHOTO CONTAINER WITH 3x3 MIRRORED MOTION TILE */}
      <div
        style={{
          width: photoSize,
          height: photoSize,
          aspectRatio: "1 / 1",
          overflow: "hidden",
          borderRadius: 18,
          position: "relative",
          backgroundColor: PALETTE.blush,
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
              transform: `translate3d(${ox}%, ${oy}%, 0px) scale(${innerZoom.toFixed(4)})`,
              transformOrigin: "50% 50%",
              display: "block",
            }}
          />
        </MotionTile>

        {/* Soft luminous glass highlight across photo */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(130deg, rgba(255,255,255,0.26) 0%, transparent 34%, transparent 72%, rgba(247,221,230,0.18) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

/**
 * Kinetic Vocal-Sustain Pill ("GILA" -> smoothly stretches & ripples into "GIIILAAAA"
 * across the 1.86-second sustained vocal note, with glowing outline echoes!).
 */
export const SustainedGilaPill: React.FC<{
  frame: number;
  startFrame: number;
}> = ({ frame, startFrame }) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.78, stiffness: 235, damping: 13 },
  });

  const baseScale = interpolate(pop, [0, 1], [0.35, 1]);
  const opacity = interpolate(local, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Base letters arrive immediately; sustained extra vowels spawn progressively across f104..f162
  const glyphPlan: Array<{ ch: string; delay: number; isSustain?: boolean }> = [
    { ch: "G", delay: 0 },
    { ch: "I", delay: 2 },
    { ch: "I", delay: 14, isSustain: true },
    { ch: "I", delay: 28, isSustain: true },
    { ch: "L", delay: 4 },
    { ch: "A", delay: 6 },
    { ch: "A", delay: 40, isSustain: true },
    { ch: "A", delay: 54, isSustain: true },
    { ch: "A", delay: 68, isSustain: true },
  ];

  // Soft translucent echo outline pulsing out on beats during the sustain
  const echoSpread = interpolate(local, [24, 96], [0, 44], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });
  const echoOpacity = interpolate(local, [20, 42, 95, 112], [0, 0.38, 0.28, 0.14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 0",
      }}
    >
      {/* Upper & Lower Glowing Vocal-Sustain Outline Echoes */}
      {echoOpacity > 0.01 && (
        <>
          <span
            style={{
              position: "absolute",
              fontFamily: FONTS.display,
              fontSize: 80,
              fontWeight: 900,
              letterSpacing: "-0.015em",
              color: "transparent",
              WebkitTextStroke: `2.5px ${PALETTE.berry}`,
              whiteSpace: "nowrap",
              opacity: echoOpacity,
              transform: `translate3d(0px, ${(-38 - echoSpread).toFixed(1)}px, 0px) rotate(-2.5deg)`,
              pointerEvents: "none",
            }}
          >
            GIIILAAAA
          </span>
          <span
            style={{
              position: "absolute",
              fontFamily: FONTS.display,
              fontSize: 80,
              fontWeight: 900,
              letterSpacing: "-0.015em",
              color: "transparent",
              WebkitTextStroke: `2.5px ${PALETTE.lavender}`,
              whiteSpace: "nowrap",
              opacity: echoOpacity,
              transform: `translate3d(0px, ${(38 + echoSpread).toFixed(1)}px, 0px) rotate(-2.5deg)`,
              pointerEvents: "none",
            }}
          >
            GIIILAAAA
          </span>
        </>
      )}

      {/* Main Expanding Glowing Pastel Pill */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          whiteSpace: "nowrap",
          padding: "14px 36px",
          borderRadius: 999,
          background: "linear-gradient(135deg, #D95C8A 0%, #8A6FE8 100%)",
          border: "3px solid rgba(255, 255, 255, 0.94)",
          boxShadow:
            "0 18px 44px rgba(217, 92, 138, 0.44), 0 0 28px rgba(138, 111, 232, 0.36)",
          opacity,
          transform: `scale(${baseScale.toFixed(4)}) rotate(-2.5deg)`,
        }}
      >
        {glyphPlan.map((g, idx) => {
          const gl = local - g.delay;
          const reveal = interpolate(gl, [0, 11], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASINGS.punchIn,
          });
          // Smooth vocal-wave ripple across letters while note sustains
          const waveY =
            gl > 6
              ? Math.sin(local * 0.24 - idx * 0.65) * (g.isSustain ? 5.5 : 3.5)
              : 0;
          const widthEm = g.isSustain
            ? interpolate(reveal, [0, 1], [0, g.ch === "I" ? 0.38 : 0.78])
            : g.ch === "I"
            ? 0.38
            : 0.78;

          return (
            <span
              key={idx}
              style={{
                display: "inline-block",
                width: `${widthEm.toFixed(3)}em`,
                overflow: "hidden",
                textAlign: "center",
                fontFamily: FONTS.display,
                fontSize: 82,
                fontWeight: 900,
                lineHeight: 0.98,
                color: "#FFFFFF",
                opacity: reveal,
                transform: `translate3d(0px, ${waveY.toFixed(1)}px, 0px) scale(${interpolate(reveal, [0, 1], [0.4, 1]).toFixed(4)})`,
              }}
            >
              {g.ch}
            </span>
          );
        })}
      </div>
    </div>
  );
};
