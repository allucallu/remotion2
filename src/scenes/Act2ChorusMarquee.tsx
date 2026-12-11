import React from "react";
import { interpolate } from "remotion";
import {
  ACT_FRAMES,
  EASINGS,
  FONTS,
  PALETTE,
  SAFE_ZONE,
} from "../presets/mvConfig";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";
import {
  ComicBurst,
  InkPath,
  KineticToken,
  PerspectiveFloorEcho,
  SpringPill,
} from "../components/KineticWord";

interface ActProps {
  frame: number;
}

/**
 * ACT 2 (f540..f898): Whip-Pan Arrival -> Kinetic Marquee + 3D Orbit-Tilt Editorial Card
 * -> 3D Perspective Floor Echo on "SOMEBODY TO YOU" -> Z-Axis Zoom-Through Iris Ring into Act 3!
 */
export const Act2ChorusMarquee: React.FC<ActProps> = ({ frame }) => {
  if (frame < ACT_FRAMES.act2Start || frame >= ACT_FRAMES.act3Start) return null;

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  const inMarquee = frame < 710;
  const inYeahs = frame >= 710 && frame < 776;
  const inPayoff = frame >= 776;

  // Opposing Kinetic Marquee speeds
  const marqueeLeft = -((frame - ACT_FRAMES.act2Start) * 9.5) % 920;
  const marqueeRight = ((frame - ACT_FRAMES.act2Start) * 10.5) % 920 - 920;

  // Expanding Z-Axis Zoom-Through Vermilion Iris Ring (f874..f898) bridging seamlessly into Dark Act 3
  const irisProgress = interpolate(frame, [874, 898], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_ZONE.left,
        top: SAFE_ZONE.top,
        width: SAFE_ZONE.width,
        height: SAFE_ZONE.height,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ComicBurst frame={frame} triggerFrame={630} color={PALETTE.vermilion} size={660} rays={14} />
      <ComicBurst frame={frame} triggerFrame={797} color={PALETTE.ink} size={700} rays={16} />

      {/* SUB-PHASE 1: Opposing Kinetic Marquee Bands + Framed 3D Editorial Hero */}
      {inMarquee && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            width: "100%",
          }}
        >
          {/* Upper Kinetic Marquee Band (sliding left) */}
          <div
            style={{
              width: "90%",
              overflow: "hidden",
              backgroundColor: PALETTE.ink,
              padding: "10px 0",
              transform: "rotate(-1.8deg)",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 44,
                whiteSpace: "nowrap",
                transform: `translate3d(${marqueeLeft.toFixed(1)}px, 0px, 0px)`,
                fontFamily: FONTS.display,
                fontSize: 44,
                color: PALETTE.ivory,
                letterSpacing: "0.06em",
              }}
            >
              <span>ALL I WANNA BE</span>
              <span style={{ color: PALETTE.vermilion }}>★</span>
              <span>ALL I WANNA BE</span>
              <span style={{ color: PALETTE.vermilion }}>★</span>
              <span>ALL I WANNA BE</span>
              <span style={{ color: PALETTE.vermilion }}>★</span>
              <span>ALL I WANNA BE</span>
            </div>
          </div>

          {/* Center Tactile Editorial Zine Card */}
          <div
            style={{
              width: "88%",
              backgroundColor: PALETTE.ivory,
              border: `5px solid ${PALETTE.ink}`,
              boxShadow: `12px 12px 0px ${PALETTE.vermilion}`,
              padding: "32px 24px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
              transform: `scale(${(1 + kick.energy * 0.035).toFixed(4)}) rotate(${(snare.energy * snare.signedDirection * 2.0).toFixed(2)}deg)`,
            }}
          >
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                fontFamily: FONTS.mono,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: PALETTE.vermilion,
                marginBottom: 4,
              }}
            >
              <span>REPRISE // 02</span>
              <span>CHORUS LOOP</span>
            </div>

            {frame < 606 ? (
              <>
                <div style={{ display: "flex", gap: 20, alignItems: "baseline" }}>
                  <KineticToken
                    text="ALL"
                    frame={frame}
                    startFrame={540}
                    fontSize={146}
                    color={PALETTE.ink}
                  />
                  <KineticToken
                    text="I"
                    frame={frame}
                    startFrame={565}
                    fontSize={146}
                    color={PALETTE.vermilion}
                  />
                </div>
                <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
                  <KineticToken
                    text="WANNA"
                    frame={frame}
                    startFrame={569}
                    fontSize={138}
                    color={PALETTE.ink}
                    rotateFrom={-4}
                  />
                  <KineticToken
                    text="BE"
                    frame={frame}
                    startFrame={587}
                    fontSize={138}
                    color={PALETTE.vermilion}
                    rotateFrom={5}
                  />
                </div>
              </>
            ) : (
              <>
                <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
                  <KineticToken
                    text="yeah"
                    frame={frame}
                    startFrame={606}
                    fontSize={92}
                    variant="script"
                    color={PALETTE.vermilion}
                    rotateFrom={-8}
                  />
                  <KineticToken
                    text="ALL I"
                    frame={frame}
                    startFrame={612}
                    fontSize={124}
                    color={PALETTE.ink}
                  />
                </div>
                <KineticToken
                  text="EVER"
                  frame={frame}
                  startFrame={637}
                  fontSize={164}
                  color={PALETTE.vermilion}
                  rotateFrom={4}
                  activeBoost={kick.energy}
                />
                <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
                  <KineticToken
                    text="WANNA"
                    frame={frame}
                    startFrame={655}
                    fontSize={128}
                    color={PALETTE.ink}
                  />
                  <KineticToken
                    text="BE"
                    frame={frame}
                    startFrame={672}
                    fontSize={128}
                    variant="outline"
                    color={PALETTE.ink}
                    strokeColor={PALETTE.ink}
                  />
                </div>
              </>
            )}
          </div>

          {/* Lower Kinetic Marquee Band (sliding right — opposing direction) */}
          <div
            style={{
              width: "90%",
              overflow: "hidden",
              backgroundColor: PALETTE.vermilion,
              padding: "10px 0",
              transform: "rotate(1.8deg)",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 44,
                whiteSpace: "nowrap",
                transform: `translate3d(${marqueeRight.toFixed(1)}px, 0px, 0px)`,
                fontFamily: FONTS.display,
                fontSize: 44,
                color: PALETTE.ivory,
                letterSpacing: "0.06em",
              }}
            >
              <span>EVER WANNA BE</span>
              <span>///</span>
              <span>EVER WANNA BE</span>
              <span>///</span>
              <span>EVER WANNA BE</span>
              <span>///</span>
              <span>EVER WANNA BE</span>
            </div>
          </div>
        </div>
      )}

      {/* SUB-PHASE 2: High-Contrast Bouncy Spring Pills ("YEAH, YEAH") */}
      {inYeahs && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 28,
          }}
        >
          <SpringPill
            text="YEAH,"
            frame={frame}
            startFrame={710}
            bgColor={PALETTE.ink}
            textColor={PALETTE.ivory}
            borderColor={PALETTE.vermilion}
            fontSize={124}
            rotateDeg={5}
          />
          <SpringPill
            text="YEAH!"
            frame={frame}
            startFrame={744}
            bgColor={PALETTE.vermilion}
            textColor={PALETTE.ivory}
            borderColor={PALETTE.ink}
            fontSize={138}
            rotateDeg={-5}
          />
        </div>
      )}

      {/* SUB-PHASE 3: 3D Perspective Floor Echo on "IS SOMEBODY TO YOU" */}
      {inPayoff && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
        >
          <KineticToken
            text="is"
            frame={frame}
            startFrame={776}
            fontSize={94}
            variant="script"
            color={PALETTE.vermilion}
          />
          <KineticToken
            text="SOMEBODY"
            frame={frame}
            startFrame={796}
            fontSize={156}
            color={PALETTE.ink}
            activeBoost={kick.energy}
          />
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 24,
              marginTop: 6,
            }}
          >
            <KineticToken
              text="to"
              frame={frame}
              startFrame={818}
              fontSize={114}
              variant="script"
              color={PALETTE.ink}
            />
            <KineticToken
              text="YOU"
              frame={frame}
              startFrame={850}
              fontSize={188}
              color={PALETTE.vermilion}
              activeBoost={kick.energy}
            />
          </div>

          <InkPath
            d="M 80 18 L 620 18"
            frame={frame}
            startFrame={850}
            durationFrames={18}
            stroke={PALETTE.ink}
            strokeWidth={8}
            width={700}
            height={36}
          />

          {/* 3D Perspective Floor Echo */}
          <PerspectiveFloorEcho
            text="SOMEBODY"
            frame={frame}
            startFrame={800}
            fontSize={132}
            color={PALETTE.ink}
            opacity={0.26}
          />
        </div>
      )}

      {/* Z-Axis Zoom-Through Dark Ink Iris Ring transitioning into Act 3 (f874..f898) */}
      {irisProgress > 0.001 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 240,
            height: 240,
            marginLeft: -120,
            marginTop: -120,
            borderRadius: "50%",
            backgroundColor: PALETTE.ink,
            border: `18px solid ${PALETTE.vermilion}`,
            transform: `scale(${interpolate(irisProgress, [0, 1], [0.05, 11.5]).toFixed(3)})`,
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );
};
