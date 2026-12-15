import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";
import {
  AureliaPhoto,
  EASINGS,
  FONTS,
  PALETTE,
  SPRING_ELASTIC,
  VIDEO_CONFIG,
} from "../presets/mvConfig";
import { MotionTile } from "../rig/MotionTile";

/**
 * CORE VISUAL DNA #1 — Luminous Spotlight Stage:
 * Radiant bright ivory center blending smoothly into soft pastel corners (Sage / Apricot / Mauve),
 * matching the studio-lit Alight Motion luminous glow without ever looking flat or empty.
 */
export const LuminousSpotlightStage: React.FC<{
  edgeColor: string;
  midColor: string;
  frame: number;
}> = ({ edgeColor, midColor, frame }) => {
  const pulse = 54 + Math.sin(frame * 0.04) * 5;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: edgeColor,
        backgroundImage: `radial-gradient(ellipse ${pulse.toFixed(1)}% 48% at 50% 48%, ${PALETTE.warmCream} 0%, ${midColor} 56%, ${edgeColor} 100%)`,
      }}
    />
  );
};

/**
 * CORE VISUAL DNA #2 — Crisp Tapered Perimeter Radial Speed Lines:
 * Dynamic kinetic accents around frame corners pointing inward toward hero action.
 */
export const RadialSpeedLines: React.FC<{
  frame: number;
  color?: string;
  opacity?: number;
}> = ({ frame, color = "rgba(36, 33, 41, 0.52)", opacity = 0.65 }) => {
  const step = Math.floor(frame / 4);
  const angles = [
    -158, -142, -126, -54, -38, -22, 20, 36, 52, 128, 144, 160,
  ];

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      {angles.map((deg, idx) => {
        const jitter = ((step * 17 + idx * 31) % 7) - 3;
        const rad = ((deg + jitter * 0.8) * Math.PI) / 180;
        const cx = 540;
        const cy = 960;
        const rInner = 460 + ((idx * 53 + step * 19) % 150);
        const rOuter = 1160;
        const spread = 0.012 + (idx % 3) * 0.004;

        const x0 = cx + Math.cos(rad) * rInner;
        const y0 = cy + Math.sin(rad) * rInner;
        const x1 = cx + Math.cos(rad - spread) * rOuter;
        const y1 = cy + Math.sin(rad - spread) * rOuter;
        const x2 = cx + Math.cos(rad + spread) * rOuter;
        const y2 = cy + Math.sin(rad + spread) * rOuter;

        return (
          <polygon
            key={idx}
            points={`${x0.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

interface PearlSpec {
  x: number;
  y: number;
  size: number;
  depthBlur: number;
  phase: number;
  kind: "pearl" | "facet";
}

const ORBIT_PEARLS: PearlSpec[] = [
  { x: 145, y: 295, size: 74, depthBlur: 0, phase: 0.4, kind: "pearl" },
  { x: 890, y: 340, size: 96, depthBlur: 2.2, phase: 1.8, kind: "pearl" },
  { x: 240, y: 520, size: 42, depthBlur: 0, phase: 2.9, kind: "facet" },
  { x: 820, y: 630, size: 54, depthBlur: 0, phase: 4.1, kind: "facet" },
  { x: 118, y: 1210, size: 88, depthBlur: 1.8, phase: 0.9, kind: "pearl" },
  { x: 912, y: 1280, size: 68, depthBlur: 0, phase: 3.3, kind: "pearl" },
  { x: 270, y: 1480, size: 58, depthBlur: 1.5, phase: 5.0, kind: "facet" },
  { x: 760, y: 1510, size: 82, depthBlur: 2.4, phase: 2.2, kind: "pearl" },
];

/**
 * ORIGINAL DECORATIVE MOTIF — 3D Glossy Botanical Glass Pearls & Facet Diamonds:
 * Replaces reference's cartoon WA emojis with tactile 3D-shaded glass pearls & geometric facets!
 */
export const OrbitingPearlsField: React.FC<{
  frame: number;
  tintLight: string;
  tintDeep: string;
}> = ({ frame, tintLight, tintDeep }) => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {ORBIT_PEARLS.map((p, idx) => {
        const dx = Math.sin(frame * 0.032 + p.phase) * 18;
        const dy = Math.cos(frame * 0.028 + p.phase * 1.2) * 22;
        const spin = (frame * 0.9 + idx * 42) % 360;

        if (p.kind === "facet") {
          return (
            <svg
              key={idx}
              width={p.size}
              height={p.size}
              viewBox="0 0 60 60"
              style={{
                position: "absolute",
                left: p.x + dx,
                top: p.y + dy,
                transform: `translate(-50%, -50%) rotate(${spin.toFixed(1)}deg)`,
                filter:
                  p.depthBlur > 0
                    ? `blur(${p.depthBlur}px) drop-shadow(0 8px 14px rgba(36,33,41,0.14))`
                    : "drop-shadow(0 8px 14px rgba(36,33,41,0.14))",
              }}
              aria-hidden="true"
            >
              <path
                d="M30 2 C32 22 38 28 58 30 C38 32 32 38 30 58 C28 38 22 32 2 30 C22 28 28 22 30 2 Z"
                fill={tintLight}
                stroke={tintDeep}
                strokeWidth="2.5"
              />
            </svg>
          );
        }

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: p.x + dx,
              top: p.y + dy,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background: `radial-gradient(circle at 32% 28%, #FFFFFF 0%, ${tintLight} 42%, ${tintDeep} 100%)`,
              border: "1.5px solid rgba(255, 255, 255, 0.85)",
              boxShadow:
                "0 14px 28px rgba(36, 33, 41, 0.16), inset -4px -6px 12px rgba(36, 33, 41, 0.14)",
              transform: "translate(-50%, -50%)",
              filter: p.depthBlur > 0 ? `blur(${p.depthBlur}px)` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * CORE VISUAL DNA #3 — Tactile Glossy White Rounded Sticker 1:1 Photo Card:
 * Thick warm cream bevel + double depth shadow + elastic spring pop + MotionTile 3x3 mirrored.
 * Always locked in fixed coordinates so lyrics below NEVER shift the photo!
 */
export const StickerBevelPhotoCard: React.FC<{
  photo: AureliaPhoto;
  frame: number;
  enterFrame?: number;
  size: number;
  rotZ?: number;
  rotY?: number;
  rotX?: number;
}> = ({
  photo,
  frame,
  enterFrame = 0,
  size,
  rotZ = 0,
  rotY = 0,
  rotX = 0,
}) => {
  const local = Math.max(0, frame - enterFrame);
  const sp = spring({
    fps: VIDEO_CONFIG.fps,
    frame: local,
    config: SPRING_ELASTIC,
  });

  const pad = 16;
  const innerSize = size - pad * 2;
  const scale = 0.74 + sp * 0.26;
  const gentleFloat = Math.sin(frame * 0.04 + enterFrame) * 1.4;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        boxSizing: "border-box",
        padding: pad,
        borderRadius: 24,
        backgroundColor: PALETTE.warmCream,
        border: "2px solid rgba(36, 33, 41, 0.08)",
        boxShadow:
          "0 28px 64px rgba(36, 33, 41, 0.2), 0 8px 0px rgba(36, 33, 41, 0.07)",
        transform: `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${(rotZ + gentleFloat).toFixed(2)}deg) scale(${scale.toFixed(4)})`,
      }}
    >
      <div
        style={{
          width: innerSize,
          height: innerSize,
          aspectRatio: "1 / 1",
          borderRadius: 14,
          overflow: "hidden",
          backgroundColor: photo.tint,
        }}
      >
        <MotionTile width={innerSize} height={innerSize} enabled>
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
                filter: "contrast(1.03) saturate(1.02) brightness(1.02)",
              }}
            />
          </div>
        </MotionTile>
      </div>
    </div>
  );
};

/**
 * CORE VISUAL DNA #4 — Sculpted Elastic Badge (Adapting 00:11-00:12 DNA with Original Editorial Form):
 * Rounded-rectangle architectural badge with crisp 2-tone outline + hard editorial offset shadow.
 */
export const SculptedSoftBadge: React.FC<{
  text: string;
  frame: number;
  startFrame: number;
  bg: string;
  color: string;
  borderColor: string;
  fontSize?: number;
  tiltDeg?: number;
}> = ({
  text,
  frame,
  startFrame,
  bg,
  color,
  borderColor,
  fontSize = 76,
  tiltDeg = -2.4,
}) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const sp = spring({
    fps: VIDEO_CONFIG.fps,
    frame: local,
    config: SPRING_ELASTIC,
  });

  const scale = 0.55 + sp * 0.45;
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
        backgroundColor: bg,
        border: `5px solid ${borderColor}`,
        borderRadius: 22,
        padding: "16px 46px 18px 46px",
        boxShadow: `0 12px 0px rgba(36, 33, 41, 0.18), 0 26px 52px rgba(36, 33, 41, 0.16)`,
        transform: `rotateZ(${tiltDeg}deg) scale(${scale.toFixed(4)})`,
        opacity: Number(opacity.toFixed(3)),
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          fontFamily: FONTS.display,
          fontWeight: 800,
          fontSize,
          lineHeight: 1.0,
          letterSpacing: "-0.02em",
          color,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    </div>
  );
};

