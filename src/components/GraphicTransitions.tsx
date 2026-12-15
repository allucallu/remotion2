import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { EASINGS, PALETTE } from "../presets/mvConfig";

/**
 * TRANSITION 1 (~03:50, f196..f228) — Circular Iris Expansion Wipe:
 * A Soft Dusty Rose (#F3C6D3) circle expands smoothly from center (scale 0 -> 18)
 * swallowing the Opening and seamlessly birthing Babak 1 via radial iris reveal.
 */
export const CircularIrisReveal: React.FC<{
  frame: number;
  startFrame: number;
  endFrame: number;
  children: React.ReactNode;
}> = ({ frame, startFrame, endFrame, children }) => {
  if (frame < startFrame) return null;

  const p = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.flow,
  });

  if (p >= 0.999) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  // Circle radius expanding cleanly from 0% to 135% (full 9:16 diagonal coverage)
  const radiusPct = interpolate(p, [0, 1], [0, 135]);
  // Leading Soft Dusty Rose expansion ring (scale 0 -> 18 visually framing the iris edge!)
  const ringScale = interpolate(p, [0, 1], [0, 18]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Outer Soft Dusty Rose Iris Rim */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 150,
          height: 150,
          borderRadius: "50%",
          backgroundColor: PALETTE.dustyRose,
          transform: `translate(-50%, -50%) scale(${(ringScale * 1.12).toFixed(4)})`,
          boxShadow: "0 0 60px rgba(243, 198, 211, 0.75)",
        }}
      />

      {/* Babak 1 masked directly inside expanding circular iris */}
      <AbsoluteFill
        style={{
          clipPath: `circle(${radiusPct.toFixed(2)}% at 50% 50%)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * TRANSITION 2 (~09:50, f564..f604) — Diagonal 3-Ribbon Sweep (-22deg, 3-frame stagger):
 * Three wide diagonal bands (Milk Ivory, Pastel Periwinkle, Warm Peach Cream) sweep
 * edge-to-edge across the 9:16 viewport, cleanly unveiling Babak 2 behind them.
 */
export const DiagonalThreeRibbonSweep: React.FC<{
  frame: number;
  startFrame: number;
  endFrame: number;
}> = ({ frame, startFrame, endFrame }) => {
  if (frame < startFrame || frame > endFrame) return null;

  const ribbons = [
    { color: PALETTE.milkIvory, delay: 0, height: 640, yShift: -520 },
    { color: PALETTE.pastelPeriwinkle, delay: 3, height: 680, yShift: 0 },
    { color: PALETTE.warmPeachCream, delay: 6, height: 660, yShift: 520 },
  ];

  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 2600,
          height: 2600,
          transform: "translate(-50%, -50%) rotateZ(-22deg)",
        }}
      >
        {ribbons.map((r, idx) => {
          const p = interpolate(
            frame,
            [startFrame + r.delay, endFrame - (6 - r.delay)],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.flow,
            }
          );

          const slideX = interpolate(p, [0, 1], [-2450, 2450]);

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: "50%",
                top: `calc(50% + ${r.yShift}px)`,
                width: 2400,
                height: r.height,
                backgroundColor: r.color,
                boxShadow: "0 18px 46px rgba(39, 29, 43, 0.14)",
                transform: `translate(-50%, -50%) translate3d(${slideX.toFixed(1)}px, 0px, 0px)`,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * TRANSITION 3 (~17:00, f1000..f1040) — True 3D 180° Scene Card Flip:
 * Entire scene plane rotates 180deg around Y-axis (perspective: 1100px, backfaceVisibility: hidden)
 * smoothly revealing Babak 3 (Periwinkle stage) on the reverse side!
 * Sits atop a soft Milk Ivory / Periwinkle ambient backdrop so zero edgeVoid ever occurs mid-flip.
 */
export const SceneCardFlip180: React.FC<{
  frame: number;
  flipStart: number;
  flipEnd: number;
  frontScene: React.ReactNode;
  backScene: React.ReactNode;
}> = ({ frame, flipStart, flipEnd, frontScene, backScene }) => {
  const flipP = interpolate(frame, [flipStart, flipEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.flow,
  });

  // Before flip starts, render front flat for peak speed; after flip ends, render back flat
  if (flipP <= 0.001) {
    return <AbsoluteFill>{frontScene}</AbsoluteFill>;
  }
  if (flipP >= 0.999) {
    return <AbsoluteFill>{backScene}</AbsoluteFill>;
  }

  const rotY = interpolate(flipP, [0, 1], [0, 180]);
  // Gentle cinematic pullback at 90deg so card corners stay elegant inside 1100px perspective
  const pullZ = -Math.sin(flipP * Math.PI) * 260;
  const tiltX = Math.sin(flipP * Math.PI) * 6;
  const scale = 1 - Math.sin(flipP * Math.PI) * 0.1;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${PALETTE.milkIvory} 0%, ${PALETTE.pastelPeriwinkle} 55%, ${PALETTE.dustyRose} 100%)`,
        perspective: 1100,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: `translate3d(0px, 0px, ${pullZ.toFixed(1)}px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
        }}
      >
        {/* Front Face: Babak 2 */}
        <AbsoluteFill
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            borderRadius: Math.sin(flipP * Math.PI) * 28,
            overflow: "hidden",
            boxShadow: "0 36px 90px rgba(39, 29, 43, 0.22)",
          }}
        >
          {frontScene}
        </AbsoluteFill>

        {/* Back Face: Babak 3 (pre-rotated 180deg) */}
        <AbsoluteFill
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            borderRadius: Math.sin(flipP * Math.PI) * 28,
            overflow: "hidden",
            boxShadow: "0 36px 90px rgba(39, 29, 43, 0.22)",
          }}
        >
          {backScene}
        </AbsoluteFill>
      </div>
    </AbsoluteFill>
  );
};

/**
 * TRANSITION 4 (~24:00, f1412..f1452) — Typography Letter Zoom-Through (scale 1.0 -> 14x):
 * Camera dives straight through the heavy Espresso Plum (#271D2B) stem of Babak 3's display
 * typography until the deep plum ink floods 100% of the screen, then smoothly blooms into Babak 4!
 */
export const LetterZoomThroughMask: React.FC<{
  frame: number;
  startFrame: number;
  peakFrame: number;
  endFrame: number;
}> = ({ frame, startFrame, peakFrame, endFrame }) => {
  if (frame < startFrame || frame > endFrame) return null;

  const inP = interpolate(frame, [startFrame, peakFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.zoomThrough,
  });

  const outP = interpolate(frame, [peakFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.flow,
  });

  // Solid ink flood peaks right at peakFrame (f1436) bridging seamlessly into Babak 4
  const floodOpacity =
    frame <= peakFrame
      ? interpolate(inP, [0.55, 1], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1 - outP;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.espressoPlum,
        opacity: Number(floodOpacity.toFixed(3)),
        pointerEvents: "none",
      }}
    />
  );
};

/**
 * TRANSITION 5 (~32:00, f1898..f1940) — Soft Warm-Peach Radial Bloom Wipe:
 * Luminous Warm Peach Cream (#FCE5D0) & Milk Ivory radial bloom expands gently outward
 * opening Babak 5's 3D Curved Photo Carousel Finale.
 */
export const WarmPeachRadialBloomWipe: React.FC<{
  frame: number;
  startFrame: number;
  peakFrame: number;
  endFrame: number;
}> = ({ frame, startFrame, peakFrame, endFrame }) => {
  if (frame < startFrame || frame > endFrame) return null;

  const expandP = interpolate(frame, [startFrame, peakFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.flow,
  });

  const fadeP = interpolate(frame, [peakFrame, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.flow,
  });

  const scale = interpolate(expandP, [0, 1], [0.15, 3.2]);
  const opacity = frame <= peakFrame ? interpolate(expandP, [0, 0.35], [0, 0.96], { extrapolateRight: "clamp" }) : fadeP;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        overflow: "hidden",
        opacity: Number(opacity.toFixed(3)),
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${PALETTE.pureWarmCream} 0%, ${PALETTE.warmPeachCream} 44%, ${PALETTE.dustyRose} 78%, transparent 100%)`,
          transform: `translate(-50%, -50%) scale(${scale.toFixed(4)})`,
        }}
      />
    </AbsoluteFill>
  );
};
