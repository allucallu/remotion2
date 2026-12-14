import { Composition } from "remotion";
import { Iridescent3DMV } from "./Iridescent3DMV";
import { LocalPresetsFolder } from "./loadLocalPresets";
import { VIDEO_CONFIG } from "./presets/mvConfig";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={VIDEO_CONFIG.id}
        component={Iridescent3DMV}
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
