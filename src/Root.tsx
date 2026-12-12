import React from "react";
import { Composition } from "remotion";
import { SweetDreamV3 } from "./SweetDreamV3";
import { VIDEO_CONFIG_V3 } from "./presets/v3Config";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={VIDEO_CONFIG_V3.id}
        component={SweetDreamV3}
        durationInFrames={VIDEO_CONFIG_V3.durationInFrames}
        fps={VIDEO_CONFIG_V3.fps}
        width={VIDEO_CONFIG_V3.width}
        height={VIDEO_CONFIG_V3.height}
      />
    </>
  );
};
