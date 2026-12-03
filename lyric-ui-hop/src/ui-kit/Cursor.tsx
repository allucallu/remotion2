import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { E } from "../core/easing";

interface CursorProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  moveStartFrame: number;
  moveDuration?: number;
  clickFrame?: number;
}

/**
 * PRD 6.2: Custom SVG cursor moving along quadratic bezier curve with click scale + ripple.
 */
export const Cursor: React.FC<CursorProps> = ({
  fromX,
  fromY,
  toX,
  toY,
  moveStartFrame,
  moveDuration = 14,
  clickFrame,
}) => {
  const frame = useCurrentFrame();
  if (frame < moveStartFrame - 4) return null;

  const t = interpolate(
    frame,
    [moveStartFrame, moveStartFrame + moveDuration],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E.soft }
  );

  // Quadratic bezier control point offset by 80px perpendicular-ish
  const ctrlX = (fromX + toX) / 2 + 75;
  const ctrlY = (fromY + toY) / 2 - 85;
  const omt = 1 - t;
  const x = omt * omt * fromX + 2 * omt * t * ctrlX + t * t * toX;
  const y = omt * omt * fromY + 2 * omt * t * ctrlY + t * t * toY;

  const isClicking =
    clickFrame !== undefined && frame >= clickFrame && frame < clickFrame + 4;
  const cursorScale = isClicking ? 0.88 : 1;

  const rippleP =
    clickFrame !== undefined
      ? interpolate(frame, [clickFrame, clickFrame + 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: E.settle,
        })
      : 0;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* Click ripple */}
      {clickFrame !== undefined && rippleP > 0 && rippleP < 1 && (
        <div
          style={{
            position: "absolute",
            left: toX - rippleP * 56,
            top: toY - rippleP * 56,
            width: rippleP * 112,
            height: rippleP * 112,
            borderRadius: "50%",
            border: "4px solid rgba(31, 139, 255, 0.75)",
            opacity: (1 - rippleP) * 0.45,
          }}
        />
      )}

      {/* Custom SVG pointer arrow */}
      <svg
        width={48}
        height={56}
        viewBox="0 0 48 56"
        style={{
          position: "absolute",
          left: x,
          top: y,
          transformOrigin: "4px 4px",
          transform: `scale(${cursorScale})`,
          filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))",
        }}
      >
        <path
          d="M 4 4 L 4 44 L 15 34 L 24 50 L 31 46 L 22 30 L 36 30 Z"
          fill="#ffffff"
          stroke="#16171a"
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
