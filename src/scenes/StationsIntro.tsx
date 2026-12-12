import React from "react";
import { interpolate } from "remotion";
import { EASINGS, FONTS, PALETTE, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";
import {
  ComicBurst,
  InkPath,
  KineticToken,
  MusicPlayer3DCard,
  SpringPill,
  StationAnchor,
} from "../components/KineticPrimitives";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * STATIONS W0 - W2 (Frames 0 .. 488):
 * W0: 3D Music Player UI Mockup ("Di kepala / kata antri", 0.00s..3.00s)
 * W1: Ribbon Piercing ("MASUK HATI", 2.92s..5.84s)
 * W2: "MALAH SALTING SENDIRI" (5.84s..8.14s) -> Cobalt Iris Zoom-Through (f477..f487) into Polaroids!
 */
export const StationsIntro: React.FC<StationsProps> = ({ frame, cam }) => {
  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  // Ribbon sweep on W1 ("antri masuk")
  const w1Ribbon = interpolate(frame, [190, 206], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  // Expanding Cobalt Iris Mask right inside W2 Z-axis Zoom-Through (f478..f487)
  // cam.scale already climbs to 3.55x so 0.04 -> 2.9 seals cleanly on f487!
  const irisScale = interpolate(frame, [478, 487], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });

  return (
    <>
      {/* W0 (0, 0): 3D Music Player UI Mockup in World Space */}
      <StationAnchor station={STATION_BY_ID.w0_player_ui} cam={cam}>
        <MusicPlayer3DCard frame={frame} />
      </StationAnchor>

      {/* W1 (1180, -360): Ribbon Piercing "MASUK HATI" */}
      <StationAnchor station={STATION_BY_ID.w1_masuk_hati} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={230} color={PALETTE.cobalt} size={780} rays={16} />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <KineticToken
            text="MASUK"
            frame={frame}
            startFrame={180}
            fontSize={220}
            color={PALETTE.ink}
            rotateFrom={-7}
            activeBoost={kick.energy}
          />
          {/* Cobalt Script Ribbon Piercing across MASUK / HATI */}
          <div
            style={{
              position: "absolute",
              top: "49%",
              left: "50%",
              backgroundColor: PALETTE.cobalt,
              padding: "8px 50px",
              boxShadow: `11px 11px 0px ${PALETTE.ink}`,
              transform: `translate(-50%, -50%) rotate(-4.5deg) scaleX(${w1Ribbon.toFixed(4)})`,
              transformOrigin: "0% 50%",
              zIndex: 2,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.script,
                fontSize: 76,
                fontWeight: 700,
                color: PALETTE.cream,
                whiteSpace: "nowrap",
                lineHeight: 0.9,
              }}
            >
              antri pelan-pelan
            </span>
          </div>
          <KineticToken
            text="HATI."
            frame={frame}
            startFrame={216}
            fontSize={230}
            variant="outline"
            color={PALETTE.ink}
            strokeColor={PALETTE.ink}
            rotateFrom={8}
            activeBoost={snare.energy}
          />
        </div>
        <InkPath
          d="M 48 24 C 195 6, 395 44, 560 16"
          frame={frame}
          startFrame={230}
          durationFrames={26}
          stroke={PALETTE.cobalt}
          strokeWidth={11}
          width={600}
          height={50}
        />
      </StationAnchor>

      {/* W2 (1180, -1480): "MALAH SALTING SENDIRI" -> Cobalt Iris Zoom-Through */}
      <StationAnchor station={STATION_BY_ID.w2_salting} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={367} color={PALETTE.cobalt} size={780} rays={18} />
        <ComicBurst frame={frame} triggerFrame={444} color={PALETTE.ink} size={820} rays={18} />
        <KineticToken
          text="malah"
          frame={frame}
          startFrame={350}
          fontSize={114}
          variant="script"
          color={PALETTE.cobalt}
          rotateFrom={-10}
        />
        <KineticToken
          text="SALTING"
          frame={frame}
          startFrame={365}
          fontSize={205}
          color={PALETTE.ink}
          rotateFrom={5}
          activeBoost={kick.energy}
        />
        <div style={{ marginTop: 14 }}>
          <SpringPill
            text="SENDIRI!"
            frame={frame}
            startFrame={418}
            bgColor={PALETTE.cobalt}
            textColor={PALETTE.cream}
            borderColor={PALETTE.ink}
            fontSize={106}
            rotateDeg={-4}
          />
        </div>

        {/* Expanding Cobalt Iris Portal Ring (f478..f487) swallowing camera into W3 Polaroid 01 */}
        {irisScale > 0.002 && frame < 489 && (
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
              backgroundColor: PALETTE.cobalt,
              border: `16px solid ${PALETTE.ink}`,
              transform: `scale(${interpolate(irisScale, [0, 1], [0.04, 2.9]).toFixed(3)})`,
              pointerEvents: "none",
            }}
          />
        )}
      </StationAnchor>
    </>
  );
};
