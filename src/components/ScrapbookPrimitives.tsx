import React from "react";
import { Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import {
  EASINGS,
  FONTS,
  PALETTE,
  PhotoSlot,
  WorldStation,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { MotionTile } from "../rig/MotionTile";
import { getDropRecoilShake, getKickPulse } from "../rig/beatHelpers";

export const StationAnchorZine: React.FC<{
  station: WorldStation;
  cam: SampledCamera;
  children: React.ReactNode;
}> = ({ station, cam, children }) => {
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

// Authentic multi-point jagged torn-paper deckle edge polygon
const TORN_PAPER_POLYGON =
  "polygon(1% 2%, 8% 0.5%, 16% 2.2%, 25% 0.6%, 34% 2.1%, 43% 0.5%, 52% 1.9%, 61% 0.4%, 70% 2.0%, 79% 0.7%, 88% 2.2%, 96% 0.6%, 99.3% 2.5%, 98.4% 12%, 99.6% 23%, 98.2% 35%, 99.5% 47%, 98.3% 59%, 99.6% 71%, 98.4% 83%, 99.4% 95%, 97.5% 99.2%, 89% 98.0%, 80% 99.4%, 71% 98.1%, 62% 99.5%, 53% 98.2%, 44% 99.4%, 35% 98.0%, 26% 99.5%, 17% 98.1%, 8% 99.3%, 1.4% 98.0%, 0.4% 88%, 1.8% 76%, 0.5% 64%, 1.7% 52%, 0.4% 40%, 1.8% 28%, 0.5% 15%)";

// Jagged washi tape strip polygon (serrated cut ends)
const WASHI_TAPE_POLYGON =
  "polygon(3% 0%, 97% 1%, 100% 18%, 96% 36%, 100% 54%, 96% 74%, 100% 92%, 96% 100%, 3% 99%, 0% 82%, 4% 64%, 0% 45%, 4% 24%)";

/**
 * Semi-transparent Pastel Washi Tape Strip taped diagonally onto torn photos.
 */
export const WashiTapeStrip: React.FC<{
  color: string;
  width?: number;
  height?: number;
  rotateDeg?: number;
  style?: React.CSSProperties;
}> = ({ color, width = 132, height = 34, rotateDeg = -18, style }) => (
  <div
    style={{
      position: "absolute",
      width,
      height,
      backgroundColor: color,
      backgroundImage:
        "repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 4px, transparent 4px, transparent 10px)",
      opacity: 0.8,
      clipPath: WASHI_TAPE_POLYGON,
      transform: `rotate(${rotateDeg}deg)`,
      boxShadow: "0 3px 8px rgba(45, 35, 33, 0.12)",
      pointerEvents: "none",
      ...style,
    }}
  />
);

export interface TornScrapbookPhotoProps {
  slot: PhotoSlot;
  frame: number;
  startFrame: number;
  photoSize?: number;
  tiltZ?: number;
  tapeTopColor?: string;
  tapeBottomColor?: string;
  extraScale?: number;
  showBottomTape?: boolean;
}

/**
 * Torn-Paper 1:1 Scrapbook Photo Card (Zero text inside frame!):
 * - Strict 1:1 square container (aspectRatio: '1 / 1', objectFit: 'cover') with MotionTile 3x3 mirrored
 * - Individual dead-center face calibration + warm vintage paper grading
 * - Organic jagged torn-paper cream border (clip-path: polygon) + translucent Pastel Washi Tape!
 */
export const TornScrapbookPhoto: React.FC<TornScrapbookPhotoProps> = ({
  slot,
  frame,
  startFrame,
  photoSize = 370,
  tiltZ = -3,
  tapeTopColor = PALETTE.pastelSage,
  tapeBottomColor = PALETTE.warmButter,
  extraScale = 1,
  showBottomTape = true,
}) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < -1) return null;

  const kick = getKickPulse(frame);
  const shake = getDropRecoilShake(frame);
  const pop = spring({
    frame: Math.max(0, local),
    fps,
    config: { mass: 0.72, stiffness: 235, damping: 14 },
  });

  const enterScale = interpolate(pop, [0, 1], [0.72, 1]);
  const enterRot = interpolate(pop, [0, 1], [tiltZ > 0 ? tiltZ + 9 : tiltZ - 9, tiltZ]);
  const opacity = interpolate(local, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ox = slot.offsetX ?? 0;
  const oy = slot.offsetY ?? 0;
  const innerZoom = slot.cropZoom * (1 + kick.energy * 0.025);
  const innerTileTransform = `translate3d(${(shake.x * 0.45).toFixed(1)}px, ${(shake.y * 0.45).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.6).toFixed(2)}deg)`;

  const pad = Math.max(14, Math.round(photoSize * 0.048));
  const tapeW = Math.round(photoSize * 0.36);
  const tapeH = Math.max(24, Math.round(photoSize * 0.095));

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        transform: `rotate(${enterRot.toFixed(2)}deg) scale(${(enterScale * extraScale).toFixed(4)})`,
        transformOrigin: "50% 50%",
        filter: "drop-shadow(0 16px 24px rgba(45, 35, 33, 0.19))",
      }}
    >
      {/* Torn-Paper Cream Cutout Backing */}
      <div
        style={{
          padding: pad,
          backgroundColor: PALETTE.paperCream,
          clipPath: TORN_PAPER_POLYGON,
        }}
      >
        {/* STRICT 1:1 SQUARE PHOTO CONTAINER WITH 3x3 MIRRORED MOTION TILE */}
        <div
          style={{
            width: photoSize,
            height: photoSize,
            aspectRatio: "1 / 1",
            overflow: "hidden",
            position: "relative",
            backgroundColor: PALETTE.warmIvory,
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
                filter: "sepia(0.08) saturate(1.05) contrast(1.02) brightness(1.02)",
                display: "block",
              }}
            />
          </MotionTile>

          {/* Subtle Warm Paper Print Corner Vignette */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              boxShadow: "inset 0 0 28px rgba(45, 35, 33, 0.12)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Semi-Transparent Pastel Washi Tape Strips */}
      <WashiTapeStrip
        color={tapeTopColor}
        width={tapeW}
        height={tapeH}
        rotateDeg={-16}
        style={{ left: -12, top: -10, zIndex: 4 }}
      />
      {showBottomTape && (
        <WashiTapeStrip
          color={tapeBottomColor}
          width={Math.round(tapeW * 0.86)}
          height={tapeH}
          rotateDeg={22}
          style={{ right: -12, bottom: -8, zIndex: 4 }}
        />
      )}
    </div>
  );
};

