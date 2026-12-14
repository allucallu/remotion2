import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";
import {
  EASINGS,
  FONTS,
  PALETTE,
  PhotoAsset,
  VIDEO_CONFIG,
  WorldStation3D,
} from "../presets/mvConfig";
import {
  getKickPulse,
  getSnarePulse,
  getVelocityDropPunch,
} from "../rig/beatHelpers";
import { MotionTile } from "../rig/MotionTile";
import { SampledCamera } from "../rig/WorldCamera";

export const StationAnchor3D: React.FC<{
  station: WorldStation3D;
  cam: SampledCamera;
  children: React.ReactNode;
}> = ({ station, cam, children }) => {
  const floatY = Math.sin(cam.frame * 0.05 + station.x * 0.002) * 8;
  return (
    <div
      style={{
        position: "absolute",
        left: station.x,
        top: station.y,
        transform: `translate3d(-50%, -50%, 0px) translate3d(0px, ${floatY.toFixed(1)}px, 0px) rotateZ(${station.rotZ}deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
};

/**
 * HERO 1 — 3D Iridescent Spinning CD:
 * Circular metallic-pearl 3D disc rotating deterministically with conic-gradient rainbow
 * holographic sheen, laser grooves, center polycarbonate spindle hole, and 1:1 photo inside!
 */
export const SpinningCD3D: React.FC<{
  photo: PhotoAsset;
  frame: number;
  size?: number;
  tiltX?: number;
  tiltY?: number;
  z?: number;
  spinSpeed?: number;
}> = ({
  photo,
  frame,
  size = 420,
  tiltX = 12,
  tiltY = -18,
  z = -35,
  spinSpeed = 2.4,
}) => {
  const kick = getKickPulse(frame);
  const spinDeg = (frame * spinSpeed) % 360;
  const sheenDeg = (frame * 3.8) % 360;
  const pulse = 1 + kick.energy * 0.075;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        borderRadius: "50%",
        transformStyle: "preserve-3d",
        transform: `translate3d(0px, 0px, ${z}px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${pulse.toFixed(4)})`,
        boxShadow:
          "0 28px 66px rgba(35, 30, 58, 0.24), 0 0 46px rgba(228, 219, 255, 0.72), inset 0 0 0 3px rgba(255, 255, 255, 0.85)",
        overflow: "hidden",
        backgroundColor: PALETTE.iridescentLavender,
      }}
    >
      {/* Spinning photo disc */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          overflow: "hidden",
          transform: `rotateZ(${spinDeg.toFixed(2)}deg)`,
        }}
      >
        <Img
          src={staticFile(photo.src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: photo.focalPoint,
            transform: `translate(${photo.shiftX ?? 0}%, ${photo.shiftY ?? 0}%) scale(${(photo.cropZoom * 1.06).toFixed(4)})`,
            transformOrigin: "50% 50%",
            filter: "contrast(1.04) saturate(1.06) brightness(1.04)",
          }}
        />
      </div>

      {/* Holographic Iridescent Pastel Conic Rainbow Reflection */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `conic-gradient(from ${sheenDeg.toFixed(1)}deg,
            rgba(255, 255, 255, 0.52) 0deg,
            rgba(228, 219, 255, 0.34) 55deg,
            rgba(255, 228, 207, 0.48) 115deg,
            rgba(247, 212, 228, 0.44) 175deg,
            rgba(154, 194, 255, 0.38) 235deg,
            rgba(255, 255, 255, 0.54) 300deg,
            rgba(255, 255, 255, 0.52) 360deg)`,
          mixBlendMode: "screen",
          opacity: 0.68,
          pointerEvents: "none",
        }}
      />

      {/* Micro Optical CD Laser Grooves */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background:
            "repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 1.5px, transparent 1.5px, transparent 7px)",
          pointerEvents: "none",
        }}
      />

      {/* Translucent Polycarbonate Inner Hub Ring */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: size * 0.29,
          height: size * 0.29,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(250,248,255,0.92) 0%, rgba(228,219,255,0.58) 54%, rgba(255,255,255,0.72) 100%)",
          border: "2px solid rgba(255, 255, 255, 0.9)",
          boxShadow: "inset 0 0 12px rgba(35, 30, 58, 0.2)",
          pointerEvents: "none",
        }}
      />

      {/* Authentic CD Center Spindle Hole */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: size * 0.125,
          height: size * 0.125,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          backgroundColor: PALETTE.pearlWhite,
          border: "2.5px solid rgba(140, 111, 232, 0.45)",
          boxShadow: "inset 0 4px 10px rgba(35, 30, 58, 0.28)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

/**
 * HERO 2 — 3D Iridescent Glossy Acrylic Photo Frame (1:1 Face-Centered + MotionTile 3x3):
 * Real 3D rotated glass block with iridescent bevel, rim-light, sweeping specular glare,
 * optional optical DOF blur for far orbiting cards in Babak 2, and zero flat edges.
 */
export const IridescentAcrylicCard3D: React.FC<{
  photo: PhotoAsset;
  frame: number;
  enterFrame?: number;
  size?: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  z?: number;
  dofBlur?: number;
  opacity?: number;
}> = ({
  photo,
  frame,
  enterFrame = 0,
  size = 480,
  rotX = 6,
  rotY = -14,
  rotZ = -2,
  z = 0,
  dofBlur = 0,
  opacity = 1,
}) => {
  const local = frame - enterFrame;
  const pop = spring({
    fps: VIDEO_CONFIG.fps,
    frame: Math.max(0, local),
    config: { mass: 0.72, stiffness: 210, damping: 14 },
  });

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  // Subtle alive 3D breathing + kick recoil (scale 1.0 -> 1.09 on card, compounding with camera)
  const cardScale = (0.72 + pop * 0.28) * (1 + kick.energy * 0.08);
  const dynRotY = rotY + Math.sin(frame * 0.045 + z * 0.01) * 5;
  const dynRotX = rotX + Math.cos(frame * 0.038 + z * 0.01) * 3.5;
  const dynRotZ = rotZ + snare.energy * snare.signedDirection * 2.1;

  // Specular diagonal acrylic reflection glint moving smoothly across glass
  const glintShift = ((frame * 5.2 + z) % 240) - 70;
  const innerSize = size - 24;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        boxSizing: "border-box",
        padding: 12,
        borderRadius: 24,
        background: `linear-gradient(135deg,
          rgba(255, 255, 255, 0.92) 0%,
          rgba(228, 219, 255, 0.72) 32%,
          rgba(255, 228, 207, 0.78) 66%,
          rgba(247, 212, 228, 0.85) 100%)`,
        boxShadow:
          "0 34px 74px rgba(35, 30, 58, 0.24), 0 0 42px rgba(228, 219, 255, 0.65), inset 0 2px 3px rgba(255, 255, 255, 0.96), inset 0 -2px 6px rgba(140, 111, 232, 0.32)",
        border: "1.5px solid rgba(255, 255, 255, 0.92)",
        transform: `translate3d(0px, 0px, ${z}px) rotateX(${dynRotX.toFixed(2)}deg) rotateY(${dynRotY.toFixed(2)}deg) rotateZ(${dynRotZ.toFixed(2)}deg) scale(${cardScale.toFixed(4)})`,
        filter: dofBlur > 0.1 ? `blur(${dofBlur.toFixed(1)}px)` : undefined,
        opacity,
      }}
    >
      {/* Strictly 1:1 Face-Centered Photo Container wrapped in MotionTile 3x3 mirrored */}
      <div
        style={{
          position: "relative",
          width: innerSize,
          height: innerSize,
          aspectRatio: "1 / 1",
          borderRadius: 15,
          overflow: "hidden",
          backgroundColor: photo.glowTint,
        }}
      >
        <MotionTile
          width={innerSize}
          height={innerSize}
          transform={`scale(${(1 + kick.energy * 0.045).toFixed(4)})`}
          enabled
        >
          <div style={{ width: innerSize, height: innerSize, overflow: "hidden" }}>
            <Img
              src={staticFile(photo.src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: photo.focalPoint,
                transform: `translate(${photo.shiftX ?? 0}%, ${photo.shiftY ?? 0}%) scale(${photo.cropZoom.toFixed(4)})`,
                transformOrigin: "50% 50%",
                filter: "contrast(1.04) saturate(1.04) brightness(1.03)",
              }}
            />
          </div>
        </MotionTile>

        {/* Glossy Acrylic Diagonal Specular Streak */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(118deg,
              transparent ${(glintShift - 18).toFixed(1)}%,
              rgba(255, 255, 255, 0.42) ${glintShift.toFixed(1)}%,
              rgba(255, 228, 207, 0.22) ${(glintShift + 9).toFixed(1)}%,
              transparent ${(glintShift + 24).toFixed(1)}%)`,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

/**
 * DEPTH SANDWICH BACK-LAYER — Giant Kinetic Outline/Stroke Band moving BEHIND 3D cards:
 * Creates genuine foreground-midground-background sandwich depth on every frame!
 */
export const DepthSandwichOutlineBand: React.FC<{
  text: string;
  frame: number;
  yOffset?: number;
  direction?: 1 | -1;
  fontSize?: number;
  strokeColor?: string;
}> = ({
  text,
  frame,
  yOffset = -120,
  direction = 1,
  fontSize = 186,
  strokeColor = "rgba(140, 111, 232, 0.36)",
}) => {
  const drift = ((frame * 6.5) % 1400) * direction;
  const line = `${text}  •  ${text}  •  ${text}  •  ${text}`;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate3d(-50%, -50%, -140px) translate3d(${drift.toFixed(1)}px, ${yOffset}px, 0px) rotateZ(${direction * -3}deg)`,
        fontFamily: FONTS.syne,
        fontWeight: 800,
        fontSize,
        lineHeight: 0.9,
        letterSpacing: "-0.02em",
        whiteSpace: "nowrap",
        color: "transparent",
        WebkitTextStroke: `2.8px ${strokeColor}`,
        pointerEvents: "none",
      }}
    >
      {line}
    </div>
  );
};

export interface KineticWordSpec {
  text: string;
  startFrame: number;
  fontSize: number;
  fontRole: "syne" | "jakarta" | "fraunces";
  tone?: "indigo" | "glossWhite" | "violet" | "roseGold";
  floorEcho?: boolean;
}

/**
 * DEPTH SANDWICH FRONT-LAYER — Word-by-Word Kinetic Pop + 3D Perspective Floor Echo:
 * Pops cleanly IN FRONT of 3D cards/photos (translateZ(+95px)) using spring() bounce
 * with optional 3D perspective floor reflection below punchline words.
 */
export const KineticFrontLyricLine: React.FC<{
  words: KineticWordSpec[];
  frame: number;
  gap?: number;
  z?: number;
}> = ({ words, frame, gap = 22, z = 95 }) => {
  const kick = getKickPulse(frame);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "center",
        gap,
        whiteSpace: "nowrap",
        transform: `translate3d(0px, 0px, ${z}px)`,
        transformStyle: "preserve-3d",
      }}
    >
      {words.map((w, idx) => {
        const local = frame - w.startFrame;
        if (local < 0) return null;

        const sp = spring({
          fps: VIDEO_CONFIG.fps,
          frame: local,
          config: { mass: 0.68, stiffness: 255, damping: 13 },
        });

        const slideY = interpolate(sp, [0, 1], [58, 0]);
        const scale = interpolate(sp, [0, 1], [0.76, 1]) * (1 + kick.energy * 0.04);
        const opacity = interpolate(local, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const family =
          w.fontRole === "syne"
            ? FONTS.syne
            : w.fontRole === "jakarta"
              ? FONTS.jakarta
              : FONTS.fraunces;

        const isItalic = w.fontRole === "fraunces";
        const tone = w.tone ?? "indigo";
        const color =
          tone === "glossWhite"
            ? PALETTE.glossWhite
            : tone === "violet"
              ? PALETTE.accentViolet
              : tone === "roseGold"
                ? PALETTE.accentRoseGold
                : PALETTE.velvetIndigo;

        const shadow =
          tone === "glossWhite"
            ? "0 8px 28px rgba(35, 30, 58, 0.52), 0 0 26px rgba(255, 228, 207, 0.92), 0 0 48px rgba(247, 212, 228, 0.72)"
            : "0 10px 28px rgba(250, 248, 255, 0.96), 0 4px 16px rgba(140, 111, 232, 0.28)";

        return (
          <div
            key={`${w.text}_${idx}`}
            style={{
              position: "relative",
              display: "inline-flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `translate3d(0px, ${slideY.toFixed(1)}px, 0px) scale(${scale.toFixed(4)})`,
              opacity,
            }}
          >
            <span
              style={{
                fontFamily: family,
                fontWeight: isItalic ? 700 : 800,
                fontStyle: isItalic ? "italic" : "normal",
                fontSize: w.fontSize,
                lineHeight: 0.96,
                letterSpacing: w.fontRole === "syne" ? "-0.03em" : "-0.015em",
                color,
                textShadow: shadow,
                whiteSpace: "nowrap",
              }}
            >
              {w.text}
            </span>

            {/* 3D Perspective Floor Echo */}
            {w.floorEcho && (
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "78%",
                  fontFamily: family,
                  fontWeight: isItalic ? 700 : 800,
                  fontStyle: isItalic ? "italic" : "normal",
                  fontSize: w.fontSize,
                  lineHeight: 0.96,
                  letterSpacing: w.fontRole === "syne" ? "-0.03em" : "-0.015em",
                  color: "transparent",
                  WebkitTextStroke:
                    tone === "glossWhite"
                      ? "2px rgba(255, 255, 255, 0.62)"
                      : "2px rgba(140, 111, 232, 0.48)",
                  whiteSpace: "nowrap",
                  transformOrigin: "50% 0%",
                  transform: "perspective(520px) rotateX(62deg) scaleY(0.9)",
                  opacity: 0.56,
                  pointerEvents: "none",
                }}
              >
                {w.text}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/**
 * BABAK 2 — 6-Layer Iridescent 3D Z-Tunnel Typography Echo:
 * Camera literally zooms through the letters while 5 iridescent violet & rose-gold
 * outline rings cascade along Z (-135px * i) in real 3D perspective.
 */
export const ZTunnelIridescent3D: React.FC<{
  text: string;
  frame: number;
  startFrame: number;
  durationFrames?: number;
  fontSize?: number;
  fontRole?: "syne" | "jakarta";
}> = ({
  text,
  frame,
  startFrame,
  durationFrames = 165,
  fontSize = 86,
  fontRole = "syne",
}) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const kick = getKickPulse(frame);
  const progress = interpolate(local, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });

  const zTravel = interpolate(progress, [0, 1], [-85, 85]);
  const layers = [5, 4, 3, 2, 1, 0];
  const stepY = fontSize * 0.68;
  const family = fontRole === "jakarta" ? FONTS.jakarta : FONTS.syne;

  return (
    <div
      style={{
        position: "relative",
        width: 860,
        height: fontSize * 2.8,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        perspective: 850,
        perspectiveOrigin: "50% 22%",
        transformStyle: "preserve-3d",
      }}
    >
      {layers.map((idx) => {
        const lLocal = local - idx * 2.2;
        if (lLocal < 0) return null;

        const zPos = -135 * idx + zTravel;
        const yPos = idx * stepY;
        const isHero = idx === 0;
        const baseOpacity = isHero ? 1 : Math.max(0.28, 0.88 - idx * 0.12);
        const fade = interpolate(lLocal, [0, 7], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const strokeCol =
          idx % 2 === 1 ? PALETTE.accentViolet : PALETTE.accentRoseGold;
        const kickBoost = 1 + kick.energy * (isHero ? 0.05 : 0.025);

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: 0,
              transform: `translate3d(0px, ${yPos.toFixed(1)}px, ${zPos.toFixed(1)}px) rotateX(${(isHero ? 0 : -7 - idx * 1.4).toFixed(1)}deg) scale(${kickBoost.toFixed(4)})`,
              opacity: Number((baseOpacity * fade).toFixed(3)),
              fontFamily: family,
              fontWeight: 800,
              fontSize,
              lineHeight: 0.92,
              letterSpacing: "-0.03em",
              whiteSpace: "nowrap",
              color: isHero ? PALETTE.velvetIndigo : "transparent",
              WebkitTextStroke: isHero ? undefined : `2.8px ${strokeCol}`,
              textShadow: isHero
                ? "0 0 28px rgba(255, 255, 255, 0.98), 0 8px 34px rgba(140, 111, 232, 0.45)"
                : "0 0 20px rgba(247, 212, 228, 0.65)",
            }}
          >
            {text}
          </div>
        );
      })}
    </div>
  );
};

export interface VelocityDropCue {
  startFrame: number;
  photo: PhotoAsset;
  swingDir: 1 | -1;
}

/**
 * HERO 3 — Babak 3 Full-Bleed 1:1 Soft Velocity / Jedag-Jedug (JJ) Drop:
 * - Zero blank background: combines a full-bleed iridescent-bloomed MotionTile 3x3 mirrored
 *   photo echo behind + a massive 860x860 1:1 glossy acrylic hero photo showcase!
 * - Every 132.51 BPM kick switches the photo with scale 1.0 -> 1.22 beat-punch recoil,
 *   3D swing (rotateZ +/- 10deg, rotateY +/- 12deg), mandatory MotionTile 3x3 mirrored,
 *   and 3-frame rose-gold cut bloom!
 */
export const FullBleedVelocityDropStage: React.FC<{
  cues: VelocityDropCue[];
  frame: number;
}> = ({ cues, frame }) => {
  let activeCue = cues[0];
  let activeIdx = 0;
  for (let i = 0; i < cues.length; i++) {
    if (frame >= cues[i].startFrame) {
      activeCue = cues[i];
      activeIdx = i;
    }
  }

  const dt = Math.max(0, frame - activeCue.startFrame);
  const punchScale = getVelocityDropPunch(frame); // 1.0 -> 1.22
  const snare = getSnarePulse(frame);

  // Aggressive Alight Motion 3D swing: rotateZ +/- 10deg & rotateY +/- 12deg decaying smoothly
  const rotZ =
    interpolate(dt, [0, 16], [activeCue.swingDir * 10, activeCue.swingDir * 1.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.punchIn,
    }) +
    snare.energy * snare.signedDirection * 2.5;

  const rotY = interpolate(
    dt,
    [0, 18],
    [activeCue.swingDir * 12, -activeCue.swingDir * 3],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.punchIn,
    }
  );

  const cutFlash = interpolate(dt, [0, 5], [0.58, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const photo = activeCue.photo;
  const heroSize = 810;
  const innerSize = heroSize - 24;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        perspective: 850,
        transformStyle: "preserve-3d",
      }}
    >
      {/* LAYER A: Full-Bleed Soft-Bloomed Mirrored Photo Echo filling 100% of 1080x1920 */}
      <MotionTile
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        transform={`scale(${(punchScale * 1.08).toFixed(4)}) rotateZ(${(rotZ * 0.65).toFixed(2)}deg)`}
        enabled
      >
        <div
          style={{
            width: VIDEO_CONFIG.width,
            height: VIDEO_CONFIG.height,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Img
            src={staticFile(photo.src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: photo.focalPoint,
              filter: "blur(20px) saturate(1.18) brightness(1.14)",
              transform: "scale(1.12)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(155deg, rgba(228, 219, 255, 0.58) 0%, rgba(255, 228, 207, 0.44) 50%, rgba(247, 212, 228, 0.62) 100%)",
            }}
          />
        </div>
      </MotionTile>

      {/* LAYER B: Massive 1:1 Hero Velocity Photo Showcase (MotionTile 3x3 mirrored + 1.22x punch) */}
      <div
        style={{
          position: "absolute",
          left: 496,
          top: 755,
          width: heroSize,
          height: heroSize,
          boxSizing: "border-box",
          padding: 12,
          borderRadius: 28,
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.92), rgba(228,219,255,0.72), rgba(255,228,207,0.82), rgba(247,212,228,0.86))",
          boxShadow:
            "0 40px 92px rgba(35, 30, 58, 0.34), 0 0 65px rgba(255, 228, 207, 0.85), inset 0 2px 4px rgba(255, 255, 255, 0.98)",
          transform: `translate3d(-50%, -50%, 0px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${punchScale.toFixed(4)})`,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          style={{
            position: "relative",
            width: innerSize,
            height: innerSize,
            aspectRatio: "1 / 1",
            borderRadius: 18,
            overflow: "hidden",
            backgroundColor: photo.glowTint,
          }}
        >
          <MotionTile
            width={innerSize}
            height={innerSize}
            transform={`scale(${(1 + (punchScale - 1) * 0.55).toFixed(4)}) rotateZ(${(rotZ * 0.4).toFixed(2)}deg)`}
            enabled
          >
            <div style={{ width: innerSize, height: innerSize, overflow: "hidden" }}>
              <Img
                src={staticFile(photo.src)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: photo.focalPoint,
                  transform: `translate(${photo.shiftX ?? 0}%, ${photo.shiftY ?? 0}%) scale(${photo.cropZoom.toFixed(4)})`,
                  transformOrigin: "50% 50%",
                  filter: "contrast(1.06) saturate(1.08) brightness(1.03)",
                }}
              />
            </div>
          </MotionTile>

          {/* Soft Rose-Gold / Pearl Cut Bloom on Kick Switch */}
          {cutFlash > 0.01 && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  activeIdx % 2 === 0
                    ? "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,228,207,0.68) 70%)"
                    : "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(247,212,228,0.68) 70%)",
                opacity: Number(cutFlash.toFixed(3)),
                mixBlendMode: "screen",
                pointerEvents: "none",
              }}
            />
          )}
        </div>
      </div>

      {/* Subtle Bottom Soft Iridescent Scrim for Razor-Sharp White Glossy Climax Lyrics */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 680,
          background:
            "linear-gradient(180deg, transparent 0%, rgba(35, 30, 58, 0.34) 52%, rgba(35, 30, 58, 0.48) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
