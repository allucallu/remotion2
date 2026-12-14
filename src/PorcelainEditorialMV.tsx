import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  ExpandingSlitPortalOverlay,
  SplitCurtainTransitionOverlay,
  VenetianBlindTransitionOverlay,
} from "./components/EditorialEngines";
import { CAMERA_WAYPOINTS, PALETTE, VIDEO_CONFIG } from "./presets/mvConfig";
import { getCinemaShake, getMicroRgbBurst } from "./rig/beatHelpers";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import { cameraVelocityBlur, WorldCamera } from "./rig/WorldCamera";
import { EditorialActs } from "./scenes/EditorialActs";
import {
  EditorialBgLayer,
  EditorialFgLayer,
  EditorialStageFloor,
} from "./scenes/EditorialWorldLayers";

export const PorcelainEditorialMV: React.FC = () => {
  const frame = useCurrentFrame();
  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );

  const isChorus = frame >= 1916;
  const rgbBurst = getMicroRgbBurst(frame, velocitySpeed);
  const shake = getCinemaShake(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.porcelain }}>
      {/* Audio strictly outside PostProcess so it is mounted exactly once */}
      <Audio src={staticFile(VIDEO_CONFIG.audioPath)} />

      <PostProcess
        frame={frame}
        blurX={blurX}
        blurY={blurY}
        rgbBurst={rgbBurst}
        isChorus={isChorus}
      >
        {/* Mirrored 3x3 MotionTile around ambient porcelain floor during kicks/shakes */}
        <MotionTile
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
          transform={`translate3d(${(shake.x * 0.4).toFixed(1)}px, ${(shake.y * 0.4).toFixed(1)}px, 0px) rotateZ(${(shake.rotZ * 0.4).toFixed(2)}deg)`}
          enabled={isChorus}
        >
          <EditorialStageFloor frame={frame} />
        </MotionTile>

        {/* 3-Layer WorldCamera 2.5D/3D Parallax Stage */}
        <WorldCamera
          cam={cam}
          bgLayer={<EditorialBgLayer frame={frame} />}
          midLayer={<EditorialActs frame={frame} cam={cam} />}
          fgLayer={<EditorialFgLayer />}
        />

        {/* Architectural Transition Overlays (Zero Permanent HUD) */}
        <SplitCurtainTransitionOverlay frame={frame} />
        <VenetianBlindTransitionOverlay frame={frame} />
        <ExpandingSlitPortalOverlay frame={frame} />
      </PostProcess>
    </AbsoluteFill>
  );
};
