import React from "react";
import { Composition } from "remotion";
import { BrutalSoftV2 } from "./BrutalSoftV2";
import { VIDEO_CONFIG_V2 } from "./presets/v2Config";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={VIDEO_CONFIG_V2.id}
        component={BrutalSoftV2}
        durationInFrames={VIDEO_CONFIG_V2.durationInFrames}
        fps={VIDEO_CONFIG_V2.fps}
        width={VIDEO_CONFIG_V2.width}
        height={VIDEO_CONFIG_V2.height}
      />
    </>
  );
};
