import React from "react";
import { Img, interpolate, spring, staticFile } from "remotion";
import {
  CarouselPhotoItem,
  EASINGS,
  FONTS,
  PALETTE,
  SPRING_SOFT,
  VIDEO_CONFIG,
} from "../presets/mvConfig";
import { MotionTile } from "../rig/MotionTile";

export interface WordSlamSpec {
  text: string;
  startFrame: number;
  fontSize: number;
  role: "condensed" | "sans" | "italic";
  color: string;
  bgChip?: string;
}

/**
 * Masked Baseline Slam-Up (word-by-word, zero JJ jitter, strictly white-space: nowrap)
 */
export const MaskedBaselineLine: React.FC<{
  words: WordSlamSpec[];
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

        const p = interpolate(local, [0, 16], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.slam,
        });

        const yPct = interpolate(p, [0, 1], [112, 0]);
        const opacity = interpolate(local, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const fontFamily =
          w.role === "condensed"
            ? FONTS.condensed
            : w.role === "sans"
              ? FONTS.sans
              : FONTS.serifItalic;
        const fontWeight =
          w.role === "condensed" ? 900 : w.role === "sans" ? 800 : 400;

        return (
          <div
            key={`${w.text}_${idx}`}
            style={{
              overflow: "hidden",
              padding: w.bgChip ? "2px 4px" : "2px 6px 6px 4px",
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily,
                fontWeight,
                fontStyle: w.role === "italic" ? "italic" : "normal",
                fontSize: w.fontSize,
                lineHeight: w.role === "condensed" ? 0.92 : 1.02,
                letterSpacing: w.role === "condensed" ? "-0.02em" : "-0.015em",
                color: w.color,
                backgroundColor: w.bgChip,
                borderRadius: w.bgChip ? 8 : 0,
                padding: w.bgChip ? "6px 18px 8px 18px" : undefined,
                whiteSpace: "nowrap",
                transform: `translate3d(0px, ${yPct.toFixed(1)}%, 0px)`,
                opacity: Number(opacity.toFixed(3)),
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
 * BABAK 1 HERO — Ribbon Piercing Typography:
 * Monumental uppercase Barlow Condensed Black keyword (wide, bold, filling canvas width)
 * literally pierced across its middle by a tilted contrasting ribbon holding Instrument Serif Italic!
 */
export const RibbonPiercingBlock: React.FC<{
  heroWord: string;
  ribbonText: string;
  frame: number;
  heroStart: number;
  ribbonStart: number;
  heroSize?: number;
  heroColor?: string;
  ribbonBg?: string;
  ribbonColor?: string;
  ribbonTilt?: number;
}> = ({
  heroWord,
  ribbonText,
  frame,
  heroStart,
  ribbonStart,
  heroSize = 248,
  heroColor = PALETTE.espressoPlum,
  ribbonBg = PALETTE.espressoPlum,
  ribbonColor = PALETTE.pureWarmCream,
  ribbonTilt = -3.2,
}) => {
  const hLocal = frame - heroStart;
  if (hLocal < 0) return null;

  const heroP = interpolate(hLocal, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.slam,
  });

  const rLocal = frame - ribbonStart;
  const ribbonP =
    rLocal >= 0
      ? spring({
          fps: VIDEO_CONFIG.fps,
          frame: rLocal,
          config: SPRING_SOFT,
        })
      : 0;

  const yPct = interpolate(heroP, [0, 1], [108, 0]);

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 900,
      }}
    >
      {/* Monumental Condensed Display Keyword */}
      <div style={{ overflow: "hidden", padding: "8px 12px" }}>
        <span
          style={{
            display: "inline-block",
            fontFamily: FONTS.condensed,
            fontWeight: 900,
            fontSize: heroSize,
            lineHeight: 0.88,
            letterSpacing: "-0.025em",
            color: heroColor,
            whiteSpace: "nowrap",
            transform: `translate3d(0px, ${yPct.toFixed(1)}%, 0px)`,
          }}
        >
          {heroWord}
        </span>
      </div>

      {/* Piercing Contrast Ribbon slashing across the middle of the giant letters */}
      {rLocal >= 0 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "52%",
            backgroundColor: ribbonBg,
            padding: "8px 38px 10px 38px",
            borderRadius: 4,
            boxShadow: "0 14px 34px rgba(39, 29, 43, 0.22)",
            transform: `translate(-50%, -50%) rotateZ(${ribbonTilt}deg) scaleX(${ribbonP.toFixed(4)})`,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontFamily: FONTS.serifItalic,
              fontStyle: "italic",
              fontWeight: 400,
              fontSize: 56,
              lineHeight: 1.0,
              color: ribbonColor,
              whiteSpace: "nowrap",
            }}
          >
            {ribbonText}
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * Dense Background Fill-vs-Stroke Typography + Geometric Pastel Accents (Zero Empty Canvas!)
 */
export const DenseBgStrokeEchoes: React.FC<{
  words: [string, string, string];
  frame: number;
  strokeColor?: string;
  fillColor?: string;
}> = ({
  words,
  frame,
  strokeColor = "rgba(39, 29, 43, 0.11)",
  fillColor = "rgba(39, 29, 43, 0.04)",
}) => {
  const driftA = ((frame * 2.2) % 900) - 450;
  const driftB = -((frame * 1.9) % 900) + 450;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {/* Top Row Fill-vs-Stroke */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: "50%",
          transform: `translateX(-50%) translate3d(${driftA.toFixed(1)}px, 0px, 0px) rotateZ(-4deg)`,
          fontFamily: FONTS.condensed,
          fontWeight: 900,
          fontSize: 310,
          lineHeight: 0.85,
          whiteSpace: "nowrap",
          color: "transparent",
          WebkitTextStroke: `2.4px ${strokeColor}`,
        }}
      >
        {`${words[0]}  ${words[0]}  ${words[0]}`}
      </div>

      {/* Middle Row Soft Solid Fill */}
      <div
        style={{
          position: "absolute",
          top: 760,
          left: "50%",
          transform: `translateX(-50%) translate3d(${driftB.toFixed(1)}px, 0px, 0px) rotateZ(3deg)`,
          fontFamily: FONTS.condensed,
          fontWeight: 900,
          fontSize: 340,
          lineHeight: 0.85,
          whiteSpace: "nowrap",
          color: fillColor,
        }}
      >
        {`${words[1]}  ${words[1]}  ${words[1]}`}
      </div>

      {/* Bottom Row Stroke */}
      <div
        style={{
          position: "absolute",
          top: 1380,
          left: "50%",
          transform: `translateX(-50%) translate3d(${(driftA * 0.85).toFixed(1)}px, 0px, 0px) rotateZ(-3deg)`,
          fontFamily: FONTS.condensed,
          fontWeight: 900,
          fontSize: 300,
          lineHeight: 0.85,
          whiteSpace: "nowrap",
          color: "transparent",
          WebkitTextStroke: `2.4px ${strokeColor}`,
        }}
      >
        {`${words[2]}  ${words[2]}  ${words[2]}`}
      </div>
    </div>
  );
};

