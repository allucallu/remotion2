import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import {
  BOUNCY_SPRING,
  EASINGS_V3,
  FONTS_V3,
  PALETTE_V3,
  PHOTOS_V3,
  STATION_V3_BY_ID,
} from "../presets/v3Config";
import { SampledCamera } from "../rig/WorldCamera";
import {
  DreamyBloomPill,
  DreamyPhotoFrame,
  LetterPopV3,
  PastelHeart,
  PastelRibbonMarquee,
  Sparkle4Star,
  StationAnchorV3,
  WordFlowV3,
} from "../components/DreamyPrimitivesV3";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

const W5_SWOOSH_PATH = "M 20 38 C 140 8, 260 66, 390 28 C 470 6, 535 34, 580 22";

/**
 * V3 CHORUS STATIONS W4 - W8 (Frames 714 .. 1520):
 * - W4 (2240, 2540): Sweet Dreamy Chorus Bloom — foto2 -> foto5 1:1 + Fredoka/Pacifico/Fraunces/Quicksand
 * - W5 (1140, 3180): Poetic Romantic Typographic Spotlight — Fraunces ("Nona") + Pacifico ("kaka") + Layered Bloom Fredoka ("sayang") + evolvePath ribbon
 * - W6 (60, 3820): Sweet Peach Confessional — foto3 1:1 + Quicksand/Fredoka/Fraunces/Pacifico ("KALAU NONA maju pasti / kaka cinta mati")
 * - W7 (1180, 4420): Dreamy Lavender Ribbon + foto4 1:1 + Fraunces/Pacifico/Fredoka ("Nona kaka sayang")
 * - W8 (2260, 4920): Sweet 3-Photo Dreamy Bouquet Finale — foto2, foto1, foto5 + all 4 soft fonts!
 */
