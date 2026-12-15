import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import {
  EASINGS,
  EditorialPhoto,
  FONTS,
  PALETTE,
  ShotStation,
  VIDEO_CONFIG,
} from "../presets/mvConfig";
import { MotionTile } from "../rig/MotionTile";

/**
 * Station Anchor in World Space (rock-steady, zero jerky bounce)
 */
export const ShotAnchor: React.FC<{
  station: ShotStation;
  children: React.ReactNode;
}> = ({ station, children }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: station.x,
        top: station.y,
        transform: `translate3d(-50%, -50%, 0px) rotateZ(${station.rotZ}deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
};

export interface MaskedWordSpec {
  text: string;
  startFrame: number;
  fontSize: number;
  variant: "bold" | "semibold" | "italic";
  color: string;
  underline?: boolean;
  underlineColor?: string;
}

/**
 * Silky Masked Slide-Up Word-by-Word Typography:
 * - Each word glides cleanly out of overflow:hidden with Easing.bezier(0.22, 1, 0.36, 1)
 * - Optional thin pastel rose underline drawing left-to-right smoothly
 * - Strictly white-space: nowrap, zero overlapping shadows or muddy echoes
 */
export const EditorialWordLine: React.FC<{
  words: MaskedWordSpec[];
  frame: number;
  gap?: number;
  justify?: "flex-start" | "center" | "flex-end";
}> = ({ words, frame, gap = 20, justify = "center" }) => {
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

        const slideP = interpolate(local, [0, 22], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.reveal,
        });

        const lineP = interpolate(local, [6, 30], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.silky,
        });

        const translateY = interpolate(slideP, [0, 1], [108, 0]);
        const opacity = interpolate(local, [0, 8], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const isItalic = w.variant === "italic";
        const fontFamily = isItalic ? FONTS.serifItalic : FONTS.sans;
        const fontWeight =
          w.variant === "bold" ? 800 : w.variant === "semibold" ? 600 : 400;

        return (
          <div
            key={`${w.text}_${idx}`}
            style={{
              display: "inline-flex",
              flexDirection: "column",
              alignItems: "stretch",
            }}
          >
            <div
              style={{
                overflow: "hidden",
                padding: isItalic ? "4px 6px 6px 2px" : "2px 2px 4px 2px",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  fontFamily,
                  fontWeight,
                  fontStyle: isItalic ? "italic" : "normal",
                  fontSize: w.fontSize,
                  lineHeight: isItalic ? 1.06 : 1.0,
                  letterSpacing: isItalic ? "0.005em" : "-0.025em",
                  color: w.color,
                  whiteSpace: "nowrap",
                  transform: `translate3d(0px, ${translateY.toFixed(1)}%, 0px)`,
                  opacity: Number(opacity.toFixed(3)),
                }}
              >
                {w.text}
              </span>
            </div>

            {w.underline && (
              <div
                style={{
                  height: 3,
                  marginTop: 4,
                  borderRadius: 2,
                  backgroundColor: w.underlineColor ?? PALETTE.roseHairline,
                  transformOrigin: "0% 50%",
                  transform: `scaleX(${lineP.toFixed(4)})`,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Locked 1:1 Editorial Photo Card (NEVER moves when lyrics mount below!):
 * - Thin soft Warm Pearl matte frame + delicate editorial shadow
 * - Strictly 1:1 aspectRatio + objectFit: cover + individual face focalPoint & cropZoom
 * - Optional calm 3D depth Z and subtle DOF blur (used in Shot 4)
 * - Protected by MotionTile 3x3 mirrored when tilted
 */
export const EditorialPhotoCard: React.FC<{
  photo: EditorialPhoto;
  frame: number;
  enterFrame?: number;
  size: number;
  rotY?: number;
  rotX?: number;
  z?: number;
  dofBlur?: number;
  opacity?: number;
}> = ({
  photo,
  frame,
  enterFrame = 0,
  size,
  rotY = 0,
  rotX = 0,
  z = 0,
  dofBlur = 0,
  opacity = 1,
}) => {
  const local = frame - enterFrame;
  const enterOpacity = interpolate(local, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.reveal,
  });

  // Ultra-subtle continuous slow lens settle inside the fixed 1:1 window (never shifts outer box!)
  const innerSettle = interpolate(local, [0, 90], [1.05, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.dolly,
  });

  const pad = 10;
  const innerSize = size - pad * 2;
  const has3D = Math.abs(rotY) > 0.1 || Math.abs(rotX) > 0.1 || Math.abs(z) > 0.1;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        boxSizing: "border-box",
        padding: pad,
        borderRadius: 12,
        backgroundColor: PALETTE.frameMat,
        border: `1px solid ${PALETTE.frameBorder}`,
        boxShadow:
          "0 24px 56px rgba(42, 31, 45, 0.11), 0 6px 18px rgba(122, 62, 82, 0.06)",
        transform: has3D
          ? `translate3d(0px, 0px, ${z}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`
          : undefined,
        filter: dofBlur > 0.1 ? `blur(${dofBlur.toFixed(1)}px)` : undefined,
        opacity: Number((enterOpacity * opacity).toFixed(3)),
      }}
    >
      <div
        style={{
          width: innerSize,
          height: innerSize,
          aspectRatio: "1 / 1",
          borderRadius: 6,
          overflow: "hidden",
          backgroundColor: photo.bgTone,
        }}
      >
        <MotionTile width={innerSize} height={innerSize} enabled={has3D}>
          <div style={{ width: innerSize, height: innerSize, overflow: "hidden" }}>
            <Img
              src={staticFile(photo.src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: photo.focalPoint,
                transform: `translate(${photo.shiftX ?? 0}%, ${photo.shiftY ?? 0}%) scale(${(photo.cropZoom * innerSettle).toFixed(4)})`,
                transformOrigin: "50% 50%",
                filter: "contrast(1.02) saturate(0.97) brightness(1.02)",
              }}
            />
          </div>
        </MotionTile>
      </div>
    </div>
  );
};

export interface FinalePortraitSlide {
  startFrame: number;
  photo: EditorialPhoto;
  tiltDir: 1 | -1;
}

/**
 * SHOT 6 (32:00 - 40:05) — Editorial Portrait Finale (ZERO jedag-jedug!):
 * - Locked 1:1 large portrait stage (NEVER shifts when lyrics mount below!)
 * - Smooth romantic cross-glide + subtle 3D tilt (rotY +/-6deg -> 0deg, scale 1.05 -> 1.0)
 * - Soft dark espresso-plum gradient scrim at bottom for 100% readable Warm Cream (#FFFDFB) lyrics
 * - Wrapped in MotionTile 3x3 mirrored so tilted edges NEVER show black voids
 */
export const EditorialFinaleStage: React.FC<{
  slides: FinalePortraitSlide[];
  frame: number;
}> = ({ slides, frame }) => {
  const finaleLocal = frame - 1916;
  const masterFade = interpolate(finaleLocal, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.silky,
  });

  // Determine current and outgoing slide for silky cross-glide (24 frames overlap)
  let currentIdx = 0;
  for (let i = 0; i < slides.length; i++) {
    if (frame >= slides[i].startFrame) {
      currentIdx = i;
    }
  }

  const renderSlide = (slideIdx: number, isOutgoing: boolean) => {
    const slide = slides[slideIdx];
    const dt = frame - slide.startFrame;
    const crossDur = 26;

    const enterP = interpolate(dt, [0, crossDur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.silky,
    });

    const nextStart =
      slideIdx < slides.length - 1 ? slides[slideIdx + 1].startFrame : 9999;
    const exitP = isOutgoing
      ? interpolate(frame, [nextStart, nextStart + crossDur], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.silky,
        })
      : 0;

    const opacity = isOutgoing ? 1 - exitP : slideIdx === 0 ? 1 : enterP;
    if (opacity <= 0.005) return null;

    // Silky cross-glide + subtle 3D tilt (rotY +/-6deg -> 0deg, scale 1.05 -> 1.0)
    const glideX = isOutgoing
      ? interpolate(exitP, [0, 1], [0, -slide.tiltDir * 44])
      : slideIdx === 0
        ? 0
        : interpolate(enterP, [0, 1], [slide.tiltDir * 56, 0]);

    const rotY = isOutgoing
      ? interpolate(exitP, [0, 1], [0, -slide.tiltDir * 5])
      : interpolate(dt, [0, 72], [slide.tiltDir * 6, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.dolly,
        });

    const scale = interpolate(dt, [0, 110], [1.05, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.dolly,
    });

    const photo = slide.photo;
    const cardSize = 816;
    const innerSize = cardSize - 24;

    return (
      <AbsoluteFill
        key={`${slide.photo.id}_${slideIdx}`}
        style={{
          opacity: Number(opacity.toFixed(3)),
          perspective: 1000,
        }}
      >
        {/* Soft Atmospheric Full-Bleed Blush-Blurred Portrait Backdrop (MotionTile 3x3) */}
        <MotionTile
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          transform={`scale(${(scale * 1.06).toFixed(4)})`}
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
                filter: "blur(26px) saturate(0.86) brightness(1.06)",
                transform: "scale(1.12)",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(250, 246, 242, 0.56) 0%, rgba(245, 229, 234, 0.34) 48%, rgba(42, 31, 45, 0.44) 100%)",
              }}
            />
          </div>
        </MotionTile>

        {/* Locked Center 1:1 Editorial Portrait Card (NEVER jumps when text mounts below!) */}
        <div
          style={{
            position: "absolute",
            left: 496,
            top: 720,
            width: cardSize,
            height: cardSize,
            boxSizing: "border-box",
            padding: 12,
            borderRadius: 16,
            backgroundColor: PALETTE.frameMat,
            border: "1px solid rgba(255, 253, 251, 0.65)",
            boxShadow:
              "0 34px 78px rgba(42, 31, 45, 0.26), 0 0 42px rgba(245, 229, 234, 0.45)",
            transform: `translate3d(-50%, -50%, 0px) translate3d(${glideX.toFixed(1)}px, 0px, 0px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              width: innerSize,
              height: innerSize,
              aspectRatio: "1 / 1",
              borderRadius: 9,
              overflow: "hidden",
              backgroundColor: photo.bgTone,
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
      </AbsoluteFill>
    );
  };

  return (
    <AbsoluteFill
      style={{
        opacity: Number(masterFade.toFixed(3)),
        overflow: "hidden",
      }}
    >
      {/* Outgoing slide during silky 26-frame cross-glide */}
      {currentIdx > 0 && renderSlide(currentIdx - 1, true)}

      {/* Active foreground slide */}
      {renderSlide(currentIdx, false)}

      {/* Dedicated Soft Bottom Dark-Plum Gradient Scrim so Warm Cream (#FFFDFB) lyrics read 100% sharp */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 820,
          background:
            "linear-gradient(180deg, transparent 0%, rgba(42, 31, 45, 0.48) 42%, rgba(42, 31, 45, 0.80) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
