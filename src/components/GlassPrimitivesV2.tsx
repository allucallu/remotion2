import React from "react";
import { Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import {
  EASINGS,
  FONTS_V2,
  PALETTE_V2,
  PhotoSlotV2,
  WorldStation,
} from "../presets/v2Config";
import { SampledCamera } from "../rig/WorldCamera";
import { MotionTile } from "../rig/MotionTile";
import {
  getDropRecoilShake,
  getKickPulse,
  getSnarePulse,
} from "../rig/beatHelpers";

export interface StationAnchorProps {
  station: WorldStation;
  cam: SampledCamera;
  children: React.ReactNode;
}

export const StationAnchorV2: React.FC<StationAnchorProps> = ({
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

export interface KineticV2Props {
  text: string;
  frame: number;
  startFrame: number;
  fontSize: number;
  color: string;
  variant?: "display" | "serif" | "outline";
  strokeColor?: string;
  slideY?: number;
  rotateFrom?: number;
}

export const KineticV2: React.FC<KineticV2Props> = ({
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

  const overshoot = interpolate(local, [0, 4, 12], [0.88, 1.06, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snapOut,
  });

  const y = interpolate(enter, [0, 1], [slideY, 0]);
  const rot = interpolate(enter, [0, 1], [rotateFrom, 0]);
  const isSerif = variant === "serif";
  const isOutline = variant === "outline";

  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "nowrap",
        fontFamily: isSerif ? FONTS_V2.serif : FONTS_V2.display,
        fontStyle: isSerif ? "italic" : "normal",
        fontSize,
        fontWeight: isSerif ? 700 : 400,
        lineHeight: isSerif ? 0.96 : 0.92,
        letterSpacing: isSerif ? "0.005em" : "0.03em",
        color: isOutline ? "transparent" : color,
        WebkitTextStroke: isOutline ? `3px ${strokeColor ?? color}` : undefined,
        opacity,
        transform: `translate3d(0px, ${y.toFixed(1)}px, 0px) scale(${overshoot.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        transformOrigin: "50% 62%",
      }}
    >
      {text}
    </span>
  );
};

export interface LetterByLetterV2Props {
  text: string;
  frame: number;
  startFrame: number;
  staggerFrames?: number;
  fontSize: number;
  color: string;
  variant?: "display" | "serif" | "outline";
  strokeColor?: string;
}

export const LetterByLetterV2: React.FC<LetterByLetterV2Props> = ({
  text,
  frame,
  startFrame,
  staggerFrames = 2.0,
  fontSize,
  color,
  variant = "display",
  strokeColor,
}) => {
  const isSerif = variant === "serif";
  const isOutline = variant === "outline";
  const chars = Array.from(text);

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        whiteSpace: "nowrap",
        fontFamily: isSerif ? FONTS_V2.serif : FONTS_V2.display,
        fontStyle: isSerif ? "italic" : "normal",
        fontSize,
        fontWeight: isSerif ? 700 : 400,
        lineHeight: 0.96,
        letterSpacing: isSerif ? "0.005em" : "0.03em",
      }}
    >
      {chars.map((ch, idx) => {
        const local = frame - (startFrame + idx * staggerFrames);
        const p = interpolate(local, [0, 11], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });
        const opacity = interpolate(local, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const y = interpolate(p, [0, 1], [fontSize * 0.55, 0]);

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
                transform: `translate3d(0px, ${y.toFixed(1)}px, 0px)`,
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

export interface WordCueV2 {
  text: string;
  startFrame: number;
  color: string;
  fontSize: number;
  variant?: "display" | "serif" | "outline";
  letterReveal?: boolean;
  glassBg?: string;
}

export const WordByWordV2: React.FC<{
  words: WordCueV2[];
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
      }}
    >
      {words.map((w, idx) => {
        const local = frame - w.startFrame;
        if (local < -1) return null;

        const inner = w.letterReveal ? (
          <LetterByLetterV2
            text={w.text}
            frame={frame}
            startFrame={w.startFrame}
            fontSize={w.fontSize}
            color={w.color}
            variant={w.variant}
            strokeColor={w.color}
          />
        ) : (
          <KineticV2
            text={w.text}
            frame={frame}
            startFrame={w.startFrame}
            fontSize={w.fontSize}
            color={w.color}
            variant={w.variant}
            strokeColor={w.color}
            rotateFrom={idx % 2 === 0 ? -2.5 : 2.5}
          />
        );

        if (w.glassBg) {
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
                background: w.glassBg,
                backdropFilter: "blur(14px)",
                padding: "8px 28px",
                borderRadius: 999,
                border: "2px solid rgba(255,255,255,0.88)",
                boxShadow: "0 12px 30px rgba(30, 34, 41, 0.14)",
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

/**
 * Frosted Glass Pill Capsule with crisp architectural glass rim.
 */
export const FrostedGlassPill: React.FC<{
  text: string;
  frame: number;
  startFrame: number;
  bg: string;
  textColor: string;
  fontSize?: number;
  rotateDeg?: number;
}> = ({
  text,
  frame,
  startFrame,
  bg,
  textColor,
  fontSize = 86,
  rotateDeg = -1.5,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.78, stiffness: 235, damping: 14 },
  });

  const scale = interpolate(pop, [0, 1], [0.42, 1]);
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
        padding: "10px 42px",
        borderRadius: 999,
        background: bg,
        backdropFilter: "blur(16px)",
        border: "2.5px solid rgba(255, 255, 255, 0.92)",
        boxShadow: "0 16px 38px rgba(30, 34, 41, 0.18), inset 0 1px 0 rgba(255,255,255,0.7)",
        opacity,
        transform: `scale(${scale.toFixed(4)}) rotate(${rotateDeg}deg)`,
      }}
    >
      <LetterByLetterV2
        text={text}
        frame={frame}
        startFrame={startFrame + 2}
        staggerFrames={2.0}
        fontSize={fontSize}
        color={textColor}
      />
    </div>
  );
};

/**
 * Track Matte / Clipped-Photo Text (Bebas Neue giant headline filled directly
 * with a live 1:1 calibrated photo via CSS backgroundClip: 'text' + crisp outline rim!).
 */
export const ClippedPhotoText: React.FC<{
  text: string;
  photo: PhotoSlotV2;
  frame: number;
  startFrame: number;
  fontSize?: number;
  strokeColor?: string;
}> = ({
  text,
  photo,
  frame,
  startFrame,
  fontSize = 240,
  strokeColor = PALETTE_V2.slate,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < -2) return null;

  const pop = spring({
    frame: Math.max(0, local),
    fps,
    config: { mass: 0.75, stiffness: 240, damping: 14 },
  });

  const scale = interpolate(pop, [0, 1], [0.65, 1]);
  const opacity = interpolate(local, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle horizontal drift of the clipped photo texture inside the colossal letters
  const bgPosX = 50 + Math.sin(local * 0.05) * 8;

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        transform: `scale(${scale.toFixed(4)})`,
      }}
    >
      {/* Crisp Architectural Drop Shadow Outline behind Clipped-Photo Text */}
      <span
        style={{
          position: "absolute",
          fontFamily: FONTS_V2.display,
          fontSize,
          lineHeight: 0.88,
          letterSpacing: "0.02em",
          color: "transparent",
          WebkitTextStroke: `3px ${strokeColor}`,
          whiteSpace: "nowrap",
          transform: "translate3d(7px, 8px, 0px)",
          opacity: 0.34,
        }}
      >
        {text}
      </span>

      {/* Hidden Remotion Img preloader so delayRender guarantees photo decode before paint */}
      <Img
        src={staticFile(photo.src)}
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          opacity: 0.01,
          pointerEvents: "none",
        }}
      />

      {/* Photo-Filled Track Matte Headline */}
      <span
        style={{
          display: "inline-block",
          fontFamily: FONTS_V2.display,
          fontSize,
          lineHeight: 0.88,
          letterSpacing: "0.02em",
          whiteSpace: "nowrap",
          backgroundImage: `url("${staticFile(photo.src)}")`,
          backgroundSize: "cover",
          backgroundPosition: `${bgPosX.toFixed(1)}% 26%`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          WebkitTextStroke: `2.5px ${strokeColor}`,
        }}
      >
        {text}
      </span>
    </div>
  );
};

/**
 * 3D Perspective Floor Echo (rotateX(62deg)) in ultra-condensed Bebas Neue.
 */
export const PerspectiveFloorEchoV2: React.FC<{
  text: string;
  frame: number;
  startFrame: number;
  fontSize?: number;
  color: string;
  opacity?: number;
}> = ({
  text,
  frame,
  startFrame,
  fontSize = 112,
  color,
  opacity = 0.28,
}) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const reveal = interpolate(local, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const drift = interpolate(local, [0, 80], [0, 18], {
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
        height: 84,
        overflow: "visible",
        transform: `perspective(480px) rotateX(62deg) translate3d(0px, ${(-10 + drift).toFixed(1)}px, 0px)`,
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
            fontFamily: FONTS_V2.display,
            fontSize,
            lineHeight: 0.82,
            letterSpacing: "0.03em",
            color: idx === 0 ? color : "transparent",
            WebkitTextStroke: idx > 0 ? `2px ${color}` : undefined,
            opacity: 1 - idx * 0.28,
          }}
        >
          {text}
        </span>
      ))}
    </div>
  );
};

/**
 * Dual-Band Opposing Frosted Kinetic Marquee (210% viewport width).
 */
export const DualFrostedMarquee: React.FC<{
  text: string;
  frame: number;
  accentBg: string;
  accentText: string;
  rotateDeg?: number;
}> = ({ text, frame, accentBg, accentText, rotateDeg = -2 }) => {
  const span = 1100;
  const leftX = -((frame * 22) % span);
  const rightX = ((frame * 24) % span) - span;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        transform: `rotate(${rotateDeg}deg)`,
      }}
    >
      {/* Band 1: Frosted Glass Light Strip sliding Left */}
      <div
        style={{
          width: 2250,
          overflow: "hidden",
          background: "rgba(255, 255, 255, 0.72)",
          backdropFilter: "blur(14px)",
          borderTop: "2px solid rgba(255,255,255,0.95)",
          borderBottom: "2px solid rgba(30,34,41,0.12)",
          padding: "8px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 48,
            whiteSpace: "nowrap",
            transform: `translate3d(${leftX.toFixed(1)}px, 0px, 0px)`,
            fontFamily: FONTS_V2.display,
            fontSize: 64,
            lineHeight: 0.94,
            letterSpacing: "0.04em",
            color: PALETTE_V2.slate,
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <React.Fragment key={i}>
              <span>{text}</span>
              <span style={{ opacity: 0.45 }}>•</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Band 2: Colored Architectural Strip sliding Right */}
      <div
        style={{
          width: 2250,
          overflow: "hidden",
          background: accentBg,
          padding: "8px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 48,
            whiteSpace: "nowrap",
            transform: `translate3d(${rightX.toFixed(1)}px, 0px, 0px)`,
            fontFamily: FONTS_V2.display,
            fontSize: 58,
            lineHeight: 0.94,
            letterSpacing: "0.04em",
            color: accentText,
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <React.Fragment key={i}>
              <span>{text}</span>
              <span style={{ opacity: 0.5 }}>—</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export interface FrostedSquircleTileProps {
  slot: PhotoSlotV2;
  frame: number;
  startFrame: number;
  photoSize?: number;
  tiltZ?: number;
  orbitYDeg?: number;
  rimGlow?: string;
  extraScale?: number;
  extraRotY?: number;
}

/**
 * V2 Signature Photo Treatment — 1:1 Squircle Frosted Glass Tile (zero text inside!):
 * - Strict 1:1 square container (aspectRatio: '1 / 1', objectFit: 'cover') with MotionTile 3x3 mirrored
 * - Frosted translucent glass double bezel + specular rim sheen + soft ambient pastel shadow
 * - Individual face-centered focalPoint, cropZoom, offsetX, offsetY
 */
export const FrostedSquircleTile: React.FC<FrostedSquircleTileProps> = ({
  slot,
  frame,
  startFrame,
  photoSize = 460,
  tiltZ = 0,
  orbitYDeg = 10,
  rimGlow = "rgba(76, 102, 214, 0.30)",
  extraScale = 1,
  extraRotY = 0,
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
    config: { mass: 0.76, stiffness: 235, damping: 14 },
  });

  const enterScale = interpolate(pop, [0, 1], [0.64, 1]);
  const opacity = interpolate(local, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const liveRotY =
    Math.sin(local * 0.042) * orbitYDeg +
    snare.energy * snare.signedDirection * 4 +
    extraRotY;
  const liveRotX = Math.cos(local * 0.036) * 5;

  const ox = slot.offsetX ?? 0;
  const oy = slot.offsetY ?? 0;
  const innerZoom = slot.cropZoom * (1 + kick.energy * 0.045);
  const innerTileTransform = `translate3d(${(shake.x * 0.55).toFixed(1)}px, ${(shake.y * 0.55).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.75).toFixed(2)}deg)`;

  const bezel = Math.round(photoSize * 0.04);
  const outerRadius = Math.round(photoSize * 0.13);
  const innerRadius = Math.round(photoSize * 0.1);

  return (
    <div
      style={{
        position: "relative",
        padding: bezel,
        borderRadius: outerRadius,
        background:
          "linear-gradient(145deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.34) 100%)",
        backdropFilter: "blur(20px)",
        border: "2.5px solid rgba(255, 255, 255, 0.94)",
        boxShadow: `0 28px 64px rgba(30, 34, 41, 0.18), 0 0 42px ${rimGlow}, inset 0 1px 1px rgba(255,255,255,0.95)`,
        opacity,
        transform: `perspective(900px) rotateX(${liveRotX.toFixed(2)}deg) rotateY(${liveRotY.toFixed(2)}deg) rotateZ(${tiltZ.toFixed(2)}deg) scale(${(enterScale * extraScale).toFixed(4)})`,
        transformOrigin: "50% 50%",
      }}
    >
      {/* STRICT 1:1 SQUARE PHOTO WINDOW WITH 3x3 MIRRORED MOTION TILE */}
      <div
        style={{
          width: photoSize,
          height: photoSize,
          aspectRatio: "1 / 1",
          overflow: "hidden",
          borderRadius: innerRadius,
          position: "relative",
          backgroundColor: PALETTE_V2.oat,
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

        {/* Soft Frosted Glass Specular Diagonal Reflection */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(125deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 28%, transparent 52%, rgba(220,227,249,0.16) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

/**
 * Opening 3D-tilted Frosted Glass Music/Lyric Card (W0):
 * Revealed through Circular Iris Mask clip-path: circle() at f0..f38,
 * with sustained vocal stretch "GIIILAAAA" synced to 1.54s..3.2s!
 */
export const FrostedMusicCard3D: React.FC<{ frame: number }> = ({ frame }) => {
  const kick = getKickPulse(frame);
  const localGila = frame - 92;

  const eqHeights = [0.45, 0.85, 0.6, 1.0, 0.72, 0.9, 0.55, 0.8, 0.5, 0.75, 0.42].map(
    (base, idx) => {
      const wave = Math.abs(Math.sin(frame * 0.16 + idx * 0.75));
      return Math.min(1, base * 0.42 + wave * 0.36 + kick.energy * 0.35);
    }
  );

  const gilaGlyphs: Array<{ ch: string; delay: number; isSustain?: boolean }> = [
    { ch: "G", delay: 0 },
    { ch: "I", delay: 2 },
    { ch: "I", delay: 14, isSustain: true },
    { ch: "I", delay: 28, isSustain: true },
    { ch: "L", delay: 4 },
    { ch: "A", delay: 6 },
    { ch: "A", delay: 42, isSustain: true },
    { ch: "A", delay: 56, isSustain: true },
    { ch: "A", delay: 70, isSustain: true },
  ];

  const seekPct = interpolate(frame, [0, 200], [6, 42], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });

  return (
    <div
      style={{
        width: 650,
        borderRadius: 42,
        padding: "40px 42px",
        background:
          "linear-gradient(145deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.42) 100%)",
        backdropFilter: "blur(24px)",
        border: "2.5px solid rgba(255, 255, 255, 0.95)",
        boxShadow:
          "0 30px 75px rgba(30, 34, 41, 0.15), inset 0 2px 2px rgba(255,255,255,0.95)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 24,
      }}
    >
      {/* Frosted Minimalist Equalizer Spectrum Bar */}
      <div
        style={{
          width: "100%",
          height: 56,
          borderRadius: 20,
          background: "rgba(30, 34, 41, 0.07)",
          padding: "10px 26px",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        {eqHeights.map((h, i) => (
          <div
            key={i}
            style={{
              width: 18,
              height: Math.max(8, Math.round(h * 36)),
              borderRadius: 99,
              backgroundColor:
                i % 3 === 0
                  ? PALETTE_V2.forest
                  : i % 3 === 1
                  ? PALETTE_V2.cobaltSoft
                  : PALETTE_V2.terracotta,
              opacity: 0.88,
            }}
          />
        ))}
      </div>

      {/* Live Lyric Stack inside 3D Frosted Glass Pane */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          padding: "6px 0",
        }}
      >
        <WordByWordV2
          frame={frame}
          gap={16}
          words={[
            { text: "kaka", startFrame: 8, color: PALETTE_V2.forest, fontSize: 66, variant: "serif" },
            { text: "sini", startFrame: 28, color: PALETTE_V2.slate, fontSize: 66, variant: "serif" },
          ]}
        />

        <LetterByLetterV2
          text="MAKIN"
          frame={frame}
          startFrame={58}
          staggerFrames={2.4}
          fontSize={138}
          color={PALETTE_V2.slate}
        />

        {/* Sustained "GIIILAAAA" inside dark frosted slate pill */}
        {localGila >= 0 && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "10px 36px",
              borderRadius: 999,
              backgroundColor: PALETTE_V2.slate,
              border: "2.5px solid rgba(255,255,255,0.85)",
              boxShadow: "0 16px 36px rgba(30, 34, 41, 0.24)",
            }}
          >
            {gilaGlyphs.map((g, idx) => {
              const gl = localGila - g.delay;
              const rev = interpolate(gl, [0, 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASINGS.punchIn,
              });
              const waveY =
                gl > 6
                  ? Math.sin(localGila * 0.24 - idx * 0.6) * (g.isSustain ? 5 : 3)
                  : 0;
              const wEm = g.isSustain
                ? interpolate(rev, [0, 1], [0, g.ch === "I" ? 0.3 : 0.56])
                : g.ch === "I"
                ? 0.3
                : 0.56;
              return (
                <span
                  key={idx}
                  style={{
                    display: "inline-block",
                    width: `${wEm.toFixed(3)}em`,
                    overflow: "hidden",
                    textAlign: "center",
                    fontFamily: FONTS_V2.display,
                    fontSize: 108,
                    lineHeight: 0.94,
                    color: PALETTE_V2.oat,
                    opacity: rev,
                    transform: `translate3d(0px, ${waveY.toFixed(1)}px, 0px)`,
                  }}
                >
                  {g.ch}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Minimal Frosted Seekbar */}
      <div
        style={{
          width: "100%",
          height: 8,
          borderRadius: 99,
          backgroundColor: "rgba(30, 34, 41, 0.12)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${seekPct.toFixed(1)}%`,
            height: "100%",
            borderRadius: 99,
            backgroundColor: PALETTE_V2.forest,
          }}
        />
      </div>
    </div>
  );
};
