import React from "react";
import { interpolate } from "remotion";
import { EASINGS, FONTS, PALETTE } from "../presets/mvConfig";
import { SampledCamera } from "../rig/CameraRig";
import { STATION_BY_ID } from "../presets/worldMap";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";
import {
  ComicBurst,
  InkPath,
  KineticMarqueeBand,
  KineticToken,
  SpringPill,
  StationAnchor,
} from "../components/KineticWord";

interface StationsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * WORLD STATIONS W0 - W7 (Frames 0 .. 540):
 * W0: Editorial Zine Opener "YEAH / YOU"
 * W1: Pre-Drop Pulse "LISTEN" + kick burst
 * W2: Zoom-Through Portal "NOW!" (scale 0.90 -> 3.45x punching into Drop 1!)
 * W3: DROP 1 Vermilion Explosion "ALL I / WANNA BE" + opposing marquee
 * W4: Ribbon Piercing "EVER" sliced by "yeah, all I"
 * W5: Dual-Angle Spring "YEAH! / YEAH!" (+16 -> -12 deg snap swing)
 * W6: Obsidian Flip "SOMEBODY" encircled by live red marker loop
 * W7: Monumental "to YOU" + double red underline
 */
export const StationsPart1: React.FC<StationsProps> = ({ frame, cam }) => {
  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  // Portal iris expansion inside W2 "NOW!" right at the climax of zoom-through (f194..f202)
  // Note: cam.scale already multiplies up to 3.45x, so 0.04 -> 2.8 covers 100% cleanly at f202
  const dropPortalScale = interpolate(frame, [194, 202], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whipHard,
  });

  // Ribbon piercing sweep on W4 ("yeah, all I")
  const w4Ribbon = interpolate(frame, [270, 284], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });

  return (
    <>
      {/* W0 (0, 0): Editorial Zine Opener — bold 2-word hook, zero static HUD */}
      <StationAnchor station={STATION_BY_ID.w0_opener} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={44} color={PALETTE.vermilion} size={720} rays={14} />
        <KineticToken
          text="yeah"
          frame={frame}
          startFrame={4}
          fontSize={128}
          variant="script"
          color={PALETTE.vermilion}
          rotateFrom={-12}
        />
        <KineticToken
          text="YOU."
          frame={frame}
          startFrame={22}
          fontSize={250}
          variant="halftone"
          color={PALETTE.ink}
          rotateFrom={6}
          activeBoost={kick.energy}
        />
        <InkPath
          d="M 40 24 C 190 4, 390 42, 540 16"
          frame={frame}
          startFrame={36}
          durationFrames={28}
          stroke={PALETTE.vermilion}
          strokeWidth={11}
          width={580}
          height={48}
        />
      </StationAnchor>

      {/* W1 (1180, -340): Pre-Drop Kinetic Pulse */}
      <StationAnchor station={STATION_BY_ID.w1_pulse} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={86} color={PALETTE.ink} size={760} rays={16} />
        <ComicBurst frame={frame} triggerFrame={127} color={PALETTE.vermilion} size={820} rays={18} />
        <KineticToken
          text="FEEL"
          frame={frame}
          startFrame={86}
          fontSize={210}
          variant="outline"
          color={PALETTE.ink}
          strokeColor={PALETTE.ink}
          rotateFrom={-8}
        />
        <div
          style={{
            backgroundColor: PALETTE.ink,
            padding: "8px 46px",
            boxShadow: `14px 14px 0px ${PALETTE.vermilion}`,
            transform: `rotate(-3deg) scale(${(1 + kick.energy * 0.08).toFixed(4)})`,
          }}
        >
          <KineticToken
            text="THIS."
            frame={frame}
            startFrame={127}
            fontSize={196}
            color={PALETTE.ivory}
            rotateFrom={8}
          />
        </div>
      </StationAnchor>

      {/* W2 (1180, -1460): Z-Axis Zoom-Through Portal "NOW!" */}
      <StationAnchor station={STATION_BY_ID.w2_now_zoom} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={169} color={PALETTE.vermilion} size={760} rays={18} />
        <KineticToken
          text="NOW!"
          frame={frame}
          startFrame={169}
          fontSize={260}
          color={PALETTE.ink}
          rotateFrom={-10}
          activeBoost={snare.energy}
        />
        {/* Expanding Vermilion Portal Ring swallowing camera at f202 into Drop 1 */}
        {dropPortalScale > 0.002 && frame < 204 && (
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
              backgroundColor: PALETTE.vermilion,
              border: `16px solid ${PALETTE.ink}`,
              transform: `scale(${interpolate(dropPortalScale, [0, 1], [0.04, 2.9]).toFixed(3)})`,
              pointerEvents: "none",
            }}
          />
        )}
      </StationAnchor>

      {/* W3 (2520, -1460): DROP 1 VERMILION EXPLOSION — "ALL I / WANNA BE" + 205% Marquee */}
      <StationAnchor station={STATION_BY_ID.w3_c1_wanna} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={203} color={PALETTE.ivory} size={860} rays={22} />
        <ComicBurst frame={frame} triggerFrame={211} color={PALETTE.ink} size={820} rays={18} />

        <div style={{ marginBottom: 28 }}>
          <KineticMarqueeBand
            text="ALL I WANNA BE"
            separator="★"
            frame={frame}
            direction={-1}
            speed={22}
            bgColor={PALETTE.ink}
            textColor={PALETTE.ivory}
            accentColor={PALETTE.vermilion}
            fontSize={74}
            rotateDeg={-2.5}
            widthPx={2200}
          />
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
          <KineticToken
            text="ALL"
            frame={frame}
            startFrame={203}
            fontSize={210}
            color={PALETTE.ivory}
            activeBoost={kick.energy}
          />
          <KineticToken
            text="I"
            frame={frame}
            startFrame={222}
            fontSize={210}
            color={PALETTE.ink}
            rotateFrom={10}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 22,
            marginTop: 4,
          }}
        >
          <KineticToken
            text="WANNA"
            frame={frame}
            startFrame={234}
            fontSize={164}
            color={PALETTE.ivory}
            rotateFrom={-5}
          />
          <KineticToken
            text="BE"
            frame={frame}
            startFrame={251}
            fontSize={164}
            variant="outline"
            color={PALETTE.ink}
            strokeColor={PALETTE.ink}
            rotateFrom={7}
          />
        </div>
      </StationAnchor>

      {/* W4 (3860, -740): RIBBON PIERCING — Colossal "EVER" sliced by red script ribbon */}
      <StationAnchor station={STATION_BY_ID.w4_c1_ever} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={303} color={PALETTE.vermilion} size={780} rays={16} />

        {/* Colossal Anchor Word */}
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
            startFrame={296}
            fontSize={255}
            color={PALETTE.ink}
            rotateFrom={-6}
            activeBoost={kick.energy}
          />

          {/* Ribbon Piercing slicing right across EVER */}
          <div
            style={{
              position: "absolute",
              top: "44%",
              left: "50%",
              backgroundColor: PALETTE.vermilion,
              padding: "8px 54px",
              boxShadow: `12px 12px 0px ${PALETTE.ink}`,
              transform: `translate(-50%, -50%) rotate(-5deg) scaleX(${w4Ribbon.toFixed(4)})`,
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

        {/* Lower punch pair "WANNA BE" */}
        <div style={{ display: "flex", gap: 22, marginTop: 18 }}>
          <KineticToken
            text="WANNA"
            frame={frame}
            startFrame={314}
            fontSize={132}
            variant="outline"
            color={PALETTE.ink}
            strokeColor={PALETTE.ink}
          />
          <KineticToken
            text="BE"
            frame={frame}
            startFrame={336}
            fontSize={148}
            color={PALETTE.vermilion}
            activeBoost={kick.energy}
          />
        </div>
      </StationAnchor>

      {/* W5 (3480, 580): Bouncy Spring Pills "YEAH! / YEAH!" with +16 -> -12 deg snap swing */}
      <StationAnchor station={STATION_BY_ID.w5_c1_yeahs} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={379} color={PALETTE.vermilion} size={740} rays={16} />
        <ComicBurst frame={frame} triggerFrame={421} color={PALETTE.ink} size={780} rays={18} />
        <div style={{ transform: "translate3d(-72px, -18px, 0px)" }}>
          <SpringPill
            text="YEAH,"
            frame={frame}
            startFrame={374}
            bgColor={PALETTE.vermilion}
            textColor={PALETTE.ivory}
            borderColor={PALETTE.ink}
            fontSize={132}
            rotateDeg={-7}
          />
        </div>
        <div style={{ transform: "translate3d(78px, 24px, 0px)" }}>
          <SpringPill
            text="YEAH!"
            frame={frame}
            startFrame={408}
            bgColor={PALETTE.ink}
            textColor={PALETTE.ivory}
            borderColor={PALETTE.vermilion}
            fontSize={148}
            rotateDeg={8}
          />
        </div>
      </StationAnchor>

      {/* W6 (4920, 680): OBSIDIAN FLIP — "is SOMEBODY" with sweeping red marker circle */}
      <StationAnchor station={STATION_BY_ID.w6_c1_somebody} cam={cam}>
        <ComicBurst frame={frame} triggerFrame={463} color={PALETTE.vermilion} size={820} rays={20} />
        <KineticToken
          text="is"
          frame={frame}
          startFrame={444}
          fontSize={114}
          variant="script"
          color={PALETTE.vermilion}
          rotateFrom={-12}
        />
        <div
          style={{
            position: "relative",
            padding: "28px 56px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <KineticToken
            text="SOMEBODY"
            frame={frame}
            startFrame={451}
            fontSize={146}
            color={PALETTE.ivory}
            rotateFrom={-4}
            activeBoost={kick.energy}
          />
          <InkPath
            d="M 46 126 C 18 16, 704 8, 728 118 C 746 210, 92 236, 22 156 C 6 126, 54 44, 204 22"
            frame={frame}
            startFrame={455}
            durationFrames={28}
            stroke={PALETTE.vermilion}
            strokeWidth={12}
            width={750}
            height={244}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
            }}
          />
        </div>
      </StationAnchor>

      {/* W7 (4920, 1780): Monumental "to YOU" */}
      <StationAnchor station={STATION_BY_ID.w7_c1_you} cam={cam}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
          <KineticToken
            text="to"
            frame={frame}
            startFrame={488}
            fontSize={132}
            variant="script"
            color={PALETTE.ivory}
          />
          <KineticToken
            text="YOU"
            frame={frame}
            startFrame={510}
            fontSize={255}
            color={PALETTE.vermilion}
            rotateFrom={8}
            activeBoost={kick.energy}
          />
        </div>
        <InkPath
          d="M 42 22 C 210 6, 420 12, 595 24 M 96 48 C 250 34, 410 36, 548 46"
          frame={frame}
          startFrame={512}
          durationFrames={18}
          stroke={PALETTE.ivory}
          strokeWidth={9}
          width={640}
          height={64}
        />
      </StationAnchor>
    </>
  );
};
