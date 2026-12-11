import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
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
 * ACT 4 (f1199..f1534): Vertical Whip-Pan Arrival -> Final Anthem Escalation
 * -> FULL VERMILION COLOR-BLOCK CLIMAX right at Song Max Kick (f1467, strength 1.000)!
 */
export const Act4ClimaxAnthem: React.FC<ActProps> = ({ frame }) => {
  const { fps } = useVideoConfig();
  if (frame < ACT_FRAMES.act4Start || frame >= ACT_FRAMES.act5Start) return null;

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  const inBuild1 = frame < 1378;
  const inYeahs = frame >= 1378 && frame < 1447;
  const inClimax = frame >= 1447;
  const isVermilionClimax = frame >= ACT_FRAMES.climaxPeak - 4;

  // Monumental Climax Pop Spring triggered right at f1463 ("SOMEBODY" + f1467 max kick)
  const climaxPop = spring({
    frame: Math.max(0, frame - (ACT_FRAMES.climaxPeak - 4)),
    fps,
    config: { mass: 0.75, stiffness: 245, damping: 12 },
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
      {/* Climax Starbursts on Major Kicks */}
      <ComicBurst frame={frame} triggerFrame={1299} color={PALETTE.vermilion} size={660} rays={14} />
      <ComicBurst frame={frame} triggerFrame={1383} color={PALETTE.ink} size={700} rays={16} />
      <ComicBurst
        frame={frame}
        triggerFrame={ACT_FRAMES.climaxPeak}
        color={PALETTE.ivory}
        size={780}
        rays={24}
      />
      <ComicBurst
        frame={frame}
        triggerFrame={1510}
        color={PALETTE.ink}
        size={740}
        rays={20}
      />

      {/* SUB-PHASE 1: "'Cause ALL I WANNA BE / yeah ALL I EVER WANNA BE" */}
      {inBuild1 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            width: "100%",
          }}
        >
          {/* Line 1: 'Cause ALL I WANNA BE */}
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <KineticToken
              text="'Cause"
              frame={frame}
              startFrame={1199}
              fontSize={96}
              variant="script"
              color={PALETTE.vermilion}
              rotateFrom={-8}
            />
            <KineticToken
              text="ALL"
              frame={frame}
              startFrame={1220}
              fontSize={148}
              color={PALETTE.ink}
            />
            <KineticToken
              text="I"
              frame={frame}
              startFrame={1232}
              fontSize={148}
              color={PALETTE.vermilion}
            />
          </div>

          <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
            <KineticToken
              text="WANNA"
              frame={frame}
              startFrame={1237}
              fontSize={144}
              color={PALETTE.ink}
            />
            <KineticToken
              text="BE"
              frame={frame}
              startFrame={1256}
              fontSize={144}
              color={PALETTE.vermilion}
              activeBoost={kick.energy}
            />
          </div>

          {/* Sweeping Editorial Ink Divider */}
          <InkPath
            d="M 28 24 C 190 4, 460 44, 650 18"
            frame={frame}
            startFrame={1272}
            durationFrames={24}
            stroke={PALETTE.vermilion}
            strokeWidth={9}
            width={680}
            height={48}
          />

          {/* Line 2: yeah ALL I EVER WANNA BE */}
          {frame >= 1277 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                transform: `rotate(${(snare.energy * snare.signedDirection * 2.5).toFixed(2)}deg)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                <KineticToken
                  text="yeah"
                  frame={frame}
                  startFrame={1277}
                  fontSize={88}
                  variant="script"
                  color={PALETTE.vermilion}
                />
                <KineticToken
                  text="ALL I"
                  frame={frame}
                  startFrame={1283}
                  fontSize={118}
                  color={PALETTE.ink}
                />
                <KineticToken
                  text="EVER"
                  frame={frame}
                  startFrame={1308}
                  fontSize={144}
                  color={PALETTE.vermilion}
                  activeBoost={kick.energy}
                />
              </div>

              <div
                style={{
                  backgroundColor: PALETTE.ink,
                  padding: "10px 38px",
                  boxShadow: `10px 10px 0px ${PALETTE.vermilion}`,
                  transform: `rotate(-1.8deg) scale(${interpolate(frame, [1322, 1344], [0.82, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: EASINGS.punchIn,
                  }).toFixed(3)})`,
                  display: "flex",
                  gap: 20,
                  alignItems: "baseline",
                }}
              >
                <KineticToken
                  text="WANNA"
                  frame={frame}
                  startFrame={1322}
                  fontSize={128}
                  color={PALETTE.ivory}
                />
                <KineticToken
                  text="BE"
                  frame={frame}
                  startFrame={1342}
                  fontSize={128}
                  color={PALETTE.vermilion}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-PHASE 2: Pre-Climax Launching Pills ("YEAH, YEAH") */}
      {inYeahs && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 32,
          }}
        >
          <SpringPill
            text="YEAH,"
            frame={frame}
            startFrame={1378}
            bgColor={PALETTE.vermilion}
            textColor={PALETTE.ivory}
            borderColor={PALETTE.ink}
            fontSize={132}
            rotateDeg={-6}
          />
          <SpringPill
            text="YEAH!"
            frame={frame}
            startFrame={1416}
            bgColor={PALETTE.ink}
            textColor={PALETTE.ivory}
            borderColor={PALETTE.vermilion}
            fontSize={148}
            rotateDeg={6}
          />
        </div>
      )}

      {/* SUB-PHASE 3: FULL-CANVAS VERMILION CLIMAX PEAK ("IS SOMEBODY TO YOU") */}
      {inClimax && (
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            width: "100%",
          }}
        >
          <KineticToken
            text="is"
            frame={frame}
            startFrame={1447}
            fontSize={106}
            variant="script"
            color={isVermilionClimax ? PALETTE.ink : PALETTE.vermilion}
          />

          {/* Monumental SOMEBODY with Double-Loop Editorial Halo */}
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "28px 54px",
              transform: isVermilionClimax
                ? `scale(${interpolate(climaxPop, [0, 1], [1.18, 1]).toFixed(4)})`
                : undefined,
            }}
          >
            {/* Offset Hard Ink Drop Echo */}
            {isVermilionClimax && (
              <span
                style={{
                  position: "absolute",
                  fontFamily: FONTS.display,
                  fontSize: 132,
                  lineHeight: 0.94,
                  color: PALETTE.ink,
                  whiteSpace: "nowrap",
                  transform: "translate3d(9px, 9px, 0px)",
                  opacity: 0.92,
                }}
              >
                SOMEBODY
              </span>
            )}

            <KineticToken
              text="SOMEBODY"
              frame={frame}
              startFrame={1463}
              fontSize={132}
              color={isVermilionClimax ? PALETTE.ivory : PALETTE.ink}
              activeBoost={kick.energy}
            />

            {/* Double Halo Circle (evolvePath) cleanly surrounding SOMEBODY */}
            <InkPath
              d="M 44 120 C 18 16, 678 10, 702 114 C 718 202, 86 226, 22 148 C 8 122, 54 44, 198 22"
              frame={frame}
              startFrame={1467}
              durationFrames={26}
              stroke={PALETTE.ink}
              strokeWidth={11}
              width={720}
              height={232}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
              }}
            />
          </div>

          {/* Monumental "to YOU" Band */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: 26,
              marginTop: 8,
            }}
          >
            <KineticToken
              text="to"
              frame={frame}
              startFrame={1487}
              fontSize={122}
              variant="script"
              color={PALETTE.ivory}
            />
            {frame >= 1510 && (
              <div
                style={{
                  backgroundColor: PALETTE.ink,
                  padding: "6px 46px",
                  boxShadow: `12px 12px 0px ${PALETTE.ivory}`,
                  transform: `rotate(-3deg) scale(${(1 + kick.energy * 0.06).toFixed(4)})`,
                }}
              >
                <KineticToken
                  text="YOU"
                  frame={frame}
                  startFrame={1510}
                  fontSize={188}
                  color={PALETTE.ivory}
                />
              </div>
            )}
          </div>

          {/* 3D Perspective Floor Echo on Climax */}
          <PerspectiveFloorEcho
            text="TO YOU"
            frame={frame}
            startFrame={1510}
            fontSize={138}
            color={PALETTE.ink}
            opacity={0.34}
          />
        </div>
      )}
    </div>
  );
};
