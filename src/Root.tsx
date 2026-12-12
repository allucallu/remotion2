import React from "react";
import { Composition } from "remotion";
import { SiTipekuMV } from "./SiTipekuMV";
import { VIDEO_CONFIG } from "./presets/mvConfig";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={VIDEO_CONFIG.id}
        component={SiTipekuMV}
        durationInFrames={VIDEO_CONFIG.durationInFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
    </>
  );
};
