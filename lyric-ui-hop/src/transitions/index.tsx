import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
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

// Buttery-smooth cinema S-curve for epic camera transitions
const EXPO_IO = Easing.bezier(0.76, 0, 0.24, 1);
const SMOOTH_OUT = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * PRD Section 9: Upgraded epic 3D camera transitions with smooth exponential velocity curves,
 * perspective banking, rotational momentum, and motion-blur ramps.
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
    const t = interpolate(p, [0, 1], [0, 1], { easing: EXPO_IO });
    const scaleA = 1 + 4.8 * t * t;
    const rotA = t * 9;
    const blurA = 14 * Math.pow(t, 1.3);
    const opA = interpolate(t, [0.48, 0.82], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const scaleB = interpolate(t, [0.25, 1], [0.68, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: SMOOTH_OUT,
    });
    const rotB = interpolate(t, [0.25, 1], [-7, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: SMOOTH_OUT,
    });
    const blurB = interpolate(t, [0.25, 0.85], [12, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const opB = interpolate(t, [0.3, 0.68], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill style={{ perspective: 1800, overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            opacity: opB,
            transform: `scale(${scaleB.toFixed(3)}) rotateZ(${rotB.toFixed(2)}deg)`,
            filter: blurB > 0.2 ? `blur(${blurB.toFixed(1)}px)` : "none",
          }}
        >
          {incoming}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: opA,
            transform: `scale(${scaleA.toFixed(3)}) rotateZ(${rotA.toFixed(2)}deg)`,
            filter: blurA > 0.2 ? `blur(${blurA.toFixed(1)}px)` : "none",
          }}
        >
          {outgoing}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (kind === "whiteFlash") {
    const t = interpolate(p, [0, 1], [0, 1], { easing: EXPO_IO });
    const flashOp =
      t < 0.4
        ? interpolate(t, [0, 0.4], [0, 0.96])
        : interpolate(t, [0.4, 1], [0.96, 0]);
    const showB = t >= 0.42;
    const scaleA = 1 + t * 0.14;
    const scaleB = interpolate(t, [0.42, 1], [1.14, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: SMOOTH_OUT,
    });
    const blurB = interpolate(t, [0.42, 0.85], [8, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        {showB ? (
          <AbsoluteFill
            style={{
              transform: `scale(${scaleB.toFixed(3)})`,
              filter: blurB > 0.2 ? `blur(${blurB.toFixed(1)}px)` : "none",
            }}
          >
            {incoming}
          </AbsoluteFill>
        ) : (
          <AbsoluteFill style={{ transform: `scale(${scaleA.toFixed(3)})` }}>
            <SliceGlitchOverlay intensity={t * 0.45} seed={seed}>
              {outgoing}
            </SliceGlitchOverlay>
          </AbsoluteFill>
        )}
        <FlashFrame opacity={flashOp} />
      </AbsoluteFill>
    );
  }

  if (kind === "windowPop") {
    const t = interpolate(p, [0, 1], [0, 1], { easing: EXPO_IO });
    const scaleB = interpolate(t, [0, 1], [0.22, 1]);
    const rotYB = interpolate(t, [0, 1], [-18, 0]);
    const scaleA = interpolate(t, [0, 1], [1, 0.88]);
    const rotYA = interpolate(t, [0, 1], [0, 12]);
    const radius = interpolate(t, [0.7, 1], [36, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ perspective: 1800, overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: `scale(${scaleA.toFixed(3)}) rotateY(${rotYA.toFixed(2)}deg)`,
            opacity: 1 - t * 0.75,
            filter: t > 0.1 ? `blur(${(t * 6).toFixed(1)}px)` : "none",
          }}
        >
          {outgoing}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `scale(${scaleB.toFixed(3)}) rotateY(${rotYB.toFixed(2)}deg)`,
            borderRadius: radius,
            overflow: "hidden",
            boxShadow: "0 36px 90px rgba(0,0,0,0.42)",
          }}
        >
          {incoming}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (kind === "slideShove") {
    const t = interpolate(p, [0, 1], [0, 1], { easing: EXPO_IO });
    const whip = Math.sin(t * Math.PI);
    const scaleA = 1 - t * 0.12;
    const scaleB = interpolate(t, [0, 1], [0.92, 1]);
    return (
      <AbsoluteFill style={{ perspective: 1800, overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: `translateY(${(-t * stage.H * 0.42).toFixed(1)}px) scale(${scaleA.toFixed(3)}) rotateX(${(whip * 8).toFixed(2)}deg)`,
            filter: whip > 0.08 ? `blur(${(whip * 8).toFixed(1)}px)` : "none",
            opacity: 1 - t * 0.55,
          }}
        >
          {outgoing}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `translateY(${((1 - t) * stage.H).toFixed(1)}px) scale(${scaleB.toFixed(3)}) rotateX(${(-whip * 6).toFixed(2)}deg)`,
            boxShadow: "0 -30px 70px rgba(0,0,0,0.5)",
          }}
        >
          {incoming}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (kind === "buttonFlood") {
    const t = interpolate(p, [0, 1], [0, 1], { easing: EXPO_IO });
    const floodR = interpolate(t, [0, 0.62], [0, 150], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const overlayOp = interpolate(t, [0.64, 1], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const scaleB = interpolate(t, [0.6, 1], [1.08, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: SMOOTH_OUT,
    });
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: t >= 0.62 ? `scale(${scaleB.toFixed(3)})` : "none" }}>
          {t >= 0.62 ? incoming : outgoing}
        </AbsoluteFill>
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
    const t = interpolate(p, [0, 1], [0, 1], { easing: EXPO_IO });
    const showB = t >= 0.52;
    const intensity = showB ? 1 - (t - 0.52) / 0.48 : t / 0.52;
    const punchScale = 1 + Math.sin(t * Math.PI) * 0.08;
    return (
      <AbsoluteFill style={{ transform: `scale(${punchScale.toFixed(3)})`, overflow: "hidden" }}>
        <SliceGlitchOverlay intensity={intensity * 0.85} seed={`${seed}-${showB ? "b" : "a"}`}>
          {showB ? incoming : outgoing}
        </SliceGlitchOverlay>
      </AbsoluteFill>
    );
  }

  if (kind === "pixelStretch") {
    const t = interpolate(p, [0, 1], [0, 1], { easing: EXPO_IO });
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill>{t >= 0.52 ? incoming : outgoing}</AbsoluteFill>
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

  // blurCross with subtle 3D zoom swoop
  const t = interpolate(p, [0, 1], [0, 1], { easing: EXPO_IO });
  const blurA = interpolate(t, [0, 0.55], [0, 16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blurB = interpolate(t, [0.45, 1], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          opacity: 1 - t,
          transform: `scale(${(1 + t * 0.1).toFixed(3)})`,
          filter: blurA > 0.2 ? `blur(${blurA.toFixed(1)}px)` : "none",
        }}
      >
        {outgoing}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: t,
          transform: `scale(${(1.1 - t * 0.1).toFixed(3)})`,
          filter: blurB > 0.2 ? `blur(${blurB.toFixed(1)}px)` : "none",
        }}
      >
        {incoming}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
