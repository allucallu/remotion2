import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { EASINGS, PALETTE } from "../presets/mvConfig";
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
 * WORLD STATIONS W8 - W15 (Frames 540 .. 1199):
 * W8: Chorus 2 Triple Opposing Kinetic Marquee Storm (210% width) + 3D Orbit-Tilt
 * W9: 3D Tilted Cut-Out Zine Card "EVER / WANNA BE" + Ribbon Piercing
 * W10: Vermilion Flip "YEAH / YEAH" + 28-deg snap swing
 * W11: "SOMEBODY / YOU" + 3D Perspective Floor Echo -> Z-Axis Zoom-Through into Dark Act!
 * W12: Dark Inversion "EVERYBODY'S" + sliding stamp "TRYING TO BE A"
 * W13: Framed "BILLIONAIRE" violently X-slashed by twin red evolvePath strokes on kick f1007
 * W14: Fast beat cut "LOOK AT / YOU"
 * W15: Vermilion Block Slam "I JUST / DON'T CARE." at huge 0.936 kick f1132!
 */
export const StationsPart2: React.FC<StationsProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();
  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  // Dark Portal Zoom-Through at end of W11 (f888..f897)
  // cam.scale already multiplies up to 3.60x, so 0.04 -> 2.9 seals cleanly right at f897
  const darkPortalScale = interpolate(frame, [888, 897], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });

  // Heavy slam spring on W15 ("I JUST DON'T CARE." at kick f1132)
  const slamPop = spring({
    frame: Math.max(0, frame - 1132),
    fps,
    config: { mass: 0.72, stiffness: 265, damping: 12 },
  });

  return (
    <>
      {/* W8 (3420, 2180): CHORUS 2 OPPOSED KINETIC MARQUEE STORM */}
      <StationAnchor station={STATION_BY_ID.w8_c2_marquee} cam={cam}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <KineticMarqueeBand
            text="ALL I WANNA BE"
            separator="★"
            frame={frame}
            direction={-1}
            speed={24}
            bgColor={PALETTE.ink}
            textColor={PALETTE.ivory}
            accentColor={PALETTE.vermilion}
            fontSize={86}
            rotateDeg={-3}
            widthPx={2300}
          />

          {/* Bold Focal 2-Word Hero Between Opposing Marquee Bands */}
          <div style={{ display: "flex", alignItems: "baseline", gap: 24, padding: "12px 0" }}>
            <KineticToken
              text="WANNA"
              frame={frame}
              startFrame={565}
              fontSize={186}
              color={PALETTE.ink}
              activeBoost={kick.energy}
            />
            <KineticToken
              text="BE"
              frame={frame}
              startFrame={587}
              fontSize={186}
              color={PALETTE.vermilion}
              rotateFrom={9}
            />
          </div>

          <KineticMarqueeBand
            text="ALL I EVER WANNA BE"
            separator="///"
            frame={frame}
            direction={1}
            speed={26}
            bgColor={PALETTE.vermilion}
            textColor={PALETTE.ivory}
            accentColor={PALETTE.ink}
            fontSize={82}
            rotateDeg={3}
            widthPx={2300}
          />
        </div>
      </StationAnchor>

      {/* W9 (2080, 1640): 3D Orbit-Tilted Cut-Out Zine Card "EVER" */}
      <StationAnchor station={STATION_BY_ID.w9_c2_ever} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={630} color={PALETTE.vermilion} size={780} rays={16} />
        <div
          style={{
            backgroundColor: PALETTE.ivory,
            border: `6px solid ${PALETTE.ink}`,
            boxShadow: `18px 18px 0px ${PALETTE.vermilion}`,
            padding: "36px 54px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            transform: `scale(${(1 + kick.energy * 0.05).toFixed(4)})`,
          }}
        >
          <KineticToken
            text="yeah, all I"
            frame={frame}
            startFrame={612}
            fontSize={86}
            variant="script"
            color={PALETTE.vermilion}
            rotateFrom={-8}
          />
          <KineticToken
            text="EVER"
            frame={frame}
            startFrame={637}
            fontSize={220}
            color={PALETTE.ink}
            activeBoost={kick.energy}
          />
          <KineticToken
            text="WANNA BE"
            frame={frame}
            startFrame={660}
            fontSize={118}
            variant="outline"
            color={PALETTE.ink}
            strokeColor={PALETTE.ink}
          />
        </div>
      </StationAnchor>

      {/* W10 (1820, 2960): VERMILION FLIP "YEAH! / YEAH!" + 28 deg snap swing */}
      <StationAnchor station={STATION_BY_ID.w10_c2_yeahs} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={712} color={PALETTE.ivory} size={760} rays={16} />
        <ComicBurst frame={frame} triggerFrame={755} color={PALETTE.ink} size={820} rays={18} />
        <div style={{ transform: "translate3d(60px, -22px, 0px)" }}>
          <SpringPill
            text="YEAH,"
            frame={frame}
            startFrame={710}
            bgColor={PALETTE.ink}
            textColor={PALETTE.ivory}
            borderColor={PALETTE.ivory}
            fontSize={138}
            rotateDeg={8}
          />
        </div>
        <div style={{ transform: "translate3d(-66px, 24px, 0px)" }}>
          <SpringPill
            text="YEAH!"
            frame={frame}
            startFrame={744}
            bgColor={PALETTE.ivory}
            textColor={PALETTE.ink}
            borderColor={PALETTE.ink}
            fontSize={154}
            rotateDeg={-7}
          />
        </div>
      </StationAnchor>

      {/* W11 (440, 3180): "SOMEBODY / YOU" + 3D Perspective Floor Echo -> Z-Zoom-Through */}
      <StationAnchor station={STATION_BY_ID.w11_c2_payoff} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={797} color={PALETTE.vermilion} size={800} rays={18} />
        <KineticToken
          text="SOMEBODY"
          frame={frame}
          startFrame={794}
          fontSize={150}
          color={PALETTE.ink}
          activeBoost={kick.energy}
        />
        <div style={{ display: "flex", alignItems: "baseline", gap: 22, marginTop: 4 }}>
          <KineticToken
            text="to"
            frame={frame}
            startFrame={818}
            fontSize={118}
            variant="script"
            color={PALETTE.vermilion}
          />
          <KineticToken
            text="YOU"
            frame={frame}
            startFrame={848}
            fontSize={230}
            color={PALETTE.vermilion}
            activeBoost={kick.energy}
          />
        </div>
        <PerspectiveFloorEcho
          text="SOMEBODY"
          frame={frame}
          startFrame={802}
          fontSize={134}
          color={PALETTE.ink}
          opacity={0.32}
        />

        {/* Expanding Obsidian Portal swallowing lens at f897 into Dark Act */}
        {darkPortalScale > 0.002 && frame < 899 && (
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
              border: `16px solid ${PALETTE.vermilion}`,
              transform: `scale(${interpolate(darkPortalScale, [0, 1], [0.04, 2.9]).toFixed(3)})`,
              pointerEvents: "none",
            }}
          />
        )}
      </StationAnchor>

      {/* W12 (-920, 3920): DARK INVERSION — "EVERYBODY'S / TRYING TO BE A" */}
      <StationAnchor station={STATION_BY_ID.w12_b_every} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={923} color={PALETTE.vermilion} size={780} rays={16} />
        <KineticToken
          text="EVERYBODY'S"
          frame={frame}
          startFrame={898}
          fontSize={132}
          color={PALETTE.ivory}
          rotateFrom={-7}
          activeBoost={kick.energy}
        />
        <div
          style={{
            marginTop: 18,
            backgroundColor: PALETTE.vermilion,
            padding: "10px 38px",
            boxShadow: `10px 10px 0px ${PALETTE.ivory}`,
            transform: `rotate(2.4deg) scale(${(1 + snare.energy * 0.06).toFixed(4)})`,
            display: "flex",
            gap: 18,
            alignItems: "baseline",
          }}
        >
          <KineticToken
            text="TRYING"
            frame={frame}
            startFrame={934}
            fontSize={86}
            color={PALETTE.ivory}
          />
          <KineticToken
            text="TO BE A"
            frame={frame}
            startFrame={946}
            fontSize={86}
            color={PALETTE.ink}
          />
        </div>
      </StationAnchor>

      {/* W13 (-920, 5140): "BILLIONAIRE" violently X-slashed by red evolvePath on kick f1007 */}
      <StationAnchor station={STATION_BY_ID.w13_b_billion} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1007} color={PALETTE.ivory} size={860} rays={22} />
        <div
          style={{
            position: "relative",
            border: `5px solid ${PALETTE.ivory}`,
            padding: "20px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${(1 + kick.energy * 0.05).toFixed(4)})`,
          }}
        >
          <KineticToken
            text="BILLIONAIRE"
            frame={frame}
            startFrame={977}
            fontSize={116}
            color={PALETTE.ivory}
            rotateFrom={5}
          />
          <InkPath
            d="M 14 130 C 185 88, 430 54, 646 20"
            frame={frame}
            startFrame={1005}
            durationFrames={13}
            stroke={PALETTE.vermilion}
            strokeWidth={16}
            width={660}
            height={150}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
            }}
          />
          <InkPath
            d="M 28 24 C 200 66, 445 98, 632 128"
            frame={frame}
            startFrame={1014}
            durationFrames={12}
            stroke={PALETTE.vermilion}
            strokeWidth={13}
            width={660}
            height={150}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
            }}
          />
        </div>
      </StationAnchor>

      {/* W14 (520, 5420): FAST BEAT CUT "every time I / LOOK AT YOU" */}
      <StationAnchor station={STATION_BY_ID.w14_b_look} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1090} color={PALETTE.vermilion} size={740} rays={16} />
        <KineticToken
          text="but every time I"
          frame={frame}
          startFrame={1050}
          fontSize={86}
          variant="script"
          color={PALETTE.vermilion}
          rotateFrom={-8}
        />
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <KineticToken
            text="LOOK"
            frame={frame}
            startFrame={1090}
            fontSize={192}
            color={PALETTE.ivory}
            activeBoost={snare.energy}
          />
          <KineticToken
            text="AT"
            frame={frame}
            startFrame={1104}
            fontSize={132}
            variant="outline"
            color={PALETTE.ivory}
            strokeColor={PALETTE.ivory}
          />
        </div>
        {frame >= 1112 && (
          <div
            style={{
              backgroundColor: PALETTE.ivory,
              padding: "6px 52px",
              boxShadow: `12px 12px 0px ${PALETTE.vermilion}`,
              transform: "rotate(-4deg)",
              marginTop: 8,
            }}
          >
            <KineticToken
              text="YOU"
              frame={frame}
              startFrame={1112}
              fontSize={176}
              color={PALETTE.ink}
            />
          </div>
        )}
      </StationAnchor>

      {/* W15 (1960, 4900): VERMILION SLAM — "I JUST / DON'T CARE." (0.936 Kick f1132!) */}
      <StationAnchor station={STATION_BY_ID.w15_b_dontcare} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={1132} color={PALETTE.ivory} size={880} rays={22} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            transform: `scale(${interpolate(slamPop, [0, 1], [1.45, 1]).toFixed(4)})`,
          }}
        >
          <KineticToken
            text="I JUST"
            frame={frame}
            startFrame={1130}
            fontSize={188}
            color={PALETTE.ivory}
            activeBoost={kick.energy}
          />
          <div
            style={{
              backgroundColor: PALETTE.ink,
              border: `6px solid ${PALETTE.ivory}`,
              boxShadow: `16px 16px 0px ${PALETTE.ivory}`,
              padding: "18px 42px",
              display: "flex",
              gap: 20,
              alignItems: "baseline",
            }}
          >
            <KineticToken
              text="DON'T"
              frame={frame}
              startFrame={1156}
              fontSize={138}
              color={PALETTE.ivory}
            />
            <KineticToken
              text="CARE."
              frame={frame}
              startFrame={1174}
              fontSize={138}
              color={PALETTE.vermilion}
            />
          </div>
        </div>
      </StationAnchor>
    </>
  );
};
