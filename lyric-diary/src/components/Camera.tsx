import React from "react";
import { AbsoluteFill } from "remotion";
import { VIDEO_HEIGHT, VIDEO_WIDTH } from "../core/constants";
import type { CameraFrame } from "../core/cameraTrack";

interface CameraProps {
  cam: CameraFrame;
  parallax?: number;
  children: React.ReactNode;
}

/**
 * PRD Section 10.1: Virtual camera wrapper with optional layer parallax multiplier
 * and subtle top-down perspective tilt (PRD 10.9).
 */
export const Camera: React.FC<CameraProps> = ({
  cam,
  parallax = 1.0,
  children,
}) => {
  const centerX = VIDEO_WIDTH / 2;
  const centerY = VIDEO_HEIGHT / 2;
  const cx = centerX + (cam.cx - centerX) * parallax;
  const cy = centerY + (cam.cy - centerY) * parallax;
  const zoom = 1 + (cam.zoom - 1) * parallax;
  const rot = cam.rot * parallax;

  return (
    <AbsoluteFill
      style={{
        perspective: 1800,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: VIDEO_WIDTH,
          height: VIDEO_HEIGHT,
          transformOrigin: "0 0",
          transform: `translate(${centerX}px, ${centerY}px) scale(${zoom.toFixed(4)}) rotate(${rot.toFixed(3)}deg) translate(${(-cx).toFixed(1)}px, ${(-cy).toFixed(1)}px)`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
