import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { EASINGS, FONTS, PALETTE, WorldStation } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";

export const StationAnchorCinema: React.FC<{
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

export interface SlitWordToken {
  text: string;
  startFrame: number;
  fontSize: number;
  role: "architect" | "romance";
  color: string;
  invertBg?: string; // Sharp 0px-radius cinema title block (ZERO pills!)
  fromDir?: "up" | "down";
  trackingSnap?: boolean;
}

/**
 * ENGINE 1 — Invisible Slit-Mask Reveal + Tracking Compression Snap (0.35em -> -0.03em):
 * Words slice cleanly out of an invisible overflow:hidden mask while letter-spacing
 * compresses sharply right onto the beat impact.
 */
export const SlitTrackingLine: React.FC<{
  words: SlitWordToken[];
  frame: number;
  gap?: number;
}> = ({ words, frame, gap = 20 }) => {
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

        const p = interpolate(local, [0, 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASINGS.punchIn,
        });
        const opacity = interpolate(local, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const dir = w.fromDir === "down" ? -1 : 1;
        const y = interpolate(p, [0, 1], [dir * w.fontSize * 1.15, 0]);
        const isArchitect = w.role === "architect";
        const useTrack = w.trackingSnap ?? isArchitect;
        const letterSpacing = useTrack
          ? `${interpolate(p, [0, 1], [0.32, -0.025]).toFixed(3)}em`
          : "0.015em";

        const hasBlock = Boolean(w.invertBg);

        return (
          <div
            key={`${w.text}_${idx}`}
            style={{
              overflow: "hidden",
              padding: hasBlock ? "4px 2px" : "8px 6px 10px 6px",
              margin: hasBlock ? "-4px -2px" : "-8px -6px -10px -6px",
            }}
          >
            <span
              style={{
                display: "inline-block",
                whiteSpace: "nowrap",
                fontFamily: isArchitect ? FONTS.architect : FONTS.romance,
                fontWeight: isArchitect ? 900 : 400,
                fontStyle: isArchitect ? "normal" : "italic",
                fontSize: w.fontSize,
                lineHeight: isArchitect ? 0.9 : 1.05,
                letterSpacing,
                color: w.color,
                backgroundColor: w.invertBg,
                padding: hasBlock ? "8px 26px 10px 26px" : undefined,
                borderRadius: 0, // Strictly razor-sharp architectural cinema geometry!
                opacity,
                transform: `translate3d(0px, ${y.toFixed(1)}px, 0px)`,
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
 * ENGINE 2 — Split-Curtain Text Inversion Block (clip-path: inset(...)):
 * Two opposing panels slice straight across giant Barlow Condensed 900 letters on the beat,
 * inverting background & ink colors directly across the typography (#16121C <-> #F5E6D3 <-> #E898A8)!
 */
export const SplitCurtainTextBlock: React.FC<{
  text: string;
  frame: number;
  startFrame: number;
  invertFrame: number;
  fontSize?: number;
  baseBg?: string;
  baseText?: string;
  panelABg?: string;
  panelAText?: string;
  panelBBg?: string;
  panelBText?: string;
  orientation?: "horizontal" | "vertical";
}> = ({
  text,
  frame,
  startFrame,
  invertFrame,
  fontSize = 185,
  baseBg = PALETTE.velvetPlum,
  baseText = PALETTE.champagne,
  panelABg = PALETTE.champagne,
  panelAText = PALETTE.velvetPlum,
  panelBBg = PALETTE.dustyRose,
  panelBText = PALETTE.velvetPlum,
  orientation = "horizontal",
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

  // Return slice subtly after holding split for dynamic cinema motion
  const letterSpacing = `${interpolate(enterP, [0, 1], [0.34, -0.03]).toFixed(3)}em`;
  const slideY = interpolate(enterP, [0, 1], [fontSize * 0.9, 0]);
  const opacity = interpolate(local, [0, 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sharedTextStyle: React.CSSProperties = {
    fontFamily: FONTS.architect,
    fontWeight: 900,
    fontSize,
    lineHeight: 0.92,
    letterSpacing,
    whiteSpace: "nowrap",
    padding: "16px 34px",
    display: "inline-block",
  };

  // Opposing clip-path: inset(...) cuts across the exact typography
  const panelAClip =
    orientation === "horizontal"
      ? `inset(0% ${(100 - splitP * 100).toFixed(2)}% 50% 0%)`
      : `inset(0% 50% ${(100 - splitP * 100).toFixed(2)}% 0%)`;

  const panelBClip =
    orientation === "horizontal"
      ? `inset(50% 0% 0% ${(100 - splitP * 100).toFixed(2)}%)`
      : `inset(${(100 - splitP * 100).toFixed(2)}% 0% 0% 50%)`;

  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        overflow: "hidden",
        opacity,
      }}
    >
      {/* Base Dark Velvet Layer */}
      <div
        style={{
          backgroundColor: baseBg,
          transform: `translate3d(0px, ${slideY.toFixed(1)}px, 0px)`,
        }}
      >
        <span style={{ ...sharedTextStyle, color: baseText }}>{text}</span>
      </div>

      {/* Panel A: Opposing Half Sliding In with Color Inversion */}
      {splitP > 0.005 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: panelABg,
            clipPath: panelAClip,
            transform: `translate3d(0px, ${slideY.toFixed(1)}px, 0px)`,
            pointerEvents: "none",
          }}
        >
          <span style={{ ...sharedTextStyle, color: panelAText }}>{text}</span>
        </div>
      )}

      {/* Panel B: Complementary Opposite Half Sliding In Reverse */}
      {splitP > 0.005 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: panelBBg,
            clipPath: panelBClip,
            transform: `translate3d(0px, ${slideY.toFixed(1)}px, 0px)`,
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
 * ENGINE 3 — 6-Layer 3D Z-Tunnel Typography Echo (Babak 2 Emotional Pre-Chorus):
 * Stacks 6 copies receding along Z-axis (perspective: 900px, translateZ(-140px * i))
 * fanning down a true 3D perspective corridor with warm Dusty Rose & Periwinkle Mist
 * halation while flying forward through the letters.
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
  durationFrames = 175,
  fontSize = 188,
  accentColor = PALETTE.dustyRose,
}) => {
  const local = frame - startFrame;
  if (local < 0) return null;

  const kick = getKickPulse(frame);
  const progress = interpolate(local, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.drift,
  });

  // Relentless forward fly-through push along Z-axis
  const zTravel = interpolate(progress, [0, 1], [-80, 155]);
  const enterTrack = `${interpolate(local, [0, 18], [0.24, -0.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  }).toFixed(3)}em`;

  // Render back-to-front so idx=0 hero sits cleanly atop the 5 receding depth rings
  const layers = [5, 4, 3, 2, 1, 0];
  const stepY = fontSize * 0.62;

  return (
    <div
      style={{
        position: "relative",
        width: 900,
        height: fontSize * 2.55,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: fontSize * 0.08,
        perspective: 900,
        perspectiveOrigin: "50% 24%",
        transformStyle: "preserve-3d",
      }}
    >
      {layers.map((idx) => {
        const layerDelay = idx * 2.5;
        const lLocal = local - layerDelay;
        if (lLocal < 0) return null;

        const zPos = -140 * idx + zTravel;
        const yPos = idx * stepY;
        const isHero = idx === 0;
        const baseOpacity = isHero ? 1 : Math.max(0.24, 0.86 - idx * 0.13);
        const fade = interpolate(lLocal, [0, 8], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const strokeCol = idx % 2 === 1 ? accentColor : PALETTE.periwinkleMist;
        const tiltX = isHero ? 0 : -6 - idx * 1.4;
        const kickBoost = 1 + kick.energy * (isHero ? 0.045 : 0.022);

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: fontSize * 0.08,
              transform: `translate3d(0px, ${yPos.toFixed(1)}px, ${zPos.toFixed(1)}px) rotateX(${tiltX.toFixed(1)}deg) scale(${kickBoost.toFixed(4)})`,
              opacity: Number((baseOpacity * fade).toFixed(3)),
              fontFamily: FONTS.architect,
              fontWeight: 900,
              fontSize,
              lineHeight: 0.9,
              letterSpacing: enterTrack,
              whiteSpace: "nowrap",
              color: isHero ? PALETTE.champagne : "transparent",
              WebkitTextStroke: isHero ? undefined : `3px ${strokeCol}`,
              textShadow: isHero
                ? `0 0 42px rgba(232, 152, 168, 0.55), 0 0 90px rgba(169, 184, 248, 0.25)`
                : `0 0 26px ${idx % 2 === 1 ? "rgba(232, 152, 168, 0.45)" : "rgba(169, 184, 248, 0.42)"}`,
            }}
          >
            {text}
          </div>
        );
      })}
    </div>
  );
};

interface SplitWipeCue {
  start: number;
  end: number;
  colors: [string, string, string];
  axis: "vertical" | "horizontal";
}

const SPLIT_CURTAIN_CUES: SplitWipeCue[] = [
  {
    start: 352,
    end: 372,
    colors: [PALETTE.dustyRose, PALETTE.champagne, PALETTE.deepAubergine],
    axis: "vertical",
  },
  {
    start: 582,
    end: 602,
    colors: [PALETTE.champagne, PALETTE.periwinkleMist, PALETTE.deepAubergine],
    axis: "horizontal",
  },
  {
    start: 780,
    end: 800,
    colors: [PALETTE.deepAubergine, PALETTE.dustyRose, PALETTE.champagne],
    axis: "vertical",
  },
];

/**
 * Full-Screen Opposing 3-Panel Split-Curtain Wipe (clip-path: inset(...)) for Act 1 Transitions!
 */
export const SplitCurtainTransitionOverlay: React.FC<{ frame: number }> = ({
  frame,
}) => {
  const cue = SPLIT_CURTAIN_CUES.find((c) => frame >= c.start && frame <= c.end);
  if (!cue) return null;

  const mid = (cue.start + cue.end) / 2;
  const isClosing = frame <= mid;
  const p = isClosing
    ? interpolate(frame, [cue.start, mid], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.whip,
      })
    : interpolate(frame, [mid, cue.end], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.whip,
      });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {cue.colors.map((col, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        const pct = (1 - p) * 100;
        if (cue.axis === "vertical") {
          const leftPct = idx * 33.33;
          const rightPct = 100 - (idx + 1) * 33.33;
          const topInset = dir > 0 ? pct : 0;
          const bottomInset = dir > 0 ? 0 : pct;
          return (
            <AbsoluteFill
              key={idx}
              style={{
                backgroundColor: col,
                clipPath: `inset(${topInset.toFixed(1)}% ${Math.max(0, rightPct).toFixed(2)}% ${bottomInset.toFixed(1)}% ${leftPct.toFixed(2)}%)`,
              }}
            />
          );
        }
        const topBand = idx * 33.33;
        const bottomBand = 100 - (idx + 1) * 33.33;
        const leftInset = dir > 0 ? pct : 0;
        const rightInset = dir > 0 ? 0 : pct;
        return (
          <AbsoluteFill
            key={idx}
            style={{
              backgroundColor: col,
              clipPath: `inset(${topBand.toFixed(2)}% ${rightInset.toFixed(1)}% ${Math.max(0, bottomBand).toFixed(2)}% ${leftInset.toFixed(1)}%)`,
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
  colorA: string;
  colorB: string;
  angleDeg: number;
}

const VENETIAN_CUES: VenetianCue[] = [
  { start: 1010, end: 1036, colorA: PALETTE.deepAubergine, colorB: PALETTE.dustyRose, angleDeg: 0 },
  { start: 1228, end: 1254, colorA: PALETTE.periwinkleMist, colorB: PALETTE.deepAubergine, angleDeg: -8 },
  { start: 1440, end: 1466, colorA: PALETTE.dustyRose, colorB: PALETTE.velvetPlum, angleDeg: 8 },
  { start: 1654, end: 1680, colorA: PALETTE.champagne, colorB: PALETTE.deepAubergine, angleDeg: -6 },
];

/**
 * ENGINE 4 — 6-Slat Venetian Blind Slice Transition (Babak 2):
 * 6 horizontal/angled slats slicing open & shut with 2-frame stagger per slat!
 */
export const VenetianBlindOverlay: React.FC<{ frame: number }> = ({ frame }) => {
  const cue = VENETIAN_CUES.find((c) => frame >= c.start && frame <= c.end);
  if (!cue) return null;

  const slats = [0, 1, 2, 3, 4, 5];
  const slatH = 380;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: -260,
          top: -180,
          width: 1600,
          height: 2280,
          display: "flex",
          flexDirection: "column",
          transform: `rotate(${cue.angleDeg}deg)`,
          transformOrigin: "50% 50%",
        }}
      >
        {slats.map((idx) => {
          const sStart = cue.start + idx * 2;
          const sMid = sStart + 7;
          const sEnd = sStart + 15;
          const scaleY =
            frame <= sMid
              ? interpolate(frame, [sStart, sMid], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: EASINGS.whip,
                })
              : interpolate(frame, [sMid, sEnd], [1, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: EASINGS.whip,
                });

          return (
            <div
              key={idx}
              style={{
                width: "100%",
                height: slatH,
                backgroundColor: idx % 2 === 0 ? cue.colorA : cue.colorB,
                transform: `scaleY(${scaleY.toFixed(4)})`,
                transformOrigin: idx % 2 === 0 ? "50% 0%" : "50% 100%",
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * ENGINE 5 — Expanding Center Slit / Circular Color-Inversion Portal (Babak 3 Drop ~31.85s):
 * Tears open from dark Velvet Plum into luminous Warm Champagne + Dusty Rose!
 */
export const ColorInversionPortalOverlay: React.FC<{ frame: number }> = ({
  frame,
}) => {
  if (frame < 1904 || frame > 1928) return null;

  const expandP = interpolate(frame, [1904, 1918], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });
  const fadeOut = interpolate(frame, [1917, 1928], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Expanding center horizontal slit + radiant Dusty Rose rim
  const slitHalfH = interpolate(expandP, [0, 1], [12, 1100]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fadeOut }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 960 - slitHalfH,
          width: "100%",
          height: slitHalfH * 2,
          backgroundColor: PALETTE.champagne,
          borderTop: `18px solid ${PALETTE.dustyRose}`,
          borderBottom: `18px solid ${PALETTE.dustyRose}`,
          boxShadow: "0 0 90px rgba(232, 152, 168, 0.75)",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Act 3 Dual-Band Angled Kinetic Marquee with horizontal directional motion streak (0px radius!).
 */
export const CinemaDualMarquee: React.FC<{
  text: string;
  frame: number;
  rotateDeg?: number;
}> = ({ text, frame, rotateDeg = -2.6 }) => {
  const span = 1140;
  const leftX = -((frame * 28) % span);
  const rightX = ((frame * 30) % span) - span;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        transform: `rotate(${rotateDeg}deg)`,
      }}
    >
      {/* Band 1: Plum-Charcoal Strip sliding Left */}
      <div
        style={{
          width: 2350,
          overflow: "hidden",
          backgroundColor: PALETTE.velvetPlum,
          padding: "8px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 44,
            whiteSpace: "nowrap",
            transform: `translate3d(${leftX.toFixed(1)}px, 0px, 0px)`,
            fontFamily: FONTS.architect,
            fontWeight: 900,
            fontSize: 58,
            lineHeight: 0.92,
            letterSpacing: "0.02em",
            color: PALETTE.champagne,
            filter: "drop-shadow(9px 0px 2px rgba(232, 152, 168, 0.42))",
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <React.Fragment key={i}>
              <span>{text}</span>
              <span style={{ color: PALETTE.dustyRose }}>/</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Band 2: Velvet Dusty Rose Strip sliding Right */}
      <div
        style={{
          width: 2350,
          overflow: "hidden",
          backgroundColor: PALETTE.dustyRose,
          padding: "8px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 44,
            whiteSpace: "nowrap",
            transform: `translate3d(${rightX.toFixed(1)}px, 0px, 0px)`,
            fontFamily: FONTS.architect,
            fontWeight: 900,
            fontSize: 54,
            lineHeight: 0.92,
            letterSpacing: "0.02em",
            color: PALETTE.velvetPlum,
            filter: "drop-shadow(-9px 0px 2px rgba(22, 18, 28, 0.25))",
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <React.Fragment key={i}>
              <span>{text}</span>
              <span style={{ color: PALETTE.champagne }}>—</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
