import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CONTENT_BOX } from "../core/constants";
import type { CameraFrame } from "../core/cameraTrack";
import type { PlannedScene } from "../core/planner";

interface DebugOverlayProps {
  enabled: boolean;
  cam: CameraFrame;
  scene: PlannedScene | undefined;
}

/**
 * Layer 9: Debug overlay showing CONTENT_BOX safe zone, camera zoom/rot, and beat tick.
 * Only rendered when song.debug === true.
 */
export const DebugOverlay: React.FC<DebugOverlayProps> = ({
  enabled,
  cam,
  scene,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Safe zone CONTENT_BOX outline */}
      <div
        style={{
          position: "absolute",
          left: CONTENT_BOX.x,
          top: CONTENT_BOX.y,
          width: CONTENT_BOX.w,
          height: CONTENT_BOX.h,
          border: "2px dashed rgba(0, 255, 160, 0.7)",
        }}
      />
      {/* Telemetry badge */}
      <div
        style={{
          position: "absolute",
          left: 24,
          top: 24,
          padding: "10px 14px",
          backgroundColor: "rgba(0,0,0,0.75)",
          color: "#00ffa0",
          fontFamily: "monospace",
          fontSize: 18,
          borderRadius: 8,
          lineHeight: 1.4,
        }}
      >
        <div>
          f={frame} ({(frame / fps).toFixed(2)}s) | {scene?.id} [{scene?.section} / {scene?.template}]
        </div>
        <div>
          zoom={cam.zoom.toFixed(3)} rot={cam.rot.toFixed(2)}° beat={cam.beatActive ? "HIT" : "-"} macro={cam.macroZoomActive ? "ON" : "-"}
        </div>
      </div>
    </AbsoluteFill>
  );
};