/**
 * Edge-to-Edge Kinetic Marquee Ribbon (never stops inside viewport!)
 */
export const KineticMarqueeBand: React.FC<{
  text: string;
  frame: number;
  bg: string;
  color: string;
  tiltDeg: number;
  speed: number;
  direction?: 1 | -1;
}> = ({ text, frame, bg, color, tiltDeg, speed, direction = 1 }) => {
  const offset = ((frame * speed) % 840) * direction;
  const repeated = Array.from({ length: 8 }, () => `${text}   •   `).join("");

  return (
    <div
      style={{
        width: 2400,
        backgroundColor: bg,
        padding: "14px 0",
        overflow: "hidden",
        transform: `rotateZ(${tiltDeg}deg)`,
        boxShadow: "0 12px 28px rgba(39, 29, 43, 0.12)",
      }}
    >
      <span
        style={{
          display: "inline-block",
          fontFamily: FONTS.condensed,
          fontWeight: 900,
          fontSize: 44,
          lineHeight: 1.0,
          letterSpacing: "0.08em",
          color,
          whiteSpace: "nowrap",
          transform: `translate3d(${(offset - 840).toFixed(1)}px, 0px, 0px)`,
        }}
      >
        {repeated}
      </span>
    </div>
  );
};

/**
 * Locked Semi-3D Tilted 1:1 Photo Card (NEVER moves when lyrics mount below!):
 * Strictly 1:1 aspect ratio, individual face focalPoint & cropZoom, MotionTile 3x3 mirrored.
 */
