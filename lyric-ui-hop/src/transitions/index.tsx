import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { E } from "../core/easing";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import type { TransitionKind } from "../core/types";
import { FlashFrame, SliceGlitchOverlay } from "../fx/Effects";

export interface UITransitionProps {
  kind: TransitionKind;
  progress: number; // 0..1
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
  seed: string;
}

/**
 * PRD Section 9: Complete UI Hop transition registry
 * (diveZoom, whiteFlash, windowPop, slideShove, buttonFlood, sliceGlitch, blurCross, pixelStretch).
 */
export const UITransition: React.FC<UITransitionProps> = ({
  kind,
  progress,
  outgoing,
  incoming,
  seed,
}) => {
  const stage = useStage();
  const p = Math.max(0, Math.min(1, progress));

  if (kind === "diveZoom") {
    const t = interpolate(p, [0, 1], [0, 1], { easing: E.snap });
    const scaleA = 1 + 5.5 * t * t;
    const blurA = 16 * t;
    const opA = interpolate(t, [0.55, 0.82], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const scaleB = interpolate(t, [0.35, 1], [1.45, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const blurB = interpolate(t, [0.35, 1], [10, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const opB = interpolate(t, [0.4, 0.72], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: opB,
            transform: `scale(${scaleB.toFixed(3)})`,
            filter: blurB > 0.2 ? `blur(${blurB.toFixed(1)}px)` : "none",
          }}
        >
          {incoming}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: opA,
            transform: `scale(${scaleA.toFixed(3)})`,
            filter: blurA > 0.2 ? `blur(${blurA.toFixed(1)}px)` : "none",
          }}
        >
          {outgoing}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (kind === "whiteFlash") {
    const flashOp =
      p < 0.35
        ? interpolate(p, [0, 0.35], [0, 1])
        : p < 0.55
          ? 1
          : interpolate(p, [0.55, 1], [1, 0]);
    const showB = p >= 0.45;
    const scaleB = interpolate(p, [0.45, 1], [1.04, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: E.settle,
    });
    return (
      <AbsoluteFill>
        {showB ? (
          <AbsoluteFill style={{ transform: `scale(${scaleB.toFixed(3)})` }}>
            {incoming}
          </AbsoluteFill>
        ) : (
          <SliceGlitchOverlay intensity={p * 0.6} seed={seed}>
            {outgoing}
          </SliceGlitchOverlay>
        )}
        <FlashFrame opacity={flashOp} />
      </AbsoluteFill>
    );
  }

  if (kind === "windowPop") {
    const t = interpolate(p, [0, 1], [0, 1], { easing: E.snap });
    const scaleB = interpolate(t, [0, 1], [0.18, 1]);
    const scaleA = interpolate(t, [0, 1], [1, 0.95]);
    const radius = interpolate(t, [0.7, 1], [32, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `scale(${scaleA.toFixed(3)})`,
            opacity: 1 - t * 0.7,
          }}
        >
          {outgoing}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `scale(${scaleB.toFixed(3)})`,
            borderRadius: radius,
            overflow: "hidden",
            boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
          }}
        >
          {incoming}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (kind === "slideShove") {
    const t = interpolate(p, [0, 1], [0, 1], { easing: E.soft });
    return (
      <AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `translateY(${(-t * stage.H * 0.35).toFixed(1)}px)`,
            filter: t > 0.05 ? `blur(${(t * 7).toFixed(1)}px)` : "none",
          }}
        >
          {outgoing}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `translateY(${((1 - t) * stage.H).toFixed(1)}px)`,
            boxShadow: "0 -24px 60px rgba(0,0,0,0.45)",
          }}
        >
          {incoming}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (kind === "buttonFlood") {
    const floodR = interpolate(p, [0, 0.65], [0, 145], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: E.snap,
    });
    const overlayOp = interpolate(p, [0.68, 1], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill>
        <AbsoluteFill>{p >= 0.65 ? incoming : outgoing}</AbsoluteFill>
        <AbsoluteFill
          style={{
            backgroundColor: THEME.coral,
            clipPath: `circle(${floodR.toFixed(1)}% at 78% 62%)`,
            opacity: overlayOp,
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    );
  }

  if (kind === "sliceGlitch") {
    const showB = p >= 0.55;
    const intensity = showB ? 1 - (p - 0.55) / 0.45 : p / 0.55;
    return (
      <SliceGlitchOverlay intensity={intensity} seed={`${seed}-${showB ? "b" : "a"}`}>
        {showB ? incoming : outgoing}
      </SliceGlitchOverlay>
    );
  }

  if (kind === "pixelStretch") {
    const t = interpolate(p, [0, 1], [0, 1], { easing: E.snap });
    return (
      <AbsoluteFill>
        <AbsoluteFill>{t >= 0.55 ? incoming : outgoing}</AbsoluteFill>
        <AbsoluteFill
          style={{
            background: `linear-gradient(90deg, ${THEME.uiBlueStart}, ${THEME.accentTeal}, ${THEME.coral})`,
            transform: `scaleX(${Math.sin(t * Math.PI).toFixed(3)})`,
            opacity: Math.sin(t * Math.PI) * 0.85,
          }}
        />
      </AbsoluteFill>
    );
  }

  // blurCross default
  const blurA = interpolate(p, [0, 0.55], [0, 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blurB = interpolate(p, [0.45, 1], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: 1 - p,
          filter: blurA > 0.2 ? `blur(${blurA.toFixed(1)}px)` : "none",
        }}
      >
        {outgoing}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: p,
          filter: blurB > 0.2 ? `blur(${blurB.toFixed(1)}px)` : "none",
        }}
      >
        {incoming}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

