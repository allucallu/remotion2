import React from "react";
import { Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import {
  BOUNCY_SPRING,
  EASINGS_V3,
  FONTS_V3,
  PALETTE_V3,
  PhotoSlotV3,
  WorldStation,
} from "../presets/v3Config";
import { SampledCamera } from "../rig/WorldCamera";
import { MotionTile } from "../rig/MotionTile";
import {
  getDreamyFloatSway,
  getKickPulse,
  getSnarePulse,
} from "../rig/beatHelpers";

export type FontRoleV3 = "rounded" | "romantic" | "script" | "airy";

export interface StationAnchorV3Props {
  station: WorldStation;
  cam: SampledCamera;
  children: React.ReactNode;
}

export const StationAnchorV3: React.FC<StationAnchorV3Props> = ({
  station,
  cam,
  children,
}) => {
  if (
    Math.abs(station.x - cam.x) > 2500 ||
    Math.abs(station.y - cam.y) > 2700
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

/**
 * Cute 4-Point Glowing Dreamy Sparkle Sticker with bouncy spring pop.
 */
export const Sparkle4Star: React.FC<{
  size?: number;
  color?: string;
  frame: number;
  startFrame: number;
  style?: React.CSSProperties;
}> = ({
  size = 38,
  color = PALETTE_V3.butterCream,
  frame,
  startFrame,
  style,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({ frame: local, fps, config: BOUNCY_SPRING });
  const twinkle = 0.88 + Math.sin(frame * 0.14 + startFrame) * 0.14;
  const rot = Math.sin(frame * 0.06 + startFrame) * 14;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={{
        transform: `scale(${(pop * twinkle).toFixed(4)}) rotate(${rot.toFixed(1)}deg)`,
        filter: `drop-shadow(0 0 10px ${color})`,
        pointerEvents: "none",
        ...style,
      }}
      aria-hidden="true"
    >
      <path
        d="M32 2 C34 22 42 30 62 32 C42 34 34 42 32 62 C30 42 22 34 2 32 C22 30 30 22 32 2 Z"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="2.5"
      />
    </svg>
  );
};

/**
 * Plump Sweet Pastel Heart Sticker with bouncy spring pop.
 */
export const PastelHeart: React.FC<{
  size?: number;
  color?: string;
  frame: number;
  startFrame: number;
  rotateDeg?: number;
  style?: React.CSSProperties;
}> = ({
  size = 36,
  color = PALETTE_V3.cottonBlush,
  frame,
  startFrame,
  rotateDeg = -10,
  style,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({ frame: local, fps, config: BOUNCY_SPRING });
  const pulse = 1 + Math.sin(frame * 0.12 + startFrame * 0.4) * 0.07;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={{
        transform: `scale(${(pop * pulse).toFixed(4)}) rotate(${rotateDeg}deg)`,
        filter: "drop-shadow(0 6px 14px rgba(226, 109, 154, 0.34))",
        pointerEvents: "none",
        ...style,
      }}
      aria-hidden="true"
    >
      <path
        d="M32 56 C29 53 8 38 8 22 C8 13 15 7 23 7 C28 7 31 10 32 13 C33 10 36 7 41 7 C49 7 56 13 56 22 C56 38 35 53 32 56 Z"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
    </svg>
  );
};

function getFontStyle(role: FontRoleV3): React.CSSProperties {
  switch (role) {
    case "rounded":
      return {
        fontFamily: FONTS_V3.rounded,
        fontWeight: 700,
        fontStyle: "normal",
        letterSpacing: "0.015em",
        lineHeight: 1.02,
      };
    case "romantic":
      return {
        fontFamily: FONTS_V3.romantic,
        fontWeight: 700,
        fontStyle: "italic",
        letterSpacing: "0.005em",
        lineHeight: 1.04,
      };
    case "script":
      return {
        fontFamily: FONTS_V3.script,
        fontWeight: 400,
        fontStyle: "normal",
        letterSpacing: "0.01em",
        lineHeight: 1.12,
      };
    case "airy":
      return {
        fontFamily: FONTS_V3.airy,
        fontWeight: 700,
        fontStyle: "normal",
        letterSpacing: "0.16em",
        lineHeight: 1.08,
      };
  }
}

export interface SweetTextV3Props {
  text: string;
  frame: number;
  startFrame: number;
  fontSize: number;
  color: string;
  role?: FontRoleV3;
  glowColor?: string;
}

/**
 * Dreamy Bouncy Word Token with white-space: nowrap & soft warm glow.
 */
export const SweetTextV3: React.FC<SweetTextV3Props> = ({
  text,
  frame,
  startFrame,
  fontSize,
  color,
  role = "rounded",
  glowColor = "rgba(255, 255, 255, 0.85)",
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < -1) return null;

  const pop = spring({
    frame: Math.max(0, local),
    fps,
    config: BOUNCY_SPRING,
  });

  const opacity = interpolate(local, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const y = interpolate(pop, [0, 1], [34, 0]);
  const scale = interpolate(pop, [0, 1], [0.78, 1]);

  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "nowrap",
        fontSize,
        color,
        textShadow: `0 4px 18px ${glowColor}`,
        opacity,
        transform: `translate3d(0px, ${y.toFixed(1)}px, 0px) scale(${scale.toFixed(4)})`,
        transformOrigin: "50% 60%",
        ...getFontStyle(role),
      }}
    >
      {text}
    </span>
  );
};

/**
 * Letter-by-Letter Dreamy Cushion Pop Reveal (safe padding for Pacifico & Fraunces italic!).
 */
export const LetterPopV3: React.FC<{
  text: string;
  frame: number;
  startFrame: number;
  staggerFrames?: number;
  fontSize: number;
  color: string;
  role?: FontRoleV3;
  glowColor?: string;
}> = ({
  text,
  frame,
  startFrame,
  staggerFrames = 2.2,
  fontSize,
  color,
  role = "rounded",
  glowColor = "rgba(255, 255, 255, 0.85)",
}) => {
  const { fps } = useVideoConfig();
  const chars = Array.from(text);

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        whiteSpace: "nowrap",
        fontSize,
        ...getFontStyle(role),
      }}
    >
      {chars.map((ch, idx) => {
        const local = frame - (startFrame + idx * staggerFrames);
        const pop = spring({
          frame: Math.max(0, local),
          fps,
          config: BOUNCY_SPRING,
        });
        const opacity = interpolate(local, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const y = interpolate(pop, [0, 1], [fontSize * 0.42, 0]);
        const sc = interpolate(pop, [0, 1], [0.72, 1]);

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              color,
              textShadow: `0 4px 18px ${glowColor}`,
              opacity,
              transform: `translate3d(0px, ${y.toFixed(1)}px, 0px) scale(${sc.toFixed(4)})`,
              transformOrigin: "50% 70%",
            }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </span>
  );
};

export interface WordCueV3 {
  text: string;
  startFrame: number;
  color: string;
  fontSize: number;
  role: FontRoleV3;
  letterPop?: boolean;
  softPillBg?: string;
}

export const WordFlowV3: React.FC<{
  words: WordCueV3[];
  frame: number;
  gap?: number;
}> = ({ words, frame, gap = 16 }) => {
  const { fps } = useVideoConfig();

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

        const inner = w.letterPop ? (
          <LetterPopV3
            text={w.text}
            frame={frame}
            startFrame={w.startFrame}
            fontSize={w.fontSize}
            color={w.color}
            role={w.role}
          />
        ) : (
          <SweetTextV3
            text={w.text}
            frame={frame}
            startFrame={w.startFrame}
            fontSize={w.fontSize}
            color={w.color}
            role={w.role}
          />
        );

        if (w.softPillBg) {
          const pop = spring({
            frame: Math.max(0, local),
            fps,
            config: BOUNCY_SPRING,
          });
          const op = interpolate(local, [0, 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={`${w.text}_${idx}`}
              style={{
                background: w.softPillBg,
                padding: "8px 30px 10px 30px",
                borderRadius: 999,
                border: "3px solid rgba(255, 255, 255, 0.96)",
                boxShadow:
                  "0 12px 30px rgba(226, 109, 154, 0.22), 0 0 24px rgba(255, 240, 184, 0.5)",
                opacity: op,
                transform: `scale(${interpolate(pop, [0, 1], [0.65, 1]).toFixed(4)})`,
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
 * Dreamy Cotton-Candy Glowing Pill Capsule (Fredoka plump rounded letters + spring bounce!).
 */
export const DreamyBloomPill: React.FC<{
  text: string;
  frame: number;
  startFrame: number;
  gradient?: string;
  textColor?: string;
  fontSize?: number;
  rotateDeg?: number;
  role?: FontRoleV3;
}> = ({
  text,
  frame,
  startFrame,
  gradient = `linear-gradient(135deg, ${PALETTE_V3.roseSweet} 0%, ${PALETTE_V3.peachHoney} 100%)`,
  textColor = PALETTE_V3.milkWhite,
  fontSize = 68,
  rotateDeg = -1.2,
  role = "rounded",
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({ frame: local, fps, config: BOUNCY_SPRING });
  const scale = interpolate(pop, [0, 1], [0.45, 1]);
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
        padding: "14px 44px 16px 44px",
        borderRadius: 999,
        background: gradient,
        border: "3.5px solid rgba(255, 255, 255, 0.96)",
        boxShadow:
          "0 16px 38px rgba(226, 109, 154, 0.30), 0 0 34px rgba(255, 214, 231, 0.78), inset 0 2px 4px rgba(255,255,255,0.5)",
        opacity,
        transform: `scale(${scale.toFixed(4)}) rotate(${rotateDeg}deg)`,
      }}
    >
      <LetterPopV3
        text={text}
        frame={frame}
        startFrame={startFrame + 2}
        staggerFrames={2.0}
        fontSize={fontSize}
        color={textColor}
        role={role}
        glowColor="rgba(74, 46, 59, 0.16)"
      />
    </div>
  );
};

/**
 * Dreamy Cotton-Candy Sustained Vocal Pill for "giiilaaaa" (1.54s..3.2s) in Fredoka + sparkles!
 */
export const SustainedGilaCloud: React.FC<{
  frame: number;
  startFrame: number;
}> = ({ frame, startFrame }) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({ frame: local, fps, config: BOUNCY_SPRING });
  const glyphs: Array<{ ch: string; delay: number; isSustain?: boolean }> = [
    { ch: "g", delay: 0 },
    { ch: "i", delay: 2 },
    { ch: "i", delay: 14, isSustain: true },
    { ch: "i", delay: 28, isSustain: true },
    { ch: "l", delay: 4 },
    { ch: "a", delay: 6 },
    { ch: "a", delay: 42, isSustain: true },
    { ch: "a", delay: 56, isSustain: true },
    { ch: "a", delay: 70, isSustain: true },
  ];

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "14px 44px 18px 44px",
        borderRadius: 999,
        background: `linear-gradient(135deg, ${PALETTE_V3.roseSweet} 0%, #F298B8 52%, ${PALETTE_V3.peachHoney} 100%)`,
        border: "4px solid rgba(255, 255, 255, 0.96)",
        boxShadow:
          "0 18px 46px rgba(226, 109, 154, 0.34), 0 0 44px rgba(255, 214, 231, 0.9)",
        transform: `scale(${interpolate(pop, [0, 1], [0.55, 1]).toFixed(4)})`,
      }}
    >
      <Sparkle4Star
        frame={frame}
        startFrame={startFrame + 8}
        size={44}
        color={PALETTE_V3.butterCream}
        style={{ position: "absolute", left: -24, top: -22 }}
      />
      <PastelHeart
        frame={frame}
        startFrame={startFrame + 16}
        size={38}
        color={PALETTE_V3.cottonBlush}
        rotateDeg={14}
        style={{ position: "absolute", right: -20, bottom: -18 }}
      />

      {glyphs.map((g, idx) => {
        const gl = local - g.delay;
        const rev = interpolate(gl, [0, 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS_V3.dreamyIn,
        });
        const waveY =
          gl > 6
            ? Math.sin(local * 0.22 - idx * 0.65) * (g.isSustain ? 7 : 3.5)
            : 0;
        const wEm = g.isSustain
          ? interpolate(rev, [0, 1], [0, g.ch === "i" ? 0.34 : 0.64])
          : g.ch === "i" || g.ch === "l"
          ? 0.34
          : 0.64;

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              width: `${wEm.toFixed(3)}em`,
              overflow: "hidden",
              textAlign: "center",
              fontFamily: FONTS_V3.rounded,
              fontWeight: 700,
              fontSize: 88,
              lineHeight: 1.05,
              color: PALETTE_V3.milkWhite,
              textShadow: "0 4px 14px rgba(74, 46, 59, 0.16)",
              opacity: rev,
              transform: `translate3d(0px, ${waveY.toFixed(1)}px, 0px)`,
            }}
          >
            {g.ch}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Dreamy Soft Cotton-Candy Marquee Band (Quicksand Airy + Pacifico Sweet Script!).
 */
export const PastelRibbonMarquee: React.FC<{
  text: string;
  frame: number;
  bandBg?: string;
  textColor?: string;
  rotateDeg?: number;
}> = ({
  text,
  frame,
  bandBg = `linear-gradient(90deg, ${PALETTE_V3.cottonBlush}, ${PALETTE_V3.peachSorbet}, ${PALETTE_V3.babyLavender}, ${PALETTE_V3.cottonBlush})`,
  textColor = PALETTE_V3.berryCocoa,
  rotateDeg = -1.6,
}) => {
  const span = 1040;
  const x = -((frame * 15) % span);

  return (
    <div
      style={{
        width: 2250,
        overflow: "hidden",
        background: bandBg,
        borderTop: "2.5px solid rgba(255, 255, 255, 0.94)",
        borderBottom: "2.5px solid rgba(255, 255, 255, 0.94)",
        boxShadow: "0 10px 28px rgba(226, 109, 154, 0.14)",
        padding: "11px 0",
        transform: `rotate(${rotateDeg}deg)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 38,
          whiteSpace: "nowrap",
          transform: `translate3d(${x.toFixed(1)}px, 0px, 0px)`,
          fontFamily: FONTS_V3.airy,
          fontWeight: 700,
          fontSize: 32,
          letterSpacing: "0.18em",
          color: textColor,
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <React.Fragment key={i}>
            <span>{text}</span>
            <span style={{ color: PALETTE_V3.roseSweet, fontSize: 28 }}>♡</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export interface DreamyPhotoFrameProps {
  slot: PhotoSlotV3;
  frame: number;
  startFrame: number;
  photoSize?: number;
  tiltZ?: number;
  haloColor?: string;
  stickerAccent?: string;
  showStickers?: boolean;
}

/**
 * V3 Signature 1:1 Soft Dreamy Rounded Frame:
 * - Strict 1:1 square container (aspectRatio: '1 / 1', objectFit: 'cover') with MotionTile 3x3 mirrored
 * - Thick warm milk-white rounded cushion frame (borderRadius 34px), soft cotton-candy bloom shadow
 * - Zero text inside frame
 * - Bouncing 4-point sparkle + pastel heart stickers powered by BOUNCY_SPRING
 */
export const DreamyPhotoFrame: React.FC<DreamyPhotoFrameProps> = ({
  slot,
  frame,
  startFrame,
  photoSize = 445,
  tiltZ = 0,
  haloColor = "rgba(255, 214, 231, 0.72)",
  stickerAccent = PALETTE_V3.cottonBlush,
  showStickers = true,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < -1) return null;

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const sway = getDreamyFloatSway(frame);

  const pop = spring({
    frame: Math.max(0, local),
    fps,
    config: BOUNCY_SPRING,
  });

  const enterScale = interpolate(pop, [0, 1], [0.68, 1]);
  const opacity = interpolate(local, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const gentleRotY = Math.sin(local * 0.036) * 5.5 + snare.energy * snare.signedDirection * 2.2;
  const gentleRotX = Math.cos(local * 0.03) * 3.5;
  const gentleFloatY = Math.sin(local * 0.05) * 6;

  const ox = slot.offsetX ?? 0;
  const oy = slot.offsetY ?? 0;
  const innerZoom = slot.cropZoom * (1 + kick.energy * 0.03);
  const innerTileTransform = `translate3d(${(sway.x * 0.5).toFixed(1)}px, ${(sway.y * 0.5).toFixed(1)}px, 0px) rotate(${(sway.rotZ * 0.65).toFixed(2)}deg)`;

  const pad = Math.max(14, Math.round(photoSize * 0.044));
  const outerRadius = Math.max(28, Math.round(photoSize * 0.088));
  const innerRadius = Math.max(20, outerRadius - Math.round(pad * 0.45));

  return (
    <div
      style={{
        position: "relative",
        padding: pad,
        borderRadius: outerRadius,
        backgroundColor: PALETTE_V3.milkWhite,
        border: "3px solid rgba(255, 255, 255, 0.98)",
        boxShadow: `0 24px 58px rgba(74, 46, 59, 0.13), 0 0 46px ${haloColor}, inset 0 2px 4px rgba(255,255,255,0.95)`,
        opacity,
        transform: `perspective(950px) translate3d(0px, ${gentleFloatY.toFixed(1)}px, 0px) rotateX(${gentleRotX.toFixed(2)}deg) rotateY(${gentleRotY.toFixed(2)}deg) rotateZ(${tiltZ.toFixed(2)}deg) scale(${(enterScale * (1 + kick.energy * 0.025)).toFixed(4)})`,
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
          backgroundColor: PALETTE_V3.strawberryMilk,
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

        {/* Warm Dreamy Pearl Soft Gloss Overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(135deg, rgba(255,246,248,0.26) 0%, rgba(255,255,255,0.03) 34%, transparent 62%, rgba(255,227,204,0.14) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Bouncing Sweet Sparkle & Pastel Heart Stickers outside the photo corners */}
      {showStickers && (
        <>
          <Sparkle4Star
            frame={frame}
            startFrame={startFrame + 6}
            size={Math.round(photoSize * 0.11)}
            color={PALETTE_V3.butterCream}
            style={{ position: "absolute", right: -18, top: -18 }}
          />
          <PastelHeart
            frame={frame}
            startFrame={startFrame + 11}
            size={Math.round(photoSize * 0.1)}
            color={stickerAccent}
            rotateDeg={-14}
            style={{ position: "absolute", left: -16, bottom: -16 }}
          />
        </>
      )}
    </div>
  );
};
