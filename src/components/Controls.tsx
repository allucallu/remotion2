import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, PLAYER_LAYOUT } from "../config";

export type ControlButtonType = "rewind" | "playPause" | "forward";

export interface ButtonPressEvent {
  button: ControlButtonType;
  /** Composition frame when the press starts */
  pressFrame: number;
}

export interface ControlsProps {
  /** true shows Pause icon (playing state); false shows Play icon (paused state) */
  isPlaying?: boolean;
  /** Optional list of scheduled button press events */
  pressEvents?: readonly ButtonPressEvent[];
  /** Convenience props for triggering a single button press */
  pressedButton?: ControlButtonType | null;
  pressStartFrame?: number;
  /** Override frame (defaults to useCurrentFrame()) */
  frame?: number;
}

const PRESS_DOWN_FRAMES = 3;
const PRESS_ACTIVE_WINDOW = 22;

const getButtonPressAnimation = (
  button: ControlButtonType,
  events: readonly ButtonPressEvent[],
  frame: number,
  fps: number,
): { scale: number; isPressedTint: boolean } => {
  let latestPressFrame: number | null = null;

  for (const event of events) {
    if (event.button !== button) {
      continue;
    }
    if (event.pressFrame <= frame && frame - event.pressFrame <= PRESS_ACTIVE_WINDOW) {
      if (latestPressFrame === null || event.pressFrame > latestPressFrame) {
        latestPressFrame = event.pressFrame;
      }
    }
  }

  if (latestPressFrame === null) {
    return { scale: 1, isPressedTint: false };
  }

  const elapsed = frame - latestPressFrame;

  if (elapsed < PRESS_DOWN_FRAMES) {
    const scale = interpolate(elapsed, [0, PRESS_DOWN_FRAMES], [1, 0.84], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    });
    return { scale, isPressedTint: true };
  }

  const releaseSpring = spring({
    frame: elapsed - PRESS_DOWN_FRAMES,
    fps,
    config: {
      damping: 14,
      stiffness: 260,
      mass: 0.6,
    },
  });

  const scale = interpolate(releaseSpring, [0, 1], [0.84, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return {
    scale,
    isPressedTint: elapsed <= PRESS_DOWN_FRAMES + 2,
  };
};

export const Controls: React.FC<ControlsProps> = ({
  isPlaying = true,
  pressEvents,
  pressedButton = null,
  pressStartFrame,
  frame: frameOverride,
}) => {
  const currentFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = frameOverride ?? currentFrame;

  const allEvents: ButtonPressEvent[] = pressEvents ? [...pressEvents] : [];
  if (pressedButton && pressStartFrame !== undefined) {
    allEvents.push({ button: pressedButton, pressFrame: pressStartFrame });
  }

  const rewindAnim = getButtonPressAnimation("rewind", allEvents, frame, fps);
  const centerAnim = getButtonPressAnimation("playPause", allEvents, frame, fps);
  const forwardAnim = getButtonPressAnimation("forward", allEvents, frame, fps);

  const strokeWidth = PLAYER_LAYOUT.strokeWidth;

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 118,
        height: 110,
      }}
    >
      {/* Rewind button */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${rewindAnim.scale})`,
          transformOrigin: "center center",
        }}
      >
        <svg width={124} height={78} viewBox="0 0 124 78" fill="none">
          <path
            d="M 59 10 L 12 39 L 59 68 Z"
            fill={rewindAnim.isPressedTint ? COLORS.pressTint : COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M 110 10 L 63 39 L 110 68 Z"
            fill={rewindAnim.isPressedTint ? COLORS.pressTint : COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Pause / Play button */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${centerAnim.scale})`,
          transformOrigin: "center center",
        }}
      >
        <svg width={96} height={102} viewBox="0 0 96 102" fill="none">
          {isPlaying ? (
            <>
              <rect
                x={14}
                y={8}
                width={24}
                height={86}
                rx={3}
                fill={centerAnim.isPressedTint ? COLORS.pressTint : COLORS.frameBg}
                stroke={COLORS.ink}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
              />
              <rect
                x={58}
                y={8}
                width={24}
                height={86}
                rx={3}
                fill={centerAnim.isPressedTint ? COLORS.pressTint : COLORS.frameBg}
                stroke={COLORS.ink}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
              />
            </>
          ) : (
            <path
              d="M 22 10 L 82 51 L 22 92 Z"
              fill={centerAnim.isPressedTint ? COLORS.pressTint : COLORS.frameBg}
              stroke={COLORS.ink}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>

      {/* Forward button */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${forwardAnim.scale})`,
          transformOrigin: "center center",
        }}
      >
        <svg width={124} height={78} viewBox="0 0 124 78" fill="none">
          <path
            d="M 14 10 L 61 39 L 14 68 Z"
            fill={forwardAnim.isPressedTint ? COLORS.pressTint : COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M 65 10 L 112 39 L 65 68 Z"
            fill={forwardAnim.isPressedTint ? COLORS.pressTint : COLORS.frameBg}
            stroke={COLORS.ink}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};
