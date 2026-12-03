import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

export interface SfxCue {
  file: string; // e.g. "sfx/flip.mp3"
  frame: number;
  volume?: number;
}

interface SfxProps {
  enabled: boolean;
  cues: SfxCue[];
}

/**
 * PRD 8.13 & 13.3: Optional SFX player. Disabled by default (enableSfx: false)
 * and capped at <= 0.25 relative volume.
 */
export const Sfx: React.FC<SfxProps> = ({ enabled, cues }) => {
  if (!enabled || cues.length === 0) return null;

  return (
    <>
      {cues.map((cue, idx) => (
        <Sequence key={`${cue.file}-${cue.frame}-${idx}`} from={Math.max(0, cue.frame)}>
          <Audio src={staticFile(cue.file)} volume={Math.min(0.25, cue.volume ?? 0.2)} />
        </Sequence>
      ))}
    </>
  );
};
