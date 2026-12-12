import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import {
  EASINGS,
  PALETTE_V2,
  PHOTOS_V2,
  STATION_V2_BY_ID,
} from "../presets/v2Config";
import { SampledCamera } from "../rig/WorldCamera";
import { getVelocityPunchScale } from "../rig/beatHelpers";
import {
  ClippedPhotoText,
  DualFrostedMarquee,
  FrostedGlassPill,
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

const VELOCITY_CUTS = [714, 764, 814, 850];

/**
 * V2 STATIONS W4 - W8 (Frames 714 .. 1520):
 * W4 (Periwinkle Mist — DROP VELOCITY 1:1 SHOWCASE): Rapid beat cuts foto1->foto4->foto2->foto3 with 1.0->1.18 recoil!
 * W5 (Frosted Sage — TRACK MATTE CLIPPED-PHOTO TEXT): Colossal photo-filled "SAYANG" + "NONA / kaka"
 * W6 (Soft Apricot — 3D ORBIT-FLIP SHOWCASE): foto4 flips 3D to foto1 on snare f1084 + 3D Floor Echo "CINTA MATI"
 * W7 (Periwinkle Mist): Dual-Band Kinetic Marquee + foto2 Squircle Glass Tile "NONA kaka SAYANG"
 * W8 (Warm Oat Cream): 3-Tile Frosted Glass Orbit Finale + 3D Floor Echo "NONA jangan TAHAN HATI / nanti STENGA MATI"
 */
export const V2DropStations: React.FC<StationsProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();

  // Rapid Velocity Photo Selector on Drop Beats (W4: f714..f891)
  const activeVelocityPhoto =
    frame < 764
      ? PHOTOS_V2.foto1
      : frame < 814
      ? PHOTOS_V2.foto4
      : frame < 850
      ? PHOTOS_V2.foto2
      : PHOTOS_V2.foto3;

  const velocityPunch = getVelocityPunchScale(frame, VELOCITY_CUTS);

  // 3D Orbit-Flip card spin on W6 right on strong snare f1084 (foto4 -> foto1!)
  const flipProgress = interpolate(frame, [1078, 1094], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });
  const showBackW6 = flipProgress >= 0.5;
  const w6RotY = showBackW6
    ? interpolate(flipProgress, [0.5, 1], [-90, 0])
    : interpolate(flipProgress, [0, 0.5], [0, 90]);
  const w6Photo = showBackW6 ? PHOTOS_V2.foto1 : PHOTOS_V2.foto4;
  const w6Punch = getVelocityPunchScale(frame, [1044, 1086]);

  // Smooth 3-tile fan-out for W8 Finale
  const finaleFan = spring({
    frame: Math.max(0, frame - 1340),
    fps,
    config: { mass: 0.82, stiffness: 200, damping: 16 },
  });

  return (
    <>
      {/* W4 (-1380, 2340): PERIWINKLE MIST — HIGH-VELOCITY 1:1 PHOTO DROP SHOWCASE (1.0 -> 1.18 recoil!) */}
      {frame >= 714 && frame <= 905 && (
        <StationAnchorV2 station={STATION_V2_BY_ID.v2_w4_drop_vel} cam={cam}>
          <div
            style={{
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <WordByWordV2
              frame={frame}
              gap={16}
              words={[
                { text: "NONA", startFrame: 714, color: PALETTE_V2.cobaltSoft, fontSize: 108, letterReveal: true },
                { text: "jangan", startFrame: 724, color: PALETTE_V2.slate, fontSize: 64, variant: "serif" },
              ]}
            />
            <WordByWordV2
              frame={frame}
              gap={16}
              words={[
                { text: "TAHAN", startFrame: 746, color: PALETTE_V2.slate, fontSize: 108 },
                { text: "HATI", startFrame: 770, color: PALETTE_V2.cobaltSoft, fontSize: 108, letterReveal: true },
              ]}
            />
          </div>

          {/* Velocity 1:1 Squircle Tile with Beat-Punch Recoil (1.0 -> 1.18) + MotionTile 3x3 */}
          <FrostedSquircleTile
            slot={activeVelocityPhoto}
            frame={frame}
            startFrame={714}
            photoSize={450}
            tiltZ={frame < 764 ? -2.5 : frame < 814 ? 2.5 : frame < 850 ? -2 : 2}
            orbitYDeg={9}
            rimGlow="rgba(76, 102, 214, 0.42)"
            extraScale={velocityPunch}
          />

          <div
            style={{
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <WordByWordV2
              frame={frame}
              words={[
                { text: "nanti", startFrame: 804, color: PALETTE_V2.slate, fontSize: 60, variant: "serif" },
              ]}
            />
            <FrostedGlassPill
              text="STENGA MATI"
              frame={frame}
              startFrame={822}
              bg={PALETTE_V2.cobaltSoft}
              textColor={PALETTE_V2.oat}
              fontSize={92}
              rotateDeg={1.5}
            />
          </div>
        </StationAnchorV2>
      )}

      {/* W5 (-2780, 1720): FROSTED SAGE — TRACK MATTE / CLIPPED-PHOTO TEXT "NONA / kaka / SAYANG" */}
      {frame >= 884 && frame <= 1025 && (
        <StationAnchorV2 station={STATION_V2_BY_ID.v2_w5_trackmatte} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <LetterByLetterV2
              text="NONA"
              frame={frame}
              startFrame={894}
              staggerFrames={2.2}
              fontSize={164}
              color={PALETTE_V2.slate}
            />

            <WordByWordV2
              frame={frame}
              words={[
                {
                  text: "kaka",
                  startFrame: 916,
                  color: PALETTE_V2.oat,
                  fontSize: 70,
                  variant: "serif",
                  glassBg: PALETTE_V2.forest,
                },
              ]}
            />

            {/* SIGNATURE TRACK MATTE: Colossal Bebas Neue "SAYANG" filled with foto2! */}
            <ClippedPhotoText
              text="SAYANG"
              photo={PHOTOS_V2.foto2}
              frame={frame}
              startFrame={944}
              fontSize={236}
              strokeColor={PALETTE_V2.slate}
            />
          </div>
        </StationAnchorV2>
      )}

      {/* W6 (-2780, 3120): SOFT APRICOT — 3D ORBIT-FLIP (foto4 -> foto1) + 3D Floor Echo "CINTA MATI" */}
      {frame >= 1006 && frame <= 1218 && (
        <StationAnchorV2 station={STATION_V2_BY_ID.v2_w6_cinta_mati} cam={cam}>
          <div
            style={{
              marginBottom: 16,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <WordByWordV2
              frame={frame}
              gap={16}
              words={[
                { text: "kalau", startFrame: 1014, color: PALETTE_V2.terracotta, fontSize: 58, variant: "serif" },
                { text: "NONA", startFrame: 1044, color: PALETTE_V2.slate, fontSize: 104, letterReveal: true },
              ]}
            />
            <WordByWordV2
              frame={frame}
              gap={16}
              words={[
                { text: "MAJU", startFrame: 1066, color: PALETTE_V2.slate, fontSize: 104 },
                { text: "PASTI", startFrame: 1086, color: PALETTE_V2.terracotta, fontSize: 104, letterReveal: true },
              ]}
            />
          </div>

          {/* 3D Orbit-Flip Frosted Glass Tile spinning foto4 -> foto1 at snare f1084! */}
          <FrostedSquircleTile
            slot={w6Photo}
            frame={frame}
            startFrame={1016}
            photoSize={408}
            tiltZ={2.5}
            orbitYDeg={6}
            rimGlow="rgba(212, 116, 72, 0.38)"
            extraScale={w6Punch}
            extraRotY={w6RotY}
          />

          <div
            style={{
              marginTop: 14,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <WordByWordV2
              frame={frame}
              words={[
                { text: "kaka", startFrame: 1120, color: PALETTE_V2.terracotta, fontSize: 56, variant: "serif" },
              ]}
            />
            <FrostedGlassPill
              text="CINTA MATI"
              frame={frame}
              startFrame={1146}
              bg={PALETTE_V2.slate}
              textColor={PALETTE_V2.oat}
              fontSize={92}
              rotateDeg={-1.5}
            />
            <PerspectiveFloorEchoV2
              text="CINTA MATI"
              frame={frame}
              startFrame={1152}
              fontSize={88}
              color={PALETTE_V2.terracotta}
              opacity={0.3}
            />
          </div>
        </StationAnchorV2>
      )}

      {/* W7 (-1360, 3580): PERIWINKLE MIST — Dual-Band Kinetic Marquee + foto2 Squircle Glass Tile */}
      {frame >= 1198 && frame <= 1344 && (
        <StationAnchorV2 station={STATION_V2_BY_ID.v2_w7_marquee} cam={cam}>
          <div style={{ marginBottom: 18 }}>
            <DualFrostedMarquee
              text="NONA KAKA SAYANG"
              frame={frame}
              accentBg={PALETTE_V2.cobaltSoft}
              accentText={PALETTE_V2.oat}
              rotateDeg={1.8}
            />
          </div>

          <FrostedSquircleTile
            slot={PHOTOS_V2.foto2}
            frame={frame}
            startFrame={1210}
            photoSize={450}
            tiltZ={-2}
            orbitYDeg={10}
            rimGlow="rgba(76, 102, 214, 0.38)"
          />

          <div style={{ marginTop: 20 }}>
            <WordByWordV2
              frame={frame}
              gap={16}
              words={[
                { text: "NONA", startFrame: 1214, color: PALETTE_V2.slate, fontSize: 102 },
                { text: "kaka", startFrame: 1232, color: PALETTE_V2.cobaltSoft, fontSize: 66, variant: "serif" },
                { text: "SAYANG", startFrame: 1266, color: PALETTE_V2.cobaltSoft, fontSize: 104, letterReveal: true },
              ]}
            />
          </div>
        </StationAnchorV2>
      )}

      {/* W8 (40, 4480): WARM OAT CREAM — 3-TILE FROSTED GLASS ORBIT FINALE + 3D Floor Echo */}
      {frame >= 1322 && (
        <StationAnchorV2 station={STATION_V2_BY_ID.v2_w8_finale} cam={cam}>
          <div style={{ marginBottom: 18 }}>
            <WordByWordV2
              frame={frame}
              gap={14}
              words={[
                { text: "NONA", startFrame: 1334, color: PALETTE_V2.forest, fontSize: 82, letterReveal: true },
                { text: "jangan", startFrame: 1362, color: PALETTE_V2.slate, fontSize: 56, variant: "serif" },
                { text: "TAHAN HATI", startFrame: 1386, color: PALETTE_V2.slate, fontSize: 82 },
              ]}
            />
          </div>

          {/* 3-Tile Frosted Squircle Glass Orbit Trio (Left: foto5, Center Hero: foto1, Right: foto4) */}
          <div
            style={{
              position: "relative",
              width: 740,
              height: 440,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                transform: `translate3d(${interpolate(finaleFan, [0, 1], [0, -210]).toFixed(1)}px, 24px, 0px) rotate(${interpolate(finaleFan, [0, 1], [0, -11]).toFixed(1)}deg)`,
              }}
            >
              <FrostedSquircleTile
                slot={PHOTOS_V2.foto5}
                frame={frame}
                startFrame={1338}
                photoSize={265}
                tiltZ={-2}
                orbitYDeg={6}
                rimGlow="rgba(212, 116, 72, 0.30)"
              />
            </div>

            <div
              style={{
                position: "absolute",
                transform: `translate3d(${interpolate(finaleFan, [0, 1], [0, 210]).toFixed(1)}px, 22px, 0px) rotate(${interpolate(finaleFan, [0, 1], [0, 11]).toFixed(1)}deg)`,
              }}
            >
              <FrostedSquircleTile
                slot={PHOTOS_V2.foto4}
                frame={frame}
                startFrame={1344}
                photoSize={265}
                tiltZ={2}
                orbitYDeg={-6}
                rimGlow="rgba(76, 102, 214, 0.30)"
              />
            </div>

            <div style={{ position: "relative", zIndex: 3 }}>
              <FrostedSquircleTile
                slot={PHOTOS_V2.foto1}
                frame={frame}
                startFrame={1332}
                photoSize={350}
                tiltZ={-1}
                orbitYDeg={7}
                rimGlow="rgba(58, 102, 85, 0.38)"
              />
            </div>
          </div>

          <div
            style={{
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <WordByWordV2
              frame={frame}
              words={[
                { text: "nanti", startFrame: 1442, color: PALETTE_V2.forest, fontSize: 56, variant: "serif" },
              ]}
            />
            <FrostedGlassPill
              text="STENGA MATI"
              frame={frame}
              startFrame={1456}
              bg={PALETTE_V2.slate}
              textColor={PALETTE_V2.oat}
              fontSize={92}
              rotateDeg={-1}
            />
            <PerspectiveFloorEchoV2
              text="STENGA MATI"
              frame={frame}
              startFrame={1462}
              fontSize={86}
              color={PALETTE_V2.forest}
              opacity={0.28}
            />
          </div>
        </StationAnchorV2>
      )}
    </>
  );
};
