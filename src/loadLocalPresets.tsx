import React from "react";
import { Composition, Folder } from "remotion";

export interface LocalPresetEntry {
  id: string;
  component: React.FC;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
}

interface WebpackRequireContext {
  keys(): string[];
  <T>(id: string): T;
}

declare const require: {
  context(
    directory: string,
    useSubdirectories?: boolean,
    regExp?: RegExp
  ): WebpackRequireContext;
};

/**
 * CI-Safe Auto-Loader for gitignored local presets under src/local-presets/<slug>/register.tsx.
 * - Locally: Webpack statically collects every src/local-presets/<slug>/register.tsx and mounts
 *   them inside <Folder name="Local-Presets">.
 * - On GitHub Actions CI: src/local-presets/ contains only .gitkeep, so require.context resolves
 *   an empty map (0 modules) and renders null without breaking tsc or Remotion render.
 */
export const LocalPresetsFolder: React.FC = () => {
  let presets: LocalPresetEntry[] = [];

  try {
    const ctx = require.context("./local-presets", true, /register\.tsx$/);
    presets = ctx
      .keys()
      .sort()
      .map((key) => ctx<{ default?: LocalPresetEntry }>(key).default)
      .filter((entry): entry is LocalPresetEntry => Boolean(entry));
  } catch {
    presets = [];
  }

  if (presets.length === 0) {
    return null;
  }

  return (
    <Folder name="Local-Presets">
      {presets.map((preset) => (
        <Composition
          key={preset.id}
          id={preset.id}
          component={preset.component}
          durationInFrames={preset.durationInFrames}
          fps={preset.fps}
          width={preset.width}
          height={preset.height}
        />
      ))}
    </Folder>
  );
};
