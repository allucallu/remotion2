import { Composition } from "remotion";
import { song } from "./data/song";
import { toFrame } from "./lib/timing";
import { LocalPresetsFolder } from "./loadLocalPresets";
import { LyricVideo } from "./LyricVideo";

export const RemotionRoot: React.FC = () => {
  const durationInFrames = toFrame(song.durationSec, song.fps); // 40.0s * 30fps = 1200 frames exact

  return (
    <>
      <Composition
        id="Lyric"
        component={LyricVideo}
        durationInFrames={durationInFrames}
        fps={song.fps}
        width={song.width}
        height={song.height}
      />

      {/* Local-only archived MV presets (ignored by Git, safely empty on GitHub Actions) */}
      <LocalPresetsFolder />
    </>
  );
};
