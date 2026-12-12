import React from "react";
import { interpolate } from "remotion";
import {
  EASINGS_V3,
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
  SustainedGilaCloud,
  WordFlowV3,
} from "../components/DreamyPrimitivesV3";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * V3 VERSE STATIONS W0 - W3 (Frames 0 .. 714):
 * - W0 (0, 0): Pacifico ("kaka sini") + Fredoka ("MAKIN") + undulating Fredoka cloud ("giiilaaaa")
 * - W1 (1080, 440): Pacifico + Fraunces Italic ("aduh sayang") + foto1 1:1 + Quicksand + Fredoka ("NGA BIKIN penasaran")
 * - W2 (2120, 920): Airy Quicksand Marquee + Fraunces Italic ("Tiap Malam") + foto4 1:1 + Pacifico + Fredoka pill ("nga bikin kepikiran")
 * - W3 (1120, 1760): Warm Vanilla Dream Cloud Halo + Fraunces Italic ("Oh my") + Pacifico ("god!") -> Soft Zoom-Through 2.45x!
 */
export const V3VerseStations: React.FC<StationsProps> = ({ frame, cam }) => {
  // Expanding Cotton-Blush Petal Bloom right before chorus (f698..f714)
  const petalBloom = interpolate(frame, [698, 714], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS_V3.silky,
  });

  return (
    <>
      {/* W0 (0, 0): Strawberry Milk Intro — "kaka sini / MAKIN / giiilaaaa" */}
      {frame <= 228 && (
        <StationAnchorV3 station={STATION_V3_BY_ID.v3_w0_gila} cam={cam}>
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <Sparkle4Star
              frame={frame}
              startFrame={4}
              size={46}
              color={PALETTE_V3.butterCream}
              style={{ position: "absolute", left: -62, top: -38 }}
            />
            <PastelHeart
              frame={frame}
              startFrame={18}
              size={40}
              color={PALETTE_V3.cottonBlush}
              rotateDeg={16}
              style={{ position: "absolute", right: -54, top: -22 }}
            />

            <WordFlowV3
              frame={frame}
              gap={20}
              words={[
                { text: "kaka", startFrame: 6, color: PALETTE_V3.roseSweet, fontSize: 64, role: "script" },
                { text: "sini", startFrame: 26, color: PALETTE_V3.berryCocoa, fontSize: 64, role: "romantic" },
              ]}
            />

            <LetterPopV3
              text="MAKIN"
              frame={frame}
              startFrame={56}
              staggerFrames={2.4}
              fontSize={122}
              color={PALETTE_V3.berryCocoa}
              role="rounded"
            />

            <SustainedGilaCloud frame={frame} startFrame={92} />
          </div>
        </StationAnchorV3>
      )}

      {/* W1 (1080, 440): Peach Sorbet — "aduh sayang" + foto1 1:1 + "NGA BIKIN penasaran" */}
      {frame >= 194 && frame <= 416 && (
        <StationAnchorV3 station={STATION_V3_BY_ID.v3_w1_penasaran} cam={cam}>
          <div style={{ marginBottom: 20 }}>
            <WordFlowV3
              frame={frame}
              gap={18}
              words={[
                { text: "aduh", startFrame: 214, color: PALETTE_V3.peachHoney, fontSize: 60, role: "script" },
                { text: "sayang", startFrame: 262, color: PALETTE_V3.berryCocoa, fontSize: 94, role: "romantic", letterPop: true },
              ]}
            />
          </div>

          <DreamyPhotoFrame
            slot={PHOTOS_V3.foto1}
            frame={frame}
            startFrame={214}
            photoSize={450}
            tiltZ={-2.2}
            haloColor="rgba(255, 227, 204, 0.85)"
            stickerAccent={PALETTE_V3.peachSorbet}
          />

          <div
            style={{
              marginTop: 22,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <WordFlowV3
              frame={frame}
              gap={16}
              words={[
                { text: "NGA", startFrame: 312, color: PALETTE_V3.dustyPlum, fontSize: 38, role: "airy" },
                { text: "BIKIN", startFrame: 328, color: PALETTE_V3.peachHoney, fontSize: 38, role: "airy" },
              ]}
            />
            <LetterPopV3
              text="penasaran"
              frame={frame}
              startFrame={342}
              staggerFrames={2.0}
              fontSize={98}
              color={PALETTE_V3.berryCocoa}
              role="rounded"
            />
          </div>
        </StationAnchorV3>
      )}

      {/* W2 (2120, 920): Baby Lavender — Airy Marquee + "Tiap Malam" + foto4 1:1 + "nga bikin kepikiran" */}
      {frame >= 380 && frame <= 622 && (
        <StationAnchorV3 station={STATION_V3_BY_ID.v3_w2_kepikiran} cam={cam}>
          <div style={{ marginBottom: 18 }}>
            <PastelRibbonMarquee
              text="TIAP MALAM NGA BIKIN KEPIKIRAN"
              frame={frame}
              rotateDeg={-1.8}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <WordFlowV3
              frame={frame}
              gap={16}
              words={[
                { text: "Tiap", startFrame: 398, color: PALETTE_V3.berryCocoa, fontSize: 80, role: "romantic" },
                { text: "Malam", startFrame: 432, color: PALETTE_V3.lavenderSweet, fontSize: 84, role: "romantic", letterPop: true },
              ]}
            />
          </div>

          <DreamyPhotoFrame
            slot={PHOTOS_V3.foto4}
            frame={frame}
            startFrame={404}
            photoSize={415}
            tiltZ={2.2}
            haloColor="rgba(234, 224, 255, 0.88)"
            stickerAccent={PALETTE_V3.babyLavender}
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
            <WordFlowV3
              frame={frame}
              gap={16}
              words={[
                { text: "nga", startFrame: 472, color: PALETTE_V3.berryCocoa, fontSize: 52, role: "script" },
                { text: "bikin", startFrame: 488, color: PALETTE_V3.lavenderSweet, fontSize: 52, role: "script" },
              ]}
            />
            <DreamyBloomPill
              text="kepikiran"
              frame={frame}
              startFrame={504}
              gradient={`linear-gradient(135deg, ${PALETTE_V3.lavenderSweet} 0%, ${PALETTE_V3.roseSweet} 100%)`}
              textColor={PALETTE_V3.milkWhite}
              fontSize={72}
              rotateDeg={-1.5}
              role="rounded"
            />
          </div>
        </StationAnchorV3>
      )}

      {/* W3 (1120, 1760): Warm Vanilla Dream Cloud Halo "Oh my god!" -> Soft Zoom-Through 2.45x */}
      {frame >= 594 && frame <= 718 && (
        <StationAnchorV3 station={STATION_V3_BY_ID.v3_w3_omg_cloud} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 560,
              height: 560,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,253,251,0.94) 0%, rgba(255,240,184,0.72) 55%, rgba(255,214,231,0.52) 100%)",
              border: "4px solid rgba(255, 255, 255, 0.96)",
              boxShadow:
                "0 24px 68px rgba(226, 109, 154, 0.24), 0 0 85px rgba(255, 240, 184, 0.85)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <Sparkle4Star
              frame={frame}
              startFrame={612}
              size={54}
              color={PALETTE_V3.butterCream}
              style={{ position: "absolute", left: 48, top: 44 }}
            />
            <PastelHeart
              frame={frame}
              startFrame={624}
              size={48}
              color={PALETTE_V3.cottonBlush}
              rotateDeg={15}
              style={{ position: "absolute", right: 54, bottom: 52 }}
            />

            <WordFlowV3
              frame={frame}
              gap={20}
              words={[
                { text: "Oh", startFrame: 610, color: PALETTE_V3.peachHoney, fontSize: 90, role: "romantic" },
                { text: "my", startFrame: 636, color: PALETTE_V3.berryCocoa, fontSize: 90, role: "romantic" },
              ]}
            />

            <LetterPopV3
              text="god!"
              frame={frame}
              startFrame={658}
              staggerFrames={2.5}
              fontSize={154}
              color={PALETTE_V3.roseSweet}
              role="script"
              glowColor="rgba(255, 255, 255, 0.96)"
            />
          </div>

          {/* Soft Expanding Cotton-Blush Cloud Bloom into Chorus (f698..f714) */}
          {petalBloom > 0.002 && frame < 716 && (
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
                background: `radial-gradient(circle, ${PALETTE_V3.strawberryMilk} 0%, ${PALETTE_V3.cottonBlush} 76%)`,
                border: "8px solid rgba(255, 255, 255, 0.94)",
                transform: `scale(${interpolate(petalBloom, [0, 1], [0.08, 3.2]).toFixed(3)})`,
                opacity: interpolate(petalBloom, [0, 0.7, 1], [0.25, 0.95, 1]),
                pointerEvents: "none",
              }}
            />
          )}
        </StationAnchorV3>
      )}
    </>
  );
};
