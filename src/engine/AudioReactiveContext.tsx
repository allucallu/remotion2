import React, { createContext, useContext, useMemo } from "react";
import { useWindowedAudioData, visualizeAudio } from "@remotion/media-utils";
import { staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export interface AudioReactiveState {
  bass: number;
  mids: number;
  highs: number;
  energy: number;
  bars: number[];
  globalFrame: number;
}

const DEFAULT_STATE: AudioReactiveState = {
  bass: 0,
  mids: 0,
  highs: 0,
  energy: 0,
  bars: Array(16).fill(0.08),
  globalFrame: 0,
};

const AudioReactiveContext = createContext<AudioReactiveState>(DEFAULT_STATE);

export const AudioReactiveProvider: React.FC<{
  audioSrc: string;
  /** Audio trim offset in frames (e.g. 150 for 00:05 start) so FFT stays 100% locked to playback */
  startFromFrame?: number;
  children: React.ReactNode;
}> = ({ audioSrc, startFromFrame = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const songFrame = frame + startFromFrame;

  const { audioData, dataOffsetInSeconds } = useWindowedAudioData({
    src: staticFile(audioSrc),
    frame: songFrame,
    fps,
    windowInSeconds: 30,
  });

  const value = useMemo<AudioReactiveState>(() => {
    if (!audioData) {
      return { ...DEFAULT_STATE, globalFrame: frame };
    }

    const freqs = visualizeAudio({
      fps,
      frame: songFrame,
      audioData,
      numberOfSamples: 128,
      optimizeFor: "speed",
      dataOffsetInSeconds,
    });

    const avg = (slice: number[]) =>
      slice.length > 0
        ? slice.reduce((acc, v) => acc + v, 0) / slice.length
        : 0;

    // Logarithmic perceptual boost so quiet R&B sub-bass still breathes gracefully
    const shape = (raw: number, gain: number) =>
      Math.min(1, Math.pow(Math.max(0, raw * gain), 0.78));

    const bass = shape(avg(freqs.slice(0, 12)), 2.2);
    const mids = shape(avg(freqs.slice(12, 48)), 3.0);
    const highs = shape(avg(freqs.slice(48, 96)), 4.2);
    const energy = Math.min(1, bass * 0.55 + mids * 0.35 + highs * 0.1);

    const bars = Array.from({ length: 16 }, (_, i) => {
      const start = i * 4;
      const band = avg(freqs.slice(start, start + 4));
      return Math.min(1, 0.1 + shape(band, 3.2) * 0.9);
    });

    return {
      bass,
      mids,
      highs,
      energy,
      bars,
      globalFrame: frame,
    };
  }, [audioData, dataOffsetInSeconds, fps, frame, songFrame]);

  return (
    <AudioReactiveContext.Provider value={value}>
      {children}
    </AudioReactiveContext.Provider>
  );
};

export const useAudioReactive = (): AudioReactiveState =>
  useContext(AudioReactiveContext);
