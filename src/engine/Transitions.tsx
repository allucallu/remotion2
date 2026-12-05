import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type WhipDirection = "left" | "right" | "up" | "down";

export interface WhipPanWrapperProps {
  /** Frame (local to Sequence) where incoming whip-pan begins (0 = at scene start) */
  inStartFrame?: number;
  /** Duration of incoming whip-pan in frames */
  inDuration?: number;
  /** Direction the scene whips in from */
  inDirection?: WhipDirection;
  /** Frame (local to Sequence) where outgoing whip-pan begins */
  outStartFrame?: number;
  /** Duration of outgoing whip-pan in frames */
  outDuration?: number;
  /** Direction the scene whips out toward */
  outDirection?: WhipDirection;
  /** Unique filter ID per mounted instance to avoid SVG ID collisions */
  filterId: string;
  children: React.ReactNode;
}

const getAxisVector = (dir: WhipDirection): [number, number] => {
  switch (dir) {
    case "left":
      return [-1, 0];
    case "right":
      return [1, 0];
    case "up":
      return [0, -1];
    case "down":
      return [0, 1];
  }
};

/**
 * Directional Whip-Pan Transition Wrapper with real SVG directional
 * `<feGaussianBlur stdDeviation="24 0" />` motion blur proportional to
 * movement velocity. Cleanly resets `filter: "none"` when settled so
 * static/hero frames remain razor-sharp and 3D children stay intact.
 */
export const WhipPanWrapper: React.FC<WhipPanWrapperProps> = ({
  inStartFrame,
  inDuration = 10,
  inDirection = "left",
  outStartFrame,
  outDuration = 10,
  outDirection = "left",
  filterId,
  children,
}) => {
  const frame = useCurrentFrame();

  let tx = 0;
  let ty = 0;
  let scale = 1;
  let blurX = 0;
  let blurY = 0;

  // Incoming whip-pan (fast decelerating snap into place)
  if (inStartFrame !== undefined) {
    const localIn = frame - inStartFrame;
    if (localIn >= 0 && localIn < inDuration) {
      const p = interpolate(localIn, [0, inDuration], [0, 1], {
        easing: theme.ease.whipOut,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const [vx, vy] = getAxisVector(inDirection);
      // Enter from opposite side of movement vector
      tx += -vx * (1 - p) * 1120;
      ty += -vy * (1 - p) * 1450;
      scale *= interpolate(p, [0, 0.45, 1], [1.08, 1.03, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      // Peak directional blur early while velocity is highest, zero by end
      const vel = Math.pow(1 - p, 1.35);
      blurX += Math.abs(vx) * vel * 28;
      blurY += Math.abs(vy) * vel * 28;
    } else if (localIn < 0) {
      const [vx, vy] = getAxisVector(inDirection);
      tx += -vx * 1120;
      ty += -vy * 1450;
    }
  }

  // Outgoing whip-pan (fast accelerating exit)
  if (outStartFrame !== undefined) {
    const localOut = frame - outStartFrame;
    if (localOut > 0) {
      const p = interpolate(localOut, [0, outDuration], [0, 1], {
        easing: theme.ease.exitFast,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const [vx, vy] = getAxisVector(outDirection);
      tx += vx * p * 1180;
      ty += vy * p * 1500;
      scale *= interpolate(p, [0, 1], [1, 1.09], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const vel = Math.sin(p * Math.PI * 0.85);
      blurX += Math.abs(vx) * vel * 28;
      blurY += Math.abs(vy) * vel * 28;
    }
  }

  const hasBlur = blurX > 0.35 || blurY > 0.35;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {hasBlur && (
        <svg
          width={0}
          height={0}
          style={{ position: "absolute", pointerEvents: "none" }}
          aria-hidden="true"
        >
          <defs>
            <filter
              id={filterId}
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={`${blurX.toFixed(1)} ${blurY.toFixed(1)}`}
              />
            </filter>
          </defs>
        </svg>
      )}
      <AbsoluteFill
        style={{
          transform:
            tx !== 0 || ty !== 0 || scale !== 1
              ? `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
              : undefined,
          filter: hasBlur ? `url(#${filterId})` : "none",
          willChange: hasBlur ? "transform, filter" : "transform",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export interface ZoomThroughWrapperProps {
  /** Incoming zoom-emerge from depth */
  inStartFrame?: number;
  inDuration?: number;
  /** Outgoing punch zoom-through */
  outStartFrame?: number;
  outDuration?: number;
  /** Focal origin for the zoom-through portal (e.g. '50% 56%') */
  transformOrigin?: string;
  children: React.ReactNode;
}

/**
 * Zoom-Through Portal Transition:
 * Outgoing scene punches explosively past the camera (`scale 1 -> 4.2`),
 * while incoming scene emerges seamlessly from the focal point (`scale 0.72 -> 1`).
 */
export const ZoomThroughWrapper: React.FC<ZoomThroughWrapperProps> = ({
  inStartFrame,
  inDuration = 16,
  outStartFrame,
  outDuration = 16,
  transformOrigin = "50% 54%",
  children,
}) => {
  const frame = useCurrentFrame();

  let scale = 1;
  let opacity = 1;

  if (inStartFrame !== undefined) {
    const localIn = frame - inStartFrame;
    if (localIn < inDuration) {
      const p = interpolate(localIn, [0, inDuration], [0, 1], {
        easing: theme.ease.premium,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      scale *= interpolate(p, [0, 1], [0.74, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      opacity *= interpolate(localIn, [0, Math.min(7, inDuration)], [0, 1], {
        easing: theme.ease.premium,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  if (outStartFrame !== undefined) {
    const localOut = frame - outStartFrame;
    if (localOut > 0) {
      const p = interpolate(localOut, [0, outDuration], [0, 1], {
        easing: theme.ease.zoomPunch,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      scale *= 1 + Math.pow(p, 2.2) * 3.4;
      opacity *= interpolate(p, [0.55, 1], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  return (
    <AbsoluteFill
      style={{
        transformOrigin,
        transform: scale !== 1 ? `scale(${scale.toFixed(4)})` : undefined,
        opacity,
        willChange: "transform, opacity",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export interface FlashWindow {
  startFrame: number;
  durationFrames: number;
  mode?: "hard-invert" | "soft-warm";
}

/**
 * Polarity Flash-Invert Transition / Beat Impact Overlay.
 * Brief 2–3 frame high-contrast warm off-white (#F2EDE7) inversion that snaps
 * cleanly back to dark obsidian without lingering filter residue.
 */
export const FlashInvertOverlay: React.FC<{
  windows: FlashWindow[];
}> = ({ windows }) => {
  const frame = useCurrentFrame();

  let activeWindow: FlashWindow | null = null;
  let local = 0;

  for (const w of windows) {
    if (frame >= w.startFrame && frame < w.startFrame + w.durationFrames) {
      activeWindow = w;
      local = frame - w.startFrame;
      break;
    }
  }

  if (!activeWindow) {
    return null;
  }

  const progress = local / Math.max(1, activeWindow.durationFrames);
  const intensity =
    activeWindow.mode === "soft-warm"
      ? interpolate(progress, [0, 0.25, 1], [0.45, 0.85, 0], {
          easing: theme.ease.premium,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(progress, [0, 0.5, 1], [1, 0.92, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundColor: theme.colors.invertBg,
        mixBlendMode:
          activeWindow.mode === "soft-warm" ? "screen" : "difference",
        opacity: intensity,
      }}
    />
  );
};
