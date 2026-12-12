import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import {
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
  WordByWordLine,
} from "../components/SoftPrimitives";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * STATIONS W4 - W8 (Frames 714 .. 1520 — "BRUTAL SOFT" DROP & 1:1 PHOTO VELOCITY CLIMAX):
 * W4 (f714): DROP EXPLOSION — foto2 (framing hands) "Nona jangan tahan hati / nanti stenga mati"
 * W5 (f891): Luminous Typography Centerpiece "Nona kaka sayang"
 * W6 (f1014): DUSTY SKY CLIMAX (kick 0.990!) — foto5 (pout) "Kalau Nona maju pasti / kaka cinta mati"
 * W7 (f1209): BLUSH PEARL — Pastel Marquee + foto3 (wavy bob) "Nona kaka sayang"
 * W8 (f1332): DREAMY 3-PHOTO PASTEL FINALE (foto4, foto2, foto5) "Nona jangan tahan hati / nanti stenga mati"
 */
export const SoftDropStations: React.FC<StationsProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();

  const trioFan = spring({
    frame: Math.max(0, frame - 1340),
    fps,
    config: { mass: 0.85, stiffness: 190, damping: 16 },
  });

  return (
    <>
      {/* W4 (1360, 2120): DROP EXPLOSION — foto2.jpg "Nona jangan tahan hati / nanti stenga mati" */}
      {frame <= 910 && (
        <StationAnchor station={STATION_BY_ID.w4_drop_tahan} cam={cam}>
          <PastelStarburst frame={frame} triggerFrame={714} color={PALETTE.berry} size={920} rays={22} />
          <PastelStarburst frame={frame} triggerFrame={724} color="#FFFFFF" size={860} rays={18} />

          <div
            style={{
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <WordByWordLine
              frame={frame}
              gap={14}
              words={[
                { text: "NONA", startFrame: 714, color: PALETTE.berry, fontSize: 78, letterReveal: true },
                { text: "jangan", startFrame: 724, color: PALETTE.plum, fontSize: 72, variant: "script" },
              ]}
            />
            <WordByWordLine
              frame={frame}
              gap={14}
              words={[
                { text: "TAHAN", startFrame: 746, color: PALETTE.plum, fontSize: 80 },
                { text: "HATI", startFrame: 770, color: PALETTE.lavender, fontSize: 80, letterReveal: true },
              ]}
            />
          </div>

          {/* Rounded Glowing 1:1 Polaroid — foto2.jpg (centered past sleeve with MotionTile 3x3!) */}
          <SoftPolaroid1x1
            slot={PHOTO_SLOTS.tahanHati}
            frame={frame}
            startFrame={716}
            photoSize={445}
            tiltZ={-3}
            orbitYDeg={9}
            glowColor="rgba(217, 92, 138, 0.42)"
            stickerColor={PALETTE.berry}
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
            <WordByWordLine
              frame={frame}
              words={[
                {
                  text: "nanti",
                  startFrame: 804,
                  color: PALETTE.plum,
                  fontSize: 68,
                  variant: "script",
                },
              ]}
            />
            <GlowingPastelPill
              text="STENGA MATI"
              frame={frame}
              startFrame={822}
              bgGradient="linear-gradient(135deg, #D95C8A 0%, #8A6FE8 100%)"
              textColor="#FFFFFF"
              glowColor="rgba(217, 92, 138, 0.45)"
              fontSize={66}
              rotateDeg={2}
              letterReveal
            />
          </div>
        </StationAnchor>
      )}

      {/* W5 (2720, 1460): LUMINOUS TYPOGRAPHY — "Nona kaka sayang" (clean non-overlapping 3 rows) */}
      <StationAnchor station={STATION_BY_ID.w5_sayang_pill} cam={cam}>
        <PastelStarburst frame={frame} triggerFrame={924} color={PALETTE.lavender} size={860} rays={20} />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <LetterByLetterText
            text="NONA"
            frame={frame}
            startFrame={896}
            staggerFrames={2.4}
            fontSize={142}
            color={PALETTE.plum}
          />

          <WordByWordLine
            frame={frame}
            words={[
              {
                text: "kaka",
                startFrame: 916,
                color: "#FFFFFF",
                fontSize: 84,
                variant: "script",
                pillBg: PALETTE.berry,
                pillGlow: "rgba(217, 92, 138, 0.45)",
              },
            ]}
          />

          <LetterByLetterText
            text="SAYANG"
            frame={frame}
            startFrame={946}
            staggerFrames={2.4}
            fontSize={126}
            color={PALETTE.lavender}
            glowColor="rgba(138, 111, 232, 0.35)"
          />

          <PastelRibbonPath
            d="M 44 26 C 185 4, 340 44, 520 14"
            frame={frame}
            startFrame={954}
            durationFrames={32}
            stroke={PALETTE.berry}
            glowStroke="rgba(217, 92, 138, 0.3)"
            strokeWidth={8}
            width={560}
            height={48}
          />
        </div>
      </StationAnchor>

      {/* W6 (2720, 2820): DUSTY SKY CLIMAX (Kick 0.990!) — foto5.jpg "Kalau Nona maju pasti / kaka cinta mati" */}
      <StationAnchor station={STATION_BY_ID.w6_cinta_mati} cam={cam}>
        <PastelStarburst frame={frame} triggerFrame={1044} color={PALETTE.lavender} size={920} rays={22} />

        <div
          style={{
            marginBottom: 18,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <WordByWordLine
            frame={frame}
            gap={14}
            words={[
              { text: "kalau", startFrame: 1014, color: PALETTE.plum, fontSize: 66, variant: "script" },
              { text: "NONA", startFrame: 1044, color: PALETTE.lavender, fontSize: 78, letterReveal: true },
            ]}
          />
          <WordByWordLine
            frame={frame}
            gap={14}
            words={[
              { text: "MAJU", startFrame: 1066, color: PALETTE.plum, fontSize: 80 },
              { text: "PASTI", startFrame: 1086, color: PALETTE.berry, fontSize: 80, letterReveal: true },
            ]}
          />
        </div>

        {/* Rounded Glowing 1:1 Polaroid — foto5.jpg (expressive pout dead-center!) */}
        <SoftPolaroid1x1
          slot={PHOTO_SLOTS.cintaMati}
          frame={frame}
          startFrame={1020}
          photoSize={450}
          tiltZ={3}
          orbitYDeg={9}
          glowColor="rgba(138, 111, 232, 0.42)"
          stickerColor={PALETTE.lavender}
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
          <WordByWordLine
            frame={frame}
            words={[
              {
                text: "kaka",
                startFrame: 1120,
                color: PALETTE.berry,
                fontSize: 68,
                variant: "script",
              },
            ]}
          />
          <GlowingPastelPill
            text="CINTA MATI"
            frame={frame}
            startFrame={1146}
            bgGradient="linear-gradient(135deg, #2A2438 0%, #8A6FE8 100%)"
            textColor="#FFFFFF"
            glowColor="rgba(138, 111, 232, 0.48)"
            fontSize={70}
            rotateDeg={-2}
            letterReveal
          />
        </div>
      </StationAnchor>

      {/* W7 (1320, 3260): BLUSH PEARL — Pastel Marquee + foto3.jpg "Nona kaka sayang" */}
      {frame >= 1196 && frame <= 1345 && (
        <StationAnchor station={STATION_BY_ID.w7_sayang_foto3} cam={cam}>
          <PastelStarburst frame={frame} triggerFrame={1204} color={PALETTE.berry} size={860} rays={20} />

          <div style={{ marginBottom: 18 }}>
            <PastelMarqueeBand
              text="NONA KAKA SAYANG"
              frame={frame}
              direction={1}
              speed={21}
              bg="linear-gradient(90deg, #D95C8A 0%, #8A6FE8 100%)"
              textColor="#FFFFFF"
              starColor={PALETTE.pearl}
              fontSize={52}
              rotateDeg={2}
              widthPx={2250}
            />
          </div>

          <SoftPolaroid1x1
            slot={PHOTO_SLOTS.kakaSayang}
            frame={frame}
            startFrame={1210}
            photoSize={450}
            tiltZ={-2.5}
            orbitYDeg={8}
            glowColor="rgba(217, 92, 138, 0.40)"
            stickerColor={PALETTE.berry}
          />

          <div style={{ marginTop: 20 }}>
            <WordByWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "NONA", startFrame: 1214, color: PALETTE.plum, fontSize: 72 },
                { text: "kaka", startFrame: 1232, color: PALETTE.berry, fontSize: 76, variant: "script" },
                {
                  text: "SAYANG",
                  startFrame: 1266,
                  color: PALETTE.berry,
                  fontSize: 74,
                  letterReveal: true,
                },
              ]}
            />
          </div>
        </StationAnchor>
      )}

      {/* W8 (60, 4180): DREAMY 3-PHOTO PASTEL FINALE — "Nona jangan tahan hati / nanti stenga mati" */}
      <StationAnchor station={STATION_BY_ID.w8_finale_trio} cam={cam}>
        <PastelStarburst frame={frame} triggerFrame={1363} color={PALETTE.berry} size={900} rays={22} />

        <div style={{ marginBottom: 16 }}>
          <WordByWordLine
            frame={frame}
            gap={12}
            words={[
              { text: "NONA", startFrame: 1334, color: PALETTE.berry, fontSize: 58, letterReveal: true },
              { text: "jangan", startFrame: 1362, color: PALETTE.plum, fontSize: 60, variant: "script" },
              { text: "TAHAN HATI", startFrame: 1386, color: PALETTE.plum, fontSize: 56 },
            ]}
          />
        </div>

        {/* Fanned 3-Photo Pastel Polaroids (Left: foto4, Center Hero: foto2, Right: foto5) */}
        <div
          style={{
            position: "relative",
            width: 740,
            height: 465,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              transform: `translate3d(${interpolate(trioFan, [0, 1], [0, -210]).toFixed(1)}px, 26px, 0px) rotate(${interpolate(trioFan, [0, 1], [0, -12]).toFixed(1)}deg)`,
            }}
          >
            <SoftPolaroid1x1
              slot={PHOTO_SLOTS.penasaran}
              frame={frame}
              startFrame={1338}
              photoSize={265}
              tiltZ={-2}
              orbitYDeg={5}
              glowColor="rgba(138, 111, 232, 0.34)"
              stickerColor={PALETTE.lavender}
              showCaption={false}
            />
          </div>

          <div
            style={{
              position: "absolute",
              transform: `translate3d(${interpolate(trioFan, [0, 1], [0, 210]).toFixed(1)}px, 24px, 0px) rotate(${interpolate(trioFan, [0, 1], [0, 12]).toFixed(1)}deg)`,
            }}
          >
            <SoftPolaroid1x1
              slot={PHOTO_SLOTS.cintaMati}
              frame={frame}
              startFrame={1344}
              photoSize={265}
              tiltZ={2}
              orbitYDeg={-5}
              glowColor="rgba(217, 92, 138, 0.34)"
              stickerColor={PALETTE.berry}
              showCaption={false}
            />
          </div>

          <div style={{ position: "relative", zIndex: 3 }}>
            <SoftPolaroid1x1
              slot={PHOTO_SLOTS.tahanHati}
              frame={frame}
              startFrame={1332}
              photoSize={345}
              tiltZ={-1.5}
              orbitYDeg={6}
              glowColor="rgba(217, 92, 138, 0.44)"
              stickerColor={PALETTE.berry}
            />
          </div>
        </div>

        <div
          style={{
            marginTop: 22,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <GlowingPastelPill
            text="NANTI STENGA MATI"
            frame={frame}
            startFrame={1442}
            bgGradient="linear-gradient(135deg, #D95C8A 0%, #8A6FE8 100%)"
            textColor="#FFFFFF"
            glowColor="rgba(217, 92, 138, 0.46)"
            fontSize={56}
            rotateDeg={-1.5}
            letterReveal
          />
          <PastelRibbonPath
            d="M 40 24 C 190 4, 345 42, 540 12"
            frame={frame}
            startFrame={1460}
            durationFrames={48}
            stroke={PALETTE.plum}
            glowStroke="rgba(217, 92, 138, 0.25)"
            strokeWidth={7}
            width={580}
            height={44}
          />
        </div>
      </StationAnchor>
    </>
  );
};
