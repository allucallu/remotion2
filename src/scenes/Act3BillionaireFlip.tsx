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
} from "../components/KineticWord";

interface ActProps {
  frame: number;
}

/**
 * ACT 3 (f898..f1199): Dark-Mode Ink Inversion ("Everybody's trying to be a billionaire /
 * But every time I look at you I just don't care").
 * Features animated vermilion strikethrough across BILLIONAIRE on kick f1007 and
 * high-impact boxed slam on "I JUST DON'T CARE." at huge kick f1132 (strength 0.936).
 */
export const Act3BillionaireFlip: React.FC<ActProps> = ({ frame }) => {
  const { fps } = useVideoConfig();
  if (frame < ACT_FRAMES.act3Start || frame >= ACT_FRAMES.act4Start) return null;

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);

  const inBillionaire = frame < 1048;
  const inLookAtYou = frame >= 1048 && frame < 1128;
  const inDontCare = frame >= 1128;

  // Stamp slam spring for "I JUST DON'T CARE." triggered at f1132
  const slamSpring = spring({
    frame: Math.max(0, frame - ACT_FRAMES.dontCareSlam),
    fps,
    config: { mass: 0.72, stiffness: 260, damping: 12 },
  });

  const slamScale = interpolate(slamSpring, [0, 1], [1.45, 1]);
  const slamRot = interpolate(slamSpring, [0, 1], [-9, -2.5]);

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
      {/* Heavy Kick / Snare Radial Bursts */}
      <ComicBurst frame={frame} triggerFrame={965} color={PALETTE.vermilion} size={680} rays={16} />
      <ComicBurst frame={frame} triggerFrame={ACT_FRAMES.billionaireSlash} color={PALETTE.ivory} size={720} rays={18} />
      <ComicBurst frame={frame} triggerFrame={ACT_FRAMES.dontCareSlam} color={PALETTE.vermilion} size={760} rays={20} />

      {/* SUB-PHASE 1: "EVERYBODY'S TRYING TO BE A BILLIONAIRE" + Red Marker Cross-Out */}
      {inBillionaire && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
            width: "100%",
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.24em",
              color: PALETTE.vermilion,
              whiteSpace: "nowrap",
            }}
          >
            {"/// STATUS CHECK"}
          </div>

          <KineticToken
            text="EVERYBODY'S"
            frame={frame}
            startFrame={898}
            fontSize={122}
            color={PALETTE.ivory}
            rotateFrom={-4}
          />

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: 18,
            }}
          >
            <KineticToken
              text="TRYING"
              frame={frame}
              startFrame={934}
              fontSize={96}
              variant="outline"
              color={PALETTE.ivory}
              strokeColor={PALETTE.ivory}
            />
            <KineticToken
              text="TO"
              frame={frame}
              startFrame={940}
              fontSize={96}
              color={PALETTE.ivory}
            />
            <KineticToken
              text="BE"
              frame={frame}
              startFrame={952}
              fontSize={96}
              color={PALETTE.vermilion}
            />
            <KineticToken
              text="A"
              frame={frame}
              startFrame={972}
              fontSize={96}
              variant="script"
              color={PALETTE.ivory}
            />
          </div>

          {/* BILLIONAIRE with bold animated vermilion cross-out X slash at kick f1007 */}
          {frame >= 975 && (
            <div
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px 26px",
                border: `4px solid ${PALETTE.ivory}`,
                marginTop: 10,
                transform: `scale(${(1 + kick.energy * 0.04).toFixed(4)}) rotate(-1.8deg)`,
              }}
            >
              <KineticToken
                text="BILLIONAIRE"
                frame={frame}
                startFrame={977}
                fontSize={124}
                color={PALETTE.ivory}
                rotateFrom={4}
              />

              {/* Red Marker Diagonal Strikethrough 1 */}
              <InkPath
                d="M 16 116 C 180 86, 460 54, 676 26"
                frame={frame}
                startFrame={ACT_FRAMES.billionaireSlash}
                durationFrames={14}
                stroke={PALETTE.vermilion}
                strokeWidth={14}
                width={692}
                height={140}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                }}
              />
              {/* Red Marker Diagonal Strikethrough 2 */}
              <InkPath
                d="M 38 30 C 210 64, 480 94, 658 118"
                frame={frame}
                startFrame={ACT_FRAMES.billionaireSlash + 9}
                durationFrames={13}
                stroke={PALETTE.vermilion}
                strokeWidth={11}
                width={692}
                height={140}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* SUB-PHASE 2: Rapid Vertical Kinetic Staircase "but EVERY TIME I LOOK AT YOU" */}
      {inLookAtYou && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
            <KineticToken
              text="but"
              frame={frame}
              startFrame={1050}
              fontSize={96}
              variant="script"
              color={PALETTE.vermilion}
              rotateFrom={-10}
            />
            <KineticToken
              text="EVERY"
              frame={frame}
              startFrame={1057}
              fontSize={126}
              color={PALETTE.ivory}
            />
            <KineticToken
              text="TIME"
              frame={frame}
              startFrame={1076}
              fontSize={126}
              color={PALETTE.vermilion}
            />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 20,
              transform: `rotate(${(snare.energy * snare.signedDirection * 2.5).toFixed(2)}deg)`,
            }}
          >
            <KineticToken
              text="I"
              frame={frame}
              startFrame={1090}
              fontSize={132}
              variant="outline"
              color={PALETTE.ivory}
              strokeColor={PALETTE.ivory}
            />
            <KineticToken
              text="LOOK"
              frame={frame}
              startFrame={1094}
              fontSize={152}
              color={PALETTE.ivory}
              rotateFrom={5}
            />
            <KineticToken
              text="AT"
              frame={frame}
              startFrame={1108}
              fontSize={114}
              variant="script"
              color={PALETTE.vermilion}
            />
          </div>

          {/* Highlighted YOU Block */}
          {frame >= 1116 && (
            <div
              style={{
                backgroundColor: PALETTE.ivory,
                padding: "8px 46px",
                boxShadow: `10px 10px 0px ${PALETTE.vermilion}`,
                transform: `rotate(-3deg) scale(${interpolate(frame, [1116, 1126], [0.7, 1.05], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: EASINGS.punchIn,
                }).toFixed(3)})`,
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 162,
                  lineHeight: 0.94,
                  color: PALETTE.ink,
                  whiteSpace: "nowrap",
                }}
              >
                YOU
              </span>
            </div>
          )}
        </div>
      )}

      {/* SUB-PHASE 3: Massive Beat-Slam Box "I JUST DON'T CARE." at Kick f1132 */}
      {inDontCare && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
            transform: `scale(${slamScale.toFixed(4)}) rotate(${slamRot.toFixed(2)}deg)`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 24,
            }}
          >
            <KineticToken
              text="I"
              frame={frame}
              startFrame={1128}
              fontSize={134}
              color={PALETTE.ivory}
            />
            <KineticToken
              text="JUST"
              frame={frame}
              startFrame={1132}
              fontSize={156}
              color={PALETTE.vermilion}
              activeBoost={kick.energy}
            />
          </div>

          {/* High-contrast Vermilion Punch Box */}
          <div
            style={{
              backgroundColor: PALETTE.vermilion,
              border: `6px solid ${PALETTE.ivory}`,
              boxShadow: `14px 14px 0px ${PALETTE.ivory}`,
              padding: "20px 38px",
              display: "flex",
              alignItems: "baseline",
              gap: 22,
            }}
          >
            <KineticToken
              text="DON'T"
              frame={frame}
              startFrame={1159}
              fontSize={126}
              color={PALETTE.ivory}
              rotateFrom={-4}
            />
            <KineticToken
              text="CARE."
              frame={frame}
              startFrame={1180}
              fontSize={126}
              color={PALETTE.ink}
              rotateFrom={4}
            />
          </div>

          <InkPath
            d="M 40 28 C 200 10, 420 12, 620 26"
            frame={frame}
            startFrame={1136}
            durationFrames={20}
            stroke={PALETTE.ivory}
            strokeWidth={7}
            width={660}
            height={42}
          />
        </div>
      )}
    </div>
  );
};
