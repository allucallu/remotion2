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
import { getKickPulse } from "../rig/beatHelpers";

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
}

/**
 * Single kinetic word token (whiteSpace: 'nowrap') with smooth Expo-Out entrance.
 */
export const KineticToken: React.FC<KineticTokenProps> = ({
  text,
  frame,
  startFrame,
  fontSize,
  color,
  variant = "display",
  strokeColor,
  slideY = 48,
  rotateFrom = -3,
}) => {
  const local = frame - startFrame;
  if (local < -2) return null;

  const opacity = interpolate(local, [0, 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const enter = interpolate(local, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const y = interpolate(enter, [0, 1], [slideY, 0]);
  const rot = interpolate(enter, [0, 1], [rotateFrom, 0]);
  const scale = interpolate(enter, [0, 1], [0.9, 1]);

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
        lineHeight: isScript ? 0.95 : 0.94,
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

export interface LetterByLetterTextProps {
  text: string;
  frame: number;
  startFrame: number;
  staggerFrames?: number;
  fontSize: number;
  color: string;
  variant?: "display" | "script" | "outline";
  strokeColor?: string;
}

/**
 * Deterministic letter-by-letter masked rise typography ("huruf muncul satu per satu").
 * Keeps the whole word strictly whiteSpace: 'nowrap' so words never split across lines.
 */
export const LetterByLetterText: React.FC<LetterByLetterTextProps> = ({
  text,
  frame,
  startFrame,
  staggerFrames = 2.5,
  fontSize,
  color,
  variant = "display",
  strokeColor,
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
        fontWeight: isScript ? 700 : 400,
        lineHeight: isScript ? 1.02 : 0.98,
        letterSpacing: isScript ? "0.01em" : "0.018em",
      }}
    >
      {chars.map((ch, idx) => {
        const charStart = startFrame + idx * staggerFrames;
        const local = frame - charStart;
        const p = interpolate(local, [0, 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });
        const opacity = interpolate(local, [0, 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });
        const y = interpolate(p, [0, 1], [fontSize * 0.52, 0]);
        const scale = interpolate(p, [0, 1], [0.82, 1]);

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              overflow: "hidden",
              padding: "0.04em 0.01em",
              margin: "-0.04em -0.01em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                color: isOutline ? "transparent" : color,
                WebkitTextStroke: isOutline
                  ? `3.5px ${strokeColor ?? color}`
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
  pillBorder?: string;
}

export interface WordByWordLineProps {
  words: WordCueToken[];
  frame: number;
  gap?: number;
}

/**
 * Renders a lyric phrase where each word enters sequentially synced to vocal timestamps
 * ("satu kalimat lirik muncul kata satu per satu"), with clean spacing and zero overlap.
 */
export const WordByWordLine: React.FC<WordByWordLineProps> = ({
  words,
  frame,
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
        if (local < -1) return null;

        const inner = w.letterReveal ? (
          <LetterByLetterText
            text={w.text}
            frame={frame}
            startFrame={w.startFrame}
            staggerFrames={w.staggerFrames ?? 2.4}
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
            slideY={40}
            rotateFrom={idx % 2 === 0 ? -3 : 3}
          />
        );

        if (w.pillBg) {
          const pillPop = interpolate(local, [0, 12], [0.82, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASINGS.punchIn,
          });
          const pillOp = interpolate(local, [0, 6], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={`${w.text}_${idx}`}
              style={{
                backgroundColor: w.pillBg,
                padding: "8px 28px",
                borderRadius: 999,
                border: `4px solid ${w.pillBorder ?? PALETTE.ink}`,
                boxShadow: `7px 7px 0px ${w.pillBorder ?? PALETTE.ink}`,
                opacity: pillOp,
                transform: `scale(${pillPop.toFixed(4)})`,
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

export interface SpringPillProps {
  text: string;
  frame: number;
  startFrame: number;
  bgColor: string;
  textColor: string;
  borderColor: string;
  fontSize?: number;
  rotateDeg?: number;
  letterReveal?: boolean;
}

export const SpringPill: React.FC<SpringPillProps> = ({
  text,
  frame,
  startFrame,
  bgColor,
  textColor,
  borderColor,
  fontSize = 96,
  rotateDeg = -2,
  letterReveal = false,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.9, stiffness: 195, damping: 16 },
  });

  const scale = interpolate(pop, [0, 1], [0.72, 1]);
  const opacity = interpolate(local, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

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
        boxShadow: `9px 9px 0px ${borderColor}`,
        fontFamily: FONTS.display,
        fontSize,
        lineHeight: 0.96,
        letterSpacing: "0.04em",
        opacity,
        transform: `scale(${scale.toFixed(4)}) rotate(${rotateDeg.toFixed(2)}deg)`,
        transformOrigin: "50% 50%",
      }}
    >
      {letterReveal ? (
        <LetterByLetterText
          text={text}
          frame={frame}
          startFrame={startFrame + 3}
          staggerFrames={2.2}
          fontSize={fontSize}
          color={textColor}
        />
      ) : (
        text
      )}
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
  speed = 16,
  bgColor,
  textColor,
  accentColor = PALETTE.cobalt,
  fontSize = 78,
  rotateDeg = -2.5,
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
        padding: "10px 0",
        transform: `rotate(${rotateDeg}deg)`,
        borderTop: `3.5px solid ${textColor}`,
        borderBottom: `3.5px solid ${textColor}`,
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
    easing: EASINGS.drift,
  });

  const cx = size / 2;
  const cy = size / 2;
  const rInner = interpolate(progress, [0, 1], [size * 0.2, size * 0.37]);
  const rOuter = interpolate(progress, [0, 1], [size * 0.3, size * 0.49]);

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
        opacity: fadeOut * 0.65,
      }}
    >
      {Array.from({ length: rays }).map((_, idx) => {
        const angle = (idx / rays) * Math.PI * 2 + 0.12;
        const longRay = idx % 2 === 0;
        const inner = rInner * (longRay ? 0.92 : 1.05);
        const outer = rOuter * (longRay ? 1.0 : 0.85);
        return (
          <line
            key={idx}
            x1={cx + Math.cos(angle) * inner}
            y1={cy + Math.sin(angle) * inner}
            x2={cx + Math.cos(angle) * outer}
            y2={cy + Math.sin(angle) * outer}
            stroke={color}
            strokeWidth={longRay ? 5 : 2.8}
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
  showCaption?: boolean;
}

/**
 * Silky 3D Orbiting Polaroid Card (Zero harsh JJ shake!):
 * - Strict 1:1 square photo window with individual face-centered focalPoint & cropZoom
 * - Wrapped in 3x3 mirrored MotionTile for edge-void protection
 * - Pure lyric caption centered cleanly on Polaroid chin (no extra numeric badges)
 */
export const Polaroid3DCard: React.FC<Polaroid3DCardProps> = ({
  slot,
  frame,
  startFrame,
  photoSize = 470,
  tiltZ = -2.5,
  orbitYDeg = 6,
  shadowColor = PALETTE.ink,
  tapeColor = PALETTE.cobalt,
  showCaption = true,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < -2) return null;

  const kick = getKickPulse(frame);

  const pop = spring({
    frame: Math.max(0, local),
    fps,
    config: { mass: 0.95, stiffness: 175, damping: 18 },
  });

  const enterScale = interpolate(pop, [0, 1], [0.76, 1]);
  const enterY = interpolate(pop, [0, 1], [64, 0]);
  const opacity = interpolate(local, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  // Smooth slow 3D orbital float (zero jitter)
  const liveOrbitY = Math.sin(local * 0.028) * orbitYDeg;
  const liveOrbitX = Math.cos(local * 0.024) * 3.5;

  // Subtle smooth Ken Burns breathing zoom inside 1:1 square
  const slowBreath = interpolate(local, [0, 180], [1, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });
  const innerZoom = slot.cropZoom * slowBreath * (1 + kick.energy * 0.012);

  const borderPad = Math.round(photoSize * 0.055);
  const chinHeight = Math.round(photoSize * (showCaption ? 0.2 : 0.14));

  return (
    <div
      style={{
        position: "relative",
        backgroundColor: "#FFFFFF",
        padding: `${borderPad}px ${borderPad}px 0px ${borderPad}px`,
        border: `4px solid ${PALETTE.ink}`,
        boxShadow: `14px 16px 0px ${shadowColor}`,
        opacity,
        transform: `perspective(900px) translate3d(0px, ${enterY.toFixed(1)}px, 0px) rotateX(${liveOrbitX.toFixed(2)}deg) rotateY(${liveOrbitY.toFixed(2)}deg) rotateZ(${tiltZ.toFixed(2)}deg) scale(${enterScale.toFixed(4)})`,
        transformOrigin: "50% 50%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Translucent Drafting Tape at top edge */}
      <div
        style={{
          position: "absolute",
          top: -20,
          left: "50%",
          width: Math.round(photoSize * 0.32),
          height: 32,
          backgroundColor: tapeColor,
          opacity: 0.85,
          transform: "translateX(-50%) rotate(-3deg)",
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
        <MotionTile width={photoSize} height={photoSize} clipViewport>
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

        {/* Soft glass sheen */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(128deg, rgba(255,255,255,0.18) 0%, transparent 32%, transparent 74%, rgba(27,77,255,0.09) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Polaroid Chin: Pure lyric caption centered cleanly */}
      <div
        style={{
          width: photoSize,
          height: chinHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 8px",
        }}
      >
        {showCaption && (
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
        )}
      </div>
    </div>
  );
};

/**
 * Clean 3D Music Player UI Mockup in World Space at W0.
 * Zero extra non-lyric text labels — displays spinning vinyl, audio equalizer bars,
 * and word-by-word / letter-by-letter real opening lyrics ("DI KEPALA / KATA ANTRI").
 */
export const MusicPlayer3DCard: React.FC<{ frame: number }> = ({ frame }) => {
  const kick = getKickPulse(frame);

  const seekPct = interpolate(frame, [0, 175], [8, 34], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });

  const discSpin = frame * 2.0;

  const eqHeights = [0.42, 0.78, 0.58, 0.96, 0.68, 0.86, 0.52, 0.74, 0.46].map(
    (base, idx) => {
      const wave = Math.abs(Math.sin(frame * 0.13 + idx * 0.85));
      return Math.min(1, base * 0.45 + wave * 0.38 + kick.energy * 0.22);
    }
  );

  return (
    <div
      style={{
        width: 650,
        backgroundColor: "#FFFFFF",
        border: `5px solid ${PALETTE.ink}`,
        borderRadius: 32,
        boxShadow: `16px 18px 0px ${PALETTE.cobalt}`,
        padding: "34px 38px",
        display: "flex",
        flexDirection: "column",
        gap: 26,
      }}
    >
      {/* Spinning Cobalt Vinyl + Live Equalizer Bars (pure visual, no extra labels) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 28,
          backgroundColor: PALETTE.ink,
          borderRadius: 20,
          padding: "20px 26px",
        }}
      >
        <div
          style={{
            width: 98,
            height: 98,
            borderRadius: "50%",
            backgroundColor: PALETTE.cobalt,
            border: `4px solid ${PALETTE.cream}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(${discSpin.toFixed(1)}deg)`,
            flexShrink: 0,
            position: "relative",
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              backgroundColor: PALETTE.cream,
              border: `4px solid ${PALETTE.ink}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 9,
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: PALETTE.cream,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flex: 1,
            height: 54,
            padding: "0 8px",
          }}
        >
          {eqHeights.map((h, i) => (
            <div
              key={i}
              style={{
                width: 24,
                height: Math.max(10, Math.round(h * 54)),
                borderRadius: 99,
                backgroundColor: i % 2 === 0 ? PALETTE.cobalt : PALETTE.cream,
              }}
            />
          ))}
        </div>
      </div>

      {/* Opening Lyrics: Word-by-Word & Letter-by-Letter ("DI KEPALA" / "KATA ANTRI") */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 12,
          padding: "6px 6px",
        }}
      >
        <WordByWordLine
          frame={frame}
          gap={20}
          words={[
            { text: "DI", startFrame: 14, color: PALETTE.ink, fontSize: 94 },
            {
              text: "KEPALA",
              startFrame: 60,
              color: PALETTE.ink,
              fontSize: 94,
              letterReveal: true,
              staggerFrames: 2.5,
            },
          ]}
        />
        <WordByWordLine
          frame={frame}
          gap={20}
          words={[
            { text: "KATA", startFrame: 108, color: PALETTE.cobalt, fontSize: 102 },
            {
              text: "ANTRI",
              startFrame: 132,
              color: PALETTE.cobalt,
              fontSize: 102,
              letterReveal: true,
              staggerFrames: 2.5,
            },
          ]}
        />
      </div>

      {/* Minimalist Seekbar & Controls */}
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
          <svg width="28" height="28" viewBox="0 0 24 24" fill={PALETTE.ink}>
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
          </svg>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              backgroundColor: PALETTE.cobalt,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill={PALETTE.cream}>
              <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
            </svg>
          </div>
          <svg width="28" height="28" viewBox="0 0 24 24" fill={PALETTE.ink}>
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
          </svg>
        </div>
      </div>
    </div>
  );
};
