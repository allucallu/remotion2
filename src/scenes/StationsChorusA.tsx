import React from "react";
import { interpolate } from "remotion";
import {
  EASINGS,
  FONTS,
  PALETTE,
  PHOTO_SLOTS,
  STATION_BY_ID,
} from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";
import {
  ComicBurst,
  InkPath,
  KineticMarqueeBand,
  KineticToken,
  Polaroid3DCard,
  StationAnchor,
} from "../components/KineticPrimitives";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * STATIONS W3 - W6 (Frames 488 .. 1118):
 * W3 (f488): Cobalt Flip + Polaroid 01 (foto1.jpg) "POTONGAN SEBAHU"
 * W4 (f661): Cream Flip + Polaroid 02 (foto3.jpg) "PONI DEPAN LUCU"
 * W5 (f815): Opposing 210% Kinetic Marquee Storm "GIGI GINGSUL SATU"
 * W6 (f959): Midnight Ink Flip + Polaroid 03 (foto2.jpg) "SENYUM MALU-MALU"
 */
export const StationsChorusA: React.FC<StationsProps> = ({ frame, cam }) => {
  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  // Ribbon sweep on W4 ("depan")
  const w4Ribbon = interpolate(frame, [715, 728], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  return (
    <>
      {/* W3 (2540, -1480): COBALT FLIP — Polaroid 01 (foto1.jpg) "POTONGAN SEBAHU" */}
      <StationAnchor station={STATION_BY_ID.w3_sebahu} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={573} color={PALETTE.cream} size={860} rays={20} />

        {/* Punchy Upper Headline (2 words max) */}
        <div style={{ marginBottom: 22 }}>
          <KineticToken
            text="POTONGAN"
            frame={frame}
            startFrame={488}
            fontSize={128}
            color={PALETTE.cream}
            rotateFrom={-5}
            activeBoost={kick.energy}
          />
        </div>

        {/* 1:1 3D Orbiting Polaroid with foto1.jpg (individually face-centered) */}
        <Polaroid3DCard
          slot={PHOTO_SLOTS.sebahu}
          frame={frame}
          startFrame={494}
          photoSize={470}
          tiltZ={-3.5}
          orbitYDeg={9}
          shadowColor={PALETTE.ink}
          tapeColor={PALETTE.cream}
          indexLabel="01 / 05"
        />

        {/* Lower Kinetic Stamp "SEBAHU" */}
        <div
          style={{
            marginTop: 22,
            backgroundColor: PALETTE.ink,
            padding: "6px 42px",
            boxShadow: `11px 11px 0px ${PALETTE.cream}`,
            transform: `rotate(2.4deg) scale(${(1 + kick.energy * 0.06).toFixed(4)})`,
          }}
        >
          <KineticToken
            text="SEBAHU"
            frame={frame}
            startFrame={573}
            fontSize={126}
            color={PALETTE.cream}
            rotateFrom={6}
          />
        </div>
      </StationAnchor>

      {/* W4 (3880, -720): CREAM FLIP — Polaroid 02 (foto3.jpg) "PONI DEPAN LUCU" */}
      <StationAnchor station={STATION_BY_ID.w4_poni_lucu} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={699} color={PALETTE.cobalt} size={820} rays={18} />
        <ComicBurst frame={frame} triggerFrame={737} color={PALETTE.ink} size={860} rays={20} />

        {/* Upper Title + Ribbon Piercing */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "baseline",
            gap: 20,
            marginBottom: 22,
          }}
        >
          <KineticToken
            text="PONI"
            frame={frame}
            startFrame={661}
            fontSize={142}
            color={PALETTE.ink}
            activeBoost={kick.energy}
          />
          <div
            style={{
              backgroundColor: PALETTE.cobalt,
              padding: "4px 28px",
              boxShadow: `8px 8px 0px ${PALETTE.ink}`,
              transform: `rotate(-3deg) scaleX(${w4Ribbon.toFixed(4)})`,
              transformOrigin: "0% 50%",
            }}
          >
            <span
              style={{
                fontFamily: FONTS.script,
                fontSize: 74,
                fontWeight: 700,
                color: PALETTE.cream,
                whiteSpace: "nowrap",
              }}
            >
              depan
            </span>
          </div>
        </div>

        {/* 1:1 3D Orbiting Polaroid with foto3.jpg (wink + bangs centered!) */}
        <Polaroid3DCard
          slot={PHOTO_SLOTS.poniLucu}
          frame={frame}
          startFrame={666}
          photoSize={470}
          tiltZ={3.5}
          orbitYDeg={10}
          shadowColor={PALETTE.cobalt}
          tapeColor={PALETTE.cobalt}
          indexLabel="02 / 05"
        />

        {/* Bouncy Accent Word "LUCU!" */}
        <div style={{ marginTop: 18 }}>
          <KineticToken
            text="LUCU!"
            frame={frame}
            startFrame={755}
            fontSize={146}
            color={PALETTE.cobalt}
            rotateFrom={-8}
            activeBoost={snare.energy}
          />
        </div>
      </StationAnchor>

      {/* W5 (3520, 620): OPPOSED 210% KINETIC MARQUEE STORM — "GIGI GINGSUL SATU" */}
      {frame <= 962 && (
        <StationAnchor station={STATION_BY_ID.w5_gingsul} cam={cam}>
          <ComicBurst frame={frame} triggerFrame={856} color={PALETTE.cobalt} size={800} rays={18} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            <KineticMarqueeBand
              text="GIGI GINGSUL SATU"
              separator="★"
              frame={frame}
              direction={-1}
              speed={23}
              bgColor={PALETTE.ink}
              textColor={PALETTE.cream}
              accentColor={PALETTE.cobalt}
              fontSize={82}
              rotateDeg={-3}
              widthPx={2250}
            />

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "10px 0",
              }}
            >
              <KineticToken
                text="GINGSUL"
                frame={frame}
                startFrame={870}
                fontSize={180}
                color={PALETTE.ink}
                activeBoost={kick.energy}
              />
              <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
                <KineticToken
                  text="satu"
                  frame={frame}
                  startFrame={910}
                  fontSize={118}
                  variant="script"
                  color={PALETTE.cobalt}
                  rotateFrom={-8}
                />
                <KineticToken
                  text="LUCU."
                  frame={frame}
                  startFrame={922}
                  fontSize={122}
                  variant="outline"
                  color={PALETTE.ink}
                  strokeColor={PALETTE.ink}
                />
              </div>
            </div>

            <KineticMarqueeBand
              text="GIGI GINGSUL SATU"
              separator="///"
              frame={frame}
              direction={1}
              speed={25}
              bgColor={PALETTE.cobalt}
              textColor={PALETTE.cream}
              accentColor={PALETTE.ink}
              fontSize={78}
              rotateDeg={3}
              widthPx={2250}
            />
          </div>
        </StationAnchor>
      )}

      {/* W6 (4880, 960): MIDNIGHT INK FLIP — Polaroid 03 (foto2.jpg) "SENYUM MALU-MALU" */}
      <StationAnchor station={STATION_BY_ID.w6_malu_malu} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1012} color={PALETTE.cobalt} size={860} rays={22} />

        <div style={{ marginBottom: 20 }}>
          <KineticToken
            text="SENYUM"
            frame={frame}
            startFrame={959}
            fontSize={148}
            color={PALETTE.cream}
            rotateFrom={-6}
            activeBoost={kick.energy}
          />
        </div>

        {/* 1:1 3D Orbiting Polaroid with foto2.jpg (shy sideways smile centered!) */}
        <Polaroid3DCard
          slot={PHOTO_SLOTS.maluMalu}
          frame={frame}
          startFrame={966}
          photoSize={470}
          tiltZ={-3}
          orbitYDeg={9}
          shadowColor={PALETTE.cobalt}
          tapeColor={PALETTE.cobalt}
          indexLabel="03 / 05"
        />

        <div
          style={{
            position: "relative",
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <KineticToken
            text="malu-malu"
            frame={frame}
            startFrame={1026}
            fontSize={114}
            variant="script"
            color={PALETTE.cobalt}
            rotateFrom={6}
            activeBoost={snare.energy}
          />
          <InkPath
            d="M 40 20 C 170 4, 340 28, 490 12"
            frame={frame}
            startFrame={1034}
            durationFrames={26}
            stroke={PALETTE.cream}
            strokeWidth={8}
            width={530}
            height={38}
          />
        </div>
      </StationAnchor>
    </>
  );
};
