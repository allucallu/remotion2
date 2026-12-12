import React from "react";
import { interpolate } from "remotion";
import { EASINGS, PALETTE, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import {
  ComicBurst,
  InkPath,
  LetterByLetterText,
  MusicPlayer3DCard,
  SpringPill,
  StationAnchor,
  WordByWordLine,
} from "../components/KineticPrimitives";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * STATIONS W0 - W2 (Frames 0 .. 488):
 * W0: 3D Music Player UI ("DI KEPALA / KATA ANTRI", word-by-word + letter-by-letter)
 * W1: Clean non-overlapping "MASUK" -> "HATI" (letter-by-letter, zero extra non-lyric words!)
 * W2: "malah SALTING SENDIRI" (word-by-word + letter-by-letter) -> Cobalt Iris Zoom-Through
 */
export const StationsIntro: React.FC<StationsProps> = ({ frame, cam }) => {
  // Expanding Cobalt Iris Mask right inside W2 Z-axis Zoom-Through (f478..f487)
  const irisScale = interpolate(frame, [478, 487], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });

  return (
    <>
      {/* W0 (0, 0): 3D Music Player UI Mockup in World Space */}
      <StationAnchor station={STATION_BY_ID.w0_player_ui} cam={cam}>
        <MusicPlayer3DCard frame={frame} />
      </StationAnchor>

      {/* W1 (1180, -360): Clean stacked "MASUK" -> "HATI" — zero overlap, zero invented text */}
      <StationAnchor station={STATION_BY_ID.w1_masuk_hati} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={230} color={PALETTE.cobalt} size={760} rays={14} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <LetterByLetterText
            text="MASUK"
            frame={frame}
            startFrame={176}
            staggerFrames={2.6}
            fontSize={196}
            color={PALETTE.ink}
          />
          <LetterByLetterText
            text="HATI"
            frame={frame}
            startFrame={216}
            staggerFrames={3}
            fontSize={214}
            color={PALETTE.cobalt}
          />
        </div>
        <InkPath
          d="M 48 22 C 195 6, 395 36, 560 14"
          frame={frame}
          startFrame={232}
          durationFrames={28}
          stroke={PALETTE.ink}
          strokeWidth={10}
          width={600}
          height={44}
          style={{ marginTop: 14 }}
        />
      </StationAnchor>

      {/* W2 (1180, -1480): Word-by-word + Letter-by-letter "malah SALTING SENDIRI" */}
      <StationAnchor station={STATION_BY_ID.w2_salting} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={367} color={PALETTE.cobalt} size={760} rays={16} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          <WordByWordLine
            frame={frame}
            words={[
              {
                text: "malah",
                startFrame: 350,
                color: PALETTE.cobalt,
                fontSize: 108,
                variant: "script",
              },
            ]}
          />
          <LetterByLetterText
            text="SALTING"
            frame={frame}
            startFrame={372}
            staggerFrames={2.5}
            fontSize={192}
            color={PALETTE.ink}
          />
          <div style={{ marginTop: 8 }}>
            <SpringPill
              text="SENDIRI"
              frame={frame}
              startFrame={418}
              bgColor={PALETTE.cobalt}
              textColor={PALETTE.cream}
              borderColor={PALETTE.ink}
              fontSize={100}
              rotateDeg={-2}
              letterReveal
            />
          </div>
        </div>

        {/* Expanding Cobalt Iris Portal Ring (f478..f487) into Polaroid Chorus */}
        {irisScale > 0.002 && frame < 489 && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 220,
              height: 220,
              marginLeft: -110,
              marginTop: -110,
              borderRadius: "50%",
              backgroundColor: PALETTE.cobalt,
              border: `14px solid ${PALETTE.ink}`,
              transform: `scale(${interpolate(irisScale, [0, 1], [0.04, 2.9]).toFixed(3)})`,
              pointerEvents: "none",
            }}
          />
        )}
      </StationAnchor>
    </>
  );
};
