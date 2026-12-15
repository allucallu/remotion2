import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { clamp, EZ } from "../../lib/easing";

const TRANS_IN_EASE = Easing.bezier(0.22, 0.72, 0.35, 1); // ~0.58 at t=0.5 -> clean arrival with motion blur
const TRANS_OUT_EASE = Easing.bezier(0.65, 0, 0.78, 0.28); // ~0.42 at t=0.5 -> chasing exit without center collision

export const PERSPECTIVE = 1400;

export type LayerDir =
  | "left"
  | "right"
  | "top"
  | "bottom"
  | "zoom"
  | "collapse"
  | "bottom-tilt"
  | "chorus-punch"
  | "pullback"
  | "none";

export type SceneCam = {
  x: number;
  y: number;
  z: number;
  r: number;
  rx: number;
  ry: number;
  frame: number;
  durationInFrames: number;
  intensity: number;
  /** 0..1 musical beat pulse (strong beats & all beats) for handles/pills breathing */
  beatPulse: number;
};

const DEFAULT_CAM: SceneCam = {
  x: 0,
  y: 0,
  z: 1,
  r: 0,
  rx: 0,
  ry: 0,
  frame: 0,
  durationInFrames: 90,
  intensity: 1,
  beatPulse: 0,
};

const CamCtx = createContext<SceneCam>(DEFAULT_CAM);

export const useSceneCam = () => useContext(CamCtx);

export type SceneShellProps = {
  children: React.ReactNode;
  dir?: 1 | -1; // alternate per scene
  intensity?: number; // 1 verse, 1.2 pre-chorus, 1.5 chorus
  punchFrames?: number[]; // local frames of strong beats for zoom punch
  beatFrames?: number[]; // local frames of every beat for subtle pill/handle breathing
  enter?: number; // overlap enter duration (8-10f)
  exit?: number; // overlap exit duration (8-10f, or 20f for pullback)
  enterStyle?: "default" | "chorus-punch" | "pullback";
  exitStyle?: "default" | "pullback" | "intro-whip";
};

/**
 * Mandatory 3D Scene World Camera Shell (SKILL.md §14.2):
 * Moves the ENTIRE scene (bg overlay, photo, text, stickers) with true perspective,
 * zoom drift, roll, rotateX/Y sweep, pan, section-scaled intensity, and beat zoom punches.
 */