export const Semi3DPhotoCard: React.FC<{
  photo: CarouselPhotoItem;
  frame: number;
  enterFrame?: number;
  size: number;
  rotY?: number;
  rotX?: number;
  rotZ?: number;
  z?: number;
  dofBlur?: number;
}> = ({
  photo,
  frame,
  enterFrame = 0,
  size,
  rotY = 0,
  rotX = 0,
  rotZ = 0,
  z = 0,
  dofBlur = 0,
}) => {
  const local = Math.max(0, frame - enterFrame);
  const pop = spring({
    fps: VIDEO_CONFIG.fps,
    frame: local,
    config: SPRING_SOFT,
  });

  const pad = 12;
  const innerSize = size - pad * 2;
  const scale = 0.82 + pop * 0.18;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        boxSizing: "border-box",
        padding: pad,
        borderRadius: 18,
        backgroundColor: PALETTE.pureWarmCream,
        border: "1.5px solid rgba(39, 29, 43, 0.08)",
        boxShadow:
          "0 30px 68px rgba(39, 29, 43, 0.2), 0 8px 22px rgba(39, 29, 43, 0.08)",
        transform: `translate3d(0px, 0px, ${z}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
        filter: dofBlur > 0.1 ? `blur(${dofBlur.toFixed(1)}px)` : undefined,
      }}
    >
      <div
        style={{
          width: innerSize,
          height: innerSize,
          aspectRatio: "1 / 1",
          borderRadius: 10,
          overflow: "hidden",
          backgroundColor: photo.accentBg,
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
                filter: "contrast(1.03) saturate(0.98) brightness(1.02)",
              }}
            />
          </div>
        </MotionTile>
      </div>
    </div>
  );
};

/**
 * BABAK 5 FINALE HERO — 3D Curved Photo Carousel (NO jedag-jedug!):
 * Displays all 8 calibrated 1:1 photos gliding smoothly along a curved 3D arc:
 * - Active front card: large (580x580), crisp (blur 0px), front-center (Z: +120px)
 * - Previous & next flanking cards: clearly visible curved on left/right (rotateY +/-28deg,
 *   translateX +/-410px, Z: -130px, subtle DOF blur 3px), rotating smoothly on chorus cadence!
 */
export const CurvedPhotoCarousel3D: React.FC<{
  photos: CarouselPhotoItem[];
  frame: number;
  startFrame: number;
}> = ({ photos, frame, startFrame }) => {
  const local = Math.max(0, frame - startFrame);

  // Smooth step-glides across 5 featured portraits over 485 frames (~8.1s) with silky pauses!
  const stepFrames = [0, 88, 178, 272, 368, 485];
  let activeProgress = 0;
  for (let s = 0; s < stepFrames.length - 1; s++) {
    const a = stepFrames[s];
    const b = stepFrames[s + 1];
    if (local >= a && local <= b) {
      // Hold smoothly 58% of beat phrase, glide smoothly over last 42% with EASINGS.flow
      const glideStart = a + (b - a) * 0.56;
      const frac = interpolate(local, [glideStart, b], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.flow,
      });
      activeProgress = s + frac;
      break;
    } else if (local > b) {
      activeProgress = s + 1;
    }
  }

  const n = photos.length;
  const cardSize = 570;
  const innerSize = cardSize - 24;

  // Render sorted back-to-front by Z depth so active front card always paints cleanly on top
  const items = photos
    .map((photo, idx) => {
      // Shortest wrapped circular distance [-n/2, +n/2]
      let diff = (idx - activeProgress) % n;
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;

      const absDiff = Math.abs(diff);
      // Only mount cards within visible arc window (|diff| <= 1.85)
      const visible = absDiff <= 1.85;

      // Curved 3D arc geometry: left (-1) and right (+1) visibly angled +/-28deg!
      const x = Math.sin(diff * 0.92) * 515;
      const z = Math.cos(diff * 0.92) * 260 - 140; // center: +120, neighbors: ~-155
      const rotY = -diff * 28; // left card +28deg facing center, right card -28deg facing center
      const scale = Math.max(0.68, 1.0 - absDiff * 0.21);
      const blur = absDiff < 0.15 ? 0 : Math.min(4.2, (absDiff - 0.15) * 3.2);
      const opacity = interpolate(absDiff, [0, 1.0, 1.75], [1, 0.88, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      return { photo, idx, visible, x, z, rotY, scale, blur, opacity };
    })
    .filter((it) => it.visible)
    .sort((a, b) => a.z - b.z);

  return (
    <div
      style={{
        position: "relative",
        width: 1080,
        height: 760,
        perspective: 1100,
        perspectiveOrigin: "50% 50%",
        transformStyle: "preserve-3d",
      }}
    >
      {items.map((it) => (
        <div
          key={it.photo.id}
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: cardSize,
            height: cardSize,
            boxSizing: "border-box",
            padding: 12,
            borderRadius: 20,
            backgroundColor: PALETTE.pureWarmCream,
            border: "1.5px solid rgba(255, 253, 251, 0.85)",
            boxShadow:
              "0 34px 78px rgba(39, 29, 43, 0.28), 0 0 36px rgba(243, 198, 211, 0.42)",
            transform: `translate(-50%, -50%) translate3d(${it.x.toFixed(1)}px, 0px, ${it.z.toFixed(1)}px) rotateY(${it.rotY.toFixed(2)}deg) scale(${it.scale.toFixed(4)})`,
            filter: it.blur > 0.1 ? `blur(${it.blur.toFixed(1)}px)` : undefined,
            opacity: Number(it.opacity.toFixed(3)),
          }}
        >
          <div
            style={{
              width: innerSize,
              height: innerSize,
              aspectRatio: "1 / 1",
              borderRadius: 12,
              overflow: "hidden",
              backgroundColor: it.photo.accentBg,
            }}
          >
            <MotionTile width={innerSize} height={innerSize} enabled>
              <div style={{ width: innerSize, height: innerSize, overflow: "hidden" }}>
                <Img
                  src={staticFile(it.photo.src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: it.photo.focalPoint,
                    transform: `translate(${it.photo.shiftX ?? 0}%, ${it.photo.shiftY ?? 0}%) scale(${it.photo.cropZoom.toFixed(4)})`,
                    transformOrigin: "50% 50%",
                    filter: "contrast(1.03) saturate(1.0) brightness(1.02)",
                  }}
                />
              </div>
            </MotionTile>
          </div>
        </div>
      ))}
    </div>
  );
};
