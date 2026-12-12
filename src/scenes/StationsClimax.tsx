import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import {
  EASINGS,
  PALETTE,
  PHOTO_SLOTS,
  STATION_BY_ID,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import {
  ComicBurst,
  InkPath,
  LetterByLetterText,
  Polaroid3DCard,
  StationAnchor,
  WordByWordLine,
} from "../components/KineticPrimitives";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * STATIONS W7 - W10 (Frames 1118 .. 1862):
 * W7 (f1118): Clean non-overlapping 3-row staircase "TUHAN" -> "tolong" -> "AKU"
 * W8 (f1278): Letter-by-letter "TENANGKAN" -> "JANTUNGKU" -> Midnight Ink Iris Zoom-Through
 * W9 (f1442): MIDNIGHT INK CLIMAX — Polaroid 04 (foto4) "GADIS" / "DI DEPANKU"
 * W10 (f1598..f1862): UNIFIED 3-PHOTO FINALE (foto1, foto5 hero, foto3) + word/letter-by-letter "ITU SI TIPEKU"
 *   (No repeated "Itu si tipeku" scene!)
 */
export const StationsClimax: React.FC<StationsProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();

  // Expanding Midnight Ink Iris Portal right after MAX KICK f1423 (f1431..f1441)
  const climaxIris = interpolate(frame, [1431, 1441], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });

  // Smooth fanned opening of the 3-Photo Polaroid Trio at W10 (f1606..)
  const finaleFan = spring({
    frame: Math.max(0, frame - 1606),
    fps,
    config: { mass: 0.95, stiffness: 165, damping: 18 },
  });

  return (
    <>
      {/* W7 (3560, 2060): CLEAN NON-OVERLAPPING "TUHAN" / "tolong" / "AKU" */}
      <StationAnchor station={STATION_BY_ID.w7_tolong_aku} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1200} color={PALETTE.cobalt} size={780} rays={16} />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <LetterByLetterText
            text="TUHAN"
            frame={frame}
            startFrame={1118}
            staggerFrames={2.6}
            fontSize={192}
            color={PALETTE.ink}
          />

          <WordByWordLine
            frame={frame}
            words={[
              {
                text: "tolong",
                startFrame: 1184,
                color: PALETTE.cream,
                fontSize: 82,
                variant: "script",
                pillBg: PALETTE.cobalt,
                pillBorder: PALETTE.ink,
              },
            ]}
          />

          <LetterByLetterText
            text="AKU"
            frame={frame}
            startFrame={1228}
            staggerFrames={3}
            fontSize={196}
            variant="outline"
            color={PALETTE.cobalt}
            strokeColor={PALETTE.cobalt}
          />
        </div>
      </StationAnchor>

      {/* W8 (2160, 2420): Letter-by-letter "TENANGKAN" -> "JANTUNGKU" -> Zoom-Through Iris */}
      <StationAnchor station={STATION_BY_ID.w8_jantungku} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1423} color={PALETTE.ink} size={860} rays={20} />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <LetterByLetterText
            text="TENANGKAN"
            frame={frame}
            startFrame={1278}
            staggerFrames={2.4}
            fontSize={126}
            color={PALETTE.ink}
          />

          <div
            style={{
              position: "relative",
              padding: "24px 48px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <LetterByLetterText
              text="JANTUNGKU"
              frame={frame}
              startFrame={1358}
              staggerFrames={2.4}
              fontSize={132}
              color={PALETTE.cobalt}
            />
            <InkPath
              d="M 38 118 C 16 14, 668 8, 692 110 C 708 196, 84 220, 20 146 C 6 120, 48 42, 188 20"
              frame={frame}
              startFrame={1376}
              durationFrames={28}
              stroke={PALETTE.ink}
              strokeWidth={10}
              width={712}
              height={224}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
              }}
            />
          </div>
        </div>

        {/* Expanding Midnight Ink Iris Portal (f1431..f1441) plunging into Climax W9 */}
        {climaxIris > 0.002 && frame < 1443 && (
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
              backgroundColor: PALETTE.ink,
              border: `14px solid ${PALETTE.cobalt}`,
              transform: `scale(${interpolate(climaxIris, [0, 1], [0.04, 2.9]).toFixed(3)})`,
              pointerEvents: "none",
            }}
          />
        )}
      </StationAnchor>

      {/* W9 (780, 3480): MIDNIGHT INK CLIMAX — Polaroid 04 (foto4.jpg) "GADIS DI DEPANKU" */}
      <StationAnchor station={STATION_BY_ID.w9_di_depanku} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1512} color={PALETTE.cobalt} size={860} rays={20} />

        <div style={{ marginBottom: 20 }}>
          <LetterByLetterText
            text="GADIS"
            frame={frame}
            startFrame={1444}
            staggerFrames={2.8}
            fontSize={160}
            color={PALETTE.cream}
          />
        </div>

        <Polaroid3DCard
          slot={PHOTO_SLOTS.diDepanku}
          frame={frame}
          startFrame={1448}
          photoSize={475}
          tiltZ={2.5}
          orbitYDeg={6}
          shadowColor={PALETTE.cobalt}
          tapeColor={PALETTE.cobalt}
        />

        <div
          style={{
            marginTop: 22,
            backgroundColor: PALETTE.cobalt,
            padding: "8px 36px",
            boxShadow: `11px 11px 0px ${PALETTE.cream}`,
            transform: "rotate(-1.8deg)",
          }}
        >
          <WordByWordLine
            frame={frame}
            gap={18}
            words={[
              { text: "DI", startFrame: 1502, color: PALETTE.cream, fontSize: 112 },
              {
                text: "DEPANKU",
                startFrame: 1528,
                color: PALETTE.cream,
                fontSize: 112,
                letterReveal: true,
                staggerFrames: 2.5,
              },
            ]}
          />
        </div>
      </StationAnchor>

      {/* W10 (2220, 4220): UNIFIED 3-PHOTO FINALE — "ITU SI TIPEKU" (Single clean scene, no duplicate!) */}
      <StationAnchor station={STATION_BY_ID.w10_finale_3p} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1680} color={PALETTE.cobalt} size={880} rays={20} />

        {/* Fanned 3-Photo Polaroid Trio (Left: foto1, Center Hero: foto5, Right: foto3) */}
        <div
          style={{
            position: "relative",
            width: 740,
            height: 490,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Left Flank Polaroid (foto1) */}
          <div
            style={{
              position: "absolute",
              transform: `translate3d(${interpolate(finaleFan, [0, 1], [0, -208]).toFixed(1)}px, 28px, 0px) rotate(${interpolate(finaleFan, [0, 1], [0, -12]).toFixed(1)}deg)`,
            }}
          >
            <Polaroid3DCard
              slot={PHOTO_SLOTS.sebahu}
              frame={frame}
              startFrame={1604}
              photoSize={270}
              tiltZ={-2}
              orbitYDeg={4}
              shadowColor={PALETTE.cobalt}
              tapeColor={PALETTE.cobalt}
              showCaption={false}
            />
          </div>

          {/* Right Flank Polaroid (foto3) */}
          <div
            style={{
              position: "absolute",
              transform: `translate3d(${interpolate(finaleFan, [0, 1], [0, 208]).toFixed(1)}px, 24px, 0px) rotate(${interpolate(finaleFan, [0, 1], [0, 12]).toFixed(1)}deg)`,
            }}
          >
            <Polaroid3DCard
              slot={PHOTO_SLOTS.poniLucu}
              frame={frame}
              startFrame={1612}
              photoSize={270}
              tiltZ={2}
              orbitYDeg={-4}
              shadowColor={PALETTE.cobalt}
              tapeColor={PALETTE.cobalt}
              showCaption={false}
            />
          </div>

          {/* Center Hero Polaroid (foto5) */}
          <div style={{ position: "relative", zIndex: 3 }}>
            <Polaroid3DCard
              slot={PHOTO_SLOTS.siTipeku}
              frame={frame}
              startFrame={1598}
              photoSize={355}
              tiltZ={-1.5}
              orbitYDeg={5}
              shadowColor={PALETTE.ink}
              tapeColor={PALETTE.cobalt}
            />
          </div>
        </div>

        {/* Synchronized Word-by-Word -> Letter-by-Letter Climax Lyric ("ITU" -> "SI" -> "TIPEKU") */}
        <div
          style={{
            marginTop: 30,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          <WordByWordLine
            frame={frame}
            gap={18}
            words={[
              {
                text: "ITU",
                startFrame: 1598,
                color: PALETTE.ink,
                fontSize: 96,
                letterReveal: true,
                staggerFrames: 2.6,
              },
              {
                text: "SI",
                startFrame: 1656,
                color: PALETTE.cobalt,
                fontSize: 96,
              },
              {
                text: "TIPEKU",
                startFrame: 1682,
                color: PALETTE.cream,
                fontSize: 96,
                letterReveal: true,
                staggerFrames: 2.6,
                pillBg: PALETTE.cobalt,
                pillBorder: PALETTE.ink,
              },
            ]}
          />

          <InkPath
            d="M 40 26 C 180 4, 340 42, 510 14 C 570 6, 610 24, 650 12"
            frame={frame}
            startFrame={1704}
            durationFrames={72}
            stroke={PALETTE.ink}
            strokeWidth={9}
            width={680}
            height={48}
          />
        </div>
      </StationAnchor>
    </>
  );
};