export const SceneShell: React.FC<SceneShellProps> = ({
  children,
  dir = 1,
  intensity = 1,
  punchFrames = [],
  beatFrames = [],
  enter = 9,
  exit = 9,
  enterStyle = "default",
  exitStyle = "default",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames);

  // Continuous 3D camera sweep (Section 14.2)
  let z = 1 + 0.07 * intensity * EZ.outQuint(Math.min(1, p * 1.2));
  let r = dir * (1.7 * intensity) * (p - 0.5);
  const ry =
    dir * 8.5 * intensity * Math.sin(p * Math.PI - Math.PI / 2 + 0.6);
  const rx = -4.2 * intensity * Math.sin(p * Math.PI * 0.9);
  const x = dir * 32 * intensity * (p - 0.5);
  const y = -22 * intensity * (p - 0.5);

  // Beat zoom punch: 2f up, 6f down (used on chorus strong beats & key impacts)
  for (let i = 0; i < punchFrames.length; i++) {
    const t = frame - punchFrames[i];
    if (t >= 0 && t < 8) {
      z += 0.05 * intensity * (t < 2 ? t / 2 : 1 - (t - 2) / 6);
    }
  }

  // Chorus entry zoom punch (1.0 -> 1.12 -> 1.0)
  if (enterStyle === "chorus-punch" && frame < enter + 4) {
    const punch =
      frame < 3
        ? interpolate(frame, [0, 3], [0, 0.12], clamp)
        : interpolate(frame, [3, enter + 4], [0.12, 0], {
            ...clamp,
            easing: EZ.outQuint,
          });
    z += punch;
  }

  // Intro vocal onset zoom punch + whip launch into scene 2
  if (exitStyle === "intro-whip" && frame >= durationInFrames - exit) {
    const t = (frame - (durationInFrames - exit)) / Math.max(1, exit);
    z += Math.sin(t * Math.PI) * 0.14;
    r += -t * 5.5;
  }

  // Last scene pull-back into outro (z 1 -> 0.85 + blur)
  let exitBlur = 0;
  let exitOp = 1;
  if (exitStyle === "pullback") {
    const pb = interpolate(
      frame,
      [durationInFrames - exit, durationInFrames],
      [0, 1],
      { ...clamp, easing: EZ.inOutCubic }
    );
    z = interpolate(pb, [0, 1], [z, 0.85]);
    exitBlur = pb * 10;
    exitOp = 1 - pb * 0.7;
  }

  // Subtle 0..1 beat breath value for pills & corner handles
  let beatPulse = 0;
  for (let i = 0; i < beatFrames.length; i++) {
    const t = frame - beatFrames[i];
    if (t >= 0 && t <= 7) {
      const val = t <= 2 ? t / 2 : Math.max(0, 1 - (t - 2) / 5);
      if (val > beatPulse) beatPulse = val;
    }
  }

  const cam: SceneCam = {
    x,
    y,
    z,
    r,
    rx,
    ry,
    frame,
    durationInFrames,
    intensity,
    beatPulse,
  };

  return (
    <CamCtx.Provider value={cam}>
      <AbsoluteFill
        style={{
          perspective: PERSPECTIVE,
          overflow: "hidden",
          opacity: Number(exitOp.toFixed(3)),
          filter: exitBlur > 0.5 ? `blur(${exitBlur.toFixed(1)}px)` : undefined,
        }}
      >
        <AbsoluteFill
          style={{
            transformStyle: "preserve-3d",
            transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0px) scale(${z.toFixed(4)}) rotateZ(${r.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`,
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    </CamCtx.Provider>
  );
};

export type LayerProps = {
  depth: number; // bg: -300, photo: 0, text/pill: +60, stickers/doodles: +140
  children: React.ReactNode;
  from?: LayerDir;
  toward?: LayerDir;
  enter?: number;
  exit?: number;
  stagger?: number;
  idle?: number;
  phase?: number;
  /** Enables +/-12 deg roll + heavy spring arrival for photo-to-photo transitions */
  rollOnTransition?: boolean;
  /** Skip entry wipe on scene 0 frame 0 */
  noEnter?: boolean;
  /** Skip exit wipe on final outro frame */
  noExit?: boolean;
  pointerEvents?: "none" | "auto";
};

function dirVector(d: LayerDir): [number, number] {
  if (d === "left") return [-1, 0];
  if (d === "right") return [1, 0];
  if (d === "top") return [0, -1];
  if (d === "bottom" || d === "bottom-tilt") return [0, 1];
  return [0, 0];
}

/**
 * True 3D Parallax Depth Layer (SKILL.md §14.2 & §14.4):
 * - Real translateZ parallax + perspective size compensation `(PERSPECTIVE - depth) / PERSPECTIVE`
 * - Near layers travel faster & farther during overlap transitions
 * - Directional blur 0->16px ONLY during enter/exit transition frames (zero perf cost while holding!)
 * - Continuous subtle idle motion so no layer is ever frozen.
 */
export const Layer: React.FC<LayerProps> = ({
  depth,
  children,
  from = "right",
  toward = "left",
  enter = 9,
  exit = 9,
  stagger = 0,
  idle = 5,
  phase = 0,
  rollOnTransition = false,
  noEnter = false,
  noExit = false,
  pointerEvents,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const speed = Math.max(0.25, 1 + depth / 400);
  const inAxisVert = from === "top" || from === "bottom" || from === "bottom-tilt";
  const outAxisVert = toward === "top" || toward === "bottom";
  const distIn = (inAxisVert ? height : width) * 1.05 * speed;
  const distOut = (outAxisVert ? height : width) * 1.05 * speed;

  // Coupled overlap entry/exit curves so outgoing exits ~45% while incoming is ~45% away
  // (chasing each other across screen with real parallax speed & crisp 10-16px directional blur!)
  const tin =
    noEnter || from === "none"
      ? 1
      : interpolate(frame - stagger, [0, enter], [0, 1], {
          ...clamp,
          easing: TRANS_IN_EASE,
        });

  const tout =
    noExit || toward === "none"
      ? 0
      : interpolate(frame, [durationInFrames - exit, durationInFrames], [0, 1], {
          ...clamp,
          easing: toward === "pullback" ? EZ.inOutCubic : TRANS_OUT_EASE,
        });

  const [ix, iy] = dirVector(from);
  const [ox, oy] = dirVector(toward);

  const tx = ix * distIn * (1 - tin) + ox * distOut * tout;
  const ty = iy * distIn * (1 - tin) + oy * distOut * tout;

  // Special scale/rotation transitions per Section 14.4 pair table
  let extraScale = 1;
  let extraRotZ = 0;
  let extraRotX = 0;

  if (from === "zoom") {
    // Incoming pills/text from zoom-through: 0.6 -> 1.0
    extraScale *= 0.6 + tin * 0.4;
  } else if (from === "chorus-punch") {
    // Chorus entry punch-in
    extraScale *= 0.78 + tin * 0.22;
  } else if (from === "bottom-tilt") {
    // Pill -> Photo: photo pushes up from below with rotateX 25 -> 0 deg
    extraRotX += (1 - tin) * 25;
  }

  if (toward === "zoom") {
    // Photo -> Pill zoom-through: scales 1.0 -> 1.8
    extraScale *= 1 + tout * 0.8;
  } else if (toward === "collapse") {
    // Pill -> Photo collapse toward center: scales 1.0 -> 0.7
    extraScale *= 1 - tout * 0.3;
  }

  // Photo-to-photo roll (+/-12 deg)
  if (rollOnTransition) {
    if (from !== "none" && from !== "zoom" && from !== "bottom-tilt" && from !== "chorus-punch" && from !== "pullback") {
      extraRotZ += -(1 - tin) * 12;
    }
    if (toward !== "none" && toward !== "zoom" && toward !== "collapse" && toward !== "pullback") {
      extraRotZ += tout * 12;
    }
  }

  // Peak motion blur right across the overlap frames (zero blur during hold!)
  const inBlurPeak =
    from === "none" || noEnter ? 0 : Math.sin(Math.min(1, Math.max(0, tin)) * Math.PI);
  const outBlurPeak =
    toward === "none" || noExit ? 0 : Math.sin(Math.min(1, Math.max(0, tout)) * Math.PI);
  const blur = Math.min(18, (inBlurPeak + outBlurPeak) * 15 * speed);

  // Continuous idle float (period ~48f, never frozen!)
  const bobY = idle > 0 ? Math.sin((frame / 48) * Math.PI * 2 + phase) * idle : 0;
  const bobX =
    idle > 0 ? Math.cos((frame / 58) * Math.PI * 2 + phase) * (idle * 0.35) : 0;

  // Perspective size compensation so apparent size matches layout coordinates
  const comp = (PERSPECTIVE - depth) / PERSPECTIVE;
  const finalScale = comp * extraScale;

  // Smooth fade for far bg overlays, zoom-through, and collapse exits
  let opacity = 1;
  if (depth < -100) {
    opacity = Math.min(1, tin * 1.25) * (1 - tout);
  } else {
    const enterOp =
      from === "zoom" || from === "collapse" || from === "pullback" || from === "chorus-punch"
        ? interpolate(tin, [0, 0.55], [0, 1], clamp)
        : interpolate(tin, [0, 0.18], [0, 1], clamp);
    const exitOp =
      toward === "zoom" || toward === "collapse"
        ? 1 - tout * 0.95
        : 1 - tout * 0.55;
    opacity = enterOp * exitOp;
  }

  return (
    <AbsoluteFill
      style={{
        transformStyle: "preserve-3d",
        transform: `translate3d(${(tx + bobX).toFixed(1)}px, ${(ty + bobY).toFixed(1)}px, ${depth}px) rotateX(${extraRotX.toFixed(2)}deg) rotateZ(${extraRotZ.toFixed(2)}deg) scale(${finalScale.toFixed(4)})`,
        filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined,
        opacity: Number(Math.max(0, Math.min(1, opacity)).toFixed(3)),
        pointerEvents,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export type BgTimelineKey = {
  f: number;
  c1: string;
  c2: string;
  c3: string;
  cx: number;
  cy: number;
};

/**
 * Continuous Shared Background Timeline (SKILL.md §14.3):
 * Rendered ONCE outside scenes so background palettes color-morph smoothly across every overlap,
 * with a gently drifting radial center and 2 softly rotating pastel light blobs.
 */
export const BackgroundTimeline: React.FC<{ keys: BgTimelineKey[] }> = ({
  keys,
}) => {
  const frame = useCurrentFrame();
  const fs = keys.map((k) => k.f);
  const c1 = interpolateColors(
    frame,
    fs,
    keys.map((k) => k.c1)
  );
  const c2 = interpolateColors(
    frame,
    fs,
    keys.map((k) => k.c2)
  );
  const c3 = interpolateColors(
    frame,
    fs,
    keys.map((k) => k.c3)
  );
  const baseCx = interpolate(
    frame,
    fs,
    keys.map((k) => k.cx),
    { ...clamp, easing: EZ.inOutQuint }
  );
  const baseCy = interpolate(
    frame,
    fs,
    keys.map((k) => k.cy),
    { ...clamp, easing: EZ.inOutQuint }
  );

  // Continuous breathing/drifting gradient center
  const cx = baseCx + Math.sin(frame / 45) * 6;
  const cy = baseCy + Math.cos(frame / 55) * 6;

  // Two slowly rotating soft light blobs
  const blobAngle = (frame / 180) * Math.PI * 2;
  const b1x = 540 + Math.cos(blobAngle) * 260;
  const b1y = 520 + Math.sin(blobAngle) * 190;
  const b2x = 540 - Math.cos(blobAngle * 0.85) * 280;
  const b2y = 1380 - Math.sin(blobAngle * 0.85) * 210;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(125% 88% at ${cx.toFixed(1)}% ${cy.toFixed(1)}%, ${c1} 0%, ${c2} 50%, ${c3} 100%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: b1x - 360,
          top: b1y - 360,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0) 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: b2x - 340,
          top: b2y - 340,
          width: 680,
          height: 680,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0) 72%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
