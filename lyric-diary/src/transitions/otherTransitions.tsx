import React from "react";
import { interpolate } from "remotion";
import { E } from "../core/easing";
import type { TransitionRenderProps } from "./pageFlip";

/**
 * PRD 11.2 (3, 4, 8): Compact transitions for stickyNoteSlap, crumpleToss, and inkBloom.
 */
export const StickyNoteSlapTransition: React.FC<TransitionRenderProps> = ({
  progress,
  outgoing,
  incoming,
}) => {
  const p = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.back,
  });
  const scale = interpolate(p, [0, 1], [1.22, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rot = interpolate(p, [0, 1], [7, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - p * 0.35 }}>
        {outgoing}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: Math.min(1, progress * 3),
          transform: `scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`,
        }}
      >
        {incoming}
      </div>
    </div>
  );
};

export const CrumpleTossTransition: React.FC<TransitionRenderProps> = ({
  progress,
  outgoing,
  incoming,
}) => {
  const p = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.snap,
  });
  const scale = interpolate(p, [0, 1], [1, 0.16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0 }}>{incoming}</div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${(-p * 520).toFixed(1)}px, ${(p * 740).toFixed(1)}px) scale(${scale.toFixed(3)}) rotate(${(-p * 35).toFixed(1)}deg)`,
          opacity: 1 - p,
        }}
      >
        {outgoing}
      </div>
    </div>
  );
};

export const InkBloomTransition: React.FC<TransitionRenderProps> = ({
  progress,
  outgoing,
  incoming,
}) => {
  const p = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });
  const radiusPct = p * 145;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0 }}>{outgoing}</div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `circle(${radiusPct.toFixed(1)}% at 50% 48%)`,
        }}
      >
        {incoming}
      </div>
    </div>
  );
};
