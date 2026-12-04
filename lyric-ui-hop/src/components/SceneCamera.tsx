import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { E } from "../core/easing";
import { useSceneMotion } from "../core/motion";
import type { TransitionDir } from "../core/types";

interface SceneCameraProps {
  rx?: number;
  ry?: number;
  rz?: number;
  zoom?: number;
  tx?: number;
  ty?: number;
  children: React.ReactNode;
}

function dirToVector(dir: TransitionDir): { dx: number; dy: number; dz: number } {
  switch (dir) {
    case "left":
      return { dx: -1, dy: 0, dz: 0 };
    case "right":
      return { dx: 1, dy: 0, dz: 0 };
    case "up":
      return { dx: 0, dy: -1, dz: 0 };
    case "down":
      return { dx: 0, dy: 1, dz: 0 };
    case "in":
      return { dx: 0, dy: 0, dz: 1 };
    case "out":
    default:
      return { dx: 0, dy: 0, dz: -1 };
  }
}

/**
 * PRD 12.1 + PRD-REV2 D1: Per-scene 3D virtual camera rig with automatic directional
 * introFrames (8-14f) and outroFrames (6-10f) momentum continuity across every scene.
 */
export const SceneCamera: React.FC<SceneCameraProps> = ({
  rx = 0,
  ry = 0,
  rz = 0,
  zoom = 1,
  tx = 0,
  ty = 0,
  children,
}) => {
  const localFrame = useCurrentFrame();
  const motion = useSceneMotion();

  // Subtle directional settle during introFrames (8-14f)
  const introT = interpolate(localFrame, [0, Math.max(1, motion.introFrames)], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.expoOut,
  });
  const vIn = dirToVector(motion.dirIn);

  // Subtle directional anticipation drift during outroFrames (6-10f)
  const outroStart = Math.max(motion.introFrames, motion.totalFrames - motion.outroFrames);
  const outroT = interpolate(localFrame, [outroStart, motion.totalFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });
  const vOut = dirToVector(motion.dirOut);

  const contTx = -vIn.dx * 32 * introT + vOut.dx * 18 * outroT;
  const contTy = -vIn.dy * 32 * introT + vOut.dy * 18 * outroT;
  const contZoom = 1 - vIn.dz * 0.035 * introT + vOut.dz * 0.02 * outroT;

  const finalZoom = zoom * contZoom;
  const finalTx = tx + contTx;
  const finalTy = ty + contTy;

  return (
    <AbsoluteFill style={{ perspective: 1600, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${finalZoom.toFixed(4)}) translate(${finalTx.toFixed(1)}px, ${finalTy.toFixed(1)}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
