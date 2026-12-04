import React from "react";
import { AbsoluteFill, interpolate, spring, useVideoConfig } from "remotion";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { getHeroRect } from "../core/heroRect";
import { useStage } from "../core/stage";
import type { SceneKind, TransitionDir, TransitionKind } from "../core/types";
import { FlashFrame } from "../fx/Effects";
import { BandsGlitchLayer, GlassShatterLayer, LiquidWipeLayer } from "../fx/HeavyFX";
import {
  BurstParticles,
  ChromaSplit,
  LightLeakOverlay,
  RadialTrails,
  ShockwaveRing,
  SpeedLines,
} from "../fx/OpticalFX";

export interface UITransitionProps {
  kind: TransitionKind;
  localFrame: number; // 0 .. durationFrames
  durationFrames: number;
  anticFrames: number;
  actionFrames: number;
  impactFrames: number;
  dir: TransitionDir;
  outgoingScene: SceneKind;
  incomingScene: SceneKind;
  keyword?: string;
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
  seed: string;
}

/**
 * PRD-REV2 Part D1: Shared 3-Phase Transition State.
 * - Phase 1 (Anticipation: 0 .. anticFrames): scale 1 -> 0.97, brightness 1 -> 0.85, chroma 0 -> 2px
 * - Phase 2 (Action: anticFrames .. impactOffset): E.expoIn explosive acceleration
 * - Phase 3 (Impact: impactOffset .. duration): 2-frame hit-stop, 2-frame flash, overshoot spring
 */
