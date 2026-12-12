import React from "react";
import { PALETTE, PHOTO_SLOTS, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import {
  ComicBurst,
  InkPath,
  KineticMarqueeBand,
  LetterByLetterText,
  Polaroid3DCard,
  SpringPill,
  StationAnchor,
  WordByWordLine,
} from "../components/KineticPrimitives";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * STATIONS W3 - W6 (Frames 488 .. 1118):
 * W3 (f488): Cobalt Flip + Polaroid 01 (foto1) — "POTONGAN" / "SEBAHU" (letter-by-letter)
 * W4 (f661): Cream Flip + Polaroid 02 (foto3) — "PONI depan" (word-by-word) / "LUCU" (letter-by-letter)
 * W5 (f815): Opposing Marquee + COMPLETE lyric "GIGI" -> "GINGSUL" -> "SATU" (no missing GIGI, no extra LUCU!)
 * W6 (f959): Midnight Ink Flip + Polaroid 03 (foto2) — "SENYUM" / "malu-malu" (word-by-word)
 */
export const StationsChorusA: React.FC<StationsProps> = ({ frame, cam }) => {
  return (
    <>
      {/* W3 (2540, -1480): COBALT — Polaroid 01 (foto1.jpg) "POTONGAN SEBAHU" */}
      <StationAnchor station={STATION_BY_ID.w3_sebahu} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={573} color={PALETTE.cream} size={820} rays={16} />

        <div style={{ marginBottom: 22 }}>
          <LetterByLetterText
            text="POTONGAN"
            frame={frame}
            startFrame={490}
            staggerFrames={2.5}
            fontSize={126}
            color={PALETTE.cream}
          />
        </div>

        <Polaroid3DCard
          slot={PHOTO_SLOTS.sebahu}
          frame={frame}
          startFrame={494}
          photoSize={470}
          tiltZ={-2.5}
          orbitYDeg={6}
          shadowColor={PALETTE.ink}
          tapeColor={PALETTE.cream}
        />

        <div
          style={{
            marginTop: 22,
            backgroundColor: PALETTE.ink,
            padding: "8px 42px",
            boxShadow: `10px 10px 0px ${PALETTE.cream}`,
            transform: "rotate(1.8deg)",
          }}
        >
          <LetterByLetterText
            text="SEBAHU"
            frame={frame}
            startFrame={576}
            staggerFrames={2.8}
            fontSize={122}
            color={PALETTE.cream}
          />
        </div>
      </StationAnchor>

      {/* W4 (3880, -720): CREAM — Polaroid 02 (foto3.jpg) "PONI DEPAN LUCU" */}
      <StationAnchor station={STATION_BY_ID.w4_poni_lucu} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={737} color={PALETTE.cobalt} size={800} rays={16} />

        <div style={{ marginBottom: 22 }}>
          <WordByWordLine
            frame={frame}
            gap={20}
            words={[
              {
                text: "PONI",
                startFrame: 662,
                color: PALETTE.ink,
                fontSize: 138,
                letterReveal: true,
                staggerFrames: 2.5,
              },
              {
                text: "depan",
                startFrame: 716,
                color: PALETTE.cream,
                fontSize: 72,
                variant: "script",
                pillBg: PALETTE.cobalt,
                pillBorder: PALETTE.ink,
              },
            ]}
          />
        </div>

        <Polaroid3DCard
          slot={PHOTO_SLOTS.poniLucu}
          frame={frame}
          startFrame={668}
          photoSize={470}
          tiltZ={2.5}
          orbitYDeg={6}
          shadowColor={PALETTE.cobalt}
          tapeColor={PALETTE.cobalt}
        />

        <div style={{ marginTop: 20 }}>
          <LetterByLetterText
            text="LUCU"
            frame={frame}
            startFrame={758}
            staggerFrames={3}
            fontSize={146}
            color={PALETTE.cobalt}
          />
        </div>
      </StationAnchor>

      {/* W5 (3520, 620): COMPLETE LYRIC "GIGI GINGSUL SATU" (word-by-word + letter-by-letter) */}
      {frame <= 962 && (
        <StationAnchor station={STATION_BY_ID.w5_gingsul} cam={cam}>
          <ComicBurst frame={frame} triggerFrame={856} color={PALETTE.cobalt} size={780} rays={16} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            <KineticMarqueeBand
              text="GIGI GINGSUL SATU"
              separator="★"
              frame={frame}
              direction={-1}
              speed={17}
              bgColor={PALETTE.ink}
              textColor={PALETTE.cream}
              accentColor={PALETTE.cobalt}
              fontSize={76}
              rotateDeg={-2.5}
              widthPx={2200}
            />

            {/* Clean non-overlapping 3-word lyric sequence: GIGI -> GINGSUL -> SATU */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                padding: "12px 0",
              }}
            >
              <WordByWordLine
                frame={frame}
                gap={22}
                words={[
                  {
                    text: "GIGI",
                    startFrame: 846,
                    color: PALETTE.cobalt,
                    fontSize: 132,
                    letterReveal: true,
                    staggerFrames: 2.6,
                  },
                ]}
              />
              <LetterByLetterText
                text="GINGSUL"
                frame={frame}
                startFrame={876}
                staggerFrames={2.6}
                fontSize={174}
                color={PALETTE.ink}
              />
              <SpringPill
                text="SATU"
                frame={frame}
                startFrame={912}
                bgColor={PALETTE.cobalt}
                textColor={PALETTE.cream}
                borderColor={PALETTE.ink}
                fontSize={88}
                rotateDeg={-1.5}
                letterReveal
              />
            </div>

            <KineticMarqueeBand
              text="GIGI GINGSUL SATU"
              separator="★"
              frame={frame}
              direction={1}
              speed={18}
              bgColor={PALETTE.cobalt}
              textColor={PALETTE.cream}
              accentColor={PALETTE.ink}
              fontSize={74}
              rotateDeg={2.5}
              widthPx={2200}
            />
          </div>
        </StationAnchor>
      )}

      {/* W6 (4880, 960): MIDNIGHT INK — Polaroid 03 (foto2.jpg) "SENYUM MALU-MALU" */}
      <StationAnchor station={STATION_BY_ID.w6_malu_malu} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1012} color={PALETTE.cobalt} size={820} rays={18} />

        <div style={{ marginBottom: 20 }}>
          <LetterByLetterText
            text="SENYUM"
            frame={frame}
            startFrame={962}
            staggerFrames={2.6}
            fontSize={144}
            color={PALETTE.cream}
          />
        </div>

        <Polaroid3DCard
          slot={PHOTO_SLOTS.maluMalu}
          frame={frame}
          startFrame={968}
          photoSize={470}
          tiltZ={-2.5}
          orbitYDeg={6}
          shadowColor={PALETTE.cobalt}
          tapeColor={PALETTE.cobalt}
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
          <WordByWordLine
            frame={frame}
            gap={10}
            words={[
              {
                text: "malu-",
                startFrame: 1030,
                color: PALETTE.cobalt,
                fontSize: 108,
                variant: "script",
              },
              {
                text: "malu",
                startFrame: 1070,
                color: PALETTE.cream,
                fontSize: 108,
                variant: "script",
              },
            ]}
          />
          <InkPath
            d="M 40 18 C 170 4, 340 24, 480 10"
            frame={frame}
            startFrame={1040}
            durationFrames={34}
            stroke={PALETTE.cobalt}
            strokeWidth={8}
            width={520}
            height={34}
          />
        </div>
      </StationAnchor>
    </>
  );
};
