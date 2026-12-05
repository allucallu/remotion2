import React from "react";
import { Composition } from "remotion";
import { SwissSocialMV, SwissSocialMVProps } from "./compositions/SwissSocialMV";
import { MV_CONFIG } from "./data/mvTimeline";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SwissSocialMV"
      component={SwissSocialMV as React.FC<any>}
      durationInFrames={MV_CONFIG.durationSec * MV_CONFIG.fps}
      fps={MV_CONFIG.fps}
      width={MV_CONFIG.width}
      height={MV_CONFIG.height}
      defaultProps={{ enableAudio: true } as SwissSocialMVProps}
    />
  );
};