function computePhases(
  localFrame: number,
  anticFrames: number,
  actionFrames: number,
  impactFrames: number,
  fps: number
) {
  const impactOffset = anticFrames + actionFrames;

  const anticP =
    anticFrames > 0
      ? interpolate(localFrame, [0, anticFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const actionLinear =
    actionFrames > 0
      ? interpolate(localFrame, [anticFrames, impactOffset], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : localFrame >= impactOffset
      ? 1
      : 0;
  const actionP =
    actionLinear <= 0 ? 0 : actionLinear >= 1 ? 1 : E.expoIn(actionLinear);

  const dt = localFrame - impactOffset;
  const isPostImpact = dt >= 0;
  const isHitStop = dt >= 0 && dt < 2;
  const settledDt = Math.max(0, dt - 2);
  const impactSpring = isPostImpact
    ? spring({
        frame: settledDt,
        fps,
        config: SPRING.impact,
      })
    : 0;
  const impactLinear = isPostImpact
    ? interpolate(dt, [0, Math.max(1, impactFrames)], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const flashOp =
    dt === 0 ? 0.92 : dt === 1 ? 0.62 : dt === 2 ? 0.24 : 0;

  const anticScale = localFrame <= anticFrames ? 1 - 0.03 * anticP : 0.97;
  const anticBrightness = localFrame <= anticFrames ? 1 - 0.15 * anticP : 0.85;
  const anticChroma = localFrame <= anticFrames ? 2.2 * anticP : 2.2;

  return {
    impactOffset,
    anticP,
    actionLinear,
    actionP,
    dt,
    isPostImpact,
    isHitStop,
    impactSpring,
    impactLinear,
    flashOp,
    anticScale,
    anticBrightness,
    anticChroma,
  };
}

/**
 * PRD-REV2 Part D3: Complete 12-transition 3-phase epic engine.
 */
export const UITransition: React.FC<UITransitionProps> = ({
  kind,
  localFrame,
  durationFrames,
  anticFrames,
  actionFrames,
  impactFrames,
  dir,
  outgoingScene,
  incomingScene,
  keyword = "YOU",
  outgoing,
  incoming,
  seed,
}) => {
  const stage = useStage();
  const { fps } = useVideoConfig();

  const ph = computePhases(localFrame, anticFrames, actionFrames, impactFrames, fps);

  // =========================================================================
  // #1. zoomThroughRadial (20f)
  // =========================================================================
  if (kind === "zoomThroughRadial") {
    const outScale = ph.anticScale + ph.actionP * 3.8;
    const outRot = ph.actionP * 11;
    const outBlur = ph.actionLinear * 14;
    const outChroma = ph.anticChroma + ph.actionP * 18;
    const trailIntensity = ph.isPostImpact
      ? Math.max(0, 1 - ph.impactLinear * 2.2)
      : ph.actionLinear * 0.95;

    const inScale = Math.max(1.0, interpolate(ph.impactSpring, [0, 1], [1.3, 1.0]));
    const inBlur = ph.isPostImpact ? Math.max(0, (1 - ph.impactLinear * 1.8) * 10) : 10;
    const inChroma = ph.isPostImpact ? Math.max(0, (1 - ph.impactLinear * 1.7) * 16) : 0;

    const speedIntensity = ph.isPostImpact
      ? Math.max(0, 1 - ph.impactLinear * 1.5)
      : Math.pow(ph.actionLinear, 1.4);

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#090b10" }}>
        {!ph.isPostImpact ? (
          <>
            <AbsoluteFill style={{ transform: "scale(1.08)", filter: "blur(14px) brightness(0.82)" }}>
              {outgoing}
            </AbsoluteFill>
            <ChromaSplit offsetPx={outChroma}>
              <AbsoluteFill
                style={{
                  filter: `brightness(${ph.anticBrightness.toFixed(2)})${
                    outBlur > 0.3 ? ` blur(${outBlur.toFixed(1)}px)` : ""
                  }`,
                  transform: `rotateZ(${outRot.toFixed(2)}deg)`,
                }}
              >
                <RadialTrails intensity={trailIntensity} scaleBase={outScale} origin="50% 44%">
                  {outgoing}
                </RadialTrails>
              </AbsoluteFill>
            </ChromaSplit>
          </>
        ) : (
          <ChromaSplit offsetPx={inChroma}>
            <AbsoluteFill
              style={{
                transformOrigin: "50% 44%",
                transform: `scale(${inScale.toFixed(3)})`,
                filter: inBlur > 0.3 ? `blur(${inBlur.toFixed(1)}px)` : "none",
              }}
            >
              {incoming}
            </AbsoluteFill>
          </ChromaSplit>
        )}

        <SpeedLines intensity={speedIntensity} mode="radial" seed={`${seed}-zl`} />
        {ph.isPostImpact && <BurstParticles progress={ph.impactLinear} seed={`${seed}-zp`} />}
        <FlashFrame opacity={ph.flashOp} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #2. whipPan (16f)
  // =========================================================================
  if (kind === "whipPan") {
    const isVert = dir === "up" || dir === "down";
    const sign = dir === "left" || dir === "up" ? -1 : 1;
    const axisLen = isVert ? stage.H : stage.W;

    const anticPull = -sign * 0.035 * axisLen * ph.anticP;
    const actionTravel = sign * axisLen * ph.actionP;
    const outOffset =
      localFrame <= anticFrames ? anticPull : anticPull * (1 - ph.actionP) + actionTravel;

    const inStartOffset = -sign * axisLen * 0.24;
    const inOffset = interpolate(ph.impactSpring, [0, 1], [inStartOffset, 0]);

    const velocity = ph.isPostImpact
      ? Math.max(0, 1 - ph.impactLinear * 1.9)
      : Math.pow(ph.actionLinear, 1.15);
    const blurPx = velocity * 16;
    const skewDeg = isVert ? 0 : -sign * velocity * 10;
    const stretch = 1 + velocity * 0.14;
    const chroma = ph.isPostImpact ? velocity * 14 : ph.anticChroma + ph.actionP * 14;

    const outTransform = isVert
      ? `translateY(${outOffset.toFixed(1)}px) scaleY(${stretch.toFixed(3)}) scale(${ph.anticScale.toFixed(3)})`
      : `translateX(${outOffset.toFixed(1)}px) skewX(${skewDeg.toFixed(2)}deg) scaleX(${stretch.toFixed(3)}) scale(${ph.anticScale.toFixed(3)})`;
    const inTransform = isVert
      ? `translateY(${inOffset.toFixed(1)}px) scale(${(1.04 + velocity * 0.08).toFixed(3)})`
      : `translateX(${inOffset.toFixed(1)}px) skewX(${(skewDeg * 0.55).toFixed(2)}deg) scale(${(1.06 + velocity * 0.1).toFixed(3)})`;

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0e1017" }}>
        {!ph.isPostImpact ? (
          <>
            <AbsoluteFill
              style={{
                transform: isVert
                  ? `translateY(${(outOffset - sign * axisLen).toFixed(1)}px) scale(1.06)`
                  : `translateX(${(outOffset - sign * axisLen).toFixed(1)}px) scale(1.06)`,
                filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : "none",
              }}
            >
              {incoming}
            </AbsoluteFill>
            <ChromaSplit offsetPx={chroma}>
              <AbsoluteFill
                style={{
                  transform: outTransform,
                  filter: `brightness(${ph.anticBrightness.toFixed(2)})${
                    blurPx > 0.3 ? ` blur(${blurPx.toFixed(1)}px)` : ""
                  }`,
                }}
              >
                {outgoing}
              </AbsoluteFill>
            </ChromaSplit>
          </>
        ) : (
          <>
            <AbsoluteFill style={{ transform: "scale(1.12)", filter: "blur(16px)" }}>
              {incoming}
            </AbsoluteFill>
            <ChromaSplit offsetPx={chroma}>
              <AbsoluteFill
                style={{
                  transform: inTransform,
                  filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : "none",
                }}
              >
                {incoming}
              </AbsoluteFill>
            </ChromaSplit>
          </>
        )}

        <SpeedLines
          intensity={velocity * 0.9}
          mode={isVert ? "vertical" : "horizontal"}
          seed={`${seed}-wp`}
        />
        <FlashFrame opacity={ph.flashOp * 0.55} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #3. lightLeakSweep (16f)
  // =========================================================================
  if (kind === "lightLeakSweep") {
    const sweepP = interpolate(localFrame, [0, durationFrames], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const leakIntensity = Math.sin(sweepP * Math.PI);
    const outScale = Math.max(1.0, ph.anticScale + 0.03 + ph.actionP * 0.22);
    const inScale = Math.max(1.0, interpolate(ph.impactSpring, [0, 1], [1.14, 1.0]));
    const bloomBlur = leakIntensity * 8;
    const chroma = leakIntensity * 9;

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#141118" }}>
        {!ph.isPostImpact ? (
          <ChromaSplit offsetPx={chroma}>
            <AbsoluteFill
              style={{
                transform: `scale(${outScale.toFixed(3)})`,
                filter: `brightness(${(ph.anticBrightness + ph.actionP * 0.35).toFixed(2)})${
                  bloomBlur > 0.3 ? ` blur(${bloomBlur.toFixed(1)}px)` : ""
                }`,
              }}
            >
              {outgoing}
            </AbsoluteFill>
          </ChromaSplit>
        ) : (
          <ChromaSplit offsetPx={chroma * 0.7}>
            <AbsoluteFill
              style={{
                transform: `scale(${inScale.toFixed(3)})`,
                filter: bloomBlur > 0.3 ? `blur(${(bloomBlur * 0.7).toFixed(1)}px)` : "none",
              }}
            >
              {incoming}
            </AbsoluteFill>
          </ChromaSplit>
        )}

        <LightLeakOverlay
          progress={sweepP}
          intensity={Math.min(1, leakIntensity * 1.25)}
          seed={seed}
        />
        <FlashFrame opacity={ph.flashOp * 0.65} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #4. shockwaveFlash (18f)
  // =========================================================================
  if (kind === "shockwaveFlash") {
    const outScale = ph.anticScale - 0.04 * ph.anticP + ph.actionP * 0.58;
    const inScale = Math.max(1.0, interpolate(ph.impactSpring, [0, 1], [1.24, 1.0]));
    const outBlur = ph.actionP * 11;
    const inBlur = ph.isPostImpact ? Math.max(0, (1 - ph.impactLinear * 1.7) * 9) : 0;
    const chroma = ph.isPostImpact
      ? Math.max(0, (1 - ph.impactLinear * 1.6) * 18)
      : ph.anticChroma + ph.actionP * 14;

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0a0d14" }}>
        {!ph.isPostImpact ? (
          <>
            <AbsoluteFill style={{ transform: "scale(1.1)", filter: "blur(16px) brightness(0.8)" }}>
              {outgoing}
            </AbsoluteFill>
            <ChromaSplit offsetPx={chroma}>
              <AbsoluteFill
                style={{
                  transform: `scale(${outScale.toFixed(3)})`,
                  filter: `brightness(${(ph.anticBrightness + ph.actionP * 0.5).toFixed(2)})${
                    outBlur > 0.3 ? ` blur(${outBlur.toFixed(1)}px)` : ""
                  }`,
                }}
              >
                {outgoing}
              </AbsoluteFill>
            </ChromaSplit>
          </>
        ) : (
          <ChromaSplit offsetPx={chroma}>
            <AbsoluteFill
              style={{
                transform: `scale(${inScale.toFixed(3)})`,
                filter: inBlur > 0.3 ? `blur(${inBlur.toFixed(1)}px)` : "none",
              }}
            >
              {incoming}
            </AbsoluteFill>
          </ChromaSplit>
        )}

        {ph.isPostImpact && (
          <>
            <ShockwaveRing progress={ph.impactLinear} color="#4fd8ff" />
            <BurstParticles progress={ph.impactLinear} seed={`${seed}-swp`} />
          </>
        )}
        <FlashFrame opacity={ph.flashOp} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #5. vortexSpin (18f): High-energy spiral twist + 7-copy radial trails + spinning speed lines
  // =========================================================================
  if (kind === "vortexSpin") {
    const spinSign = dir === "left" || dir === "up" ? -1 : 1;
    const anticRot = -spinSign * 6 * ph.anticP;
    const outRot = anticRot + spinSign * 140 * ph.actionP;
    const outScale = 1.05 + ph.actionP * 2.4;
    const inRot = spinSign * interpolate(ph.impactSpring, [0, 1], [-48, 0]);
    const inScale = Math.max(1.0, interpolate(ph.impactSpring, [0, 1], [1.38, 1.0]));

    const velocity = ph.isPostImpact
      ? Math.max(0, 1 - ph.impactLinear * 1.8)
      : Math.pow(ph.actionLinear, 1.2);
    const blur = velocity * 14;
    const chroma = ph.isPostImpact ? velocity * 18 : ph.anticChroma + ph.actionP * 18;

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#090b12" }}>
        {!ph.isPostImpact ? (
          <>
            <AbsoluteFill style={{ transform: "scale(1.3)", filter: "blur(22px) brightness(0.75)" }}>
              {outgoing}
            </AbsoluteFill>
            <ChromaSplit offsetPx={chroma}>
              <AbsoluteFill
                style={{
                  transform: `rotateZ(${outRot.toFixed(2)}deg)`,
                  filter: `brightness(${ph.anticBrightness.toFixed(2)})${
                    blur > 0.3 ? ` blur(${blur.toFixed(1)}px)` : ""
                  }`,
                }}
              >
                <RadialTrails intensity={velocity * 0.95} scaleBase={outScale} origin="50% 45%">
                  {outgoing}
                </RadialTrails>
              </AbsoluteFill>
            </ChromaSplit>
          </>
        ) : (
          <>
            <AbsoluteFill style={{ transform: "scale(1.35)", filter: "blur(20px)" }}>
              {incoming}
            </AbsoluteFill>
            <ChromaSplit offsetPx={chroma}>
              <AbsoluteFill
                style={{
                  transform: `rotateZ(${inRot.toFixed(2)}deg) scale(${inScale.toFixed(3)})`,
                  filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none",
                }}
              >
                {incoming}
              </AbsoluteFill>
            </ChromaSplit>
          </>
        )}

        <SpeedLines
          intensity={velocity}
          mode="radial"
          seed={`${seed}-vs`}
          angleOffset={(outRot * Math.PI) / 180}
        />
        {ph.isPostImpact && <BurstParticles progress={ph.impactLinear} seed={`${seed}-vp`} />}
        <FlashFrame opacity={ph.flashOp * 0.85} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #6. cubeFlip3D (16f): True 3D perspective 90° cube face turn with seam glint & overshoot
  // =========================================================================
  if (kind === "cubeFlip3D") {
    const isVert = dir === "up" || dir === "down";
    const sign = dir === "left" || dir === "up" ? -1 : 1;
    const depth = isVert ? stage.H / 2 : stage.W / 2;

    const preRot = -sign * 4 * ph.anticP;
    const actionAngle = sign * 90 * ph.actionP;
    const angle = ph.isPostImpact
      ? interpolate(ph.impactSpring, [0, 1], [sign * 72, sign * 90])
      : preRot * (1 - ph.actionP) + actionAngle;

    const velocity = ph.isPostImpact
      ? Math.max(0, 1 - ph.impactLinear * 2.0)
      : Math.sin(ph.actionLinear * Math.PI);
    const chroma = velocity * 14;
    const outShade = Math.max(0.45, 1 - Math.abs(angle) / 120);
    const inShade = Math.max(0.55, 0.55 + (Math.abs(angle) / 90) * 0.45);

    const cubeTransform = isVert
      ? `translateZ(${(-depth).toFixed(1)}px) rotateX(${angle.toFixed(2)}deg)`
      : `translateZ(${(-depth).toFixed(1)}px) rotateY(${angle.toFixed(2)}deg)`;

    const outFace = isVert
      ? `rotateX(0deg) translateZ(${depth.toFixed(1)}px)`
      : `rotateY(0deg) translateZ(${depth.toFixed(1)}px)`;
    const inFace = isVert
      ? `rotateX(${(-sign * 90).toFixed(1)}deg) translateZ(${depth.toFixed(1)}px)`
      : `rotateY(${(-sign * 90).toFixed(1)}deg) translateZ(${depth.toFixed(1)}px)`;

    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#0c0f16",
          perspective: 1800,
          overflow: "hidden",
        }}
      >
        <ChromaSplit offsetPx={chroma}>
          <AbsoluteFill
            style={{
              transformStyle: "preserve-3d",
              transform: cubeTransform,
            }}
          >
            <AbsoluteFill
              style={{
                backfaceVisibility: "hidden",
                transform: outFace,
                filter: `brightness(${outShade.toFixed(2)})`,
              }}
            >
              {outgoing}
            </AbsoluteFill>
            <AbsoluteFill
              style={{
                backfaceVisibility: "hidden",
                transform: inFace,
                filter: `brightness(${inShade.toFixed(2)})`,
              }}
            >
              {incoming}
            </AbsoluteFill>
          </AbsoluteFill>
        </ChromaSplit>

        <SpeedLines
          intensity={velocity * 0.72}
          mode={isVert ? "vertical" : "horizontal"}
          seed={`${seed}-cf`}
        />
        <FlashFrame opacity={ph.flashOp * 0.55} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #7. matchCutMorph (18f): Luminous hero container morphs from outgoing -> incoming getHeroRect
  // =========================================================================
  if (kind === "matchCutMorph") {
    const rA = getHeroRect(outgoingScene, stage);
    const rB = getHeroRect(incomingScene, stage);
    const morphT = ph.isPostImpact
      ? interpolate(ph.impactSpring, [0, 1], [0.72, 1.0])
      : ph.actionP * 0.72;

    const mx = interpolate(morphT, [0, 1], [rA.x, rB.x]);
    const my = interpolate(morphT, [0, 1], [rA.y, rB.y]);
    const mw = interpolate(morphT, [0, 1], [rA.w, rB.w]);
    const mh = interpolate(morphT, [0, 1], [rA.h, rB.h]);
    const mr = interpolate(morphT, [0, 1], [rA.radius, rB.radius]);

    const velocity = ph.isPostImpact
      ? Math.max(0, 1 - ph.impactLinear * 1.6)
      : ph.actionLinear;
    const frameOp = Math.sin(
      interpolate(localFrame, [0, durationFrames], [0, Math.PI], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    );

    const outScale = 1.0 + ph.actionP * 0.18;
    const inScale = Math.max(1.0, interpolate(ph.impactSpring, [0, 1], [1.14, 1.0]));

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#11141c" }}>
        {!ph.isPostImpact ? (
          <ChromaSplit offsetPx={velocity * 10}>
            <AbsoluteFill
              style={{
                transform: `scale(${outScale.toFixed(3)})`,
                filter: `brightness(${ph.anticBrightness.toFixed(2)})${
                  velocity > 0.1 ? ` blur(${(velocity * 8).toFixed(1)}px)` : ""
                }`,
              }}
            >
              {outgoing}
            </AbsoluteFill>
          </ChromaSplit>
        ) : (
          <ChromaSplit offsetPx={velocity * 8}>
            <AbsoluteFill
              style={{
                transform: `scale(${inScale.toFixed(3)})`,
                filter: velocity > 0.1 ? `blur(${(velocity * 6).toFixed(1)}px)` : "none",
              }}
            >
              {incoming}
            </AbsoluteFill>
          </ChromaSplit>
        )}

        {/* Glowing hero morph container carrying visual continuity between UI rects */}
        <div
          style={{
            position: "absolute",
            left: mx,
            top: my,
            width: mw,
            height: mh,
            borderRadius: mr,
            border: "5px solid rgba(140, 232, 255, 0.92)",
            background:
              "linear-gradient(145deg, rgba(91,134,240,0.22) 0%, rgba(79,216,255,0.12) 100%)",
            boxShadow:
              "0 0 44px rgba(79, 216, 255, 0.55), inset 0 0 28px rgba(255, 255, 255, 0.24)",
            opacity: Math.min(0.95, frameOp * 1.3),
            pointerEvents: "none",
          }}
        />

        {ph.isPostImpact && (
          <BurstParticles
            progress={ph.impactLinear}
            seed={`${seed}-mm`}
            anchorX={mx + mw / 2}
            anchorY={my + mh / 2}
          />
        )}
        <FlashFrame opacity={ph.flashOp * 0.5} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #8. textMaskReveal (20f, HEAVY): Giant keyword SVG stencil scales 0.9 -> 24x revealing incoming
  // =========================================================================
  if (kind === "textMaskReveal") {
    const word = (keyword || "YOU").replace(/[^a-zA-Z0-9']/g, "").toUpperCase().slice(0, 8) || "YOU";
    const maskId = `txt-mask-${seed.replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const maskScale = ph.isPostImpact
      ? 28
      : 0.9 + Math.pow(ph.actionLinear, 2.2) * 23;
    const fontSize = Math.min(280, Math.floor((stage.W * 0.85) / Math.max(2.2, word.length * 0.54)));
    const inScale = Math.max(1.0, interpolate(ph.impactSpring, [0, 1], [1.22, 1.0]));
    const velocity = ph.isPostImpact
      ? Math.max(0, 1 - ph.impactLinear * 1.6)
      : ph.actionLinear;

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0c0f16" }}>
        {/* Outgoing darkens smoothly behind the growing giant keyword portal */}
        {!ph.isPostImpact && (
          <AbsoluteFill
            style={{
              transform: `scale(${(1 + ph.actionLinear * 0.14).toFixed(3)})`,
              filter: `brightness(${(ph.anticBrightness * (1 - ph.actionLinear * 0.55)).toFixed(2)}) blur(${(ph.actionLinear * 6).toFixed(1)}px)`,
            }}
          >
            {outgoing}
          </AbsoluteFill>
        )}

        {/* SVG text mask revealing incoming scene directly through giant letterforms */}
        {!ph.isPostImpact ? (
          <>
            <svg width={0} height={0} style={{ position: "absolute", pointerEvents: "none" }}>
              <defs>
                <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={stage.W} height={stage.H}>
                  <rect x="0" y="0" width={stage.W} height={stage.H} fill="black" />
                  <g
                    transform={`translate(${stage.W / 2}, ${stage.H * 0.45}) scale(${maskScale.toFixed(3)}) translate(${-stage.W / 2}, ${-stage.H * 0.45})`}
                  >
                    <text
                      x={stage.W / 2}
                      y={stage.H * 0.45}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontFamily={FONTS.poster}
                      fontWeight="900"
                      fontSize={fontSize}
                      fill="white"
                      letterSpacing="-4"
                    >
                      {word}
                    </text>
                  </g>
                </mask>
              </defs>
            </svg>
            <AbsoluteFill
              style={{
                mask: `url(#${maskId})`,
                WebkitMask: `url(#${maskId})`,
                transform: `scale(${(1.18 - ph.actionLinear * 0.12).toFixed(3)})`,
              }}
            >
              {incoming}
            </AbsoluteFill>
            {/* Glowing crisp white stencil outline around the growing letters */}
            <svg
              width={stage.W}
              height={stage.H}
              viewBox={`0 0 ${stage.W} ${stage.H}`}
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <g
                transform={`translate(${stage.W / 2}, ${stage.H * 0.45}) scale(${maskScale.toFixed(3)}) translate(${-stage.W / 2}, ${-stage.H * 0.45})`}
              >
                <text
                  x={stage.W / 2}
                  y={stage.H * 0.45}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily={FONTS.poster}
                  fontWeight="900"
                  fontSize={fontSize}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={Math.max(2, 8 / Math.sqrt(maskScale))}
                  opacity={Math.max(0, 1 - ph.actionLinear * 0.85)}
                  letterSpacing="-4"
                >
                  {word}
                </text>
              </g>
            </svg>
          </>
        ) : (
          <ChromaSplit offsetPx={velocity * 14}>
            <AbsoluteFill style={{ transform: `scale(${inScale.toFixed(3)})` }}>
              {incoming}
            </AbsoluteFill>
          </ChromaSplit>
        )}

        <SpeedLines intensity={velocity * 0.85} mode="radial" seed={`${seed}-tm`} />
        <FlashFrame opacity={ph.flashOp} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #9. glassShatter (22f, HEAVY): evolvePath fracture web + 16 3D flying shards + shockwave
  // =========================================================================
  if (kind === "glassShatter") {
    const crackProgress = interpolate(localFrame, [0, anticFrames + 3], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const shatterProgress = interpolate(
      localFrame,
      [anticFrames + 2, durationFrames - 1],
      [0, 1],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: E.expoIn,
      }
    );
    const inScale = Math.max(1.0, interpolate(ph.impactSpring, [0, 1], [1.26, 1.0]));
    const chroma = ph.isPostImpact ? Math.max(0, (1 - ph.impactLinear * 1.5) * 18) : ph.anticChroma * 2;

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#090b10" }}>
        {/* Incoming scene revealed cleanly behind exploding shards */}
        <ChromaSplit offsetPx={chroma}>
          <AbsoluteFill
            style={{
              transform: `scale(${(ph.isPostImpact ? inScale : 1.24).toFixed(3)})`,
            }}
          >
            {incoming}
          </AbsoluteFill>
        </ChromaSplit>

        {/* 16 3D shattering glass shards + procedural evolvePath cracks */}
        <GlassShatterLayer
          crackProgress={crackProgress}
          shatterProgress={shatterProgress}
          seed={seed}
          outgoing={outgoing}
        />

        {ph.isPostImpact && (
          <>
            <ShockwaveRing progress={ph.impactLinear} color="#ffffff" />
            <BurstParticles progress={ph.impactLinear} seed={`${seed}-gs`} />
          </>
        )}
        <FlashFrame opacity={ph.flashOp * 0.9} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #10. liquidWipe (20f, HEAVY): 7 organic gooey metaball circles revealing incoming
  // =========================================================================
  if (kind === "liquidWipe") {
    const wipeP = interpolate(localFrame, [anticFrames, durationFrames - 2], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const outScale = 1.0 + wipeP * 0.12;
    const inScale = Math.max(1.0, interpolate(ph.impactSpring, [0, 1], [1.1, 1.0]));

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0c1018" }}>
        <AbsoluteFill
          style={{
            transform: `scale(${outScale.toFixed(3)})`,
            filter: `brightness(${ph.anticBrightness.toFixed(2)})`,
          }}
        >
          {outgoing}
        </AbsoluteFill>

        <LiquidWipeLayer
          progress={wipeP}
          seed={seed}
          incoming={
            <AbsoluteFill style={{ transform: `scale(${inScale.toFixed(3)})` }}>
              {incoming}
            </AbsoluteFill>
          }
        />

        <FlashFrame opacity={ph.flashOp * 0.45} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #11. bandsGlitch (14f): 24 horizontal glitch bands + heavy RGB split + digital sparks
  // =========================================================================
  if (kind === "bandsGlitch") {
    const revealP = interpolate(localFrame, [anticFrames, durationFrames - 2], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const glitchIntensity = Math.sin(
      interpolate(localFrame, [0, durationFrames], [0, Math.PI], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    );
    const chroma = glitchIntensity * 22;

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#090b10" }}>
        <ChromaSplit offsetPx={chroma}>
          <BandsGlitchLayer
            intensity={glitchIntensity}
            revealProgress={revealP}
            seed={`${seed}-${Math.floor(localFrame / 2)}`}
            outgoing={outgoing}
            incoming={incoming}
          />
        </ChromaSplit>
        {ph.isPostImpact && (
          <BurstParticles
            progress={ph.impactLinear}
            seed={`${seed}-bgp`}
            palette={["#4fd8ff", "#ff477e", "#ffffff", "#ffe36a"]}
          />
        )}
        <FlashFrame opacity={ph.flashOp * 0.72} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // #12. hitStopImpact (8f): Hard beat-locked impact cut + 2f hit-stop + RGB split + spark burst
  // =========================================================================
  const outScale = ph.anticScale;
  const inScale = Math.max(1.0, interpolate(ph.impactSpring, [0, 1], [1.18, 1.0]));
  const hitChroma = ph.isPostImpact
    ? Math.max(0, (1 - ph.impactLinear * 1.4) * 20)
    : ph.anticChroma * 1.8;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#08090e" }}>
      {!ph.isPostImpact ? (
        <>
          <AbsoluteFill style={{ transform: "scale(1.08)", filter: "blur(14px) brightness(0.8)" }}>
            {outgoing}
          </AbsoluteFill>
          <ChromaSplit offsetPx={hitChroma}>
            <AbsoluteFill
              style={{
                transform: `scale(${outScale.toFixed(3)})`,
                filter: `brightness(${ph.anticBrightness.toFixed(2)}) contrast(1.12)`,
              }}
            >
              {outgoing}
            </AbsoluteFill>
          </ChromaSplit>
        </>
      ) : (
        <ChromaSplit offsetPx={hitChroma}>
          <AbsoluteFill
            style={{
              transform: `scale(${inScale.toFixed(3)})`,
              filter: ph.isHitStop ? "brightness(1.22) contrast(1.15)" : "none",
            }}
          >
            {incoming}
          </AbsoluteFill>
        </ChromaSplit>
      )}

      {ph.isPostImpact && (
        <>
          <ShockwaveRing progress={ph.impactLinear} color="#ffe36a" />
          <BurstParticles progress={ph.impactLinear} seed={`${seed}-hsp`} />
        </>
      )}
      <FlashFrame opacity={ph.flashOp} />
    </AbsoluteFill>
  );
};
