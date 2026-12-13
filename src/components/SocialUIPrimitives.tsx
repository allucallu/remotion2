import React from "react";
import { Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import {
  EASINGS,
  FONTS,
  PALETTE,
  PhotoSlot,
  WorldStation,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { MotionTile } from "../rig/MotionTile";
import {
  getDropRecoilShake,
  getKickPulse,
  getSnarePulse,
} from "../rig/beatHelpers";

export interface UIWordToken {
  text: string;
  startFrame: number;
  endFrame?: number;
  fontSize?: number;
  role?: "ui" | "display" | "serif";
  accentColor?: string;
  pillBg?: string;
}

export const StationAnchor3D: React.FC<{
  station: WorldStation;
  cam: SampledCamera;
  children: React.ReactNode;
}> = ({ station, cam, children }) => {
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
        transformStyle: "preserve-3d",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {children}
    </div>
  );
};

function uiFontCss(role: "ui" | "display" | "serif" = "ui"): React.CSSProperties {
  switch (role) {
    case "display":
      return {
        fontFamily: FONTS.display,
        fontWeight: 800,
        letterSpacing: "-0.015em",
        lineHeight: 1.05,
      };
    case "serif":
      return {
        fontFamily: FONTS.serif,
        fontWeight: 700,
        fontStyle: "italic",
        letterSpacing: "0.005em",
        lineHeight: 1.08,
      };
    default:
      return {
        fontFamily: FONTS.ui,
        fontWeight: 700,
        letterSpacing: "-0.01em",
        lineHeight: 1.1,
      };
  }
}

/**
 * Word-by-Word Beat-Synced Stream with Active-Word Pop Highlight (white-space: nowrap).
 */
export const UIWordStream: React.FC<{
  words: UIWordToken[];
  frame: number;
  baseColor?: string;
  defaultSize?: number;
  gap?: number;
  activeHighlight?: boolean;
}> = ({
  words,
  frame,
  baseColor = PALETTE.slateNavy,
  defaultSize = 44,
  gap = 15,
  activeHighlight = true,
}) => {
  const { fps } = useVideoConfig();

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

        const pop = spring({
          frame: local,
          fps,
          config: { mass: 0.65, stiffness: 255, damping: 14 },
        });

        const nextStart =
          w.endFrame ?? (idx < words.length - 1 ? words[idx + 1].startFrame : 99999);
        const isActive = activeHighlight && frame < nextStart;
        const pastLocal = Math.max(0, frame - nextStart);

        const activeScale = isActive
          ? interpolate(pop, [0, 1], [0.8, 1.06])
          : interpolate(pastLocal, [0, 10], [1.06, 0.99], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.snapOut,
            });

        const opacity = interpolate(local, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const y = interpolate(pop, [0, 1], [16, 0]);
        const textColor =
          isActive && w.accentColor ? w.accentColor : w.pillBg ? PALETTE.slateNavy : baseColor;

        return (
          <span
            key={`${w.text}_${idx}`}
            style={{
              display: "inline-block",
              whiteSpace: "nowrap",
              fontSize: w.fontSize ?? defaultSize,
              color: textColor,
              backgroundColor: w.pillBg,
              padding: w.pillBg ? "3px 16px" : "0 3px",
              margin: isActive ? "0 5px" : "0 1px",
              borderRadius: w.pillBg ? 999 : undefined,
              opacity,
              transform: `translate3d(0px, ${y.toFixed(1)}px, 0px) scale(${activeScale.toFixed(4)})`,
              transformOrigin: "50% 68%",
              ...uiFontCss(w.role),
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
 * Tiny Circular 1:1 Face-Calibrated Avatar for Frosted UI Cards.
 */
export const MiniAvatar: React.FC<{
  slot: PhotoSlot;
  size?: number;
  ringColor?: string;
}> = ({ slot, size = 48, ringColor = PALETTE.softPeriwinkle }) => {
  const ox = slot.offsetX ?? 0;
  const oy = slot.offsetY ?? 0;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        border: `2.5px solid ${ringColor}`,
        boxShadow: "0 4px 12px rgba(36, 41, 61, 0.12)",
        flexShrink: 0,
        backgroundColor: PALETTE.cloudLavender,
      }}
    >
      <Img
        src={staticFile(slot.src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: slot.focalPoint,
          transform: `translate3d(${ox}%, ${oy}%, 0px) scale(${slot.cropZoom.toFixed(3)})`,
          display: "block",
        }}
      />
    </div>
  );
};

/**
 * Soft Vector Double-Checkmark Icon for Outgoing Chat Bubbles.
 */
const DoubleCheckIcon: React.FC<{ color?: string }> = ({
  color = PALETTE.periwinkleDeep,
}) => (
  <svg width={20} height={14} viewBox="0 0 24 16" aria-hidden="true">
    <path
      d="M2 8.5 L6.5 13 L15 3.5"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 8.5 L13 13 L21.5 3.5"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Floating Soft Pastel Heart Sticker.
 */
export const SoftHeartIcon: React.FC<{
  size?: number;
  fill?: string;
  style?: React.CSSProperties;
}> = ({ size = 28, fill = PALETTE.roseDeep, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    style={{ pointerEvents: "none", ...style }}
    aria-hidden="true"
  >
    <path
      d="M32 56 C29 53 8 38 8 22 C8 13 15 7 23 7 C28 7 31 10 32 13 C33 10 36 7 41 7 C49 7 56 13 56 22 C56 38 35 53 32 56 Z"
      fill={fill}
    />
  </svg>
);

/**
 * Floating 4-Point Pastel Sparkle Sticker.
 */
export const SoftSparkleIcon: React.FC<{
  size?: number;
  fill?: string;
  style?: React.CSSProperties;
}> = ({ size = 30, fill = PALETTE.softPeriwinkle, style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    style={{ pointerEvents: "none", ...style }}
    aria-hidden="true"
  >
    <path
      d="M32 4 C34 22 42 30 60 32 C42 34 34 42 32 60 C30 42 22 34 4 32 C22 30 30 22 32 4 Z"
      fill={fill}
    />
  </svg>
);

/**
 * STASIUN 1 — 3D Soft Glassmorphic Search Bar UI (00:00 - 05:70):
 * - Frosted pill search bar with magnifying icon + deterministic blinking cursor
 * - Words appear one-by-one synced to beat ("Yang" -> "ditunggu")
 * - Dropdown autocomplete cards spring open on kick ("kini telah" -> "DATANG!" + mini avatar!)
 */
export const FrostedSearchUI3D: React.FC<{
  frame: number;
  avatarSlot: PhotoSlot;
}> = ({ frame, avatarSlot }) => {
  const { fps } = useVideoConfig();
  const kick = getKickPulse(frame);

  // Deterministic blinking cursor (60fps -> blinks every 16 frames)
  const cursorVisible = Math.floor(frame / 16) % 2 === 0;

  const barPop = spring({
    frame,
    fps,
    config: { mass: 0.78, stiffness: 200, damping: 15 },
  });

  const drop1Pop = spring({
    frame: Math.max(0, frame - 196),
    fps,
    config: { mass: 0.7, stiffness: 225, damping: 14 },
  });

  const drop2Pop = spring({
    frame: Math.max(0, frame - 270),
    fps,
    config: { mass: 0.68, stiffness: 235, damping: 13 },
  });

  // Subtle 3D float depth layer offset
  const cardBreath = 1 + kick.energy * 0.025;

  return (
    <div
      style={{
        width: 680,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
        transform: `scale(${(interpolate(barPop, [0, 1], [0.8, 1]) * cardBreath).toFixed(4)})`,
        transformStyle: "preserve-3d",
      }}
    >
      {/* 3D Frosted Glass Search Input Pill */}
      <div
        style={{
          width: "100%",
          height: 108,
          borderRadius: 999,
          backgroundColor: PALETTE.frostedGlass,
          backdropFilter: "blur(22px)",
          border: `2.5px solid ${PALETTE.frostedBorder}`,
          boxShadow:
            "0 26px 60px rgba(82, 116, 226, 0.16), inset 0 2px 2px rgba(255,255,255,0.95)",
          padding: "0 34px",
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        {/* Soft Magnifying Glass Vector Icon */}
        <svg width={36} height={36} viewBox="0 0 36 36" aria-hidden="true" style={{ flexShrink: 0 }}>
          <circle
            cx="15.5"
            cy="15.5"
            r="10"
            fill="none"
            stroke={PALETTE.periwinkleDeep}
            strokeWidth="3.5"
          />
          <line
            x1="23"
            y1="23"
            x2="31"
            y2="31"
            stroke={PALETTE.periwinkleDeep}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </svg>

        {/* Word-by-word typed search query + deterministic blinking cursor */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            flex: 1,
          }}
        >
          <UIWordStream
            frame={frame}
            defaultSize={46}
            gap={14}
            words={[
              { text: "Yang", startFrame: 76, endFrame: 103, role: "serif", accentColor: PALETTE.roseDeep, fontSize: 50 },
              { text: "ditunggu", startFrame: 103, endFrame: 198, role: "display", accentColor: PALETTE.periwinkleDeep, fontSize: 50 },
            ]}
          />
          <div
            style={{
              width: 4,
              height: 44,
              borderRadius: 99,
              backgroundColor: PALETTE.periwinkleDeep,
              opacity: cursorVisible ? 0.92 : 0.08,
            }}
          />
        </div>

        {/* Soft Glowing Voice/Sparkle Action Pill */}
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${PALETTE.softPeriwinkle} 0%, ${PALETTE.softPeachPink} 100%)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <SoftSparkleIcon size={28} fill={PALETTE.pureWhite} />
        </div>
      </div>

      {/* Fixed-Height Dropdown Autocomplete Tray (prevents search bar vertical jump!) */}
      <div
        style={{
          width: "96%",
          height: 270,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          justifyContent: "flex-start",
        }}
      >
        {/* Dropdown Row 1 (f196): "kini telah" */}
        {frame >= 196 && (
          <div
            style={{
              width: "100%",
              padding: "22px 30px",
              borderRadius: 30,
              backgroundColor: "rgba(255, 255, 255, 0.86)",
              backdropFilter: "blur(20px)",
              border: `2px solid ${PALETTE.frostedBorder}`,
              boxShadow: "0 20px 46px rgba(82, 116, 226, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: interpolate(frame - 196, [0, 5], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(0px, ${interpolate(drop1Pop, [0, 1], [-26, 0]).toFixed(1)}px, 0px) scale(${interpolate(drop1Pop, [0, 1], [0.88, 1]).toFixed(4)})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  backgroundColor: PALETTE.softPeriwinkle,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <SoftSparkleIcon size={22} fill={PALETTE.pureWhite} />
              </div>
              <UIWordStream
                frame={frame}
                defaultSize={46}
                gap={14}
                words={[
                  { text: "kini", startFrame: 198, endFrame: 230, role: "ui", accentColor: PALETTE.periwinkleDeep },
                  { text: "telah", startFrame: 230, endFrame: 272, role: "serif", accentColor: PALETTE.roseDeep, fontSize: 50 },
                ]}
              />
            </div>
            <DoubleCheckIcon color={PALETTE.periwinkleDeep} />
          </div>
        )}

        {/* Dropdown Row 2 (f270): Highlighted Peach-Pink Result "DATANG!" + mini circular avatar */}
        {frame >= 270 && (
          <div
            style={{
              width: "100%",
              padding: "22px 30px",
              borderRadius: 30,
              background: `linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(255,199,216,0.72) 100%)`,
              backdropFilter: "blur(20px)",
              border: `2.5px solid ${PALETTE.frostedBorder}`,
              boxShadow:
                "0 24px 54px rgba(225, 97, 142, 0.22), 0 0 36px rgba(255, 199, 216, 0.55)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: interpolate(frame - 270, [0, 5], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              transform: `translate3d(0px, ${interpolate(drop2Pop, [0, 1], [-28, 0]).toFixed(1)}px, 24px) scale(${interpolate(drop2Pop, [0, 1], [0.84, 1]).toFixed(4)})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <MiniAvatar slot={avatarSlot} size={58} ringColor={PALETTE.pureWhite} />
              <UIWordStream
                frame={frame}
                defaultSize={58}
                words={[
                  {
                    text: "DATANG!",
                    startFrame: 272,
                    endFrame: 350,
                    role: "display",
                    accentColor: PALETTE.slateNavy,
                    fontSize: 60,
                  },
                ]}
              />
            </div>
            <SoftHeartIcon size={36} fill={PALETTE.roseDeep} />
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * STASIUN 2 — 3D Soft Frosted Chat Bubble (Incoming White / Outgoing Periwinkle or Peach-Pink).
 */
export const ChatBubble3D: React.FC<{
  side: "incoming" | "outgoing";
  tone?: "white" | "periwinkle" | "peach";
  frame: number;
  startFrame: number;
  words: UIWordToken[];
  avatarSlot?: PhotoSlot;
}> = ({
  side,
  tone = side === "incoming" ? "white" : "periwinkle",
  frame,
  startFrame,
  words,
  avatarSlot,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.72, stiffness: 230, damping: 14 },
  });

  const bg =
    tone === "periwinkle"
      ? "linear-gradient(135deg, rgba(184, 206, 255, 0.90) 0%, rgba(210, 224, 255, 0.88) 100%)"
      : tone === "peach"
      ? "linear-gradient(135deg, rgba(255, 199, 216, 0.90) 0%, rgba(255, 222, 232, 0.88) 100%)"
      : PALETTE.frostedGlass;

  const slideX = interpolate(pop, [0, 1], [side === "incoming" ? -64 : 64, 0]);
  const scale = interpolate(pop, [0, 1], [0.78, 1]);
  const opacity = interpolate(local, [0, 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: 12,
        justifyContent: side === "incoming" ? "flex-start" : "flex-end",
        width: "100%",
        opacity,
        transform: `translate3d(${slideX.toFixed(1)}px, 0px, 0px) scale(${scale.toFixed(4)})`,
        transformOrigin: side === "incoming" ? "0% 50%" : "100% 50%",
      }}
    >
      {side === "incoming" && avatarSlot && (
        <MiniAvatar slot={avatarSlot} size={46} ringColor={PALETTE.pureWhite} />
      )}

      <div
        style={{
          padding: "18px 28px",
          borderRadius: 30,
          borderBottomLeftRadius: side === "incoming" ? 8 : 30,
          borderBottomRightRadius: side === "outgoing" ? 8 : 30,
          background: bg,
          backdropFilter: "blur(18px)",
          border: `2px solid ${PALETTE.frostedBorder}`,
          boxShadow:
            "0 18px 42px rgba(36, 41, 61, 0.11), inset 0 2px 2px rgba(255,255,255,0.8)",
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <UIWordStream frame={frame} words={words} defaultSize={42} gap={15} />
        {side === "outgoing" && (
          <div style={{ alignSelf: "flex-end", marginBottom: 4 }}>
            <DoubleCheckIcon
              color={tone === "peach" ? PALETTE.roseDeep : PALETTE.periwinkleDeep}
            />
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * STASIUN 2 — 1:1 Photo Message Card inside 3D Chat Thread (Zero captions inside frame!).
 */
export const ChatPhotoCard3D: React.FC<{
  slot: PhotoSlot;
  frame: number;
  startFrame: number;
  photoSize?: number;
  align?: "left" | "right" | "center";
  reactionColor?: string;
}> = ({
  slot,
  frame,
  startFrame,
  photoSize = 365,
  align = "left",
  reactionColor = PALETTE.roseDeep,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.74, stiffness: 220, damping: 14 },
  });
  const reactPop = spring({
    frame: Math.max(0, local - 10),
    fps,
    config: { mass: 0.65, stiffness: 260, damping: 12 },
  });

  const ox = slot.offsetX ?? 0;
  const oy = slot.offsetY ?? 0;
  const innerZoom = slot.cropZoom * (1 + kick.energy * 0.02);

  return (
    <div
      style={{
        position: "relative",
        padding: 12,
        borderRadius: 30,
        borderBottomLeftRadius: align === "left" ? 10 : 30,
        borderBottomRightRadius: align === "right" ? 10 : 30,
        backgroundColor: PALETTE.frostedGlass,
        backdropFilter: "blur(20px)",
        border: `2.5px solid ${PALETTE.frostedBorder}`,
        boxShadow:
          "0 26px 58px rgba(82, 116, 226, 0.16), inset 0 2px 2px rgba(255,255,255,0.95)",
        opacity: interpolate(local, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        transform: `scale(${interpolate(pop, [0, 1], [0.68, 1]).toFixed(4)}) rotateZ(${(snare.energy * snare.signedDirection * 1.4).toFixed(2)}deg)`,
      }}
    >
      {/* STRICT 1:1 SQUARE PHOTO CONTAINER WITH 3x3 MIRRORED MOTION TILE */}
      <div
        style={{
          width: photoSize,
          height: photoSize,
          aspectRatio: "1 / 1",
          overflow: "hidden",
          borderRadius: 22,
          position: "relative",
          backgroundColor: PALETTE.cloudLavender,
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
              transform: `translate3d(${ox}%, ${oy}%, 0px) scale(${innerZoom.toFixed(4)})`,
              transformOrigin: "50% 50%",
              display: "block",
            }}
          />
        </MotionTile>
      </div>

      {/* Floating Pastel Reaction Pill bouncing out on corner */}
      <div
        style={{
          position: "absolute",
          right: -16,
          bottom: -14,
          padding: "8px 16px",
          borderRadius: 999,
          backgroundColor: PALETTE.pureWhite,
          border: `2px solid ${PALETTE.frostedBorder}`,
          boxShadow: "0 10px 26px rgba(225, 97, 142, 0.25)",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          transform: `scale(${reactPop.toFixed(4)})`,
        }}
      >
        <SoftHeartIcon size={24} fill={reactionColor} />
        <SoftSparkleIcon size={20} fill={PALETTE.periwinkleDeep} />
      </div>
    </div>
  );
};

/**
 * STASIUN 3 — 3D Glassmorphic Social Media Photo Post Card 1:1:
 * - Minimal frosted chrome header (mini avatar + clean pastel skeleton pills, ZERO fake text!)
 * - Strict 1:1 photo container wrapped in 3x3 Mirrored MotionTile + beat-punch recoil
 * - Animated Glowing Like-Heart button + bursting micro-hearts on beat hits!
 */
export const SocialPostCard3D: React.FC<{
  slot: PhotoSlot;
  frame: number;
  startFrame: number;
  photoSize?: number;
  extraScale?: number;
  likeBurstFrame?: number;
  showChrome?: boolean;
}> = ({
  slot,
  frame,
  startFrame,
  photoSize = 310,
  extraScale = 1,
  likeBurstFrame = startFrame + 6,
  showChrome = true,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const kick = getKickPulse(frame);
  const shake = getDropRecoilShake(frame);
  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.72, stiffness: 230, damping: 14 },
  });

  const likeLocal = frame - likeBurstFrame;
  const likeActive = likeLocal >= 0;
  const likePop = spring({
    frame: Math.max(0, likeLocal),
    fps,
    config: { mass: 0.55, stiffness: 300, damping: 11 },
  });

  const ox = slot.offsetX ?? 0;
  const oy = slot.offsetY ?? 0;
  const innerZoom = slot.cropZoom * (1 + kick.energy * 0.025);
  const innerTileTransform = `translate3d(${(shake.x * 0.45).toFixed(1)}px, ${(shake.y * 0.45).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.6).toFixed(2)}deg)`;

  return (
    <div
      style={{
        position: "relative",
        padding: showChrome ? "12px 12px 14px 12px" : 10,
        borderRadius: 28,
        backgroundColor: "rgba(255, 255, 255, 0.88)",
        backdropFilter: "blur(22px)",
        border: `2.5px solid ${PALETTE.frostedBorder}`,
        boxShadow:
          "0 26px 60px rgba(36, 41, 61, 0.14), 0 0 38px rgba(184, 206, 255, 0.42), inset 0 2px 2px rgba(255,255,255,0.96)",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        opacity: interpolate(local, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        transform: `scale(${(interpolate(pop, [0, 1], [0.7, 1]) * extraScale).toFixed(4)})`,
      }}
    >
      {/* Minimal Visual Frosted Post Header (Zero fake usernames!) */}
      {showChrome && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 4px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <MiniAvatar slot={slot} size={34} ringColor={PALETTE.softPeachPink} />
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <div
                style={{
                  width: 82,
                  height: 8,
                  borderRadius: 99,
                  backgroundColor: "rgba(36, 41, 61, 0.22)",
                }}
              />
              <div
                style={{
                  width: 48,
                  height: 6,
                  borderRadius: 99,
                  backgroundColor: "rgba(82, 116, 226, 0.24)",
                }}
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {[0, 1, 2].map((d) => (
              <div
                key={d}
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  backgroundColor: "rgba(36, 41, 61, 0.28)",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* STRICT 1:1 SQUARE PHOTO CONTAINER WITH 3x3 MIRRORED MOTION TILE */}
      <div
        style={{
          width: photoSize,
          height: photoSize,
          aspectRatio: "1 / 1",
          overflow: "hidden",
          borderRadius: 20,
          position: "relative",
          backgroundColor: PALETTE.cloudLavender,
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

        {/* Soft Specular Glass Sheen */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(130deg, rgba(255,255,255,0.28) 0%, transparent 40%, rgba(184,206,255,0.12) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Minimal Social Post Action Bar with Animated Like-Heart Burst */}
      {showChrome && (
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "2px 6px 0 6px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* Animated Like Heart */}
            <div
              style={{
                position: "relative",
                transform: `scale(${(likeActive ? interpolate(likePop, [0, 1], [0.6, 1.12]) : 1).toFixed(4)})`,
              }}
            >
              <SoftHeartIcon
                size={26}
                fill={likeActive ? PALETTE.roseDeep : "rgba(36, 41, 61, 0.25)"}
              />
              {/* Floating Micro-Heart Burst Particles rising right on beat hit! */}
              {likeActive && likeLocal <= 28 && (
                <>
                  {[-24, -8, 12, 26].map((dx, i) => {
                    const bp = interpolate(likeLocal, [0, 28], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      easing: EASINGS.punchIn,
                    });
                    const by = interpolate(bp, [0, 1], [0, -56 - i * 10]);
                    const bop = interpolate(bp, [0, 0.2, 1], [0, 1, 0]);
                    return (
                      <div
                        key={i}
                        style={{
                          position: "absolute",
                          left: 6,
                          top: 0,
                          opacity: bop,
                          transform: `translate3d(${(dx * bp).toFixed(1)}px, ${by.toFixed(1)}px, 0px) scale(${(0.75 + i * 0.08).toFixed(2)})`,
                        }}
                      >
                        <SoftHeartIcon
                          size={16}
                          fill={i % 2 === 0 ? PALETTE.roseDeep : PALETTE.periwinkleDeep}
                        />
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            {/* Minimal Comment Bubble Icon */}
            <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
                fill="none"
                stroke={PALETTE.mutedSlate}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Minimal Bookmark Icon */}
          <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
              fill="none"
              stroke={PALETTE.mutedSlate}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};

/**
 * STASIUN 3 — Frosted Glass Live Comment Notification Pill with Word-by-Word Pop!
 */
export const LiveCommentCard3D: React.FC<{
  avatarSlot: PhotoSlot;
  frame: number;
  startFrame: number;
  words: UIWordToken[];
  tint?: "white" | "periwinkle" | "peach";
}> = ({ avatarSlot, frame, startFrame, words, tint = "white" }) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.68, stiffness: 240, damping: 14 },
  });

  const bg =
    tint === "periwinkle"
      ? "rgba(210, 224, 255, 0.88)"
      : tint === "peach"
      ? "rgba(255, 214, 228, 0.88)"
      : "rgba(255, 255, 255, 0.88)";

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        padding: "13px 26px 13px 16px",
        borderRadius: 999,
        backgroundColor: bg,
        backdropFilter: "blur(18px)",
        border: `2px solid ${PALETTE.frostedBorder}`,
        boxShadow:
          "0 16px 38px rgba(36, 41, 61, 0.12), inset 0 1px 2px rgba(255,255,255,0.92)",
        opacity: interpolate(local, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        transform: `translate3d(0px, ${interpolate(pop, [0, 1], [26, 0]).toFixed(1)}px, 0px) scale(${interpolate(pop, [0, 1], [0.82, 1]).toFixed(4)})`,
      }}
    >
      <MiniAvatar slot={avatarSlot} size={44} ringColor={PALETTE.pureWhite} />
      <UIWordStream frame={frame} words={words} defaultSize={40} gap={14} />
    </div>
  );
};
