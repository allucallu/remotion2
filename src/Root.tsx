import React from "react";
import { Composition } from "remotion";
import { CLIP_DURATION_FRAMES } from "./data/lyrics";
import { ItsYouMV } from "./ItsYouMV";
import { FPS, HEIGHT, WIDTH } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ItsYouMV"
        component={ItsYouMV}
        durationInFrames={CLIP_DURATION_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
