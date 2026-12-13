import React from "react";
import { interpolate } from "remotion";
import {
  EASINGS,
  PALETTE,
  PHOTOS,
  STATION_BY_ID,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";
import {
  ActiveWordPopLine,
  BeatSnapGridWords,
  FlipIn3DWords,
  MaskedSlamWords,
} from "../components/WordKineticMechanics";
import {
  NeoPopStar4,
  StationAnchor,
  StickerPhotoCard,
} from "../components/NeoPopCards";

interface ActProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * BABAK 1 (00:00 - 18:50, Frames 0 .. 1110) — Playful Sky & Mint Verse:
 * - S0 (f0..f342): Mechanic 1 (Masked Baseline Slam-Up) "Yang ditunggu / kini telah DATANG!"
 * - S1 (f342..f570): Mechanic 2 (Beat-Snap Stagger Grid) + foto1 3D rotateY Card-Spin "Yang menunggu / lagi SENYUM-SENYUM"
 * - S2 (f570..f852): Mechanic 3 (3D Flip-In per Word) + foto3 3D rotateY Card-Spin "Sebenarnya hati / tak sabar BERJUMPA"
 * - S3 (f852..f1110): Mechanic 4 (Active-Word Pop & Recede) + foto5 3D rotateY Card-Spin -> Zoom-Through 3.15x into ACT 2!
 */
export const Act1Stations: React.FC<ActProps> = ({ frame, cam }) => {
  const kick = getKickPulse(frame);

  // Rhythmic Neo-Pop equalizer bars alive from frame 0 during intro beats (f0..f342)
  const introBars = [0.55, 0.9, 0.65, 1.0, 0.72, 0.88, 0.58].map((b, i) => {
    const wave = Math.abs(Math.sin(frame * 0.17 + i * 0.8));
    return Math.min(1, b * 0.35 + wave * 0.35 + kick.energy * 0.42);
  });

  // Expanding Periwinkle Sky Portal during Z-Axis Zoom-Through (f1092..f1109)
  const portalP = interpolate(frame, [1092, 1109], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });

  return (
    <>
      {/* S0 (0, 0): Cloud Milk White — MECHANIC 1: Masked Baseline Slam-Up */}
      {frame <= 360 && (
        <StationAnchor station={STATION_BY_ID.s0_ditunggu} cam={cam}>
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 20,
            }}
          >
            {/* Playful Neo-Pop Beat Bars active immediately at f0..f78 (zero dead frames!) */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 12,
                height: 54,
                padding: "8px 24px",
                borderRadius: 999,
                backgroundColor: PALETTE.pureWhite,
                border: `3px solid ${PALETTE.indigoSlate}`,
                boxShadow: `5px 5px 0px ${PALETTE.indigoSlate}`,
              }}
            >
              {introBars.map((h, idx) => (
                <div
                  key={idx}
                  style={{
                    width: 14,
                    height: Math.max(10, Math.round(h * 34)),
                    borderRadius: 99,
                    backgroundColor:
                      idx % 3 === 0
                        ? PALETTE.skyCobalt
                        : idx % 3 === 1
                        ? PALETTE.coralRose
                        : PALETTE.mintDeep,
                  }}
                />
              ))}
            </div>

            <NeoPopStar4
              frame={frame}
              startFrame={18}
              size={54}
              fill={PALETTE.buttercream}
              style={{ position: "absolute", left: -64, top: 24 }}
            />
            <NeoPopStar4
              frame={frame}
              startFrame={36}
              size={44}
              fill={PALETTE.coralRose}
              style={{ position: "absolute", right: -58, top: 8 }}
            />

            {/* Word-by-Word Masked Baseline Slam-Up */}
            <MaskedSlamWords
              frame={frame}
              gap={18}
              words={[
                { text: "Yang", startFrame: 76, fontSize: 74, color: PALETTE.coralDeep, variant: "script" },
                { text: "DITUNGGU", startFrame: 103, fontSize: 94, color: PALETTE.indigoSlate, variant: "display" },
              ]}
            />

            <MaskedSlamWords
              frame={frame}
              gap={18}
              words={[
                { text: "KINI", startFrame: 198, fontSize: 82, color: PALETTE.skyCobalt, variant: "display" },
                { text: "telah", startFrame: 230, fontSize: 74, color: PALETTE.indigoSlate, variant: "script" },
              ]}
            />

            <MaskedSlamWords
              frame={frame}
              words={[
                {
                  text: "DATANG!",
                  startFrame: 272,
                  fontSize: 76,
                  variant: "punch",
                  badgeBg: PALETTE.buttercream,
                  badgeTextColor: PALETTE.indigoSlate,
                },
              ]}
            />
          </div>
        </StationAnchor>
      )}

      {/* S1 (1320, -360): Soft Mint-Ice — MECHANIC 2: Beat-Snap Stagger Grid + foto1 3D Card-Spin */}
      {frame >= 328 && frame <= 586 && (
        <StationAnchor station={STATION_BY_ID.s1_senyum} cam={cam}>
          <div style={{ marginBottom: 16 }}>
            <BeatSnapGridWords
              frame={frame}
              width={700}
              words={[
                { text: "Yang", startFrame: 372, fontSize: 64, color: PALETTE.mintDeep, variant: "script", tiltDeg: -6 },
                {
                  text: "MENUNGGU",
                  startFrame: 384,
                  fontSize: 72,
                  variant: "display",
                  badgeBg: PALETTE.buttercream,
                  badgeTextColor: PALETTE.indigoSlate,
                  tiltDeg: 5,
                },
              ]}
            />
          </div>

          {/* 1:1 Double-Border Sticker Card entering via 3D rotateY Card-Spin */}
          <StickerPhotoCard
            slot={PHOTOS.foto1}
            frame={frame}
            startFrame={348}
            photoSize={400}
            tiltZ={-2.5}
            outerBorderColor={PALETTE.periwinkleSky}
            starColor={PALETTE.buttercream}
            spin3D
          />

          <div style={{ marginTop: 22 }}>
            <BeatSnapGridWords
              frame={frame}
              width={680}
              words={[
                { text: "lagi", startFrame: 456, fontSize: 58, color: PALETTE.indigoSlate, variant: "script", tiltDeg: -5 },
                {
                  text: "SENYUM-SENYUM",
                  startFrame: 482,
                  fontSize: 40,
                  variant: "punch",
                  badgeBg: PALETTE.coralRose,
                  badgeTextColor: PALETTE.indigoSlate,
                  tiltDeg: 3,
                },
              ]}
            />
          </div>
        </StationAnchor>
      )}

      {/* S2 (1320, 1080): Cloud Milk White — MECHANIC 3: 3D Flip-In per Word + foto3 3D Card-Spin */}
      {frame >= 556 && frame <= 868 && (
        <StationAnchor station={STATION_BY_ID.s2_berjumpa} cam={cam}>
          <div style={{ marginBottom: 18 }}>
            <FlipIn3DWords
              frame={frame}
              gap={16}
              words={[
                { text: "SEBENARNYA", startFrame: 579, fontSize: 70, color: PALETTE.indigoSlate, variant: "display" },
                { text: "hati", startFrame: 674, fontSize: 72, color: PALETTE.coralDeep, variant: "script" },
              ]}
            />
          </div>

          <StickerPhotoCard
            slot={PHOTOS.foto3}
            frame={frame}
            startFrame={576}
            photoSize={410}
            tiltZ={2.5}
            outerBorderColor={PALETTE.mintIce}
            starColor={PALETTE.periwinkleSky}
            spin3D
          />

          <div
            style={{
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <FlipIn3DWords
              frame={frame}
              gap={16}
              words={[
                { text: "TAK", startFrame: 736, fontSize: 52, color: PALETTE.skyCobalt, variant: "mono" },
                {
                  text: "SABAR",
                  startFrame: 749,
                  fontSize: 68,
                  variant: "display",
                  badgeBg: PALETTE.buttercream,
                  badgeTextColor: PALETTE.indigoSlate,
                },
              ]}
            />
            <FlipIn3DWords
              frame={frame}
              words={[
                {
                  text: "BERJUMPA",
                  startFrame: 774,
                  fontSize: 58,
                  variant: "punch",
                  badgeBg: PALETTE.periwinkleSky,
                  badgeTextColor: PALETTE.indigoSlate,
                },
              ]}
            />
          </div>
        </StationAnchor>
      )}

      {/* S3 (-140, 1520): Soft Mint-Ice — MECHANIC 4: Active-Word Pop & Recede + foto5 -> Z-Zoom-Through 3.15x! */}
      {frame >= 838 && frame <= 1114 && (
        <StationAnchor station={STATION_BY_ID.s3_tertunda} cam={cam}>
          <div style={{ marginBottom: 16 }}>
            <ActiveWordPopLine
              frame={frame}
              activeColor={PALETTE.skyCobalt}
              activeGlow={PALETTE.buttercream}
              gap={18}
              words={[
                { text: "Namun", startFrame: 855, endFrame: 910, fontSize: 62, variant: "script" },
                { text: "ADA", startFrame: 910, endFrame: 929, fontSize: 68, variant: "display" },
                { text: "SESUATU", startFrame: 929, endFrame: 1002, fontSize: 74, variant: "display", color: PALETTE.coralDeep },
              ]}
            />
          </div>

          <StickerPhotoCard
            slot={PHOTOS.foto5}
            frame={frame}
            startFrame={858}
            photoSize={405}
            tiltZ={-2}
            outerBorderColor={PALETTE.buttercream}
            starColor={PALETTE.coralRose}
            spin3D
          />

          <div
            style={{
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ActiveWordPopLine
              frame={frame}
              activeColor={PALETTE.coralDeep}
              activeGlow={PALETTE.periwinkleSky}
              gap={18}
              words={[
                { text: "yang", startFrame: 1002, endFrame: 1023, fontSize: 58, variant: "script" },
                { text: "BUAT", startFrame: 1023, endFrame: 1041, fontSize: 66, variant: "display" },
              ]}
            />
            <ActiveWordPopLine
              frame={frame}
              activeColor={PALETTE.indigoSlate}
              activeGlow={PALETTE.coralRose}
              words={[
                { text: "TERTUNDA", startFrame: 1041, endFrame: 1115, fontSize: 56, variant: "punch", color: PALETTE.indigoSlate },
              ]}
            />
          </div>

          {/* Expanding Periwinkle Sky Portal right on Z-Axis Zoom-Through (f1092..f1109) */}
          {portalP > 0.002 && frame < 1112 && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 240,
                height: 240,
                marginLeft: -120,
                marginTop: -120,
                borderRadius: "50%",
                backgroundColor: PALETTE.periwinkleSky,
                border: `14px solid ${PALETTE.indigoSlate}`,
                boxShadow: `0 0 60px ${PALETTE.coralRose}`,
                transform: `scale(${interpolate(portalP, [0, 1], [0.05, 3.1]).toFixed(3)})`,
                pointerEvents: "none",
              }}
            />
          )}
        </StationAnchor>
      )}
    </>
  );
};