export interface ScrapbookWordToken {
  text: string;
  startFrame: number;
  fontSize?: number;
  role?: "headline" | "journal" | "mono";
  color?: string;
  mode?: "slam" | "stamp";
  stabiloBg?: string;
  markerAccent?: "circle" | "underline";
}

// Hand-drawn coral marker oval loop (normalized 220x100 viewBox)
const MARKER_OVAL_PATH =
  "M 28 24 C 76 4, 180 6, 206 38 C 222 62, 184 94, 112 94 C 42 94, 6 74, 14 44 C 20 22, 68 12, 134 14";

// Energetic hand-drawn coral marker double underline (normalized 220x32 viewBox)
const MARKER_UNDERLINE_PATH =
  "M 6 18 C 68 8, 148 10, 214 14 M 24 27 C 84 21, 152 22, 198 25";

function zineFontCss(role: "headline" | "journal" | "mono" = "headline"): React.CSSProperties {
  switch (role) {
    case "journal":
      return {
        fontFamily: FONTS.journal,
        fontWeight: 700,
        letterSpacing: "0.01em",
        lineHeight: 1.12,
      };
    case "mono":
      return {
        fontFamily: FONTS.mono,
        fontWeight: 600,
        letterSpacing: "0.18em",
        lineHeight: 1.1,
      };
    default:
      return {
        fontFamily: FONTS.headline,
        fontWeight: 900,
        letterSpacing: "-0.02em",
        lineHeight: 1.0,
      };
  }
}

/**
 * Word-by-Word Beat-Synced Scrapbook Typography:
 * Combines masked slam-in, ink stamp-pop (spring), pastel Stabilo highlighter wipe (scaleX 0->1),
 * and hand-drawn Soft Terracotta Coral marker loops/underlines via @remotion/paths evolvePath!
 */
