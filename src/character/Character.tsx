import React from "react";
import { Easing, interpolate, useVideoConfig } from "remotion";
import { CHARACTER_ANIMATION_FPS, CHARACTER_STYLE } from "../config";
import {
  CHARACTER_PARTS,
  HEADPHONE_PATHS,
  RIG_PIVOTS,
  getHeadCrosshairPaths,
  type PartKey,
} from "./parts";
import {
  interpolatePose,
  resolvePose,
  type CharacterPose,
  type PoseName,
} from "./poses";
import { useSteppedFrame } from "./useSteppedFrame";

export interface CharacterProps {
  /** Active target pose name */
  pose: PoseName;
  /** Optional previous pose for joint-rotation transition (no cross-fade) */
  fromPose?: PoseName;
  /** Explicit transition progress 0..1 between fromPose and pose */
  transitionProgress?: number;
  /** Optional automatic eased transition start frame (used when transitionProgress is omitted) */
  transitionStartFrame?: number;
  /** Duration in frames of automatic joint transition (default 14 frames) */
  transitionDurationFrames?: number;
  /** Enable subtle breathing / head nod / limb sway idle loop (default true) */
  enableIdle?: boolean;
  /** Walking speed in full 4-step cycles per second when pose="walking" */
  walkCyclesPerSecond?: number;
  /** Facing direction (default "left" matching referensi.png) */
  facing?: "left" | "right";
  /** Subtle crosshair gaze shift (y < 0 looks up at lyrics/stars, y > 0 looks down) */
  gazeOffset?: { x: number; y: number };
  /** Show minimalist hand-drawn headphones anchored to the head (default true — character identity) */
  showHeadphones?: boolean;
  /** Subtle pulsing sound-wave arcs beside the headphone earcup during musical peaks */
  showHeadphoneWaves?: boolean;
  /** Uniform scale multiplier (1 = ~300px standing height, ~35% of screenHeight) */
  scale?: number;
  /** Quantized animation fps (default 8 fps) */
  steppedFps?: number;
  /** Optional frame override */
  frame?: number;
  /** Optional explicit pose data override */
  customPose?: CharacterPose;
  /** Optional extra CSS styles on the outer SVG */
  style?: React.CSSProperties;
}

const VIEWBOX_X = -165;
const VIEWBOX_Y = -210;
const VIEWBOX_W = 330;
const VIEWBOX_H = 390;

interface RigPassProps {
  pose: CharacterPose;
  mode: "halo" | "body";
  gazeOffset?: { x: number; y: number };
  showHeadphones?: boolean;
  showHeadphoneWaves?: boolean;
}

