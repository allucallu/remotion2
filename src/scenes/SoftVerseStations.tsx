import React from "react";
import { interpolate } from "remotion";
import {
  EASINGS,
  PALETTE,
  PHOTO_SLOTS,
  STATION_BY_ID,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import {
  GlowingPastelPill,
  LetterByLetterText,
  PastelMarqueeBand,
  PastelRibbonPath,
  PastelStarburst,
  SoftPolaroid1x1,
  StationAnchor,
  SustainedGilaPill,
  WordByWordLine,
} from "../components/SoftPrimitives";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * STATIONS W0 - W3 (Frames 0 .. 714 — Verse Build-Up + Velvet Plum Pre-Drop "OH MY GOD!"):
 * W0 (f0..f210): "Kaka sini makin gila" (word-by-word + letter-by-letter + glowing pastel pill)
 * W1 (f210..f397): foto4 (glasses smirk) "Aduh sayang nga bikin penasaran"
 * W2 (f397..f610): 210% Pastel Marquee + foto1 (shy smile) "Tiap malam nga bikin kepikiran"
 * W3 (f610..f714): Velvet Plum Pre-Drop "OH MY GOD!" -> Z-Axis Zoom-Through (scale 3.65x) into DROP!
 */
export const SoftVerseStations: React.FC<StationsProps> = ({ frame, cam }) => {
  // Expanding Blush-Lilac Pastel Iris Ring right inside W3 Z-Zoom-Through (f703..f713)
  const dropIris = interpolate(frame, [703, 713], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });

  return (
    <>
      {/* W0 (0, 0): "Kaka sini makin gila" */}
      <StationAnchor station={STATION_BY_ID.w0_makin_gila} cam={cam}>
        <PastelStarburst frame={frame} triggerFrame={84} color={PALETTE.berry} size={780} rays={18} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <WordByWordLine
            frame={frame}
            gap={20}
            words={[
              {
                text: "kaka",
                startFrame: 6,
                color: PALETTE.berry,
                fontSize: 98,
                variant: "script",
              },
              {
                text: "sini",
                startFrame: 28,
                color: PALETTE.plum,
                fontSize: 98,
                variant: "script",
              },
            ]}
          />

          <LetterByLetterText
            text="MAKIN"
            frame={frame}
            startFrame={60}
            staggerFrames={2.4}
            fontSize={122}
            color={PALETTE.plum}
          />

          <SustainedGilaPill frame={frame} startFrame={92} />

          <PastelRibbonPath
            d="M 40 34 C 165 4, 305 56, 445 18 C 510 4, 560 32, 600 16"
            frame={frame}
            startFrame={104}
            durationFrames={68}
            stroke={PALETTE.berry}
            glowStroke="rgba(217, 92, 138, 0.30)"
            strokeWidth={8}
            width={640}
            height={58}
          />
        </div>
      </StationAnchor>

      {/* W1 (1240, -320): foto4.jpg "Aduh sayang nga bikin penasaran" */}
      <StationAnchor station={STATION_BY_ID.w1_penasaran} cam={cam}>
        <PastelStarburst frame={frame} triggerFrame={244} color={PALETTE.lavender} size={820} rays={18} />

        <div style={{ marginBottom: 18 }}>
          <WordByWordLine
            frame={frame}
            gap={18}
            words={[
              {
                text: "aduh",
                startFrame: 214,
                color: PALETTE.plum,
                fontSize: 82,
                variant: "script",
              },
              {
                text: "SAYANG",
                startFrame: 268,
                color: PALETTE.berry,
                fontSize: 92,
                letterReveal: true,
                staggerFrames: 2.2,
              },
            ]}
          />
        </div>

        {/* Rounded Glowing 1:1 Polaroid — foto4.jpg (glasses smirk centered!) */}
        <SoftPolaroid1x1
          slot={PHOTO_SLOTS.penasaran}
          frame={frame}
          startFrame={216}
          photoSize={450}
          tiltZ={-2.5}
          orbitYDeg={7}
          glowColor="rgba(138, 111, 232, 0.36)"
          stickerColor={PALETTE.lavender}
        />

        <div
          style={{
            marginTop: 20,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <WordByWordLine
            frame={frame}
            gap={14}
            words={[
              { text: "nga", startFrame: 314, color: PALETTE.plum, fontSize: 66, variant: "script" },
              { text: "bikin", startFrame: 330, color: PALETTE.berry, fontSize: 66, variant: "script" },
            ]}
          />
          <LetterByLetterText
            text="PENASARAN"
            frame={frame}
            startFrame={344}
            staggerFrames={2.0}
            fontSize={86}
            color={PALETTE.plum}
          />
        </div>
      </StationAnchor>

      {/* W2 (1240, 960): Pastel Marquee + foto1.jpg "Tiap malam nga bikin kepikiran" */}
      {frame <= 616 && (
        <StationAnchor station={STATION_BY_ID.w2_kepikiran} cam={cam}>
          <PastelStarburst frame={frame} triggerFrame={504} color={PALETTE.berry} size={840} rays={20} />

          {/* Upper Pastel Marquee Band (210% width) */}
          <div style={{ marginBottom: 18 }}>
            <PastelMarqueeBand
              text="TIAP MALAM NGA BIKIN KEPIKIRAN"
              frame={frame}
              direction={-1}
              speed={19}
              bg="linear-gradient(90deg, #F7DDE6 0%, #E6DFF8 100%)"
              textColor={PALETTE.plum}
              starColor={PALETTE.berry}
              fontSize={48}
              rotateDeg={-2}
              widthPx={2250}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <WordByWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "TIAP", startFrame: 398, color: PALETTE.plum, fontSize: 78 },
                {
                  text: "MALAM",
                  startFrame: 432,
                  color: PALETTE.berry,
                  fontSize: 78,
                  letterReveal: true,
                  staggerFrames: 2.2,
                },
              ]}
            />
          </div>

          {/* Rounded Glowing 1:1 Polaroid — foto1.jpg (shy hands-on-chin smile!) */}
          <SoftPolaroid1x1
            slot={PHOTO_SLOTS.kepikiran}
            frame={frame}
            startFrame={404}
            photoSize={430}
            tiltZ={3}
            orbitYDeg={8}
            glowColor="rgba(217, 92, 138, 0.36)"
            stickerColor={PALETTE.berry}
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
            <WordByWordLine
              frame={frame}
              gap={14}
              words={[
                { text: "nga", startFrame: 472, color: PALETTE.plum, fontSize: 66, variant: "script" },
                { text: "bikin", startFrame: 488, color: PALETTE.berry, fontSize: 66, variant: "script" },
              ]}
            />
            <GlowingPastelPill
              text="KEPIKIRAN"
              frame={frame}
              startFrame={504}
              bgGradient="linear-gradient(135deg, #2A2438 0%, #52427A 100%)"
              textColor={PALETTE.pearl}
              glowColor="rgba(138, 111, 232, 0.48)"
              fontSize={72}
              rotateDeg={-2}
              letterReveal
            />
          </div>
        </StationAnchor>
      )}

      {/* W3 (-120, 1280): VELVET PLUM PRE-DROP "OH MY GOD!" -> Z-Axis Zoom-Through 3.65x into DROP! */}
      <StationAnchor station={STATION_BY_ID.w3_omg_zoom} cam={cam}>
        <PastelStarburst frame={frame} triggerFrame={643} color={PALETTE.blush} size={860} rays={22} />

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
            gap={24}
            words={[
              {
                text: "OH",
                startFrame: 610,
                color: PALETTE.blush,
                fontSize: 120,
                letterReveal: true,
              },
              {
                text: "MY",
                startFrame: 636,
                color: PALETTE.lilac,
                fontSize: 120,
                letterReveal: true,
              },
            ]}
          />
          <LetterByLetterText
            text="GOD!"
            frame={frame}
            startFrame={660}
            staggerFrames={2.5}
            fontSize={186}
            color="#FFFFFF"
            glowColor="rgba(247, 221, 230, 0.72)"
          />
        </div>

        {/* Expanding Luminous Blush-Lilac Iris Portal (f703..f713) opening the DROP! */}
        {dropIris > 0.002 && frame < 715 && (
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
              background: "radial-gradient(circle, #FAF7F2 0%, #F7DDE6 55%, #E6DFF8 100%)",
              border: "14px solid #D95C8A",
              transform: `scale(${interpolate(dropIris, [0, 1], [0.04, 2.9]).toFixed(3)})`,
              pointerEvents: "none",
            }}
          />
        )}
      </StationAnchor>
    </>
  );
};
