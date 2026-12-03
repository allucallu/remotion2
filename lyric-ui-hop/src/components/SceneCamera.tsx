import React from "react";
import { AbsoluteFill } from "remotion";

interface SceneCameraProps {
  rx?: number;
  ry?: number;
  rz?: number;
  zoom?: number;
  tx?: number;
  ty?: number;
  children: React.ReactNode;
}

/**
 * PRD 12.1: Per-scene 3D virtual camera rig.
 */
export const SceneCamera: React.FC<SceneCameraProps> = ({
  rx = 0,
  ry = 0,
  rz = 0,
  zoom = 1,
  tx = 0,
  ty = 0,
  children,
}) => (
  <AbsoluteFill style={{ perspective: 1600, overflow: "hidden" }}>
    <AbsoluteFill
      style={{
        transformStyle: "preserve-3d",
        transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${zoom.toFixed(4)}) translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);
