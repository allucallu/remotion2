import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { EASINGS, FONTS, PALETTE } from "../presets/mvConfig";
import { SampledCamera } from "../rig/CameraRig";
import { STATION_BY_ID } from "../presets/worldMap";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";
import {
  ComicBurst,
  InkPath,
  KineticMarqueeBand,
  KineticToken,
  PerspectiveFloorEcho,
  SpringPill,
  StationAnchor,
} from "../components/KineticWord";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * WORLD STATIONS W16 - W21 (Frames 1199 .. 1835):
 * W16: Final Anthem "'Cause ALL I / WANNA BE" + high-speed marquee
 * W17: Ribbon Piercing "EVER" + giant outline "WANNA BE"
 * W18: Obsidian Pre-Peak "YEAH! / YEAH!" + anticipation pullback
 * W19: MAX PEAK VERMILION CLIMAX "SOMEBODY" (f1467 strength 1.000!) + double halo + starburst
 * W20: Monumental Climax "to YOU" (275px!) + 3D Perspective Floor Echo
 * W21: Wide Editorial Pull-Out Outro "YEAH YOU!" + continuous ink signature
 */
export const StationsPart3: React.FC<StationsProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();
  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  // Ribbon sweep on W17
  const w17Ribbon = interpolate(frame, [1306, 1320], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  // Climax punch spring right at song's max peak (f1463 / f1467 strength 1.000)
  const climaxPop = spring({
    frame: Math.max(0, frame - 1463),
    fps,
    config: { mass: 0.72, stiffness: 260, damping: 12 },
  });

  return (
    <>
      {/* W16 (3380, 4680): FINAL ANTHEM — "'Cause ALL I / WANNA BE" */}
      <StationAnchor station={STATION_BY_ID.w16_f_cause} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1216} color={PALETTE.vermilion} size={780} rays={16} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <KineticToken
            text="'Cause"
            frame={frame}
            startFrame={1199}
            fontSize={114}
            variant="script"
            color={PALETTE.vermilion}
            rotateFrom={-10}
          />
          <KineticToken
            text="ALL I"
            frame={frame}
            startFrame={1220}
            fontSize={192}
            color={PALETTE.ink}
            activeBoost={kick.energy}
          />
        </div>
        <div style={{ marginTop: 18 }}>
          <KineticMarqueeBand
            text="WANNA BE"
            separator="●"
            frame={frame}
            direction={-1}
            speed={24}
            bgColor={PALETTE.ink}
            textColor={PALETTE.ivory}
            accentColor={PALETTE.vermilion}
            fontSize={98}
            rotateDeg={-2.5}
            widthPx={2200}
          />
        </div>
      </StationAnchor>

      {/* W17 (4720, 3960): RIBBON PIERCING "EVER" + giant hollow outline "WANNA BE" */}
      <StationAnchor station={STATION_BY_ID.w17_f_ever} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1342} color={PALETTE.vermilion} size={820} rays={18} />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <KineticToken
            text="EVER"
            frame={frame}
            startFrame={1308}
            fontSize={255}
            color={PALETTE.ink}
            activeBoost={kick.energy}
          />
          <div
            style={{
              position: "absolute",
              top: "46%",
              left: "50%",
              backgroundColor: PALETTE.vermilion,
              padding: "8px 54px",
              boxShadow: `12px 12px 0px ${PALETTE.ink}`,
              transform: `translate(-50%, -50%) rotate(4deg) scaleX(${w17Ribbon.toFixed(4)})`,
              transformOrigin: "0% 50%",
              zIndex: 2,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.script,
                fontSize: 82,
                fontWeight: 700,
                color: PALETTE.ivory,
                whiteSpace: "nowrap",
                lineHeight: 0.9,
              }}
            >
              yeah, all I
            </span>
          </div>
        </div>
        <KineticToken
          text="WANNA BE"
          frame={frame}
          startFrame={1324}
          fontSize={148}
          variant="outline"
          color={PALETTE.ink}
          strokeColor={PALETTE.ink}
        />
      </StationAnchor>

      {/* W18 (4720, 5280): OBSIDIAN PRE-CLIMAX "YEAH! / YEAH!" */}
      <StationAnchor station={STATION_BY_ID.w18_f_yeahs} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1383} color={PALETTE.vermilion} size={780} rays={18} />
        <ComicBurst frame={frame} triggerFrame={1425} color={PALETTE.ivory} size={840} rays={20} />
        <div style={{ transform: "translate3d(-64px, -22px, 0px)" }}>
          <SpringPill
            text="YEAH,"
            frame={frame}
            startFrame={1378}
            bgColor={PALETTE.vermilion}
            textColor={PALETTE.ivory}
            borderColor={PALETTE.ivory}
            fontSize={144}
            rotateDeg={-8}
          />
        </div>
        <div style={{ transform: "translate3d(68px, 24px, 0px)" }}>
          <SpringPill
            text="YEAH!"
            frame={frame}
            startFrame={1416}
            bgColor={PALETTE.ivory}
            textColor={PALETTE.ink}
            borderColor={PALETTE.vermilion}
            fontSize={160}
            rotateDeg={9}
          />
        </div>
      </StationAnchor>

      {/* W19 (3300, 6300): MAX PEAK VERMILION CLIMAX — "is SOMEBODY" (Kick 1.000 at f1467!) */}
      <StationAnchor station={STATION_BY_ID.w19_f_somebody} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1467} color={PALETTE.ivory} size={940} rays={26} />
        <KineticToken
          text="is"
          frame={frame}
          startFrame={1447}
          fontSize={124}
          variant="script"
          color={PALETTE.ink}
          rotateFrom={-10}
        />
        <div
          style={{
            position: "relative",
            padding: "32px 62px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${interpolate(climaxPop, [0, 1], [1.34, 1]).toFixed(4)})`,
          }}
        >
          {/* Hard Print Drop Shadow Echo */}
          <span
            style={{
              position: "absolute",
              fontFamily: FONTS.display,
              fontSize: 152,
              lineHeight: 0.9,
              color: PALETTE.ink,
              whiteSpace: "nowrap",
              transform: "translate3d(12px, 12px, 0px)",
            }}
          >
            SOMEBODY
          </span>
          <KineticToken
            text="SOMEBODY"
            frame={frame}
            startFrame={1463}
            fontSize={152}
            color={PALETTE.ivory}
            activeBoost={kick.energy}
          />
          <InkPath
            d="M 48 128 C 18 16, 728 8, 752 120 C 770 214, 96 242, 22 158 C 6 128, 56 44, 212 22"
            frame={frame}
            startFrame={1467}
            durationFrames={24}
            stroke={PALETTE.ink}
            strokeWidth={13}
            width={776}
            height={252}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
            }}
          />
        </div>
      </StationAnchor>

      {/* W20 (1860, 6620): MONUMENTAL CLIMAX "to YOU" (275px) + 3D Floor Echo */}
      <StationAnchor station={STATION_BY_ID.w20_f_you} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1510} color={PALETTE.ink} size={900} rays={22} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
          <KineticToken
            text="to"
            frame={frame}
            startFrame={1492}
            fontSize={138}
            variant="script"
            color={PALETTE.ivory}
          />
          <div
            style={{
              backgroundColor: PALETTE.ink,
              padding: "6px 54px",
              boxShadow: `16px 16px 0px ${PALETTE.ivory}`,
              transform: `rotate(-3deg) scale(${(1 + kick.energy * 0.08).toFixed(4)})`,
            }}
          >
            <KineticToken
              text="YOU"
              frame={frame}
              startFrame={1510}
              fontSize={245}
              color={PALETTE.ivory}
            />
          </div>
        </div>
        <PerspectiveFloorEcho
          text="TO YOU"
          frame={frame}
          startFrame={1512}
          fontSize={152}
          color={PALETTE.ink}
          opacity={0.38}
        />
      </StationAnchor>

      {/* W21 (520, 7240): WIDE EDITORIAL PULL-OUT OUTRO "YEAH YOU!" */}
      <StationAnchor station={STATION_BY_ID.w21_outro} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1652} color={PALETTE.vermilion} size={840} rays={18} />
        <SpringPill
          text="YEAH YOU!"
          frame={frame}
          startFrame={1560}
          bgColor={PALETTE.vermilion}
          textColor={PALETTE.ivory}
          borderColor={PALETTE.ink}
          fontSize={134}
          rotateDeg={-4}
        />

        <div
          style={{
            marginTop: 34,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            opacity: interpolate(frame, [1595, 1625], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.drift,
            }),
          }}
        >
          <span
            style={{
              fontFamily: FONTS.script,
              fontSize: 96,
              fontWeight: 700,
              color: PALETTE.ink,
              whiteSpace: "nowrap",
              transform: `rotate(${(-2 + snare.energy * 5).toFixed(2)}deg)`,
            }}
          >
            somebody to you
          </span>
          <InkPath
            d="M 36 34 C 170 4, 340 54, 510 16 C 580 4, 620 34, 676 16"
            frame={frame}
            startFrame={1608}
            durationFrames={115}
            stroke={PALETTE.vermilion}
            strokeWidth={10}
            width={710}
            height={62}
          />
        </div>

        {/* World-Space Zine Stamp triggered on final snare f1652 (moves with world pull-out!) */}
        {frame >= 1652 && (
          <div
            style={{
              marginTop: 22,
              padding: "12px 34px",
              border: `4px solid ${PALETTE.ink}`,
              backgroundColor: PALETTE.ivory,
              boxShadow: `9px 9px 0px ${PALETTE.ink}`,
              fontFamily: FONTS.mono,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: PALETTE.ink,
              whiteSpace: "nowrap",
              transform: `scale(${interpolate(frame, [1652, 1666], [1.24, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASINGS.punchIn,
              }).toFixed(3)})`,
            }}
          >
            {"● SOMEBODY TO YOU // FIN ●"}
          </div>
        )}
      </StationAnchor>
    </>
  );
};