export interface KineticTokenSpec {
  text: string;
  startFrame: number;
  fontSize: number;
  role: "display" | "tall" | "italic";
  color: string;
  strokeColor?: string;
}

/**
 * Crisp Word-by-Word Elastic Lyric Line (strictly white-space: nowrap)
 */
export const AureliaLyricLine: React.FC<{
  words: KineticTokenSpec[];
  frame: number;
  gap?: number;
  justify?: "flex-start" | "center" | "flex-end";
}> = ({ words, frame, gap = 18, justify = "center" }) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: justify,
        gap,
        whiteSpace: "nowrap",
      }}
    >
      {words.map((w, idx) => {
        const local = frame - w.startFrame;
        if (local < 0) return null;

        const sp = spring({
          fps: VIDEO_CONFIG.fps,
          frame: local,
          config: SPRING_ELASTIC,
        });

        const yPx = interpolate(sp, [0, 1], [48, 0]);
        const opacity = interpolate(local, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const family =
          w.role === "display"
            ? FONTS.display
            : w.role === "tall"
              ? FONTS.tall
              : FONTS.italic;
        const weight = w.role === "display" ? 800 : 700;

        return (
          <span
            key={`${w.text}_${idx}`}
            style={{
              display: "inline-block",
              fontFamily: family,
              fontWeight: weight,
              fontStyle: w.role === "italic" ? "italic" : "normal",
              fontSize: w.fontSize,
              lineHeight: w.role === "tall" ? 0.94 : 1.02,
              letterSpacing: w.role === "tall" ? "-0.015em" : "-0.02em",
              color: w.color,
              WebkitTextStroke: w.strokeColor ? `2.5px ${w.strokeColor}` : undefined,
              whiteSpace: "nowrap",
              transform: `translate3d(0px, ${yPx.toFixed(1)}px, 0px)`,
              opacity: Number(opacity.toFixed(3)),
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
 * CORE VISUAL DNA #5 — Signature 3D Refractive Glass Jewel Tile Between Twin Luminous Horizon Arcs!
 * Adapts the jaw-dropping 00:14-00:17 wow shot from reference into an original romantic
 * Soft Mulberry-Plum + Warm Rose-Gold & Champagne Peach infinity horizon stage!
 */
export const TwinHorizonJewelStage: React.FC<{
  frame: number;
  startFrame: number;
  photo: AureliaPhoto;
  lines: Array<{
    text: string;
    startFrame: number;
    color: string;
    fontSize: number;
  }>;
}> = ({ frame, startFrame, photo, lines }) => {
  const local = Math.max(0, frame - startFrame);
  const tilePop = spring({
    fps: VIDEO_CONFIG.fps,
    frame: local,
    config: SPRING_ELASTIC,
  });

  const gentleRotY = Math.sin(local * 0.028) * 11;
  const gentleRotX = Math.cos(local * 0.024) * 6;
  const horizonGlow = 0.85 + Math.sin(local * 0.06) * 0.12;
  const glintShift = ((local * 4.5) % 240) - 60;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.mulberryDeep,
        overflow: "hidden",
        perspective: 1000,
      }}
    >
      {/* Top Luminous Horizon Sphere Arching Down to Center */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: -640,
          width: 1740,
          height: 1580,
          borderRadius: "50%",
          transform: "translateX(-50%)",
          background: `radial-gradient(ellipse 68% 44% at 50% 96%, ${PALETTE.champagneGold} 0%, ${PALETTE.roseGoldGlow} 26%, rgba(88, 52, 102, 0.72) 58%, ${PALETTE.mulberryDeep} 100%)`,
          boxShadow: `0 22px 95px rgba(244, 184, 200, ${(horizonGlow * 0.88).toFixed(3)}), inset 0 -14px 44px rgba(255, 253, 249, 0.92)`,
        }}
      />

      {/* Bottom Mirrored Luminous Horizon Sphere Arching Up to Meet Center */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -640,
          width: 1740,
          height: 1580,
          borderRadius: "50%",
          transform: "translateX(-50%)",
          background: `radial-gradient(ellipse 68% 44% at 50% 4%, ${PALETTE.champagneGold} 0%, ${PALETTE.roseGoldGlow} 26%, rgba(88, 52, 102, 0.72) 58%, ${PALETTE.mulberryDeep} 100%)`,
          boxShadow: `0 -22px 95px rgba(244, 184, 200, ${(horizonGlow * 0.88).toFixed(3)}), inset 0 14px 44px rgba(255, 253, 249, 0.92)`,
        }}
      />

      {/* Luminous Floating Facet Stars Behind the Glass Jewel */}
      {[
        { x: 185, y: 540, s: 78, rot: 14 },
        { x: 860, y: 610, s: 64, rot: -18 },
        { x: 220, y: 1340, s: 68, rot: 22 },
        { x: 850, y: 1290, s: 82, rot: -12 },
      ].map((f, idx) => {
        const fy = Math.sin(local * 0.04 + idx * 1.4) * 16;
        return (
          <svg
            key={idx}
            width={f.s}
            height={f.s}
            viewBox="0 0 60 60"
            style={{
              position: "absolute",
              left: f.x,
              top: f.y + fy,
              transform: `translate(-50%, -50%) rotate(${(f.rot + local * 0.5).toFixed(1)}deg)`,
              filter: "drop-shadow(0 0 22px rgba(252, 224, 194, 0.85))",
            }}
            aria-hidden="true"
          >
            <path
              d="M30 2 C33 22 38 27 58 30 C38 33 33 38 30 58 C27 38 22 33 2 30 C22 27 27 22 30 2 Z"
              fill={idx % 2 === 0 ? PALETTE.champagneGold : PALETTE.roseGoldGlow}
              opacity={0.86}
            />
          </svg>
        );
      })}

      {/* Floating 1:1 Photo Medallion subtly anchored above the Jewel Tile */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 430,
          transform: `translate(-50%, -50%) rotateY(${(-gentleRotY * 0.7).toFixed(2)}deg)`,
        }}
      >
        <StickerBevelPhotoCard
          photo={photo}
          frame={frame}
          enterFrame={startFrame}
          size={360}
        />
      </div>

      {/* CENTERPIECE: 3D Refractive Glossy Beveled Glass Jewel Tile */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 980,
          width: 560,
          height: 520,
          borderRadius: 44,
          background:
            "linear-gradient(145deg, rgba(255, 253, 249, 0.26) 0%, rgba(244, 184, 200, 0.16) 45%, rgba(34, 24, 42, 0.62) 100%)",
          border: "3px solid rgba(255, 253, 249, 0.78)",
          boxShadow:
            "0 36px 86px rgba(10, 6, 16, 0.58), 0 0 60px rgba(244, 184, 200, 0.65), inset 0 4px 18px rgba(255, 253, 249, 0.85), inset 0 -6px 24px rgba(244, 184, 200, 0.45)",
          transform: `translate(-50%, -50%) rotateX(${gentleRotX.toFixed(2)}deg) rotateY(${gentleRotY.toFixed(2)}deg) scale(${(0.7 + tilePop * 0.3).toFixed(4)})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          overflow: "hidden",
          padding: "28px 24px",
          boxSizing: "border-box",
        }}
      >
        {/* Specular Diagonal Glass Glint */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(125deg, transparent ${(glintShift - 16).toFixed(1)}%, rgba(255, 253, 249, 0.36) ${glintShift.toFixed(1)}%, transparent ${(glintShift + 22).toFixed(1)}%)`,
            pointerEvents: "none",
          }}
        />

        {/* Crisp Tall Condensed Oswald Lyrics Popping Line-by-Line Inside the 3D Glass Jewel */}
        {lines.map((line, idx) => {
          const lLocal = frame - line.startFrame;
          if (lLocal < 0) return null;
          const sp = spring({
            fps: VIDEO_CONFIG.fps,
            frame: lLocal,
            config: SPRING_ELASTIC,
          });
          const yOff = interpolate(sp, [0, 1], [34, 0]);
          const op = interpolate(lLocal, [0, 6], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <div
              key={idx}
              style={{
                fontFamily: FONTS.tall,
                fontWeight: 700,
                fontSize: line.fontSize,
                lineHeight: 1.0,
                letterSpacing: "-0.01em",
                color: line.color,
                textShadow:
                  "0 6px 22px rgba(22, 14, 30, 0.65), 0 0 18px rgba(252, 224, 194, 0.38)",
                whiteSpace: "nowrap",
                transform: `translate3d(0px, ${yOff.toFixed(1)}px, 0px)`,
                opacity: Number(op.toFixed(3)),
              }}
            >
              {line.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export interface PendulumSlideCue {
  startFrame: number;
  photo: AureliaPhoto;
  swayDir: 1 | -1;
}

/**
 * CORE VISUAL DNA #6 — Smooth Elastic Pendulum MotionTile 3x3 Portrait Finale (00:18-00:26 DNA!):
 * Silky fluid pendulum sway + gentle zoom breath + mirrored 3x3 MotionTile edges filling
 * 100% of 1080x1920 cleanly (ZERO harsh JJ flicker, ZERO black void!).
 */
export const PendulumMotionTileFinale: React.FC<{
  cues: PendulumSlideCue[];
  frame: number;
}> = ({ cues, frame }) => {
  let active = cues[0];
  for (let i = 0; i < cues.length; i++) {
    if (frame >= cues[i].startFrame) active = cues[i];
  }

  const dt = Math.max(0, frame - active.startFrame);

  // Silky elastic entrance & smooth pendulum sway (NO aggressive JJ!)
  const enterZoom = interpolate(dt, [0, 32], [1.12, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.popOut,
  });

  const pendulumRot =
    interpolate(dt, [0, 38], [active.swayDir * 6.5, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.popOut,
    }) +
    Math.sin(dt * 0.055) * 1.6 * active.swayDir;

  const pendulumX =
    interpolate(dt, [0, 34], [active.swayDir * 64, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.popOut,
    }) +
    Math.cos(dt * 0.048) * 12;

  const photo = active.photo;
  const heroSize = 840;
  const innerSize = heroSize - 24;

  // Soft warm fade-out right at final 22 frames (like 00:26-00:27 of reference!)
  const endingVeil = interpolate(frame, [2380, 2403], [0, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.glide,
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: PALETTE.mulberryDeep }}>
      {/* Full-Viewport Mirrored 3x3 MotionTile Soft-Bloomed Portrait Backdrop */}
      <MotionTile
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        transform={`translate3d(${(pendulumX * 0.7).toFixed(1)}px, 0px, 0px) rotateZ(${(pendulumRot * 0.65).toFixed(2)}deg) scale(${(enterZoom * 1.06).toFixed(4)})`}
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
              filter: "blur(18px) saturate(1.06) brightness(0.95)",
              transform: "scale(1.1)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(160deg, rgba(252, 224, 194, 0.36) 0%, rgba(244, 184, 200, 0.32) 52%, rgba(34, 24, 42, 0.56) 100%)",
            }}
          />
        </div>
      </MotionTile>

      {/* Locked Center 1:1 Hero Portrait inside Glossy Frame + MotionTile 3x3 Pendulum Sway */}
      <div
        style={{
          position: "absolute",
          left: 496,
          top: 740,
          width: heroSize,
          height: heroSize,
          boxSizing: "border-box",
          padding: 12,
          borderRadius: 24,
          backgroundColor: "rgba(255, 253, 249, 0.9)",
          boxShadow:
            "0 36px 86px rgba(22, 14, 30, 0.42), 0 0 56px rgba(252, 224, 194, 0.48)",
          transform: `translate(-50%, -50%) translate3d(${pendulumX.toFixed(1)}px, 0px, 0px) rotateZ(${pendulumRot.toFixed(2)}deg) scale(${enterZoom.toFixed(4)})`,
        }}
      >
        <div
          style={{
            width: innerSize,
            height: innerSize,
            aspectRatio: "1 / 1",
            borderRadius: 14,
            overflow: "hidden",
            backgroundColor: photo.tint,
          }}
        >
          <MotionTile
            width={innerSize}
            height={innerSize}
            transform={`rotateZ(${(pendulumRot * 0.35).toFixed(2)}deg)`}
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
                  filter: "contrast(1.04) saturate(1.03) brightness(1.02)",
                }}
              />
            </div>
          </MotionTile>
        </div>
      </div>

      {/* Rich Soft Mulberry-Espresso Bottom Scrim for 100% Legible Warm Ivory Chorus Lyrics */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 820,
          background:
            "linear-gradient(180deg, transparent 0%, rgba(34, 24, 42, 0.56) 40%, rgba(34, 24, 42, 0.90) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Cinematic Soft Ending Dim */}
      {endingVeil > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: PALETTE.mulberryDeep,
            opacity: Number(endingVeil.toFixed(3)),
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
