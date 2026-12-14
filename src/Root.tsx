import { Composition } from "remotion";
import { LocalPresetsFolder } from "./loadLocalPresets";
import { PorcelainEditorialMV } from "./PorcelainEditorialMV";
import { VIDEO_CONFIG } from "./presets/mvConfig";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={VIDEO_CONFIG.id}
        component={PorcelainEditorialMV}
        durationInFrames={VIDEO_CONFIG.durationInFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />

      {/* Local-only archived MV presets (ignored by Git, safely empty on GitHub Actions) */}
      <LocalPresetsFolder />
    </>
  );
};