export const V3ChorusStations: React.FC<StationsProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();

  // Silky bouncy swap inside W4 chorus: foto2 (f714..f802) -> foto5 (f802..f891)
  const isSecondChorusPhoto = frame >= 802;
  const w4PhotoSlot = isSecondChorusPhoto ? PHOTOS_V3.foto5 : PHOTOS_V3.foto2;
  const w4PhotoStart = isSecondChorusPhoto ? 802 : 714;

  // W5 pastel swoosh evolvePath synced with "sayang"
  const w5SwooshP = interpolate(frame, [940, 982], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS_V3.dreamyIn,
  });
  const w5Swoosh = evolvePath(w5SwooshP, W5_SWOOSH_PATH);

  // W5 giant blooming "sayang" spring
  const sayangPop = spring({
    frame: Math.max(0, frame - 938),
    fps,
    config: BOUNCY_SPRING,
  });

  // W8 3-Photo Bouquet spring fan-out
  const bouquetFan = spring({
    frame: Math.max(0, frame - 1340),
    fps,
    config: BOUNCY_SPRING,
  });

  return (
    <>
      {/* W4 (2240, 2540): SWEET DREAMY CHORUS BLOOM — foto2 -> foto5 1:1 */}
      {frame >= 712 && frame <= 905 && (
        <StationAnchorV3 station={STATION_V3_BY_ID.v3_w4_chorus_1} cam={cam}>
          <div
            style={{
              marginBottom: 16,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <WordFlowV3
              frame={frame}
              gap={16}
              words={[
                { text: "NONA", startFrame: 714, color: PALETTE_V3.roseSweet, fontSize: 82, role: "rounded", letterPop: true },
                { text: "jangan", startFrame: 726, color: PALETTE_V3.berryCocoa, fontSize: 56, role: "script" },
              ]}
            />
            <WordFlowV3
              frame={frame}
              gap={16}
              words={[
                { text: "tahan", startFrame: 746, color: PALETTE_V3.berryCocoa, fontSize: 78, role: "romantic" },
                { text: "hati", startFrame: 770, color: PALETTE_V3.peachHoney, fontSize: 82, role: "romantic", letterPop: true },
              ]}
            />
          </div>

          <DreamyPhotoFrame
            slot={w4PhotoSlot}
            frame={frame}
            startFrame={w4PhotoStart}
            photoSize={425}
            tiltZ={isSecondChorusPhoto ? 2.2 : -2.2}
            haloColor={
              isSecondChorusPhoto
                ? "rgba(255, 227, 204, 0.88)"
                : "rgba(255, 214, 231, 0.88)"
            }
            stickerAccent={
              isSecondChorusPhoto
                ? PALETTE_V3.peachSorbet
                : PALETTE_V3.cottonBlush
            }
          />

          <div
            style={{
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <WordFlowV3
              frame={frame}
              words={[
                { text: "NANTI", startFrame: 804, color: PALETTE_V3.dustyPlum, fontSize: 38, role: "airy" },
              ]}
            />
            <DreamyBloomPill
              text="stenga mati"
              frame={frame}
              startFrame={822}
              gradient={`linear-gradient(135deg, ${PALETTE_V3.roseSweet} 0%, ${PALETTE_V3.peachHoney} 100%)`}
              textColor={PALETTE_V3.milkWhite}
              fontSize={68}
              rotateDeg={1.4}
              role="rounded"
            />
          </div>
        </StationAnchorV3>
      )}

      {/* W5 (1140, 3180): ROMANTIC POETIC SPOTLIGHT — "Nona / kaka / sayang" + evolvePath ribbon */}
      {frame >= 878 && frame <= 1028 && (
        <StationAnchorV3 station={STATION_V3_BY_ID.v3_w5_sayang} cam={cam}>
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <Sparkle4Star
              frame={frame}
              startFrame={898}
              size={50}
              color={PALETTE_V3.butterCream}
              style={{ position: "absolute", left: -46, top: -18 }}
            />
            <PastelHeart
              frame={frame}
              startFrame={912}
              size={44}
              color={PALETTE_V3.cottonBlush}
              rotateDeg={16}
              style={{ position: "absolute", right: -38, top: 40 }}
            />

            <LetterPopV3
              text="Nona"
              frame={frame}
              startFrame={894}
              staggerFrames={2.4}
              fontSize={122}
              color={PALETTE_V3.berryCocoa}
              role="romantic"
            />

            <WordFlowV3
              frame={frame}
              words={[
                {
                  text: "kaka",
                  startFrame: 916,
                  color: PALETTE_V3.berryCocoa,
                  fontSize: 60,
                  role: "script",
                  softPillBg: `linear-gradient(135deg, ${PALETTE_V3.butterCream} 0%, ${PALETTE_V3.cottonBlush} 100%)`,
                },
              ]}
            />

            {/* Colossal Dreamy Layered Bloom "sayang" in Plump Fredoka */}
            {frame >= 936 && (
              <div
                style={{
                  position: "relative",
                  transform: `scale(${interpolate(sayangPop, [0, 1], [0.55, 1]).toFixed(4)})`,
                  opacity: interpolate(frame - 936, [0, 6], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: 8,
                    top: 10,
                    fontFamily: FONTS_V3.rounded,
                    fontWeight: 700,
                    fontSize: 164,
                    lineHeight: 0.96,
                    color: PALETTE_V3.cottonBlush,
                    whiteSpace: "nowrap",
                  }}
                >
                  sayang
                </span>
                <span
                  style={{
                    position: "relative",
                    display: "inline-block",
                    fontFamily: FONTS_V3.rounded,
                    fontWeight: 700,
                    fontSize: 164,
                    lineHeight: 0.96,
                    color: PALETTE_V3.roseSweet,
                    WebkitTextStroke: `4px ${PALETTE_V3.milkWhite}`,
                    textShadow: "0 14px 36px rgba(226, 109, 154, 0.34)",
                    whiteSpace: "nowrap",
                  }}
                >
                  sayang
                </span>
              </div>
            )}

            {/* Smooth Pastel Bezier Swoosh Underline via evolvePath */}
            <svg width={600} height={74} viewBox="0 0 600 74" aria-hidden="true">
              <path
                d={W5_SWOOSH_PATH}
                fill="none"
                stroke={PALETTE_V3.lavenderSweet}
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={w5Swoosh.strokeDasharray}
                strokeDashoffset={w5Swoosh.strokeDashoffset}
                opacity={0.78}
              />
            </svg>
          </div>
        </StationAnchorV3>
      )}

      {/* W6 (60, 3820): SWEET PEACH CONFESSIONAL — foto3 1:1 + "KALAU NONA maju pasti / kaka cinta mati" */}
      {frame >= 1000 && frame <= 1222 && (
        <StationAnchorV3 station={STATION_V3_BY_ID.v3_w6_cinta_mati} cam={cam}>
          <div
            style={{
              marginBottom: 16,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <WordFlowV3
              frame={frame}
              gap={16}
              words={[
                { text: "KALAU", startFrame: 1016, color: PALETTE_V3.peachHoney, fontSize: 38, role: "airy" },
                { text: "NONA", startFrame: 1042, color: PALETTE_V3.berryCocoa, fontSize: 80, role: "rounded", letterPop: true },
              ]}
            />
            <WordFlowV3
              frame={frame}
              gap={16}
              words={[
                { text: "maju", startFrame: 1066, color: PALETTE_V3.berryCocoa, fontSize: 78, role: "romantic" },
                { text: "pasti", startFrame: 1086, color: PALETTE_V3.roseSweet, fontSize: 82, role: "romantic", letterPop: true },
              ]}
            />
          </div>

          <DreamyPhotoFrame
            slot={PHOTOS_V3.foto3}
            frame={frame}
            startFrame={1018}
            photoSize={415}
            tiltZ={2.2}
            haloColor="rgba(255, 227, 204, 0.88)"
            stickerAccent={PALETTE_V3.cottonBlush}
          />

          <div
            style={{
              marginTop: 16,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <WordFlowV3
              frame={frame}
              words={[
                { text: "kaka", startFrame: 1120, color: PALETTE_V3.peachHoney, fontSize: 54, role: "script" },
              ]}
            />
            <DreamyBloomPill
              text="cinta mati"
              frame={frame}
              startFrame={1144}
              gradient={`linear-gradient(135deg, ${PALETTE_V3.peachHoney} 0%, ${PALETTE_V3.roseSweet} 100%)`}
              textColor={PALETTE_V3.milkWhite}
              fontSize={70}
              rotateDeg={-1.4}
              role="rounded"
            />
          </div>
        </StationAnchorV3>
      )}

      {/* W7 (1180, 4420): DREAMY LAVENDER RIBBON + foto4 1:1 — "Nona kaka sayang" */}
      {frame >= 1194 && frame <= 1348 && (
        <StationAnchorV3 station={STATION_V3_BY_ID.v3_w7_ribbon} cam={cam}>
          <div style={{ marginBottom: 18 }}>
            <PastelRibbonMarquee
              text="NONA KAKA SAYANG"
              frame={frame}
              rotateDeg={1.6}
            />
          </div>

          <DreamyPhotoFrame
            slot={PHOTOS_V3.foto4}
            frame={frame}
            startFrame={1210}
            photoSize={435}
            tiltZ={-2}
            haloColor="rgba(234, 224, 255, 0.90)"
            stickerAccent={PALETTE_V3.babyLavender}
          />

          <div style={{ marginTop: 22 }}>
            <WordFlowV3
              frame={frame}
              gap={16}
              words={[
                { text: "Nona", startFrame: 1214, color: PALETTE_V3.berryCocoa, fontSize: 78, role: "romantic" },
                { text: "kaka", startFrame: 1234, color: PALETTE_V3.lavenderSweet, fontSize: 58, role: "script" },
                { text: "sayang", startFrame: 1264, color: PALETTE_V3.roseSweet, fontSize: 80, role: "rounded", letterPop: true },
              ]}
            />
          </div>
        </StationAnchorV3>
      )}

      {/* W8 (2260, 4920): SWEET 3-PHOTO DREAMY BOUQUET FINALE (foto2, foto1, foto5) */}
      {frame >= 1318 && (
        <StationAnchorV3 station={STATION_V3_BY_ID.v3_w8_bouquet} cam={cam}>
          <div
            style={{
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
            }}
          >
            <WordFlowV3
              frame={frame}
              gap={14}
              words={[
                { text: "NONA", startFrame: 1334, color: PALETTE_V3.roseSweet, fontSize: 44, role: "airy" },
                { text: "jangan", startFrame: 1358, color: PALETTE_V3.berryCocoa, fontSize: 56, role: "script" },
              ]}
            />
            <WordFlowV3
              frame={frame}
              gap={14}
              words={[
                { text: "tahan", startFrame: 1384, color: PALETTE_V3.berryCocoa, fontSize: 78, role: "romantic" },
                { text: "hati", startFrame: 1406, color: PALETTE_V3.peachHoney, fontSize: 80, role: "romantic", letterPop: true },
              ]}
            />
          </div>

          {/* 3-Photo Sweet Dreamy Bouquet (Left: foto2, Center Hero: foto1, Right: foto5) */}
          <div
            style={{
              position: "relative",
              width: 750,
              height: 440,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                transform: `translate3d(${interpolate(bouquetFan, [0, 1], [0, -205]).toFixed(1)}px, 24px, 0px) rotate(${interpolate(bouquetFan, [0, 1], [0, -10]).toFixed(1)}deg)`,
              }}
            >
              <DreamyPhotoFrame
                slot={PHOTOS_V3.foto2}
                frame={frame}
                startFrame={1338}
                photoSize={260}
                tiltZ={-2}
                haloColor="rgba(234, 224, 255, 0.78)"
                showStickers={false}
              />
            </div>

            <div
              style={{
                position: "absolute",
                transform: `translate3d(${interpolate(bouquetFan, [0, 1], [0, 205]).toFixed(1)}px, 22px, 0px) rotate(${interpolate(bouquetFan, [0, 1], [0, 10]).toFixed(1)}deg)`,
              }}
            >
              <DreamyPhotoFrame
                slot={PHOTOS_V3.foto5}
                frame={frame}
                startFrame={1344}
                photoSize={260}
                tiltZ={2}
                haloColor="rgba(255, 227, 204, 0.78)"
                showStickers={false}
              />
            </div>

            <div style={{ position: "relative", zIndex: 3 }}>
              <DreamyPhotoFrame
                slot={PHOTOS_V3.foto1}
                frame={frame}
                startFrame={1332}
                photoSize={348}
                tiltZ={-1}
                haloColor="rgba(255, 214, 231, 0.90)"
                stickerAccent={PALETTE_V3.cottonBlush}
              />
            </div>
          </div>

          <div
            style={{
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <WordFlowV3
              frame={frame}
              words={[
                { text: "nanti", startFrame: 1440, color: PALETTE_V3.roseSweet, fontSize: 54, role: "script" },
              ]}
            />
            <DreamyBloomPill
              text="stenga mati"
              frame={frame}
              startFrame={1456}
              gradient={`linear-gradient(135deg, ${PALETTE_V3.roseSweet} 0%, ${PALETTE_V3.lavenderSweet} 100%)`}
              textColor={PALETTE_V3.milkWhite}
              fontSize={68}
              rotateDeg={-1.2}
              role="rounded"
            />
          </div>
        </StationAnchorV3>
      )}
    </>
  );
};
