import React from "react";
import { Composition } from "remotion";
import { PastelScrapbookZineMV } from "./PastelScrapbookZineMV";
import { VIDEO_CONFIG } from "./presets/mvConfig";
import { LocalPresetsFolder } from "./loadLocalPresets";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={VIDEO_CONFIG.id}
        component={PastelScrapbookZineMV}
        durationInFrames={VIDEO_CONFIG.durationInFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
      <LocalPresetsFolder />
    </>
  );
};