const renderPartFill = (key: PartKey, mode: "halo" | "body") => {
  const part = CHARACTER_PARTS[key];
  if (mode === "halo") {
    return (
      <path
        d={part.fillPath}
        fill={CHARACTER_STYLE.haloColor}
        stroke={CHARACTER_STYLE.haloColor}
        strokeWidth={CHARACTER_STYLE.haloStrokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    );
  }
  return <path d={part.fillPath} fill={CHARACTER_STYLE.fillColor} stroke="none" />;
};

const renderPartOutline = (key: PartKey) => {
  const part = CHARACTER_PARTS[key];
  return part.outlinePaths.map((d, idx) => (
    <path
      key={`${key}-out-${idx}`}
      d={d}
      fill="none"
      stroke={CHARACTER_STYLE.outlineColor}
      strokeWidth={CHARACTER_STYLE.outlineWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ));
};

const LimbPair: React.FC<{
  upperKey: PartKey;
  lowerKey: PartKey;
  attach: { x: number; y: number };
  midJoint: { x: number; y: number };
  upperAngle: number;
  lowerAngle: number;
  mode: "halo" | "body";
}> = ({
  upperKey,
  lowerKey,
  attach,
  midJoint,
  upperAngle,
  lowerAngle,
  mode,
}) => {
  const upperTransform = `translate(${attach.x}, ${attach.y}) rotate(${upperAngle})`;
  const lowerTransform = `translate(${midJoint.x}, ${midJoint.y}) rotate(${lowerAngle})`;

  if (mode === "halo") {
    return (
      <g transform={upperTransform}>
        {renderPartFill(upperKey, "halo")}
        <g transform={lowerTransform}>{renderPartFill(lowerKey, "halo")}</g>
      </g>
    );
  }

  // Draw both limb fills first, then both outlines, so elbow/knee joints blend cleanly
  return (
    <g transform={upperTransform}>
      {renderPartFill(upperKey, "body")}
      <g transform={lowerTransform}>{renderPartFill(lowerKey, "body")}</g>
      {renderPartOutline(upperKey)}
      <g transform={lowerTransform}>{renderPartOutline(lowerKey)}</g>
    </g>
  );
};

const CharacterRigPass: React.FC<RigPassProps> = ({
  pose,
  mode,
  gazeOffset,
  showHeadphones = true,
  showHeadphoneWaves = false,
}) => {
  const rootTransform = `translate(${pose.rootX}, ${pose.rootY}) rotate(${pose.rootRotate})`;
  const torsoTransform = `rotate(${pose.torso})`;
  const neckTransform = `translate(${RIG_PIVOTS.neckOnTorso.x}, ${RIG_PIVOTS.neckOnTorso.y}) rotate(${pose.neck})`;
  const headTransform = `translate(${RIG_PIVOTS.headOnNeck.x}, ${RIG_PIVOTS.headOnNeck.y}) rotate(${pose.head})`;
  const crosshairPaths = getHeadCrosshairPaths(
    gazeOffset?.x ?? 0,
    gazeOffset?.y ?? 0,
  );

  return (
    <g transform={rootTransform}>
      {/* 1. Far arm (behind torso) */}
      <g transform={torsoTransform}>
        <LimbPair
          upperKey="upperArmL"
          lowerKey="lowerArmL"
          attach={RIG_PIVOTS.shoulderL}
          midJoint={RIG_PIVOTS.elbowL}
          upperAngle={pose.upperArmL}
          lowerAngle={pose.lowerArmL}
          mode={mode}
        />
      </g>

      {/* 2. Far leg (behind torso) */}
      <LimbPair
        upperKey="upperLegL"
        lowerKey="lowerLegL"
        attach={RIG_PIVOTS.hipL}
        midJoint={RIG_PIVOTS.kneeL}
        upperAngle={pose.upperLegL}
        lowerAngle={pose.lowerLegL}
        mode={mode}
      />

      {/* 3. Neck + Torso */}
      <g transform={torsoTransform}>
        {mode === "halo" ? (
          <>
            <g transform={neckTransform}>{renderPartFill("neck", "halo")}</g>
            {renderPartFill("torso", "halo")}
          </>
        ) : (
          <>
            <g transform={neckTransform}>{renderPartFill("neck", "body")}</g>
            {renderPartFill("torso", "body")}
            <g transform={neckTransform}>{renderPartOutline("neck")}</g>
            {renderPartOutline("torso")}
          </>
        )}
      </g>

      {/* 4. Near leg (in front of torso, important for sitting pose) */}
      <LimbPair
        upperKey="upperLegR"
        lowerKey="lowerLegR"
        attach={RIG_PIVOTS.hipR}
        midJoint={RIG_PIVOTS.kneeR}
        upperAngle={pose.upperLegR}
        lowerAngle={pose.lowerLegR}
        mode={mode}
      />

      {/* 5. Head (round mannequin silhouette + curved crosshair, no face, permanent signature headphones) */}
      <g transform={torsoTransform}>
        <g transform={neckTransform}>
          <g transform={headTransform}>
            {showHeadphones && mode === "halo" ? (
              <>
                <path
                  d={HEADPHONE_PATHS.bandOuter}
                  fill="none"
                  stroke={CHARACTER_STYLE.haloColor}
                  strokeWidth={CHARACTER_STYLE.haloStrokeWidth * 0.85}
                  strokeLinecap="round"
                />
                <path
                  d={HEADPHONE_PATHS.cupFarFill}
                  fill={CHARACTER_STYLE.haloColor}
                  stroke={CHARACTER_STYLE.haloColor}
                  strokeWidth={CHARACTER_STYLE.haloStrokeWidth * 0.72}
                  strokeLinejoin="round"
                />
                <path
                  d={HEADPHONE_PATHS.cupNearFill}
                  fill={CHARACTER_STYLE.haloColor}
                  stroke={CHARACTER_STYLE.haloColor}
                  strokeWidth={CHARACTER_STYLE.haloStrokeWidth * 0.72}
                  strokeLinejoin="round"
                />
              </>
            ) : null}

            {showHeadphones && mode === "body" ? (
              <path
                d={HEADPHONE_PATHS.cupFarFill}
                fill="#404040"
                stroke={CHARACTER_STYLE.outlineColor}
                strokeWidth={CHARACTER_STYLE.outlineWidth}
                strokeLinejoin="round"
              />
            ) : null}

            {renderPartFill("head", mode)}
            {mode === "body" ? (
              <>
                {renderPartOutline("head")}
                {crosshairPaths.map((d, idx) => (
                  <path
                    key={`crosshair-${idx}`}
                    d={d}
                    fill="none"
                    stroke={CHARACTER_STYLE.outlineColor}
                    strokeWidth={CHARACTER_STYLE.crosshairWidth}
                    strokeLinecap="round"
                  />
                ))}
                {showHeadphones ? (
                  <>
                    {/* Dangling headphone wire behind near cup */}
                    <path
                      d={HEADPHONE_PATHS.cord}
                      fill="none"
                      stroke={CHARACTER_STYLE.outlineColor}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                    />
                    {/* Chunky padded headband */}
                    <path
                      d={HEADPHONE_PATHS.bandOuter}
                      fill="none"
                      stroke={CHARACTER_STYLE.outlineColor}
                      strokeWidth={5.2}
                      strokeLinecap="round"
                    />
                    <path
                      d={HEADPHONE_PATHS.bandInner}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                    />
                    {/* Iconic dark-accented monochrome near earcup */}
                    <path
                      d={HEADPHONE_PATHS.cupNearFill}
                      fill="#383838"
                      stroke={CHARACTER_STYLE.outlineColor}
                      strokeWidth={CHARACTER_STYLE.outlineWidth}
                      strokeLinejoin="round"
                    />
                    <path
                      d={HEADPHONE_PATHS.cupNearDetail}
                      fill="none"
                      stroke="#E0E0E0"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                    />
                    {showHeadphoneWaves ? (
                      <>
                        <path
                          d={HEADPHONE_PATHS.waveInner}
                          fill="none"
                          stroke={CHARACTER_STYLE.outlineColor}
                          strokeWidth={2.4}
                          strokeLinecap="round"
                        />
                        <path
                          d={HEADPHONE_PATHS.waveOuter}
                          fill="none"
                          stroke="#666666"
                          strokeWidth={2}
                          strokeLinecap="round"
                        />
                      </>
                    ) : null}
                  </>
                ) : null}
              </>
            ) : null}
          </g>
        </g>
      </g>

      {/* 6. Near arm (frontmost for hugging knees, listening, and waving) */}
      <g transform={torsoTransform}>
        <LimbPair
          upperKey="upperArmR"
          lowerKey="lowerArmR"
          attach={RIG_PIVOTS.shoulderR}
          midJoint={RIG_PIVOTS.elbowR}
          upperAngle={pose.upperArmR}
          lowerAngle={pose.lowerArmR}
          mode={mode}
        />
      </g>
    </g>
  );
};

export const Character: React.FC<CharacterProps> = ({
  pose,
  fromPose,
  transitionProgress,
  transitionStartFrame,
  transitionDurationFrames = 14,
  enableIdle = true,
  walkCyclesPerSecond = 0.85,
  facing = "left",
  gazeOffset,
  showHeadphones = true,
  showHeadphoneWaves = false,
  scale = 1,
  steppedFps = CHARACTER_ANIMATION_FPS,
  frame: frameOverride,
  customPose,
  style,
}) => {
  const { fps } = useVideoConfig();
  const steppedFrame = useSteppedFrame(steppedFps, frameOverride);

  let activePose: CharacterPose;

  if (customPose) {
    activePose = customPose;
  } else {
    const targetPose = resolvePose(
      pose,
      steppedFrame,
      fps,
      enableIdle,
      walkCyclesPerSecond,
    );

    if (fromPose && fromPose !== pose) {
      let progress = transitionProgress;
      if (progress === undefined && transitionStartFrame !== undefined) {
        progress = interpolate(
          steppedFrame,
          [transitionStartFrame, transitionStartFrame + transitionDurationFrames],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.inOut(Easing.cubic),
          },
        );
      }

      if (progress !== undefined && progress < 1) {
        const startPose = resolvePose(
          fromPose,
          steppedFrame,
          fps,
          enableIdle,
          walkCyclesPerSecond,
        );
        activePose = interpolatePose(startPose, targetPose, progress);
      } else {
        activePose = targetPose;
      }
    } else {
      activePose = targetPose;
    }
  }

  const flipScaleX = facing === "right" ? -1 : 1;

  return (
    <svg
      width={VIEWBOX_W * scale}
      height={VIEWBOX_H * scale}
      viewBox={`${VIEWBOX_X} ${VIEWBOX_Y} ${VIEWBOX_W} ${VIEWBOX_H}`}
      overflow="visible"
      style={style}
    >
      <g transform={`scale(${flipScaleX}, 1)`}>
        {/* Layer 1 (Bottom): Unified soft gray silhouette halo (#999, stroke 15, opacity 0.8) */}
        <g opacity={CHARACTER_STYLE.haloOpacity}>
          <CharacterRigPass
            pose={activePose}
            mode="halo"
            gazeOffset={gazeOffset}
            showHeadphones={showHeadphones}
            showHeadphoneWaves={showHeadphoneWaves}
          />
        </g>

        {/* Layer 2 & 3 (Top): Light gray body fill + hand-drawn thin black outlines */}
        <CharacterRigPass
          pose={activePose}
          mode="body"
          gazeOffset={gazeOffset}
          showHeadphones={showHeadphones}
          showHeadphoneWaves={showHeadphoneWaves}
        />
      </g>
    </svg>
  );
};
