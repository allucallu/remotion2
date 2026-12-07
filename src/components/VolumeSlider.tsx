import React from "react";
import { useWindowedAudioData, visualizeAudio } from "@remotion/media-utils";
import { interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AUDIO_FILE, COLORS, PLAYER_LAYOUT, SONG_START_SECONDS } from "../config";

export interface VolumeSliderProps {
  /** Base knob position between 0 and 1 (externally controllable) */
  volume?: number;
  /** Optional: gently modulate knob position using live audio energy via visualizeAudio */
  audioReactive?: boolean;
  /** Audio file in public/ used when audioReactive is true */
  audioSrc?: string;
  /** Offset in seconds into the audio track matching <Audio startFrom> */
  audioOffsetSeconds?: number;
  /** Amplitude of audio-reactive modulation (0..1) */
  reactivityStrength?: number;
}

const KNOB_DIAMETER = 62;

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

interface VolumeSliderViewProps {
  position: number;
}

const VolumeSliderView: React.FC<VolumeSliderViewProps> = ({ position }) => {
  const clamped = clamp01(position);
  const strokeWidth = PLAYER_LAYOUT.strokeWidth - 0.5;

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 28,
        height: KNOB_DIAMETER,
      }}
    >
      {/* Small speaker icon (left) */}
      <svg
        width={56}
        height={54}
        viewBox="0 0 56 54"
        fill="none"
        style={{ flexShrink: 0 }}
      >
        <path
          d="M 9 20 L 20 20 L 33 9 L 33 45 L 20 34 L 9 34 Z"
          fill={COLORS.frameBg}
          stroke={COLORS.ink}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d="M 41 20 C 45 24 45 30 41 34"
          stroke={COLORS.ink}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      </svg>

      {/* Outlined slider bar + circular knob */}
      <div
        style={{
          flex: 1,
          height: KNOB_DIAMETER,
          position: "relative",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            height: 16,
            borderRadius: 8,
            border: `${strokeWidth}px solid ${COLORS.ink}`,
            backgroundColor: COLORS.frameBg,
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: `${clamped * 100}%`,
              height: "100%",
              backgroundColor: COLORS.volumeTrackFill,
            }}
          />
        </div>

        {/* Knob inset wrapper so knob stays cleanly inside track bounds at 0 and 1 */}
        <div
          style={{
            position: "absolute",
            left: KNOB_DIAMETER / 2,
            right: KNOB_DIAMETER / 2,
            top: 0,
            bottom: 0,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: `${clamped * 100}%`,
              top: "50%",
              width: KNOB_DIAMETER,
              height: KNOB_DIAMETER,
              borderRadius: "50%",
              border: `${PLAYER_LAYOUT.strokeWidth}px solid ${COLORS.ink}`,
              backgroundColor: COLORS.frameBg,
              boxSizing: "border-box",
              transform: "translate(-50%, -50%)",
            }}
          />
        </div>
      </div>

      {/* Large speaker icon (right) */}
      <svg
        width={76}
        height={58}
        viewBox="0 0 76 58"
        fill="none"
        style={{ flexShrink: 0 }}
      >
        <path
          d="M 8 22 L 19 22 L 32 10 L 32 48 L 19 36 L 8 36 Z"
          fill={COLORS.frameBg}
          stroke={COLORS.ink}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d="M 40 22 C 44 26 44 32 40 36"
          stroke={COLORS.ink}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <path
          d="M 48 16 C 55 23 55 35 48 42"
          stroke={COLORS.ink}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <path
          d="M 56 10 C 66 20 66 38 56 48"
          stroke={COLORS.ink}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

interface AudioReactiveVolumeSliderProps {
  baseVolume: number;
  audioSrc: string;
  audioOffsetSeconds: number;
  reactivityStrength: number;
}

const AudioReactiveVolumeSlider: React.FC<AudioReactiveVolumeSliderProps> = ({
  baseVolume,
  audioSrc,
  audioOffsetSeconds,
  reactivityStrength,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Align sampled audio frame with <Audio startFrom={audioOffsetSeconds * fps} />
  const audioFrame = frame + Math.round(audioOffsetSeconds * fps);

  const { audioData, dataOffsetInSeconds } = useWindowedAudioData({
    src: staticFile(audioSrc),
    frame: audioFrame,
    fps,
    windowInSeconds: 30,
  });

  if (!audioData) {
    return <VolumeSliderView position={baseVolume} />;
  }

  const frequencies = visualizeAudio({
    fps,
    frame: audioFrame,
    audioData,
    numberOfSamples: 64,
    optimizeFor: "speed",
    dataOffsetInSeconds,
  });

  // Average low-mid bins for warm, rhythmic volume needle bounce
  const lowMid = frequencies.slice(0, 16);
  const energy = lowMid.reduce((sum, value) => sum + value, 0) / lowMid.length;

  const delta = interpolate(energy, [0, 0.45], [-0.08, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const modulatedVolume = clamp01(baseVolume + delta * reactivityStrength);

  return <VolumeSliderView position={modulatedVolume} />;
};

export const VolumeSlider: React.FC<VolumeSliderProps> = ({
  volume = 0.44,
  audioReactive = false,
  audioSrc = AUDIO_FILE,
  audioOffsetSeconds = SONG_START_SECONDS,
  reactivityStrength = 0.22,
}) => {
  if (audioReactive) {
    return (
      <AudioReactiveVolumeSlider
        baseVolume={volume}
        audioSrc={audioSrc}
        audioOffsetSeconds={audioOffsetSeconds}
        reactivityStrength={reactivityStrength}
      />
    );
  }

  return <VolumeSliderView position={volume} />;
};
