import React from "react";
import { interpolate } from "remotion";
import { noise2D } from "@remotion/noise";
import { ACT_FRAMES, EASINGS, VIDEO_CONFIG } from "../presets/mvConfig";
import { getImpactShake, getKickPulse, getSnarePulse } from "./beatHelpers";

export interface CameraPose {
  x: number;
  y: number;
  z: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  blurX: number;
  blurY: number;
}

/**
 * Evaluates the deterministic base trajectory of the Virtual Camera Rig
 * across all 6 continuous acts (no PowerPoint fade cuts).
 */
function evaluateBaseCamera(frame: number): Omit<CameraPose, "blurX" | "blurY"> {
  let x = 0;
  let y = 0;
  let z = 0;
  let rotateX = 0;
  let rotateY = 0;
  let rotateZ = 0;

  // ACT 0 (f0..f203): Pre-drop riser — steady push-in with rhythmic anticipation pull-back right before drop
  if (frame < ACT_FRAMES.drop1) {
    const push = interpolate(frame, [0, 184], [-140, 26], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    const anticipationPull = interpolate(frame, [184, 202], [0, -75], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.anticipation,
    });
    z = push + anticipationPull;
    y = interpolate(frame, [0, 202], [28, -14], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    rotateZ = interpolate(frame, [0, 184, 202], [-2.2, 0.8, -3.4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
  }
  // ACT 1 (f203..f540): Drop 1 Explosion + Continuous Diagonal Paper-Zine Glide -> Whip-Pan exit
  else if (frame < ACT_FRAMES.act2Start) {
    // Immediate drop punch arrival
    const dropBurstZ = interpolate(frame, [203, 224], [115, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.punchIn,
    });
    // Smooth glide from "All I wanna be" -> "ever wanna be" -> "somebody to you"
    const glideY = interpolate(frame, [203, 355, 445, 526], [30, -18, 22, -8], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    const glideRotZ = interpolate(frame, [203, 315, 450, 528], [-3.2, 2.2, -1.8, 1.2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    // Horizontal whip-pan launch into Act 2 (f528..f540)
    const whipExitX = interpolate(frame, [528, 540], [0, -920], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.whip,
    });
    x = whipExitX;
    y = glideY;
    z = dropBurstZ + interpolate(frame, [224, 528], [-15, 42], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    rotateZ = glideRotZ + interpolate(frame, [528, 540], [0, -4.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.whip,
    });
  }
  // ACT 2 (f540..f898): Whip-Pan arrival -> 3D Orbit-Tilt Marquee & Perspective Floor -> Z-Zoom-Through Exit
  else if (frame < ACT_FRAMES.act3Start) {
    const whipEnterX = interpolate(frame, [540, 554], [920, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.punchIn,
    });
    // 3D Orbit-Tilt during Marquee & Payoff
    rotateY = interpolate(frame, [554, 675, 790, 876], [-9, 8, -7, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    rotateX = interpolate(frame, [554, 710, 825, 876], [4.5, -3.5, 6.5, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    rotateZ = interpolate(frame, [540, 558, 740, 876], [4.2, -1.2, 2.0, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    // Z-Axis Zoom-Through into Act 3 Dark Inversion (f880..f898)
    const zoomExitZ = interpolate(frame, [880, 898], [0, 620], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.whip,
    });
    x = whipEnterX;
    y = interpolate(frame, [554, 775, 880], [16, -24, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    z =
      interpolate(frame, [554, 880], [-25, 45], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.glide,
      }) + zoomExitZ;
  }
  // ACT 3 (f898..f1199): Z-Zoom arrival into Dark Ink Inversion -> Slam -> Vertical Whip-Pan Up
  else if (frame < ACT_FRAMES.act4Start) {
    const zoomEnterZ = interpolate(frame, [898, 916], [-360, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.punchIn,
    });
    const slamPushZ = interpolate(frame, [1130, 1146, 1188], [0, 82, 25], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.punchIn,
    });
    const climbY = interpolate(frame, [916, 1050, 1132, 1189], [20, -14, 16, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    // Vertical whip-pan exit upwards into Act 4 (f1189..f1199)
    const whipUpY = interpolate(frame, [1189, 1199], [0, -1250], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.whip,
    });
    y = climbY + whipUpY;
    z = zoomEnterZ + slamPushZ;
    rotateZ = interpolate(frame, [898, 995, 1132, 1189], [3.2, -2.5, 2.8, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    rotateY = interpolate(frame, [916, 1060, 1132], [5, -6, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
  }
  // ACT 4 (f1199..f1534): Vertical Whip-Pan arrival -> Escalating Anthem -> Max Peak Vermilion Explosion
  else if (frame < ACT_FRAMES.act5Start) {
    const whipEnterY = interpolate(frame, [1199, 1213], [1250, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.punchIn,
    });
    const preClimaxPull = interpolate(frame, [1448, 1463], [0, -80], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.anticipation,
    });
    const climaxBurstZ = interpolate(frame, [1463, 1482, 1534], [0, 120, 20], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.punchIn,
    });
    y = whipEnterY + interpolate(frame, [1213, 1460], [18, -18], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    z =
      interpolate(frame, [1213, 1448], [-30, 35], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.glide,
      }) +
      preClimaxPull +
      climaxBurstZ;
    rotateZ = interpolate(frame, [1199, 1320, 1463, 1534], [-2.5, 2.4, -3.5, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    rotateX = interpolate(frame, [1463, 1495, 1534], [0, 5.5, 1.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
  }
  // ACT 5 (f1534..f1835): Smooth Z-Axis Pull-Back -> "YEAH YOU!" Echo -> Editorial Colophon Drift
  else {
    const pullBackZ = interpolate(frame, [1534, 1575, 1835], [140, -10, -95], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    z = pullBackZ;
    y = interpolate(frame, [1534, 1680, 1835], [-16, 12, -18], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
    rotateZ = interpolate(frame, [1534, 1652, 1835], [1.4, -2.2, 1.2], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASINGS.glide,
    });
  }

  // Anti-dead-frame continuous organic micro-drift (deterministic simplex noise)
  const t = frame / VIDEO_CONFIG.fps;
  const driftX = noise2D("cam-x", t * 0.42, 0) * 14;
  const driftY = noise2D("cam-y", 0, t * 0.38) * 14;
  const driftRot = noise2D("cam-r", t * 0.33, 1.7) * 1.15;

  // Beat-reactive Z-punch on kicks & micro-tilt on snares
  const kick = getKickPulse(frame);
  const snare = getSnarePulse(frame);
  const shake = getImpactShake(frame);

  const kickZ = kick.energy * 38;
  const snareRotZ = snare.energy * snare.signedDirection * 2.4;

  return {
    x: x + driftX + shake.x,
    y: y + driftY + shake.y,
    z: z + kickZ,
    rotateX,
    rotateY,
    rotateZ: rotateZ + driftRot + snareRotZ + shake.rotate,
  };
}

/**
 * Full camera pose including velocity-driven directional motion blur values.
 * Motion blur is strictly zero during calm reading frames and spikes only
 * during whip-pans and Z-zoom-through transitions.
 */
export function evaluateCamera(frame: number): CameraPose {
  const curr = evaluateBaseCamera(frame);
  const prev = evaluateBaseCamera(Math.max(0, frame - 1));

  const vx = Math.abs(curr.x - prev.x);
  const vy = Math.abs(curr.y - prev.y);
  const vz = Math.abs(curr.z - prev.z);

  // Only engage directional blur above fast transition velocity thresholds
  const blurX = vx > 24 ? Math.min(22, (vx - 24) * 0.24) : 0;
  const blurY = vy > 24 ? Math.min(22, (vy - 24) * 0.2) : 0;
  const radialBoost = vz > 28 ? Math.min(8, (vz - 28) * 0.14) : 0;

  return {
    ...curr,
    blurX: Number((blurX + radialBoost).toFixed(2)),
    blurY: Number((blurY + radialBoost).toFixed(2)),
  };
}

export interface CameraRigProps {
  pose: CameraPose;
  bgLayer: React.ReactNode;
  midLayer: React.ReactNode;
  fgLayer: React.ReactNode;
}

/**
 * 2.5D / 3D Virtual Camera Rig enforcing true BG / Mid / FG parallax depth.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  pose,
  bgLayer,
  midLayer,
  fgLayer,
}) => {
  const cameraTransform = `translate3d(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px, ${pose.z.toFixed(2)}px) rotateX(${pose.rotateX.toFixed(2)}deg) rotateY(${pose.rotateY.toFixed(2)}deg) rotateZ(${pose.rotateZ.toFixed(2)}deg)`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        perspective: 1100,
        perspectiveOrigin: "50% 46%",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transformOrigin: "50% 46%",
          transform: cameraTransform,
        }}
      >
        {/* Layer BG (Z: -420px, scaled up proportionally so perspective maintains full coverage) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "translate3d(0px, 0px, -420px) scale(1.42)",
            transformOrigin: "50% 46%",
            pointerEvents: "none",
          }}
        >
          {bgLayer}
        </div>

        {/* Layer Mid (Z: 0px — primary lyrics, editorial typography, ink paths) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "translate3d(0px, 0px, 0px)",
            transformOrigin: "50% 46%",
          }}
        >
          {midLayer}
        </div>

        {/* Layer FG (Z: +160px — foreground ink flecks, corner registration accents) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "translate3d(0px, 0px, 160px) scale(0.86)",
            transformOrigin: "50% 46%",
            pointerEvents: "none",
          }}
        >
          {fgLayer}
        </div>
      </div>
    </div>
  );
};
