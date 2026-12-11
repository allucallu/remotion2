import React from "react";
import { interpolate } from "remotion";
import {
  ACT_FRAMES,
  EASINGS,
  FONTS,
  LYRIC_CUES,
  PALETTE,
  SAFE_ZONE,
} from "../presets/mvConfig";
import { getKickPulse, getSnarePulse } from "../rig/beatHelpers";
import {
  ComicBurst,
  InkPath,
  KineticToken,
  SpringPill,
} from "../components/KineticWord";

interface ActProps {
  frame: number;
}

/**
 * ACT 1 (f203..f540): Drop 1 Explosion & Chorus 1.
 * - f203..f373: "ALL I WANNA BE / yeah ALL I EVER WANNA BE" with Ribbon Piercing
 * - f374..f443: Bouncy Spring Pill stamps "YEAH, YEAH"
 * - f444..f540: "is SOMEBODY to YOU" circled & underlined with animated vermilion InkPath
 */
export const Act1ChorusDrop: React.FC<ActProps> = ({ frame }) => {
  if (frame < ACT_FRAMES.drop1 || frame >= ACT_FRAMES.act2Start) return null;

  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const isDropFlash = frame < ACT_FRAMES.drop1 + 8;

  const primaryColor = isDropFlash ? PALETTE.ivory : PALETTE.ink;
  const accentColor = isDropFlash ? PALETTE.ink : PALETTE.vermilion;

  // Sub-phase 1: "All I wanna be, yeah all I ever wanna be" (f203..f373)
  const inLine12 = frame < 374;
  // Sub-phase 2: "yeah, yeah" pill bounce (f374..f443)
  const inYeahs = frame >= 374 && frame < 444;
  // Sub-phase 3: "is somebody to you" payoff (f444..f540)
  const inPayoff = frame >= 444;

  // Ribbon piercing sweep progress for "yeah" between Line 1 and Line 2
  const ribbonReveal = interpolate(frame, [268, 282], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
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
      {/* Drop 1 & Kick Impact Bursts */}
      <ComicBurst frame={frame} triggerFrame={ACT_FRAMES.drop1} color={PALETTE.ivory} size={740} rays={18} />
      <ComicBurst frame={frame} triggerFrame={ACT_FRAMES.drop1Kick} color={PALETTE.vermilion} size={700} rays={16} />
      <ComicBurst frame={frame} triggerFrame={463} color={PALETTE.vermilion} size={680} rays={16} />

      {/* SUB-PHASE 1: Ribbon-Pierced Kinetic Stack */}
      {inLine12 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            width: "100%",
          }}
        >
          {/* Line 1A: ALL I */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: 24,
            }}
          >
            <KineticToken
              text={LYRIC_CUES.chorus1Line1[0].text}
              frame={frame}
              startFrame={LYRIC_CUES.chorus1Line1[0].startFrame}
              fontSize={164}
              color={primaryColor}
              activeBoost={kick.energy}
            />
            <KineticToken
              text={LYRIC_CUES.chorus1Line1[1].text}
              frame={frame}
              startFrame={LYRIC_CUES.chorus1Line1[1].startFrame}
              fontSize={164}
              color={accentColor}
              rotateFrom={7}
              activeBoost={kick.energy}
            />
          </div>

          {/* Line 1B: WANNA BE */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: 22,
            }}
          >
            <KineticToken
              text={LYRIC_CUES.chorus1Line1[2].text}
              frame={frame}
              startFrame={LYRIC_CUES.chorus1Line1[2].startFrame}
              fontSize={152}
              color={primaryColor}
              rotateFrom={-4}
            />
            <KineticToken
              text={LYRIC_CUES.chorus1Line1[3].text}
              frame={frame}
              startFrame={LYRIC_CUES.chorus1Line1[3].startFrame}
              fontSize={152}
              color={accentColor}
              rotateFrom={5}
            />
          </div>

          {/* RIBBON PIERCING: Contrasting Vermilion Script Tape slicing between phrases */}
          {frame >= 268 && (
            <div
              style={{
                width: "96%",
                backgroundColor: accentColor,
                padding: "8px 24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 22,
                boxShadow: `9px 9px 0px ${primaryColor}`,
                transform: `rotate(-2.6deg) scaleX(${ribbonReveal.toFixed(4)})`,
                transformOrigin: "0% 50%",
                marginTop: 6,
                marginBottom: 6,
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.script,
                  fontSize: 74,
                  fontWeight: 700,
                  color: PALETTE.ivory,
                  whiteSpace: "nowrap",
                  lineHeight: 0.9,
                }}
              >
                yeah, all I
              </span>
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 18,
                  fontWeight: 700,
                  color: PALETTE.ivory,
                  letterSpacing: "0.2em",
                  whiteSpace: "nowrap",
                  opacity: 0.9,
                }}
              >
                {"/// 01"}
              </span>
            </div>
          )}

          {/* Line 2: EVER WANNA BE */}
          {frame >= 298 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
              }}
            >
              <KineticToken
                text="EVER"
                frame={frame}
                startFrame={302}
                fontSize={164}
                color={primaryColor}
                rotateFrom={4}
                activeBoost={snare.energy}
              />
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "center",
                  gap: 20,
                }}
              >
                <KineticToken
                  text="WANNA"
                  frame={frame}
                  startFrame={314}
                  fontSize={132}
                  variant="outline"
                  color={primaryColor}
                  strokeColor={primaryColor}
                  rotateFrom={-5}
                />
                <KineticToken
                  text="BE"
                  frame={frame}
                  startFrame={336}
                  fontSize={148}
                  color={accentColor}
                  rotateFrom={6}
                  activeBoost={kick.energy}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-PHASE 2: Bouncy Spring Pill Stamps ("YEAH, YEAH") */}
      {inYeahs && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 34,
            transform: `rotate(${(snare.energy * snare.signedDirection * 3).toFixed(2)}deg)`,
          }}
        >
          <div style={{ transform: "translate3d(-44px, 0px, 0px)" }}>
            <SpringPill
              text="YEAH,"
              frame={frame}
              startFrame={374}
              bgColor={PALETTE.vermilion}
              textColor={PALETTE.ivory}
              borderColor={PALETTE.ink}
              fontSize={118}
              rotateDeg={-6}
            />
          </div>
          <div style={{ transform: "translate3d(48px, 0px, 0px)" }}>
            <SpringPill
              text="YEAH!"
              frame={frame}
              startFrame={408}
              bgColor={PALETTE.ink}
              textColor={PALETTE.ivory}
              borderColor={PALETTE.vermilion}
              fontSize={132}
              rotateDeg={5}
            />
          </div>
          <InkPath
            d="M 40 30 Q 190 5, 340 34 T 620 20"
            frame={frame}
            startFrame={380}
            durationFrames={44}
            stroke={PALETTE.vermilion}
            strokeWidth={8}
            width={660}
            height={54}
          />
        </div>
      )}

      {/* SUB-PHASE 3: Payoff "is SOMEBODY to YOU" with Editorial Marker Circle & Underline */}
      {inPayoff && (
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            width: "100%",
          }}
        >
          <KineticToken
            text="is"
            frame={frame}
            startFrame={444}
            fontSize={96}
            variant="script"
            color={PALETTE.vermilion}
            rotateFrom={-8}
          />

          {/* SOMEBODY circled with live evolvePath hand-drawn vermilion loop */}
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "28px 54px",
            }}
          >
            <KineticToken
              text="SOMEBODY"
              frame={frame}
              startFrame={451}
              fontSize={134}
              color={PALETTE.ink}
              rotateFrom={-3}
              activeBoost={kick.energy}
            />
            <InkPath
              d="M 46 122 C 20 18, 676 8, 700 116 C 718 204, 88 228, 22 152 C 8 124, 52 44, 194 22"
              frame={frame}
              startFrame={456}
              durationFrames={32}
              stroke={PALETTE.vermilion}
              strokeWidth={10}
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

          {/* "to YOU" paired Script × Colossal Display */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "center",
              gap: 28,
              marginTop: 8,
            }}
          >
            <KineticToken
              text="to"
              frame={frame}
              startFrame={482}
              fontSize={114}
              variant="script"
              color={PALETTE.ink}
              rotateFrom={-6}
            />
            <KineticToken
              text="YOU"
              frame={frame}
              startFrame={510}
              fontSize={196}
              color={PALETTE.vermilion}
              rotateFrom={5}
              activeBoost={kick.energy}
            />
          </div>

          {/* Animated Vermilion Double Underline beneath YOU */}
          <InkPath
            d="M 110 24 C 240 10, 420 12, 570 22 M 160 44 C 280 34, 410 34, 535 42"
            frame={frame}
            startFrame={512}
            durationFrames={20}
            stroke={PALETTE.ink}
            strokeWidth={7}
            width={680}
            height={58}
          />
        </div>
      )}
    </div>
  );
};
