import React from "react";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import { interpolate, random } from "remotion";
import { clamp, EZ } from "../../lib/easing";

type WhipProps = {
  direction?: "from-left" | "from-right" | "from-top" | "from-bottom";
};

const WhipComponent: React.FC<
  TransitionPresentationComponentProps<WhipProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const d = passedProps.direction ?? "from-right";
  const horiz = d === "from-left" || d === "from-right";
  const sign = d === "from-right" || d === "from-bottom" ? 1 : -1;
  const entering = presentationDirection === "entering";
  const p = interpolate(presentationProgress, [0, 1], [0, 1], {
    ...clamp,
    easing: EZ.inOutQuint,
  });

  const pos = entering ? (1 - p) * 100 * sign : -p * 100 * sign;
  const blur = Math.sin(p * Math.PI) * 18;
  const t = horiz ? `translateX(${pos.toFixed(2)}%)` : `translateY(${pos.toFixed(2)}%)`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: t,
        filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

export const whipPan = (
  props: WhipProps = {}
): TransitionPresentation<WhipProps> => ({
  component: WhipComponent,
  props,
});

const ZoomPunchComponent: React.FC<
  TransitionPresentationComponentProps<Record<string, never>>
> = ({ children, presentationDirection, presentationProgress }) => {
  const entering = presentationDirection === "entering";
  const p = presentationProgress;

  if (!entering) {
    const sc = interpolate(p, [0, 1], [1, 1.32], {
      ...clamp,
      easing: EZ.inExpo,
    });
    const blur = interpolate(p, [0, 1], [0, 14], clamp);
    const op = interpolate(p, [0.45, 1], [1, 0], clamp);
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${sc.toFixed(4)})`,
          filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
          opacity: op,
        }}
      >
        {children}
      </div>
    );
  }

  const sc = interpolate(p, [0, 0.72, 1], [0.84, 1.04, 1.0], {
    ...clamp,
    easing: EZ.outExpo,
  });
  const op = interpolate(p, [0, 0.35], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `scale(${sc.toFixed(4)})`,
        opacity: op,
      }}
    >
      {children}
    </div>
  );
};

export const zoomPunch = (): TransitionPresentation<Record<string, never>> => ({
  component: ZoomPunchComponent,
  props: {},
});

const GlitchStretchComponent: React.FC<
  TransitionPresentationComponentProps<Record<string, never>>
> = ({ children, presentationDirection, presentationProgress }) => {
  const entering = presentationDirection === "entering";
  const p = presentationProgress;
  const step = Math.floor(p * 4);
  const showIncoming = p >= 0.5;

  if ((entering && !showIncoming) || (!entering && showIncoming)) {
    return null;
  }

  const intensity = Math.sin(p * Math.PI);
  const shift = 14 * intensity;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0 }}>{children}</div>
      {/* RGB split smear layers per SKILL.md §9.8 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${shift.toFixed(1)}px) scaleX(${(1 + intensity * 0.08).toFixed(3)})`,
          mixBlendMode: "screen",
          filter: "hue-rotate(60deg)",
          opacity: Number((intensity * 0.42).toFixed(3)),
          pointerEvents: "none",
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${(-shift).toFixed(1)}px)`,
          mixBlendMode: "screen",
          filter: "hue-rotate(-60deg)",
          opacity: Number((intensity * 0.42).toFixed(3)),
          pointerEvents: "none",
        }}
      >
        {children}
      </div>
      {/* Seeded horizontal smear & white scratch lines */}
      {Array.from({ length: 5 }, (_, i) => {
        const y = random(`gl-y-${i}-${step}`) * 1880;
        const h = 4 + random(`gl-h-${i}-${step}`) * 10;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: y,
              height: h,
              backgroundColor:
                i % 2 === 0
                  ? "rgba(255,255,255,0.62)"
                  : "rgba(200,150,252,0.45)",
              opacity: Number((intensity * 0.85).toFixed(3)),
              pointerEvents: "none",
            }}
          />
        );
      })}
    </div>
  );
};

export const glitchStretch = (): TransitionPresentation<
  Record<string, never>
> => ({
  component: GlitchStretchComponent,
  props: {},
});

const SlidePanelStackComponent: React.FC<
  TransitionPresentationComponentProps<Record<string, never>>
> = ({ children, presentationDirection, presentationProgress }) => {
  const entering = presentationDirection === "entering";
  const p = interpolate(presentationProgress, [0, 1], [0, 1], {
    ...clamp,
    easing: EZ.outExpo,
  });
  const y = entering ? (1 - p) * 100 : -p * 100;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translateY(${y.toFixed(2)}%)`,
      }}
    >
      {children}
    </div>
  );
};

export const slidePanelStack = (): TransitionPresentation<
  Record<string, never>
> => ({
  component: SlidePanelStackComponent,
  props: {},
});

type Orbit3DProps = {
  direction?: "left" | "right";
};

/**
 * Silky 3D Camera Orbit Swing Transition (replaces harsh JJ zoom-punch):
 * Outgoing scene smoothly swings away along Y-axis & Z-depth while incoming scene
 * swings forward into place in true perspective space.
 */
const CameraOrbit3DComponent: React.FC<
  TransitionPresentationComponentProps<Orbit3DProps>
> = ({ children, presentationDirection, presentationProgress, passedProps }) => {
  const dir = passedProps.direction === "left" ? -1 : 1;
  const entering = presentationDirection === "entering";
  const p = interpolate(presentationProgress, [0, 1], [0, 1], {
    ...clamp,
    easing: EZ.inOutQuint,
  });

  if (!entering) {
    const rotY = p * -58 * dir;
    const tx = p * -42 * dir;
    const tz = interpolate(p, [0, 1], [0, -260]);
    const op = interpolate(p, [0.55, 1], [1, 0], clamp);
    const blur = Math.sin(p * Math.PI) * 6;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `perspective(1200px) translate3d(${tx.toFixed(1)}%, 0px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg)`,
          opacity: Number(op.toFixed(3)),
          filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
        }}
      >
        {children}
      </div>
    );
  }

  const rotY = (1 - p) * 58 * dir;
  const tx = (1 - p) * 42 * dir;
  const tz = interpolate(p, [0, 1], [-260, 0]);
  const op = interpolate(p, [0, 0.45], [0, 1], clamp);
  const blur = Math.sin(p * Math.PI) * 6;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `perspective(1200px) translate3d(${tx.toFixed(1)}%, 0px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg)`,
        opacity: Number(op.toFixed(3)),
        filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

export const cameraOrbit3D = (
  props: Orbit3DProps = {}
): TransitionPresentation<Orbit3DProps> => ({
  component: CameraOrbit3DComponent,
  props,
});
