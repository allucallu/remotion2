import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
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
  KineticToken,
  PerspectiveFloorEcho,
  Polaroid3DCard,
  SpringPill,
  StationAnchor,
} from "../components/KineticPrimitives";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * STATIONS W7 - W11 (Frames 1118 .. 1862):
 * W7 (f1118): Ribbon Piercing "TUHAN / tolong / AKU"
 * W8 (f1278): "TENANGKAN / JANTUNGKU" -> MAX KICK f1423 (1.000!) -> Midnight Ink Iris Zoom-Through (f1431..f1441)
 * W9 (f1442): MIDNIGHT INK CLIMAX — Polaroid 04 (foto4.jpg) "GADIS DI DEPANKU"
 * W10 (f1598): ELECTRIC COBALT CLIMAX — Polaroid 05 (foto5.jpg) "ITU SI TIPEKU" + 3D Floor Echo
 * W11 (f1745): CREAM FINALE — 3D Orbiting Polaroid Trio (foto1, foto3, foto5) + Ink Signature
 */
export const StationsClimax: React.FC<StationsProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();
  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  // Ribbon sweep on W7 ("tolong")
  const w7Ribbon = interpolate(frame, [1182, 1196], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  // Expanding Midnight Ink Iris Portal right after MAX KICK f1423 (f1431..f1441)
  const climaxIris = interpolate(frame, [1431, 1441], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });

  // Climax finale trio entrance spring
  const finaleFan = spring({
    frame: Math.max(0, frame - 1752),
    fps,
    config: { mass: 0.85, stiffness: 210, damping: 14 },
  });

  return (
    <>
      {/* W7 (3560, 2060): RIBBON PIERCING "TUHAN / tolong / AKU" */}
      <StationAnchor station={STATION_BY_ID.w7_tolong_aku} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1110} color={PALETTE.cobalt} size={820} rays={18} />
        <ComicBurst frame={frame} triggerFrame={1200} color={PALETTE.ink} size={840} rays={20} />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <KineticToken
            text="TUHAN"
            frame={frame}
            startFrame={1118}
            fontSize={225}
            color={PALETTE.ink}
            rotateFrom={-7}
            activeBoost={kick.energy}
          />
          <div
            style={{
              position: "absolute",
              top: "49%",
              left: "50%",
              backgroundColor: PALETTE.cobalt,
              padding: "8px 54px",
              boxShadow: `12px 12px 0px ${PALETTE.ink}`,
              transform: `translate(-50%, -50%) rotate(4deg) scaleX(${w7Ribbon.toFixed(4)})`,
              transformOrigin: "0% 50%",
              zIndex: 2,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.script,
                fontSize: 84,
                fontWeight: 700,
                color: PALETTE.cream,
                whiteSpace: "nowrap",
                lineHeight: 0.9,
              }}
            >
              tolong
            </span>
          </div>
          <KineticToken
            text="AKU."
            frame={frame}
            startFrame={1224}
            fontSize={220}
            variant="outline"
            color={PALETTE.cobalt}
            strokeColor={PALETTE.cobalt}
            rotateFrom={8}
            activeBoost={snare.energy}
          />
        </div>
      </StationAnchor>

      {/* W8 (2160, 2420): "TENANGKAN JANTUNGKU" -> MAX KICK 1.000 (f1423) -> Zoom-Through Iris! */}
      <StationAnchor station={STATION_BY_ID.w8_jantungku} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1325} color={PALETTE.cobalt} size={820} rays={18} />
        <ComicBurst frame={frame} triggerFrame={1423} color={PALETTE.ink} size={940} rays={24} />

        <KineticToken
          text="TENANGKAN"
          frame={frame}
          startFrame={1278}
          fontSize={132}
          color={PALETTE.ink}
          rotateFrom={-5}
        />

        <div
          style={{
            position: "relative",
            padding: "24px 44px",
            marginTop: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <KineticToken
            text="JANTUNGKU"
            frame={frame}
            startFrame={1358}
            fontSize={140}
            color={PALETTE.cobalt}
            rotateFrom={6}
            activeBoost={kick.energy}
          />
          <InkPath
            d="M 38 118 C 16 14, 668 8, 692 110 C 708 196, 84 220, 20 146 C 6 120, 48 42, 188 20"
            frame={frame}
            startFrame={1366}
            durationFrames={26}
            stroke={PALETTE.ink}
            strokeWidth={11}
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
              border: `16px solid ${PALETTE.cobalt}`,
              transform: `scale(${interpolate(climaxIris, [0, 1], [0.04, 2.9]).toFixed(3)})`,
              pointerEvents: "none",
            }}
          />
        )}
      </StationAnchor>

      {/* W9 (780, 3480): MIDNIGHT INK CLIMAX — Polaroid 04 (foto4.jpg) "GADIS DI DEPANKU" */}
      <StationAnchor station={STATION_BY_ID.w9_di_depanku} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1442} color={PALETTE.cobalt} size={920} rays={24} />
        <ComicBurst frame={frame} triggerFrame={1512} color={PALETTE.cream} size={880} rays={22} />

        <div style={{ marginBottom: 20 }}>
          <KineticToken
            text="GADIS"
            frame={frame}
            startFrame={1442}
            fontSize={164}
            color={PALETTE.cream}
            rotateFrom={-6}
            activeBoost={kick.energy}
          />
        </div>

        {/* 1:1 3D Orbiting Polaroid with foto4.jpg (direct gaze close-up centered!) */}
        <Polaroid3DCard
          slot={PHOTO_SLOTS.diDepanku}
          frame={frame}
          startFrame={1447}
          photoSize={480}
          tiltZ={3}
          orbitYDeg={11}
          shadowColor={PALETTE.cobalt}
          tapeColor={PALETTE.cobalt}
          indexLabel="04 / 05"
        />

        <div
          style={{
            marginTop: 20,
            backgroundColor: PALETTE.cobalt,
            padding: "6px 40px",
            boxShadow: `12px 12px 0px ${PALETTE.cream}`,
            transform: `rotate(-2.8deg) scale(${(1 + kick.energy * 0.06).toFixed(4)})`,
          }}
        >
          <KineticToken
            text="DI DEPANKU"
            frame={frame}
            startFrame={1512}
            fontSize={114}
            color={PALETTE.cream}
            rotateFrom={5}
          />
        </div>
      </StationAnchor>

      {/* W10 (2180, 4180): ELECTRIC COBALT CLIMAX — Polaroid 05 (foto5.jpg) "ITU SI TIPEKU" + 3D Floor Echo */}
      <StationAnchor station={STATION_BY_ID.w10_si_tipeku} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1598} color={PALETTE.cream} size={940} rays={24} />
        <ComicBurst frame={frame} triggerFrame={1697} color={PALETTE.ink} size={860} rays={20} />

        <div style={{ display: "flex", alignItems: "baseline", gap: 22, marginBottom: 18 }}>
          <KineticToken
            text="itu si"
            frame={frame}
            startFrame={1598}
            fontSize={106}
            variant="script"
            color={PALETTE.cream}
            rotateFrom={-8}
          />
          <KineticToken
            text="TIPEKU!"
            frame={frame}
            startFrame={1652}
            fontSize={154}
            color={PALETTE.cream}
            rotateFrom={6}
            activeBoost={kick.energy}
          />
        </div>

        {/* 1:1 3D Orbiting Polaroid with foto5.jpg (cute pout + bangs centered!) */}
        <Polaroid3DCard
          slot={PHOTO_SLOTS.siTipeku}
          frame={frame}
          startFrame={1604}
          photoSize={470}
          tiltZ={-3.5}
          orbitYDeg={10}
          shadowColor={PALETTE.ink}
          tapeColor={PALETTE.cream}
          indexLabel="05 / 05"
        />

        {/* 3D Perspective Floor Echo underneath the Polaroid climax */}
        <div style={{ marginTop: 18 }}>
          <PerspectiveFloorEcho
            text="SI TIPEKU"
            frame={frame}
            startFrame={1660}
            fontSize={124}
            color={PALETTE.ink}
            opacity={0.36}
          />
        </div>
      </StationAnchor>

      {/* W11 (3520, 4820): CREAM FINALE — 3D Orbiting Polaroid Trio + Signature Ink */}
      <StationAnchor station={STATION_BY_ID.w11_finale} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1825} color={PALETTE.cobalt} size={900} rays={22} />

        {/* Fanned 3D Polaroid Trio (Left: foto1, Right: foto3, Center Hero: foto5) */}
        <div
          style={{
            position: "relative",
            width: 720,
            height: 460,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Left Flank Polaroid (foto1) */}
          <div
            style={{
              position: "absolute",
              transform: `translate3d(${interpolate(finaleFan, [0, 1], [0, -185]).toFixed(1)}px, 26px, 0px) rotate(${interpolate(finaleFan, [0, 1], [0, -13]).toFixed(1)}deg)`,
            }}
          >
            <Polaroid3DCard
              slot={PHOTO_SLOTS.sebahu}
              frame={frame}
              startFrame={1748}
              photoSize={265}
              tiltZ={-4}
              orbitYDeg={7}
              shadowColor={PALETTE.cobalt}
              tapeColor={PALETTE.cobalt}
            />
          </div>

          {/* Right Flank Polaroid (foto3) */}
          <div
            style={{
              position: "absolute",
              transform: `translate3d(${interpolate(finaleFan, [0, 1], [0, 185]).toFixed(1)}px, 22px, 0px) rotate(${interpolate(finaleFan, [0, 1], [0, 13]).toFixed(1)}deg)`,
            }}
          >
            <Polaroid3DCard
              slot={PHOTO_SLOTS.poniLucu}
              frame={frame}
              startFrame={1756}
              photoSize={265}
              tiltZ={4}
              orbitYDeg={-7}
              shadowColor={PALETTE.cobalt}
              tapeColor={PALETTE.cobalt}
            />
          </div>

          {/* Center Hero Polaroid (foto5) */}
          <div style={{ position: "relative", zIndex: 3 }}>
            <Polaroid3DCard
              slot={PHOTO_SLOTS.siTipeku}
              frame={frame}
              startFrame={1745}
              photoSize={335}
              tiltZ={-2}
              orbitYDeg={8}
              shadowColor={PALETTE.ink}
              tapeColor={PALETTE.cobalt}
              indexLabel="♥"
            />
          </div>
        </div>

        <div style={{ marginTop: 34 }}>
          <SpringPill
            text="ITU SI TIPEKU"
            frame={frame}
            startFrame={1772}
            bgColor={PALETTE.cobalt}
            textColor={PALETTE.cream}
            borderColor={PALETTE.ink}
            fontSize={92}
            rotateDeg={-3}
          />
        </div>

        <InkPath
          d="M 40 28 C 180 4, 340 46, 510 16 C 570 6, 610 28, 650 14"
          frame={frame}
          startFrame={1786}
          durationFrames={64}
          stroke={PALETTE.ink}
          strokeWidth={9}
          width={680}
          height={52}
          style={{ marginTop: 12 }}
        />
      </StationAnchor>
    </>
  );
};
