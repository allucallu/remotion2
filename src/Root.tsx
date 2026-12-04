import React from "react";
import { Composition } from "remotion";
import { KineticMV, KineticMVProps } from "./compositions/KineticMV";
import { MV_CONFIG } from "./data/mvTimeline";

const TOTAL_FRAMES = MV_CONFIG.durationSec * MV_CONFIG.fps;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KineticMV"
        component={KineticMV as React.FC<any>}
        durationInFrames={TOTAL_FRAMES}
        fps={MV_CONFIG.fps}
        width={MV_CONFIG.width}
        height={MV_CONFIG.height}
        defaultProps={{ themeId: "dark-editorial", enableAudio: true } as KineticMVProps}
      />
      <Composition
        id="KineticMVSwiss"
        component={KineticMV as React.FC<any>}
        durationInFrames={TOTAL_FRAMES}
        fps={MV_CONFIG.fps}
        width={MV_CONFIG.width}
        height={MV_CONFIG.height}
        defaultProps={{ themeId: "swiss-pop", enableAudio: true } as KineticMVProps}
      />
    </>
  );
};
