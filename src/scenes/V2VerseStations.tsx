import React from "react";
import { interpolate } from "remotion";
import {
  EASINGS,
  PALETTE_V2,
  PHOTOS_V2,
  STATION_V2_BY_ID,
} from "../presets/v2Config";
import { SampledCamera } from "../rig/WorldCamera";
import {
  DualFrostedMarquee,
  FrostedGlassPill,
  FrostedMusicCard3D,
  FrostedSquircleTile,
  LetterByLetterV2,
  PerspectiveFloorEchoV2,
  StationAnchorV2,
  WordByWordV2,
} from "../components/GlassPrimitivesV2";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * V2 STATIONS W0 - W3 (Frames 0 .. 714):
 * W0: 3D-tilted Frosted Glass Music/Lyric Card ("kaka sini / MAKIN / GIIILAAAA")
 * W1 (Frosted Sage): foto3 in 3D Orbiting Squircle Glass Tile ("aduh SAYANG / nga bikin PENASARAN")
 * W2 (Soft Apricot): Dual-Band Kinetic Marquee + foto5 + 3D Floor Echo ("TIAP MALAM / nga bikin KEPIKIRAN")
 * W3 (Deep Slate): Frosted Glass Circular Lens "OH MY GOD!" -> Z-Axis Zoom-Through 3.60x into DROP!
 */
export const V2VerseStations: React.FC<StationsProps> = ({ frame, cam }) => {
  // Expanding Frosted Periwinkle Iris Ring inside W3 Zoom-Through (f703..f713)
  const dropLens = interpolate(frame, [703, 713], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });

  return (
    <>
      {/* W0 (0, 0): 3D-Tilted Frosted Glass Music/Lyric Card */}
      <StationAnchorV2 station={STATION_V2_BY_ID.v2_w0_glass_ui} cam={cam}>
        <FrostedMusicCard3D frame={frame} />
      </StationAnchorV2>

      {/* W1 (-1280, -380): FROSTED SAGE — foto3 (New V2 Order!) "aduh SAYANG / nga bikin PENASARAN" */}
      {frame >= 200 && frame <= 410 && (
        <StationAnchorV2 station={STATION_V2_BY_ID.v2_w1_penasaran} cam={cam}>
          <div style={{ marginBottom: 18 }}>
            <WordByWordV2
              frame={frame}
              gap={16}
              words={[
                { text: "aduh", startFrame: 214, color: PALETTE_V2.forest, fontSize: 66, variant: "serif" },
                { text: "SAYANG", startFrame: 266, color: PALETTE_V2.slate, fontSize: 126, letterReveal: true },
              ]}
            />
          </div>

          <FrostedSquircleTile
            slot={PHOTOS_V2.foto3}
            frame={frame}
            startFrame={214}
            photoSize={460}
            tiltZ={-2.5}
            orbitYDeg={11}
            rimGlow="rgba(58, 102, 85, 0.34)"
          />

          <div
            style={{
              marginTop: 20,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <WordByWordV2
              frame={frame}
              gap={14}
              words={[
                { text: "nga", startFrame: 314, color: PALETTE_V2.slate, fontSize: 58, variant: "serif" },
                { text: "bikin", startFrame: 330, color: PALETTE_V2.forest, fontSize: 58, variant: "serif" },
              ]}
            />
            <LetterByLetterV2
              text="PENASARAN"
              frame={frame}
              startFrame={344}
              staggerFrames={2.0}
              fontSize={126}
              color={PALETTE_V2.slate}
            />
          </div>
        </StationAnchorV2>
      )}

      {/* W2 (-1280, 1020): SOFT APRICOT — Dual Marquee + foto5 + 3D Floor Echo "TIAP MALAM / nga bikin KEPIKIRAN" */}
      {frame >= 388 && frame <= 618 && (
        <StationAnchorV2 station={STATION_V2_BY_ID.v2_w2_kepikiran} cam={cam}>
          <div style={{ marginBottom: 16 }}>
            <DualFrostedMarquee
              text="TIAP MALAM NGA BIKIN KEPIKIRAN"
              frame={frame}
              accentBg={PALETTE_V2.terracotta}
              accentText={PALETTE_V2.oat}
              rotateDeg={-1.8}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <WordByWordV2
              frame={frame}
              gap={16}
              words={[
                { text: "TIAP", startFrame: 398, color: PALETTE_V2.slate, fontSize: 96 },
                { text: "MALAM", startFrame: 432, color: PALETTE_V2.terracotta, fontSize: 96, letterReveal: true },
              ]}
            />
          </div>

          <FrostedSquircleTile
            slot={PHOTOS_V2.foto5}
            frame={frame}
            startFrame={404}
            photoSize={415}
            tiltZ={2.5}
            orbitYDeg={10}
            rimGlow="rgba(212, 116, 72, 0.36)"
          />

          <div
            style={{
              marginTop: 14,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <WordByWordV2
              frame={frame}
              gap={14}
              words={[
                { text: "nga", startFrame: 472, color: PALETTE_V2.slate, fontSize: 54, variant: "serif" },
                { text: "bikin", startFrame: 488, color: PALETTE_V2.terracotta, fontSize: 54, variant: "serif" },
              ]}
            />
            <FrostedGlassPill
              text="KEPIKIRAN"
              frame={frame}
              startFrame={504}
              bg={PALETTE_V2.slate}
              textColor={PALETTE_V2.oat}
              fontSize={86}
              rotateDeg={-1.5}
            />
            <PerspectiveFloorEchoV2
              text="KEPIKIRAN"
              frame={frame}
              startFrame={510}
              fontSize={82}
              color={PALETTE_V2.terracotta}
              opacity={0.3}
            />
          </div>
        </StationAnchorV2>
      )}

      {/* W3 (120, 1380): DEEP SLATE PRE-DROP "OH MY GOD!" inside Frosted Glass Lens -> Zoom-Through 3.60x */}
      {frame >= 600 && frame <= 716 && (
        <StationAnchorV2 station={STATION_V2_BY_ID.v2_w3_omg_lens} cam={cam}>
          {/* Circular Frosted Glass Aperture Ring */}
          <div
            style={{
              width: 580,
              height: 580,
              borderRadius: "50%",
              background: "rgba(220, 227, 249, 0.10)",
              border: "3px solid rgba(220, 227, 249, 0.55)",
              boxShadow: "0 0 65px rgba(220, 227, 249, 0.25)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <WordByWordV2
              frame={frame}
              gap={20}
              words={[
                { text: "OH", startFrame: 610, color: PALETTE_V2.periwinkle, fontSize: 132, letterReveal: true },
                { text: "MY", startFrame: 636, color: PALETTE_V2.apricot, fontSize: 132, letterReveal: true },
              ]}
            />
            <LetterByLetterV2
              text="GOD!"
              frame={frame}
              startFrame={660}
              staggerFrames={2.4}
              fontSize={216}
              color={PALETTE_V2.oat}
            />
          </div>

          {/* Expanding Periwinkle Frosted Iris Portal right before DROP (f703..f713) */}
          {dropLens > 0.002 && frame < 715 && (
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
                backgroundColor: PALETTE_V2.periwinkle,
                border: `14px solid ${PALETTE_V2.cobaltSoft}`,
                transform: `scale(${interpolate(dropLens, [0, 1], [0.04, 2.95]).toFixed(3)})`,
                pointerEvents: "none",
              }}
            />
          )}
        </StationAnchorV2>
      )}
    </>
  );
};
