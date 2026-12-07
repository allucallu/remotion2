import React from "react";
import { Composition } from "remotion";
import {
  CharacterSheet,
  type CharacterSheetProps,
} from "./character/CharacterSheet";
import { MV, type MVProps } from "./MV";
import {
  CHARACTER_SHEET_DURATION_FRAMES,
  DURATION_IN_FRAMES,
  FPS,
  TEST_DURATION_IN_FRAMES,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "./config";

const DEFAULT_MV_PROPS: MVProps = {
  audioReactive: true,
  enableBoil: true,
  pressEvents: [],
};

const TEST_15S_PROPS: MVProps = {
  audioReactive: true,
  enableBoil: true,
  // scenes.ts already triggers playPause at 0.3s and forward at 5.45s; add a rewind demo at 11s
  pressEvents: [{ button: "rewind", pressFrame: 330 }],
};

const CHARACTER_SHEET_PROPS: CharacterSheetProps = {
  enableBoil: true,
  enableIdle: true,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MV"
        component={MV}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={DEFAULT_MV_PROPS}
      />
      <Composition
        id="Test15s"
        component={MV}
        durationInFrames={TEST_DURATION_IN_FRAMES}
        fps={FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={TEST_15S_PROPS}
      />
      <Composition
        id="CharacterSheet"
        component={CharacterSheet}
        durationInFrames={CHARACTER_SHEET_DURATION_FRAMES}
        fps={FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={CHARACTER_SHEET_PROPS}
      />
    </>
  );
};
