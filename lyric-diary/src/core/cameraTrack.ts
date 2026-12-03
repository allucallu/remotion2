import { interpolate, spring } from "remotion";
import { noise2D } from "@remotion/noise";
import { CAMERA_BOUNDS, VIDEO_HEIGHT, VIDEO_WIDTH } from "./constants";
import { E, SPRING } from "./easing";
import type { PenPoint } from "./penTrack";
import type { PlannedScene } from "./planner";
import { latestBeatFrameAtOrBefore } from "./timing";
import type { BeatsData } from "./types";

export interface CameraFrame {
  cx: number;
  cy: number;
  zoom: number;
  rot: number;
  beatActive: boolean;
  macroZoomActive: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Stateless smoothing loop (PRD 10.5): precomputed once inside useMemo.
 */
export function buildFollowTrack(
  targets: Array<{ x: number; y: number }>,
  smooth = 0.08
): Array<{ x: number; y: number }> {
  if (targets.length === 0) return [];
  const out: Array<{ x: number; y: number }> = new Array(targets.length);
  let cx = targets[0].x;
  let cy = targets[0].y;
  for (let i = 0; i < targets.length; i++) {
    cx += (targets[i].x - cx) * smooth;
    cy += (targets[i].y - cy) * smooth;
    out[i] = { x: cx, y: cy };
  }
  return out;
}

/**
 * PRD Section 10: Precomputes the full per-frame camera track:
 * final = baseTrack + followPen + handheld + beatPunch + macroZoom
 */
export function buildCameraTrack(
  scenes: PlannedScene[],
  penTrack: PenPoint[],
  beats: BeatsData,
  totalFrames: number,
  fps: number
): CameraFrame[] {
  const centerX = VIDEO_WIDTH / 2;
  const centerY = VIDEO_HEIGHT / 2 - 40; // slightly above vertical center (inside CONTENT_BOX)

  const followTrack = buildFollowTrack(
    penTrack.map((p) => ({ x: p.x, y: p.y })),
    0.075
  );

  const out: CameraFrame[] = new Array(totalFrames);

  for (let f = 0; f < totalFrames; f++) {
    // Find active scene
    let scene = scenes[scenes.length - 1];
    for (let i = 0; i < scenes.length; i++) {
      if (f >= scenes[i].startFrame && f <= scenes[i].endFrame) {
        scene = scenes[i];
        break;
      }
    }

    const sec = scene?.section ?? "verse";
    const sStart = scene?.startFrame ?? 0;
    const sEnd = Math.max(sStart + 1, scene?.endFrame ?? totalFrames);
    const localP = clamp((f - sStart) / (sEnd - sStart), 0, 1);

    // 1. Base track per section (PRD 10.4)
    let baseZoom = 1.0;
    let baseRot = 0;
    let baseCx = centerX;
    let baseCy = centerY;

    // Intro settle shot (frame 0..40): starts zoomed 1.25 near pen, settles to 1.00 (Hook!)
    if (f < 48) {
      const settleK = spring({ frame: f, fps, config: SPRING.settle });
      baseZoom = interpolate(settleK, [0, 1], [1.24, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      baseRot = interpolate(settleK, [0, 1], [-1.4, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (f >= totalFrames - 75) {
      // Outro slow pull-back (PRD 10.4)
      const outP = interpolate(f, [totalFrames - 75, totalFrames - 1], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: E.soft,
      });
      baseZoom = interpolate(outP, [0, 1], [1.0, 0.94], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      baseRot = interpolate(outP, [0, 1], [0, -0.8], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (sec === "verse") {
      // Verse: slow push 1.00 -> 1.06 + gentle vertical drift
      baseZoom = 1.0 + localP * 0.06;
      baseCy = centerY + Math.sin(localP * Math.PI) * 18;
      baseRot = -0.6 * localP;
    } else if (sec === "prechorus") {
      // Prechorus: build tension 1.05 -> 1.12
      baseZoom = 1.05 + localP * 0.07;
      baseRot = localP * 1.0;
    } else if (sec === "chorus") {
      // Chorus: punchy + Dutch tilt ±1.5° swinging every 2 bars (8 beats)
      baseZoom = 1.02 + Math.sin(localP * Math.PI) * 0.04;
      const barPhase = (f / fps) * (beats.bpm / 60) / 8;
      baseRot = Math.sin(barPhase * Math.PI * 2) * 1.45;
    } else if (sec === "bridge") {
      // Bridge: pull-back wide 1.00 -> 0.94
      baseZoom = 1.0 - localP * 0.06;
      baseRot = localP * 1.8;
    }

    // 2. Follow pen offset (clamped so text never leaves safe zone)
    const followWeight = sec === "chorus" ? 0.34 : 0.22;
    const fp = followTrack[f] ?? { x: centerX, y: centerY };
    const followDx = clamp((fp.x - centerX) * followWeight, -70, 70);
    const followDy = clamp((fp.y - centerY) * followWeight, -80, 80);

    // 3. Handheld micro-motion via noise2D (PRD 10.7)
    const hhAmp = sec === "prechorus" ? 1.4 : 1.0;
    const hx = noise2D("hx", f * 0.012, 0) * 4 * hhAmp;
    const hy = noise2D("hy", f * 0.011, 9) * 3 * hhAmp;
    const hr = noise2D("hr", f * 0.009, 3) * 0.25 * hhAmp;

    // 4. Beat punch (active on downbeats in chorus, off in verse — PRD 10.8)
    let beatZoomAdd = 0;
    let beatActive = false;
    if (sec === "chorus" && f >= 48 && f < totalFrames - 75) {
      const lastBeat = latestBeatFrameAtOrBefore(f, beats.downbeats, fps);
      const since = f - lastBeat;
      if (since >= 0 && since < 16) {
        const k = spring({ frame: since, fps, config: SPRING.punch });
        beatZoomAdd = 0.035 * (1 - k);
        beatActive = since < 4;
      }
    }

    // 5. Macro zoom on 1 emphasis word per chorus page (PRD 10.6)
    let macroZoomAdd = 0;
    let macroDx = 0;
    let macroDy = 0;
    let macroZoomActive = false;
    if (scene?.macroZoomWord) {
      const ms = scene.macroZoomWord.startFrame;
      // 6f in, 8f hold, 10f out = 24 frames total
      if (f >= ms && f <= ms + 24) {
        let mp = 0;
        if (f < ms + 6) {
          mp = interpolate(f, [ms, ms + 6], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: E.snap,
          });
        } else if (f <= ms + 14) {
          mp = 1;
        } else {
          mp = interpolate(f, [ms + 14, ms + 24], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: E.soft,
          });
        }
        macroZoomAdd = mp * 0.24;
        macroDx = (scene.macroZoomWord.x - centerX) * 0.35 * mp;
        macroDy = (scene.macroZoomWord.y - centerY) * 0.35 * mp;
        macroZoomActive = mp > 0.2;
      }
    }

    // 6. DeskPan camera horizontal glide if active transition is deskPan
    let deskPanDx = 0;
    if (
      scene?.transitionIn?.type === "deskPan" &&
      f >= scene.transitionIn.startFrame &&
      f <= scene.transitionIn.startFrame + scene.transitionIn.durationFrames
    ) {
      const tp = interpolate(
        f,
        [
          scene.transitionIn.startFrame,
          scene.transitionIn.startFrame + scene.transitionIn.durationFrames,
        ],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E.soft }
      );
      baseZoom -= Math.sin(tp * Math.PI) * 0.04;
      baseRot += Math.sin(tp * Math.PI) * 1.1;
      deskPanDx = (1 - tp) * 40;
    }

    const finalZoom = clamp(
      baseZoom + beatZoomAdd + macroZoomAdd,
      CAMERA_BOUNDS.minZoom,
      CAMERA_BOUNDS.maxZoom
    );
    const finalRot = clamp(
      baseRot + hr,
      CAMERA_BOUNDS.minRot,
      CAMERA_BOUNDS.maxRot
    );

    out[f] = {
      cx: baseCx + followDx + hx + macroDx + deskPanDx,
      cy: baseCy + followDy + hy + macroDy,
      zoom: finalZoom,
      rot: finalRot,
      beatActive,
      macroZoomActive,
    };
  }

  return out;
}