export const ScrapbookWordLine: React.FC<{
  words: ScrapbookWordToken[];
  frame: number;
  gap?: number;
}> = ({ words, frame, gap = 18 }) => {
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

        const size = w.fontSize ?? 70;
        const isStamp = w.mode === "stamp";

        const stampPop = spring({
          frame: local,
          fps,
          config: { mass: 0.65, stiffness: 265, damping: 13 },
        });
        const slamP = interpolate(local, [0, 11], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });

        const y = isStamp
          ? interpolate(stampPop, [0, 1], [-14, 0])
          : interpolate(slamP, [0, 1], [size * 1.15, 0]);
        const scale = isStamp ? interpolate(stampPop, [0, 1], [1.34, 1]) : 1;
        const opacity = interpolate(local, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        // Pastel Stabilo Highlighter Wipe (scaleX 0 -> 1 right behind active word!)
        const stabiloScaleX = w.stabiloBg
          ? interpolate(local, [1, 13], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.punchIn,
            })
          : 0;

        // Live Soft Terracotta Coral marker circle/underline via evolvePath!
        const markerP = w.markerAccent
          ? interpolate(local, [4, 22], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.punchIn,
            })
          : 0;

        const circleEvo =
          w.markerAccent === "circle" ? evolvePath(markerP, MARKER_OVAL_PATH) : null;
        const underlineEvo =
          w.markerAccent === "underline"
            ? evolvePath(markerP, MARKER_UNDERLINE_PATH)
            : null;

        return (
          <div
            key={`${w.text}_${idx}`}
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: w.stabiloBg ? "4px 14px" : "2px 4px",
            }}
          >
            {/* Pastel Stabilo Highlighter Strip wiping left-to-right */}
            {w.stabiloBg && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: "10%",
                  height: "66%",
                  backgroundColor: w.stabiloBg,
                  borderRadius: 8,
                  transformOrigin: "0% 50%",
                  transform: `scaleX(${stabiloScaleX.toFixed(4)}) rotate(-1.2deg)`,
                  opacity: 0.88,
                  zIndex: 0,
                }}
              />
            )}

            {/* Masked Slam or Ink Stamp-Pop Word Token */}
            <div
              style={{
                position: "relative",
                zIndex: 1,
                overflow: isStamp ? "visible" : "hidden",
                padding: "8px 4px 10px 4px",
                margin: "-8px -4px -10px -4px",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  whiteSpace: "nowrap",
                  fontSize: size,
                  color: w.color ?? PALETTE.espressoCocoa,
                  opacity,
                  transform: `translate3d(0px, ${y.toFixed(1)}px, 0px) scale(${scale.toFixed(4)})`,
                  transformOrigin: "50% 60%",
                  ...zineFontCss(w.role),
                }}
              >
                {w.text}
              </span>
            </div>

            {/* Hand-Drawn Coral Marker Oval Loop circling the keyword */}
            {circleEvo && (
              <svg
                viewBox="0 0 220 100"
                preserveAspectRatio="none"
                style={{
                  position: "absolute",
                  left: "-12%",
                  top: "-22%",
                  width: "124%",
                  height: "144%",
                  overflow: "visible",
                  pointerEvents: "none",
                  zIndex: 2,
                }}
                aria-hidden="true"
              >
                <path
                  d={MARKER_OVAL_PATH}
                  fill="none"
                  stroke={PALETTE.coralMarker}
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  strokeDasharray={circleEvo.strokeDasharray}
                  strokeDashoffset={circleEvo.strokeDashoffset}
                />
              </svg>
            )}

            {/* Hand-Drawn Coral Marker Double Underline */}
            {underlineEvo && (
              <svg
                viewBox="0 0 220 32"
                preserveAspectRatio="none"
                style={{
                  position: "absolute",
                  left: "-4%",
                  bottom: -14,
                  width: "108%",
                  height: 22,
                  overflow: "visible",
                  pointerEvents: "none",
                  zIndex: 2,
                }}
                aria-hidden="true"
              >
                <path
                  d={MARKER_UNDERLINE_PATH}
                  fill="none"
                  stroke={PALETTE.coralMarker}
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={underlineEvo.strokeDasharray}
                  strokeDashoffset={underlineEvo.strokeDashoffset}
                />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Track Matte / Clipped-Photo Display Typography (Act 2 Climax!):
 * Giant Fraunces Black (900) headline filled with a live 1:1 photo via backgroundClip: 'text'
 * + hidden Remotion <Img> preloader + Espresso Cocoa ink stroke + Coral marker underline!
 */
export const ScrapbookClippedWord: React.FC<{
  text: string;
  photo: PhotoSlot;
  frame: number;
  startFrame: number;
  fontSize?: number;
}> = ({ text, photo, frame, startFrame, fontSize = 132 }) => {
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { mass: 0.7, stiffness: 250, damping: 14 },
  });
  const scale = interpolate(pop, [0, 1], [0.7, 1]);
  const opacity = interpolate(local, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgX = 50 + Math.sin(local * 0.045) * 6;

  const ulP = interpolate(local, [5, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });
  const ul = evolvePath(ulP, MARKER_UNDERLINE_PATH);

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
      {/* Hidden Remotion Img preloader so delayRender guarantees photo decode */}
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

      {/* Warm Paper Print Offset Drop Shadow */}
      <span
        style={{
          position: "absolute",
          fontFamily: FONTS.headline,
          fontWeight: 900,
          fontSize,
          lineHeight: 0.94,
          letterSpacing: "-0.02em",
          color: "transparent",
          WebkitTextStroke: `3px ${PALETTE.coralMarker}`,
          transform: "translate3d(6px, 7px, 0px)",
          opacity: 0.45,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>

      {/* Clipped-Photo Track Matte Text */}
      <span
        style={{
          position: "relative",
          display: "inline-block",
          fontFamily: FONTS.headline,
          fontWeight: 900,
          fontSize,
          lineHeight: 0.94,
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
          backgroundImage: `url("${staticFile(photo.src)}")`,
          backgroundSize: "cover",
          backgroundPosition: `${bgX.toFixed(1)}% 26%`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          WebkitTextStroke: `2.8px ${PALETTE.espressoCocoa}`,
        }}
      >
        {text}
      </span>

      {/* Coral Marker Sweep Underline */}
      <svg
        viewBox="0 0 220 32"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: "-4%",
          bottom: -16,
          width: "108%",
          height: 24,
          overflow: "visible",
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <path
          d={MARKER_UNDERLINE_PATH}
          fill="none"
          stroke={PALETTE.coralMarker}
          strokeWidth={6.5}
          strokeLinecap="round"
          strokeDasharray={ul.strokeDasharray}
          strokeDashoffset={ul.strokeDashoffset}
        />
      </svg>
    </div>
  );
};
