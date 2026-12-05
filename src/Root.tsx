import React from "react";
import { Composition } from "remotion";
import { DarkEditorialMV, DarkEditorialMVProps } from "./compositions/DarkEditorialMV";
import { MV_CONFIG } from "./data/mvTimeline";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DarkEditorialMV"
      component={DarkEditorialMV as React.FC<any>}
      durationInFrames={MV_CONFIG.durationSec * MV_CONFIG.fps}
      fps={MV_CONFIG.fps}
      width={MV_CONFIG.width}
      height={MV_CONFIG.height}
      defaultProps={{ enableAudio: true } as DarkEditorialMVProps}
    />
  );
};
