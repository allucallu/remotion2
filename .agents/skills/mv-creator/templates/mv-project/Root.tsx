import React from "react";
import { Composition } from "remotion";
import { CreativePlan, UniversalMV, UniversalMVProps } from "./UniversalMV";

const DEFAULT_PLAN: CreativePlan = {
  version: "1.0.0",
  meta: {
    title: "Demo MV",
    artist: "Artist",
    source_audio: "",
    aspect: "9:16",
    width: 540,
    height: 960,
    fps: 30,
    duration_sec: 10,
    total_frames: 300,
  },
  creative_direction: {
    mood: "emotional_heartbreak_rnb",
    genre_estimate: "R&B",
    archetype: "velvet_ethereal_cinema",
    energy_tier: 3,
    primary_palette_id: "velvet_crimson_noir",
    alt_palette_id: "ethereal_polaroid",
    bpm: 96,
  },
  beats_sec: [0.5, 1.1, 1.7, 2.3],
  curves_30hz: { energy: [0.5], bass: [0.4], flux: [0.3] },
  scenes: [],
};

export const MVRoot: React.FC = () => {
  return (
    <Composition
      id="UniversalMV"
      component={UniversalMV as React.FC<any>}
      durationInFrames={300}
      fps={30}
      width={540}
      height={960}
      defaultProps={{ plan: DEFAULT_PLAN, audioPublicFile: "" } as UniversalMVProps}
      calculateMetadata={({ props }) => {
        const p = (props as unknown as UniversalMVProps)?.plan;
        if (!p?.meta) {
          return { durationInFrames: 300, fps: 30, width: 540, height: 960 };
        }
        return {
          durationInFrames: Math.max(30, p.meta.total_frames),
          fps: p.meta.fps || 30,
          width: p.meta.width || 540,
          height: p.meta.height || 960,
        };
      }}
    />
  );
};
