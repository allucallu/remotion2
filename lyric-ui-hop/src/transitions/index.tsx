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

// High-energy cinema whip curve (fast middle, buttery slow start & landing — like contoh.mp4)
const WHIP_IO = Easing.bezier(0.83, 0, 0.17, 1);
const SMOOTH_OUT = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * Transitions modeled directly after calon/contoh.mp4:
 * - Continuous vertical phone scroll (slideShove)
 * - Seamless horizontal whip-pan with skew + velocity blur (sliceGlitch / blurCross)
 * - Floating window pull-away revealing underlying app (windowPop / buttonFlood)
 * - Aggressive macro dive-zoom with inertial landing (diveZoom)
 * - Crisp white flash with micro-zoom settle (whiteFlash)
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
  const t = interpolate(p, [0, 1], [0, 1], { easing: WHIP_IO });
  const peakVel = Math.sin(t * Math.PI); // 0 at ends, 1 at exact mid-whip

  // 1. diveZoom: Macro dive straight into active element, incoming lands with smooth pull-in
  if (kind === "diveZoom") {
    const scaleA = 1 + 5.2 * Math.pow(t, 2.1);
    const rotA = t * 6;
    const blurA = peakVel * 14;
    const opA = interpolate(t, [0.42, 0.72], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const scaleB = interpolate(t, [0.3, 1], [0.72, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: SMOOTH_OUT,
    });
    const blurB = interpolate(t, [0.3, 0.85], [10, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const opB = interpolate(t, [0.28, 0.62], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill style={{ perspective: 1800, overflow: "hidden" }}>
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
            transform: `scale(${scaleA.toFixed(3)}) rotateZ(${rotA.toFixed(2)}deg)`,
            filter: blurA > 0.2 ? `blur(${blurA.toFixed(1)}px)` : "none",
          }}
        >
          {outgoing}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 2. slideShove: Continuous vertical phone scroll (like contoh.mp4 00:03 -> 00:04)
  if (kind === "slideShove") {
    const blur = peakVel * 9;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: `translateY(${(-t * stage.H).toFixed(1)}px)`,
            filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none",
          }}
        >
          {outgoing}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `translateY(${((1 - t) * stage.H).toFixed(1)}px)`,
            filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none",
          }}
        >
          {incoming}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 3. sliceGlitch: High-speed horizontal whip-pan with skew + subtle glitch (like contoh.mp4 00:12 -> 00:13)
  if (kind === "sliceGlitch") {
    const blur = peakVel * 11;
    const skewA = -peakVel * 7;
    const skewB = peakVel * 7;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: `translateX(${(-t * stage.W * 1.05).toFixed(1)}px) skewX(${skewA.toFixed(2)}deg)`,
            filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none",
          }}
        >
          <SliceGlitchOverlay intensity={peakVel * 0.35} seed={`${seed}-a`}>
            {outgoing}
          </SliceGlitchOverlay>
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `translateX(${((1 - t) * stage.W * 1.05).toFixed(1)}px) skewX(${skewB.toFixed(2)}deg)`,
            filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none",
          }}
        >
          {incoming}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 4. windowPop: Floating app window pops/glides smoothly in 3D (like contoh.mp4 00:08 -> 00:10)
  if (kind === "windowPop") {
    const scaleB = interpolate(t, [0, 1], [0.42, 1]);
    const tyB = interpolate(t, [0, 1], [stage.H * 0.28, 0]);
    const scaleA = interpolate(t, [0, 1], [1, 0.9]);
    const tyA = interpolate(t, [0, 1], [0, -stage.H * 0.16]);
    const radius = interpolate(t, [0.75, 1], [38, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill style={{ perspective: 1800, overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            transform: `translateY(${tyA.toFixed(1)}px) scale(${scaleA.toFixed(3)})`,
            opacity: 1 - t * 0.65,
            filter: t > 0.08 ? `blur(${(t * 7).toFixed(1)}px)` : "none",
          }}
        >
          {outgoing}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: `translateY(${tyB.toFixed(1)}px) scale(${scaleB.toFixed(3)})`,
            borderRadius: radius,
            overflow: "hidden",
            boxShadow: "0 36px 90px rgba(0,0,0,0.38)",
          }}
        >
          {incoming}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 5. buttonFlood: Floating window glides away up-right / coral CTA punch into next scene (contoh.mp4 00:11 -> 00:12)
  if (kind === "buttonFlood") {
    const scaleA = 1 + t * 0.65;
    const opA = interpolate(t, [0.35, 0.68], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const scaleB = interpolate(t, [0.42, 1], [1.18, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: SMOOTH_OUT,
    });
    const opB = interpolate(t, [0.4, 0.72], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const blur = peakVel * 10;

    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            opacity: opB,
            transform: `scale(${scaleB.toFixed(3)})`,
            filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none",
          }}
        >
          {incoming}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            opacity: opA,
            transformOrigin: "78% 62%",
            transform: `scale(${scaleA.toFixed(3)})`,
            filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none",
          }}
        >
          {outgoing}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 6. whiteFlash: Crisp kinetic flash with zoom punch (dark <-> light)
  if (kind === "whiteFlash") {
    const flashOp =
      t < 0.38
        ? interpolate(t, [0, 0.38], [0, 0.94])
        : interpolate(t, [0.38, 1], [0.94, 0]);
    const showB = t >= 0.42;
    const scaleA = 1 + t * 0.16;
    const scaleB = interpolate(t, [0.42, 1], [1.14, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: SMOOTH_OUT,
    });
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        {showB ? (
          <AbsoluteFill style={{ transform: `scale(${scaleB.toFixed(3)})` }}>
            {incoming}
          </AbsoluteFill>
        ) : (
          <AbsoluteFill style={{ transform: `scale(${scaleA.toFixed(3)})` }}>
            {outgoing}
          </AbsoluteFill>
        )}
        <FlashFrame opacity={flashOp} />
      </AbsoluteFill>
    );
  }

  // 7. pixelStretch / blurCross fallback: smooth zoom whip crossfade
  const blurA = peakVel * 14;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          opacity: 1 - t,
          transform: `scale(${(1 + t * 0.14).toFixed(3)})`,
          filter: blurA > 0.3 ? `blur(${blurA.toFixed(1)}px)` : "none",
        }}
      >
        {outgoing}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: t,
          transform: `scale(${(1.14 - t * 0.14).toFixed(3)})`,
          filter: blurA > 0.3 ? `blur(${blurA.toFixed(1)}px)` : "none",
        }}
      >
        {incoming}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
