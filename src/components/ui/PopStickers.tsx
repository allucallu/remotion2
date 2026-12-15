import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PhotoPlacement } from "../../data/song";
import { clamp } from "../../lib/easing";
import { SPR } from "../../lib/springs";
import { COLORS, FONTS } from "../../lib/theme";
import { useSceneCam } from "../camera/SceneWorld";

export type StickerVariant = "outlined" | "white3d" | "flatPurple" | "inverted" | "backing";

/**
 * Archetype C Chunky Sticker Text (SKILL.md §5C & §6.8):
 * Hard offset shadow (no soft glow), crisp stroke fill, bouncy spring pop, white-space: nowrap.
 */
export const StickerText: React.FC<{
  text: string;
  start: number;
  size: number;
  variant?: StickerVariant;
  fillColor?: string;
  bgColor?: string;
  rot?: number;
  phase?: number;
}> = ({
  text,
  start,
  size,
  variant = "outlined",
  fillColor,
  bgColor = COLORS.purple,
  rot = -2.5,
  phase = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = useSceneCam();
  const t = frame - start;
  if (t < 0) return null;

  const s = spring({ frame: t, fps, config: SPR.pop });
  const op = interpolate(t, [0, 3], [0, 1], clamp);
  // Subtle idle float (±5px, 48f period) + gentle beat breath for inverted pills
  const floatY = Math.sin((t / 46) * Math.PI * 2 + phase) * 5;
  const beatBreath = variant === "inverted" ? 1 + cam.beatPulse * 0.025 : 1;
  const sc = (0.65 + s * 0.35) * beatBreath;

  if (variant === "backing") {
    return (
      <span
        style={{
          display: "inline-block",
          fontFamily: FONTS.display,
          fontWeight: 600,
          fontSize: size,
          color: COLORS.backingGray,
          opacity: Number((op * 0.85).toFixed(3)),
          transform: `translateY(${((1 - s) * 18 + floatY).toFixed(1)}px) rotate(${rot}deg)`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    );
  }

  if (variant === "inverted") {
    return (
      <span
        style={{
          display: "inline-block",
          fontFamily: FONTS.chunky,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.0,
          textTransform: "uppercase",
          color: COLORS.white,
          backgroundColor: bgColor,
          padding: "8px 26px 10px 26px",
          borderRadius: 20,
          border: `5px solid ${COLORS.ink}`,
          boxShadow: "7px 8px 0 #1B1B1B",
          transform: `translateY(${floatY.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${rot}deg)`,
          opacity: Number(op.toFixed(3)),
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    );
  }

  if (variant === "white3d") {
    return (
      <span
        style={{
          display: "inline-block",
          fontFamily: FONTS.chunky,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 0.96,
          textTransform: "uppercase",
          color: COLORS.white,
          WebkitTextStroke: `7px ${COLORS.purple}`,
          paintOrder: "stroke fill",
          textShadow: `0 10px 0 ${COLORS.purpleShadow}, 0 14px 0 rgba(27,27,27,0.22)`,
          transform: `translateY(${floatY.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${rot}deg)`,
          opacity: Number(op.toFixed(3)),
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    );
  }

  if (variant === "flatPurple") {
    return (
      <span
        style={{
          display: "inline-block",
          fontFamily: FONTS.chunky,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 0.98,
          textTransform: "uppercase",
          color: fillColor ?? COLORS.purple,
          textShadow: "5px 6px 0 rgba(27, 27, 27, 0.14)",
          transform: `translateY(${floatY.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${rot}deg)`,
          opacity: Number(op.toFixed(3)),
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    );
  }

  // Default: outlined chunky pop sticker
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: FONTS.chunky,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 0.95,
        textTransform: "uppercase",
        color: fillColor ?? COLORS.white,
        WebkitTextStroke: `10px ${COLORS.ink}`,
        paintOrder: "stroke fill",
        textShadow: "0 10px 0 #1B1B1B",
        transform: `translateY(${floatY.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${rot}deg)`,
        opacity: Number(op.toFixed(3)),
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </span>
  );
};

/**
 * Progressive Elongated Vocal Typography (e.g. "PEDUUUULIII" / "MENCUUUURIII"):
 * Letters stream in progressively across the sustained vocal note, physically stretching
 * the word wider with elastic spring physics and a gentle melodic sine-wave ripple.
 */
export type ElongatedLetter = {
  ch: string;
  delay: number; // frames after start
  stretched?: boolean;
};

function estimateCharAdvance(ch: string, size: number): number {
  const up = ch.toUpperCase();
  if (up === "I" || up === "1") return size * 0.38;
  if (up === "L" || up === "J" || up === "T") return size * 0.58;
  if (up === "M" || up === "W") return size * 0.86;
  if (up === "~" || up === " ") return size * 0.44;
  return size * 0.68;
}

export const ElongatedLyricText: React.FC<{
  letters: ElongatedLetter[];
  start: number;
  size: number;
  fillColor?: string;
  stretchColor?: string;
  rot?: number;
}> = ({
  letters,
  start,
  size,
  fillColor = COLORS.white,
  stretchColor = COLORS.pinkSoft,
  rot = -2,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < start) return null;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `rotate(${rot}deg)`,
        whiteSpace: "nowrap",
      }}
    >
      {letters.map((item, idx) => {
        const dt = frame - (start + item.delay);
        if (dt < 0) return null;
        const sp = spring({ frame: dt, fps, config: SPR.pop });
        const op = interpolate(dt, [0, 3], [0, 1], clamp);
        const advance = estimateCharAdvance(item.ch, size);
        const w = advance * Math.min(1.06, sp);
        // Gentle melodic wave on sustained vowel letters
        const waveY = item.stretched
          ? Math.sin(dt * 0.24 - idx * 0.55) * 10
          : Math.sin(dt * 0.16 - idx * 0.4) * 3;
        const tilt = item.stretched
          ? Math.cos(dt * 0.2 - idx * 0.5) * 5
          : 0;
        const scX = item.stretched
          ? 0.72 + sp * 0.34 + Math.sin(dt * 0.22 - idx * 0.6) * 0.04
          : 0.65 + sp * 0.35;
        const scY = 0.65 + sp * 0.35;

        return (
          <span
            key={idx}
            style={{
              display: "inline-flex",
              justifyContent: "center",
              width: `${w.toFixed(1)}px`,
              overflow: "visible",
              flexShrink: 0,
              fontFamily: FONTS.chunky,
              fontWeight: 800,
              fontSize: size,
              lineHeight: 0.96,
              textTransform: "uppercase",
              color: item.stretched ? stretchColor : fillColor,
              WebkitTextStroke: `${Math.round(size * 0.095)}px ${COLORS.ink}`,
              paintOrder: "stroke fill",
              textShadow: "0 9px 0 #1B1B1B",
              opacity: Number(op.toFixed(3)),
              transform: `translateY(${waveY.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scale(${scX.toFixed(3)}, ${scY.toFixed(3)})`,
            }}
          >
            {item.ch}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Enriched Rounded-Corner Anime-Pop Sticker Photo Card (SKILL.md §5C & §14.5):
 * - Keeps smooth 3D tilt responding to SceneShell camera
 * - Soft contact shadow shifting opposite to tilt
 * - 8-10px colored outer border rotating 1.5° out-of-phase with the inner photo
 * - Corner '+' handles pulsing smoothly on music beats
 * - Inner 4-5% Ken-Burns scale independent of outer frame
 */
export const PhotoStickerCard: React.FC<{
  photo: PhotoPlacement;
  width: number;
  height: number;
  borderColor?: string;
  rot?: number;
  rotX?: number;
  rotY?: number;
  enterFrame?: number;
  showHandles?: boolean;
  kenBurnsTo?: number;
  phase?: number;
}> = ({
  photo,
  width,
  height,
  borderColor = COLORS.lavender,
  rot = -3,
  rotX = 0,
  rotY = 0,
  enterFrame = 0,
  showHandles = false,
  kenBurnsTo = 1.05,
  phase = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = useSceneCam();
  const t = Math.max(0, frame - enterFrame);
  const sp = spring({ frame: t, fps, config: SPR.heavy });
  const kb = interpolate(t, [0, 105], [1.0, kenBurnsTo], clamp);
  const scale = 0.86 + sp * 0.14;

  // Gentle 3D tilt combined with SceneShell camera sweep
  const effRotY = rotY + cam.ry * 0.35;
  const effRotX = rotX + cam.rx * 0.35;
  // Out-of-phase colored border rotation (1-2 deg per Section 14.5)
  const borderPhaseRot = Math.sin((frame / 34) * Math.PI * 2 + phase + 1.1) * 1.65;
  // Soft contact shadow offset opposite to camera tilt
  const shadowX = (-effRotY * 1.6 + 8).toFixed(1);
  const shadowY = (effRotX * 1.6 + 22).toFixed(1);
  const handleScale = (1 + cam.beatPulse * 0.16).toFixed(3);

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        transformStyle: "preserve-3d",
        transform: `rotateX(${effRotX.toFixed(2)}deg) rotateY(${effRotY.toFixed(2)}deg) rotateZ(${rot}deg) scale(${scale.toFixed(4)})`,
        boxSizing: "border-box",
      }}
    >
      {/* Soft contact shadow shifting opposite to 3D tilt */}
      <div
        style={{
          position: "absolute",
          inset: 10,
          borderRadius: 42,
          backgroundColor: "rgba(44, 26, 74, 0.22)",
          transform: `translate3d(${shadowX}px, ${shadowY}px, -18px) scale(0.98)`,
          boxShadow: "0 18px 34px rgba(44, 26, 74, 0.24)",
          pointerEvents: "none",
        }}
      />

      {/* Out-of-phase colored border rotating 1-2 deg independently from the photo */}
      <div
        style={{
          position: "absolute",
          inset: -2,
          borderRadius: 44,
          border: `9px solid ${borderColor}`,
          boxShadow: "9px 11px 0 rgba(27, 27, 27, 0.28)",
          transform: `rotateZ(${borderPhaseRot.toFixed(2)}deg)`,
          pointerEvents: "none",
          boxSizing: "border-box",
        }}
      />

      {/* Inner Crisp Photo Frame with independent Ken-Burns */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 38,
          backgroundColor: COLORS.white,
          padding: 8,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 30,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <Img
            src={staticFile(photo.src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: photo.objectPosition,
              transform: `scale(${((photo.zoom ?? 1.0) * kb).toFixed(4)})`,
              transformOrigin: "50% 35%",
            }}
          />
        </div>
      </div>

      {/* '+' Corner Circle Handles pulsing on beats (Section 14.5) */}
      {showHandles && (
        <>
          {[
            { left: -20, top: -20 },
            { right: -20, bottom: -20 },
          ].map((pos, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                ...pos,
                width: 48,
                height: 48,
                borderRadius: "50%",
                backgroundColor: COLORS.white,
                border: `4px solid ${COLORS.ink}`,
                boxShadow: "4px 4px 0 rgba(27,27,27,0.3)",
                transform: `scale(${handleScale})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONTS.chunky,
                fontWeight: 800,
                fontSize: 30,
                color: COLORS.purple,
              }}
            >
              +
            </div>
          ))}
        </>
      )}
    </div>
  );
};

/**
 * Hand Pointer Cursor + Click Ring (SKILL.md §9.7)
 */
export const CursorHand: React.FC<{
  x: number;
  y: number;
  clickAt?: number;
  size?: number;
}> = ({ x, y, clickAt = -999, size = 76 }) => {
  const frame = useCurrentFrame();
  const dt = frame - clickAt;
  const clickSquash =
    dt >= 0 && dt <= 4
      ? interpolate(dt, [0, 1.5, 4], [1, 0.82, 1], clamp)
      : 1;
  const ringP =
    dt >= 0 && dt <= 10 ? interpolate(dt, [0, 10], [0, 1], clamp) : -1;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
      }}
    >
      {ringP >= 0 && (
        <div
          style={{
            position: "absolute",
            left: -26,
            top: -26,
            width: 52,
            height: 52,
            borderRadius: "50%",
            border: `5px solid ${COLORS.purple}`,
            transform: `scale(${(0.6 + ringP * 1.1).toFixed(3)})`,
            opacity: Number((1 - ringP).toFixed(3)),
          }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        style={{
          transform: `translate(-14px, -6px) scale(${clickSquash.toFixed(3)})`,
          filter: "drop-shadow(4px 6px 0 rgba(27,27,27,0.28))",
        }}
        aria-hidden="true"
      >
        <path
          d="M22 6 C25 6 27 8 27 12 L27 26 C29 24 33 24 35 27 C37 25 41 25 43 28 C45 27 49 28 50 32 L50 43 C50 52 43 58 34 58 L26 58 C18 58 14 52 12 45 L7 34 C5 30 8 26 12 27 C15 28 17 31 18 33 L18 12 C18 8 19.5 6 22 6 Z"
          fill={COLORS.white}
          stroke={COLORS.ink}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/**
 * Simple Cute Vector Lipstick Sticker (for "lipstik merah / make up" metaphor)
 */
export const LipstickVectorSticker: React.FC<{
  size?: number;
  rot?: number;
}> = ({ size = 128, rot = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    style={{
      transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(6px 7px 0 rgba(27,27,27,0.28))",
    }}
    aria-hidden="true"
  >
    {/* Red lipstick tip */}
    <path
      d="M46 46 L46 22 C46 12 64 8 74 20 L74 46 Z"
      fill={COLORS.lipRed}
      stroke={COLORS.ink}
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <path d="M53 24 L53 40" stroke="#FFA3B8" strokeWidth="4" strokeLinecap="round" />
    {/* Gold/Cream collar */}
    <rect
      x="41"
      y="46"
      width="38"
      height="20"
      rx="5"
      fill={COLORS.cream}
      stroke={COLORS.ink}
      strokeWidth="5"
    />
    {/* Pink/Purple case */}
    <rect
      x="36"
      y="66"
      width="48"
      height="42"
      rx="10"
      fill={COLORS.lavender}
      stroke={COLORS.ink}
      strokeWidth="5"
    />
    <rect x="44" y="74" width="8" height="24" rx="4" fill="rgba(255,255,255,0.55)" />
  </svg>
);

/**
 * Simple Cute Vector Lips Sticker (for "make up / wajahmu" metaphor)
 */
export const LipsVectorSticker: React.FC<{ size?: number; rot?: number }> = ({
  size = 122,
  rot = -12,
}) => (
  <svg
    width={size}
    height={size * 0.65}
    viewBox="0 0 140 90"
    style={{
      transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(6px 7px 0 rgba(27,27,27,0.26))",
    }}
    aria-hidden="true"
  >
    <path
      d="M12 45 C30 18 52 14 70 28 C88 14 110 18 128 45 C110 74 88 80 70 76 C52 80 30 74 12 45 Z"
      fill={COLORS.lipRed}
      stroke={COLORS.ink}
      strokeWidth="5.5"
      strokeLinejoin="round"
    />
    <path
      d="M28 46 Q70 55 112 46"
      fill="none"
      stroke={COLORS.ink}
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    <ellipse cx="48" cy="36" rx="9" ry="4" fill="rgba(255,255,255,0.55)" />
  </svg>
);

/**
 * Cute Outlined Heart Vector Sticker (for "kau mencuri hatiku" & "lembut hati")
 */
export const HeartVectorSticker: React.FC<{
  size?: number;
  fill?: string;
  rot?: number;
}> = ({ size = 110, fill = COLORS.pink, rot = 0 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    style={{
      transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(6px 7px 0 rgba(27,27,27,0.26))",
    }}
    aria-hidden="true"
  >
    <path
      d="M50 86 C26 68 10 52 10 34 C10 20 21 10 34 10 C42 10 47 14 50 20 C53 14 58 10 66 10 C79 10 90 20 90 34 C90 52 74 68 50 86 Z"
      fill={fill}
      stroke={COLORS.ink}
      strokeWidth="5.5"
      strokeLinejoin="round"
    />
    <path
      d="M25 31 C25 24 31 20 37 21"
      fill="none"
      stroke="rgba(255,255,255,0.72)"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Cute Outlined Music Note Doodle Sticker (for Intro beat pop-ins per Section 14.6)
 */
export const MusicNoteSticker: React.FC<{
  size?: number;
  fill?: string;
  rot?: number;
}> = ({ size = 96, fill = COLORS.purple, rot = 0 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    style={{
      transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(5px 6px 0 rgba(27,27,27,0.26))",
    }}
    aria-hidden="true"
  >
    <path
      d="M42 72 L42 24 L82 14 L82 62"
      fill="none"
      stroke={COLORS.ink}
      strokeWidth="11"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M42 72 L42 24 L82 14 L82 62"
      fill="none"
      stroke={fill}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <ellipse
      cx="31"
      cy="74"
      rx="14"
      ry="11"
      transform="rotate(-18 31 74)"
      fill={fill}
      stroke={COLORS.ink}
      strokeWidth="5"
    />
    <ellipse
      cx="71"
      cy="64"
      rx="14"
      ry="11"
      transform="rotate(-18 71 64)"
      fill={COLORS.pink}
      stroke={COLORS.ink}
      strokeWidth="5"
    />
  </svg>
);

/**
 * Cute 4-Point Star Sticker (for Intro doodles & orbiting accents)
 */
export const StarDoodleSticker: React.FC<{
  size?: number;
  fill?: string;
  rot?: number;
}> = ({ size = 86, fill = COLORS.tinyAccentGold, rot = 0 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    style={{
      transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(5px 6px 0 rgba(27,27,27,0.24))",
    }}
    aria-hidden="true"
  >
    <path
      d="M40 5 C44 28 52 36 75 40 C52 44 44 52 40 75 C36 52 28 44 5 40 C28 36 36 28 40 5 Z"
      fill={fill}
      stroke={COLORS.ink}
      strokeWidth="5"
      strokeLinejoin="round"
    />
  </svg>
);
