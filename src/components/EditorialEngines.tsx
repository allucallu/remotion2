import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";
import {
  EASINGS,
  EditorialPhotoItem,
  EditorialStation,
  FONTS,
  PALETTE,
  VIDEO_CONFIG,
} from "../presets/mvConfig";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";
import { MotionTile } from "../rig/MotionTile";
import { SampledCamera } from "../rig/WorldCamera";

export const StationAnchor: React.FC<{
  station: EditorialStation;
  cam: SampledCamera;
  children: React.ReactNode;
}> = ({ station, cam, children }) => {
  const driftY = Math.sin(cam.frame * 0.045 + station.x * 0.002) * 5;
  return (
    <div
      style={{
        position: "absolute",
        left: station.x,
        top: station.y,
        transform: `translate3d(-50%, -50%, 0px) translate3d(0px, ${driftY.toFixed(1)}px, 0px) rotateZ(${station.rotZ}deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
};

export interface SlitWordSpec {
  text: string;
  startFrame: number;
  fontSize: number;
  role: "architect" | "romance";
  color?: string;
  invertBg?: string;
  fromDir?: "up" | "down";
}

/**
 * ENGINE 1 — Slit-Mask Reveal + Tracking Compression Snap (0.35em -> -0.03em):
 * Words slide cleanly out of invisible overflow masks word-by-word synced to 132.51 BPM.
 */
export const SlitTrackingLine: React.FC<{
  words: SlitWordSpec[];
  frame: number;
  gap?: number;
  align?: "center" | "baseline";
}> = ({ words, frame, gap = 22, align = "baseline" }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: align,
        justifyContent: "center",
        gap,
        whiteSpace: "nowrap",
      }}
    >
      {words.map((w, idx) => {
        const local = frame - w.startFrame;
        if (local < 0) return null;

        const p = interpolate(local, [0, 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });

        const dirMult = w.fromDir === "down" ? -1 : 1;
        const slideY = interpolate(p, [0, 1], [dirMult * 115, 0]);

        const trackEm =
          w.role === "architect"
            ? interpolate(p, [0, 1], [0.35, -0.03])
            : interpolate(p, [0, 1], [0.22, 0.0]);

        const isArch = w.role === "architect";
        const textColor = w.color ?? PALETTE.mochaPlum;

        return (
          <div
            key={`${w.text}_${idx}`}
            style={{
              overflow: "hidden",
              padding: w.invertBg ? "2px 4px" : "4px 6px",
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily: isArch ? FONTS.architect : FONTS.romance,
                fontWeight: isArch ? 900 : 400,
                fontStyle: isArch ? "normal" : "italic",
                fontSize: w.fontSize,
                lineHeight: isArch ? 0.92 : 1.05,
                letterSpacing: `${trackEm.toFixed(3)}em`,
                color: textColor,
                backgroundColor: w.invertBg,
                borderRadius: w.invertBg ? 3 : 0,
                padding: w.invertBg ? "6px 20px 8px 20px" : undefined,
                whiteSpace: "nowrap",
                transform: `translate3d(0px, ${slideY.toFixed(1)}%, 0px)`,
                opacity: interpolate(local, [0, 4], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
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
 * ENGINE 2 — Live Opposing Split-Curtain Panel Typography:
 * Two opposing clip-path: inset(...) color panels slice directly across bold architectural
 * display letters on beat, inverting Porcelain / Silk Sand / Dusty Rose / Mocha-Plum contrast.
 */
export const SplitCurtainTextBlock: React.FC<{
  text: string;
  frame: number;
  startFrame: number;
  invertFrame: number;
  fontSize: number;
  baseBg?: string;
  baseText?: string;
  panelABg?: string;
  panelAText?: string;
  panelBBg?: string;
  panelBText?: string;
  orientation?: "vertical" | "horizontal";
}> = ({
  text,
  frame,
  startFrame,
  invertFrame,
  fontSize,
  baseBg = PALETTE.porcelainPure,
  baseText = PALETTE.mochaPlum,
  panelABg = PALETTE.silkSand,
  panelAText = PALETTE.mochaPlum,
  panelBBg = PALETTE.dustyRose,
  panelBText = PALETTE.mochaPlum,
  orientation = "vertical",
}) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const enterP = interpolate(local, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const splitP = interpolate(frame, [invertFrame, invertFrame + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });

  const trackEm = `${interpolate(enterP, [0, 1], [0.35, -0.03]).toFixed(3)}em`;
  const enterY = interpolate(enterP, [0, 1], [92, 0]);
  const slideOffset = interpolate(splitP, [0, 0.5, 1], [0, 16, 0]);

  const panelAClip =
    orientation === "vertical"
      ? `inset(0% ${(100 - splitP * 54).toFixed(2)}% 0% 0%)`
      : `inset(0% 0% ${(100 - splitP * 54).toFixed(2)}% 0%)`;

  const panelBClip =
    orientation === "vertical"
      ? `inset(0% 0% 0% ${(100 - splitP * 46).toFixed(2)}%)`
      : `inset(${(100 - splitP * 46).toFixed(2)}% 0% 0% 0%)`;

  const sharedTextStyle: React.CSSProperties = {
    fontFamily: FONTS.architect,
    fontWeight: 900,
    fontSize,
    lineHeight: 0.9,
    letterSpacing: trackEm,
    whiteSpace: "nowrap",
    padding: "12px 26px 14px 26px",
    display: "block",
  };

  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        overflow: "hidden",
        borderRadius: 4,
        backgroundColor: baseBg,
        boxShadow: "0 14px 36px rgba(51, 40, 46, 0.08)",
        transform: `translate3d(0px, ${enterY.toFixed(1)}%, 0px)`,
      }}
    >
      <span style={{ ...sharedTextStyle, color: baseText }}>{text}</span>

      {splitP > 0.005 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: panelABg,
            clipPath: panelAClip,
            transform: `translate3d(0px, ${(-slideOffset).toFixed(1)}px, 0px)`,
            pointerEvents: "none",
          }}
        >
          <span style={{ ...sharedTextStyle, color: panelAText }}>{text}</span>
        </div>
      )}

      {splitP > 0.005 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: panelBBg,
            clipPath: panelBClip,
            transform: `translate3d(0px, ${slideOffset.toFixed(1)}px, 0px)`,
            pointerEvents: "none",
          }}
        >
          <span style={{ ...sharedTextStyle, color: panelBText }}>{text}</span>
        </div>
      )}
    </div>
  );
};

/**
 * ENGINE 3 — Babak 1 Frameless 1:1 Split-Curtain Photo Window:
 * Strictly 1:1 square, borderRadius: 6px, NO Polaroid border / tape / sticker.
 * Two Sand/Rose architectural curtains part left-right on beat revealing the photo
 * with subtle zoom-settle (1.12 -> 1.0) on top of individual face focalPoint & cropZoom,
 * protected by MotionTile 3x3 mirrored.
 */
export const SplitCurtainPhotoWindow: React.FC<{
  photo: EditorialPhotoItem;
  frame: number;
  revealFrame: number;
  size?: number;
  leftCurtainColor?: string;
  rightCurtainColor?: string;
}> = ({
  photo,
  frame,
  revealFrame,
  size = 520,
  leftCurtainColor = PALETTE.silkSand,
  rightCurtainColor = PALETTE.dustyRose,
}) => {
  const local = frame - revealFrame;
  if (local < -6) return null;

  const openP = interpolate(local, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });

  // Subtle zoom-settle (1.12 -> 1.00) while gently breathing on kick
  const settleScale = interpolate(local, [0, 46], [1.12, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const kick = getKickPulse(frame);
  const breath = 1 + kick.energy * 0.025;
  const totalImgScale = photo.cropZoom * settleScale * breath;
  const microRot = Math.sin(frame * 0.035 + revealFrame) * 0.9;

  const leftSlide = interpolate(openP, [0, 1], [0, -104]);
  const rightSlide = interpolate(openP, [0, 1], [0, 104]);

  const containerOpacity = interpolate(local, [-4, 2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        aspectRatio: "1 / 1",
        borderRadius: 6,
        overflow: "hidden",
        backgroundColor: photo.toneBg,
        boxShadow:
          "0 24px 56px rgba(51, 40, 46, 0.14), 0 0 0 1px rgba(51, 40, 46, 0.07)",
        opacity: containerOpacity,
      }}
    >
      <MotionTile
        width={size}
        height={size}
        transform={`rotateZ(${microRot.toFixed(2)}deg)`}
        enabled
      >
        <div
          style={{
            width: size,
            height: size,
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
              objectPosition: photo.focalPoint,
              transform: `translate(${photo.shiftX ?? 0}%, ${photo.shiftY ?? 0}%) scale(${totalImgScale.toFixed(4)})`,
              transformOrigin: "50% 50%",
              filter: "contrast(1.03) saturate(0.96) brightness(1.02)",
            }}
          />
        </div>
      </MotionTile>

      {/* Left Architectural Curtain parting left */}
      {openP < 0.995 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            width: "51%",
            backgroundColor: leftCurtainColor,
            transform: `translate3d(${leftSlide.toFixed(2)}%, 0px, 0px)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Right Architectural Curtain parting right */}
      {openP < 0.995 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            right: 0,
            width: "51%",
            backgroundColor: rightCurtainColor,
            transform: `translate3d(${rightSlide.toFixed(2)}%, 0px, 0px)`,
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );
};

/**
 * ENGINE 4 — Babak 2 Venetian Blind 1:1 Photo Slice (6 horizontal staggered strips):
 * 6 horizontal slats open sequentially with 2-frame stagger revealing a 1:1 frameless photo
 * behind the 3D Z-Tunnel typography layer. Protected by MotionTile 3x3 mirrored.
 */
export const VenetianBlindPhotoSlice: React.FC<{
  photo: EditorialPhotoItem;
  frame: number;
  revealFrame: number;
  size?: number;
}> = ({ photo, frame, revealFrame, size = 540 }) => {
  const local = frame - revealFrame;
  if (local < -4) return null;

  const slats = 6;
  const slatHeightPct = 100 / slats;
  const settleScale = interpolate(local, [0, 42], [1.1, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const kick = getKickPulse(frame);
  const totalImgScale = photo.cropZoom * settleScale * (1 + kick.energy * 0.025);
  const microRot = Math.sin(frame * 0.03 + revealFrame) * 0.8;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        aspectRatio: "1 / 1",
        borderRadius: 6,
        overflow: "hidden",
        backgroundColor: PALETTE.silkSand,
        boxShadow:
          "0 26px 60px rgba(51, 40, 46, 0.13), 0 0 0 1px rgba(51, 40, 46, 0.07)",
      }}
    >
      <MotionTile
        width={size}
        height={size}
        transform={`rotateZ(${microRot.toFixed(2)}deg)`}
        enabled
      >
        <div style={{ width: size, height: size, overflow: "hidden" }}>
          <Img
            src={staticFile(photo.src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: photo.focalPoint,
              transform: `translate(${photo.shiftX ?? 0}%, ${photo.shiftY ?? 0}%) scale(${totalImgScale.toFixed(4)})`,
              transformOrigin: "50% 50%",
              filter: "contrast(1.03) saturate(0.95) brightness(1.03)",
            }}
          />
        </div>
      </MotionTile>

      {/* 6 Staggered Horizontal Venetian Blind Covers (2-frame stagger) */}
      {Array.from({ length: slats }).map((_, i) => {
        const sLocal = local - i * 2;
        const openP = interpolate(sLocal, [0, 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.whip,
        });
        if (openP >= 0.995) return null;

        const slatColor =
          i % 3 === 0
            ? PALETTE.silkSand
            : i % 3 === 1
              ? PALETTE.dustyRose
              : PALETTE.periwinkleMist;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${(i * slatHeightPct).toFixed(3)}%`,
              height: `${(slatHeightPct + 0.5).toFixed(3)}%`,
              backgroundColor: slatColor,
              transformOrigin: i % 2 === 0 ? "50% 0%" : "50% 100%",
              transform: `scaleY(${(1 - openP).toFixed(4)})`,
              pointerEvents: "none",
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * ENGINE 5 — Babak 2 6-Layer 3D Z-Tunnel Typography Echo (Bright Porcelain Edition):
 * Stacks 6 copies receding along Z-axis (perspective: 900px, translateZ(-130px * i))
 * with Mocha-Plum hero + glowing Dusty Rose & Periwinkle perspective outline rings.
 */
export const ZTunnelWord3D: React.FC<{
  text: string;
  frame: number;
  startFrame: number;
  durationFrames?: number;
  fontSize?: number;
  accentColor?: string;
}> = ({
  text,
  frame,
  startFrame,
  durationFrames = 170,
  fontSize = 186,
  accentColor = PALETTE.dustyRoseDeep,
}) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const kick = getKickPulse(frame);
  const progress = interpolate(local, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });

  const zTravel = interpolate(progress, [0, 1], [-70, 145]);
  const enterTrack = `${interpolate(local, [0, 18], [0.24, -0.025], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  }).toFixed(3)}em`;

  const layers = [5, 4, 3, 2, 1, 0];
  const stepY = fontSize * 0.58;

  return (
    <div
      style={{
        position: "relative",
        width: 900,
        height: fontSize * 2.45,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: fontSize * 0.06,
        perspective: 900,
        perspectiveOrigin: "50% 24%",
        transformStyle: "preserve-3d",
      }}
    >
      {layers.map((idx) => {
        const layerDelay = idx * 2.5;
        const lLocal = local - layerDelay;
        if (lLocal < 0) return null;

        const zPos = -130 * idx + zTravel;
        const yPos = idx * stepY;
        const isHero = idx === 0;
        const baseOpacity = isHero ? 1 : Math.max(0.24, 0.86 - idx * 0.13);
        const fade = interpolate(lLocal, [0, 8], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const strokeCol = idx % 2 === 1 ? accentColor : PALETTE.periwinkleDeep;
        const tiltX = isHero ? 0 : -6 - idx * 1.4;
        const kickBoost = 1 + kick.energy * (isHero ? 0.045 : 0.022);

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: fontSize * 0.06,
              transform: `translate3d(0px, ${yPos.toFixed(1)}px, ${zPos.toFixed(1)}px) rotateX(${tiltX.toFixed(1)}deg) scale(${kickBoost.toFixed(4)})`,
              opacity: Number((baseOpacity * fade).toFixed(3)),
              fontFamily: FONTS.architect,
              fontWeight: 900,
              fontSize,
              lineHeight: 0.9,
              letterSpacing: enterTrack,
              whiteSpace: "nowrap",
              color: isHero ? PALETTE.mochaPlum : "transparent",
              WebkitTextStroke: isHero ? undefined : `3px ${strokeCol}`,
              textShadow: isHero
                ? `0 0 28px rgba(247, 244, 241, 0.95), 0 8px 34px rgba(201, 124, 142, 0.42)`
                : `0 0 18px rgba(236, 195, 204, 0.55)`,
            }}
          >
            {text}
          </div>
        );
      })}
    </div>
  );
};

export interface VelocityPhotoCue {
  startFrame: number;
  photo: EditorialPhotoItem;
  tiltDir: 1 | -1;
}

/**
 * ENGINE 6 — Babak 3 1:1 Velocity Photo Showcase (Locked Position + MotionTile 3x3):
 * Switches photos crisply on 132.51 BPM kicks with beat-punch recoil (scale 1.0 -> 1.16),
 * snare micro-tilt, soft Dusty Rose / Periwinkle flash veil, and mandatory MotionTile 3x3 mirrored
 * so edges NEVER show black voids during kicks/rotations.
 */
export const VelocityPhotoShowcase: React.FC<{
  cues: VelocityPhotoCue[];
  frame: number;
  size?: number;
}> = ({ cues, frame, size = 540 }) => {
  let activeCue = cues[0];
  let activeIdx = 0;
  for (let i = 0; i < cues.length; i++) {
    if (frame >= cues[i].startFrame) {
      activeCue = cues[i];
      activeIdx = i;
    }
  }

  const dt = Math.max(0, frame - activeCue.startFrame);
  const punchRecoil =
    dt < 2
      ? interpolate(dt, [0, 2], [1.06, 1.16], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        })
      : interpolate(dt, [2, 16], [1.16, 1.0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  const springPop = spring({
    fps: VIDEO_CONFIG.fps,
    frame: dt,
    config: { mass: 0.75, stiffness: 240, damping: 16 },
  });

  const impactRot =
    interpolate(dt, [0, 14], [activeCue.tiltDir * 5.2, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.punchIn,
    }) +
    snare.energy * snare.signedDirection * 2.2;

  const flashVeil = interpolate(dt, [0, 6], [0.46, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const photo = activeCue.photo;
  const imgScale = photo.cropZoom * (1 + kick.energy * 0.04);

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        aspectRatio: "1 / 1",
        borderRadius: 6,
        overflow: "hidden",
        backgroundColor: photo.toneBg,
        boxShadow:
          "0 28px 66px rgba(51, 40, 46, 0.16), 0 0 0 1px rgba(51, 40, 46, 0.09)",
        transform: `scale(${(0.95 + springPop * 0.05).toFixed(4)})`,
      }}
    >
      {/* Mandatory MotionTile 3x3 Mirrored wrapping beat-punch scale + impact rotation */}
      <MotionTile
        width={size}
        height={size}
        transform={`scale(${punchRecoil.toFixed(4)}) rotateZ(${impactRot.toFixed(2)}deg)`}
        enabled
      >
        <div style={{ width: size, height: size, overflow: "hidden" }}>
          <Img
            src={staticFile(photo.src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: photo.focalPoint,
              transform: `translate(${photo.shiftX ?? 0}%, ${photo.shiftY ?? 0}%) scale(${imgScale.toFixed(4)})`,
              transformOrigin: "50% 50%",
              filter: "contrast(1.04) saturate(0.98) brightness(1.02)",
            }}
          />
        </div>
      </MotionTile>

      {/* Brief Silk Rose / Periwinkle Halation Cut Flash (strictly 6 frames) */}
      {flashVeil > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor:
              activeIdx % 2 === 0 ? PALETTE.dustyRose : PALETTE.periwinkleMist,
            opacity: Number(flashVeil.toFixed(3)),
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );
};

interface SplitWipeCue {
  start: number;
  end: number;
  colors: [string, string, string];
  axis: "vertical" | "horizontal";
}

const SPLIT_WIPES: SplitWipeCue[] = [
  {
    start: 146,
    end: 168,
    colors: [PALETTE.silkSand, PALETTE.dustyRose, PALETTE.porcelain],
    axis: "horizontal",
  },
  {
    start: 348,
    end: 372,
    colors: [PALETTE.dustyRose, PALETTE.porcelain, PALETTE.silkSand],
    axis: "vertical",
  },
  {
    start: 578,
    end: 600,
    colors: [PALETTE.periwinkleMist, PALETTE.porcelain, PALETTE.silkSand],
    axis: "horizontal",
  },
  {
    start: 776,
    end: 798,
    colors: [PALETTE.silkSand, PALETTE.dustyRose, PALETTE.periwinkleMist],
    axis: "vertical",
  },
  {
    start: 2096,
    end: 2116,
    colors: [PALETTE.dustyRose, PALETTE.periwinkleMist, PALETTE.porcelain],
    axis: "vertical",
  },
];

/**
 * Full-Screen 3-Panel Split-Curtain Wipe (Porcelain / Silk Sand / Dusty Rose / Periwinkle)
 */
export const SplitCurtainTransitionOverlay: React.FC<{ frame: number }> = ({
  frame,
}) => {
  const active = SPLIT_WIPES.find((c) => frame >= c.start && frame <= c.end);
  if (!active) return null;

  const mid = (active.start + active.end) / 2;
  const isVertical = active.axis === "vertical";

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {active.colors.map((col, idx) => {
        const stagger = idx * 2;
        const pIn = interpolate(
          frame,
          [active.start + stagger, mid + stagger * 0.5],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASINGS.whip,
          }
        );
        const pOut = interpolate(
          frame,
          [mid + stagger * 0.4, active.end],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASINGS.whip,
          }
        );

        const dir = idx % 2 === 0 ? 1 : -1;
        const pos =
          pOut > 0
            ? interpolate(pOut, [0, 1], [0, dir * 105])
            : interpolate(pIn, [0, 1], [-dir * 105, 0]);

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: isVertical ? `${idx * 33.33}%` : 0,
              top: isVertical ? 0 : `${idx * 33.33}%`,
              width: isVertical ? "34.2%" : "100%",
              height: isVertical ? "100%" : "34.2%",
              backgroundColor: col,
              transform: isVertical
                ? `translate3d(0px, ${pos.toFixed(2)}%, 0px)`
                : `translate3d(${pos.toFixed(2)}%, 0px, 0px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

interface VenetianCue {
  start: number;
  end: number;
  slatColor: string;
  altColor: string;
}

const VENETIAN_WIPES: VenetianCue[] = [
  {
    start: 1006,
    end: 1030,
    slatColor: PALETTE.dustyRose,
    altColor: PALETTE.silkSand,
  },
  {
    start: 1228,
    end: 1252,
    slatColor: PALETTE.periwinkleMist,
    altColor: PALETTE.silkSand,
  },
  {
    start: 1438,
    end: 1462,
    slatColor: PALETTE.dustyRose,
    altColor: PALETTE.periwinkleMist,
  },
  {
    start: 1652,
    end: 1676,
    slatColor: PALETTE.silkSand,
    altColor: PALETTE.dustyRose,
  },
];

/**
 * Full-Screen 6-Slat Staggered Venetian Blind Transition (Babak 2)
 */
export const VenetianBlindTransitionOverlay: React.FC<{ frame: number }> = ({
  frame,
}) => {
  const active = VENETIAN_WIPES.find((c) => frame >= c.start && frame <= c.end);
  if (!active) return null;

  const slats = 6;
  const slatH = 100 / slats;
  const mid = (active.start + active.end) / 2;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: slats }).map((_, idx) => {
        const stagger = idx * 1.8;
        const closeP = interpolate(
          frame,
          [active.start + stagger * 0.5, mid + stagger * 0.3],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASINGS.whip,
          }
        );
        const openP = interpolate(
          frame,
          [mid + stagger * 0.4, active.end],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: EASINGS.whip,
          }
        );

        const scaleY = openP > 0 ? 1 - openP : closeP;
        if (scaleY <= 0.005) return null;

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${(idx * slatH).toFixed(3)}%`,
              height: `${(slatH + 0.6).toFixed(3)}%`,
              backgroundColor: idx % 2 === 0 ? active.slatColor : active.altColor,
              transformOrigin: idx % 2 === 0 ? "50% 0%" : "50% 100%",
              transform: `scaleY(${scaleY.toFixed(4)})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Babak 3 Expanding Center-Slit Portal Wipe (f1904..f1928, ~31.85s):
 * Sweeps the screen outward with luminous Dusty Rose & Periwinkle Mist silk light.
 */
export const ExpandingSlitPortalOverlay: React.FC<{ frame: number }> = ({
  frame,
}) => {
  if (frame < 1904 || frame > 1930) return null;

  const expandP = interpolate(frame, [1904, 1916], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });

  const fadeOut = interpolate(frame, [1917, 1930], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const slitInsetY = interpolate(expandP, [0, 1], [48, 0]);
  const slitInsetX = interpolate(expandP, [0, 1], [34, 0]);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: Number(fadeOut.toFixed(3)),
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, ${PALETTE.dustyRose} 0%, ${PALETTE.porcelainPure} 50%, ${PALETTE.periwinkleMist} 100%)`,
          clipPath: `inset(${slitInsetY.toFixed(2)}% ${slitInsetX.toFixed(2)}% ${slitInsetY.toFixed(2)}% ${slitInsetX.toFixed(2)}%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * ENGINE 7 — Babak 3 Dual-Band Kinetic Marquee (Bright Editorial Soft Contrast):
 * Two opposing tilted edge-to-edge kinetic typography ribbons with smooth inner scrolling
 * and subtle horizontal motion blur (never terminates inside viewport, zero vertical clip).
 */
export const EditorialDualMarquee: React.FC<{
  frame: number;
  topText: string;
  bottomText: string;
  startFrame: number;
}> = ({ frame, topText, bottomText, startFrame }) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const enter = interpolate(local, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  const speedX = (local * 9.5) % 860;
  const topRepeat = Array.from({ length: 8 }, () => `${topText}  /  `).join("");
  const botRepeat = Array.from({ length: 8 }, () => `${bottomText}  —  `).join("");

  const ribbonStyle: React.CSSProperties = {
    width: 2400,
    overflow: "hidden",
    padding: "11px 0",
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  };

  const trackTextStyle: React.CSSProperties = {
    display: "inline-block",
    fontFamily: FONTS.architect,
    fontWeight: 900,
    fontSize: 38,
    lineHeight: 1.05,
    letterSpacing: "0.09em",
    whiteSpace: "nowrap",
    filter: "blur(0.65px)",
  };

  return (
    <div
      style={{
        position: "relative",
        width: 1120,
        height: 140,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        opacity: enter,
      }}
    >
      <div
        style={{
          ...ribbonStyle,
          backgroundColor: PALETTE.mochaPlum,
          color: PALETTE.porcelain,
          transform: "rotateZ(-2.2deg)",
        }}
      >
        <span
          style={{
            ...trackTextStyle,
            transform: `translate3d(${(-speedX).toFixed(1)}px, 0px, 0px)`,
          }}
        >
          {topRepeat}
        </span>
      </div>
      <div
        style={{
          ...ribbonStyle,
          backgroundColor: PALETTE.dustyRose,
          color: PALETTE.mochaPlum,
          transform: "rotateZ(1.9deg)",
        }}
      >
        <span
          style={{
            ...trackTextStyle,
            transform: `translate3d(${(speedX - 860).toFixed(1)}px, 0px, 0px)`,
          }}
        >
          {botRepeat}
        </span>
      </div>
    </div>
  );
};
