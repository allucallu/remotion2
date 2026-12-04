import React, { useMemo } from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LockscreenNotification } from "../components/ui/LockscreenNotification";
import { MacroKineticWord } from "../components/ui/MacroKineticWord";
import { SocialNotesBubble } from "../components/ui/SocialNotesBubble";
import { SpotifyPlayerCard } from "../components/ui/SpotifyPlayerCard";
import {
  CAMERA_KEYFRAMES,
  LYRIC_EVENTS,
  MV_CONFIG,
  SCENE_MODULES,
} from "../data/mvTimeline";
import {
  CameraState,
  DARK_EDITORIAL_THEME,
  LyricEvent,
  SWISS_POP_THEME,
  VisualThemeId,
} from "../types/mv";

// Lock ONLY ONE font family (Inter) across the entire composition
const { fontFamily: INTER_FONT } = loadFont("normal", {
  weights: ["300", "400", "500", "600", "700", "900"],
  subsets: ["latin"],
});

const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EXPO_IN_OUT = Easing.bezier(0.85, 0, 0.15, 1);
const SMOOTH_DIVE = Easing.bezier(0.22, 1, 0.36, 1);

const resolveEase = (kind?: string): ((t: number) => number) => {
  if (kind === "expoInOut") return EXPO_IN_OUT;
  if (kind === "smoothDive") return SMOOTH_DIVE;
  return EXPO_OUT;
};

/**
 * Deterministic 2.5D Camera Rig interpolator.
 * Pure function of (frame, fps) — zero mutable state between frames.
 */
export const getCameraState = (frame: number, fps: number): CameraState => {
  const t = Math.max(0, frame / Math.max(1, fps));
  const kfs = CAMERA_KEYFRAMES;
  if (kfs.length === 0) {
    return { x: 0, y: 0, z: 0, rotateZ: 0 };
  }
  if (t <= kfs[0].timeSec) {
    return { x: kfs[0].x, y: kfs[0].y, z: kfs[0].z, rotateZ: kfs[0].rotateZ };
  }
  const last = kfs[kfs.length - 1];
  if (t >= last.timeSec) {
    return { x: last.x, y: last.y, z: last.z, rotateZ: last.rotateZ };
  }

  // Locate active keyframe segment [k0, k1]
  let idx = 0;
  for (let i = 0; i < kfs.length - 1; i++) {
    if (t >= kfs[i].timeSec && t <= kfs[i + 1].timeSec) {
      idx = i;
      break;
    }
  }
  const k0 = kfs[idx];
  const k1 = kfs[idx + 1];
  const easing = resolveEase(k1.ease);

  return {
    x: interpolate(t, [k0.timeSec, k1.timeSec], [k0.x, k1.x], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing,
    }),
    y: interpolate(t, [k0.timeSec, k1.timeSec], [k0.y, k1.y], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing,
    }),
    z: interpolate(t, [k0.timeSec, k1.timeSec], [k0.z, k1.z], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing,
    }),
    rotateZ: interpolate(t, [k0.timeSec, k1.timeSec], [k0.rotateZ, k1.rotateZ], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing,
    }),
  };
};

export interface KineticMVProps {
  themeId?: VisualThemeId;
  enableAudio?: boolean;
}

export const KineticMV: React.FC<KineticMVProps> = ({
  themeId = "dark-editorial",
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = themeId === "swiss-pop" ? SWISS_POP_THEME : DARK_EDITORIAL_THEME;

  // Deterministic Camera State + Per-Frame Velocity Motion Blur Calculation
  const currentCam = getCameraState(frame, fps);
  const prevCam = getCameraState(Math.max(0, frame - 1), fps);

  const vx = Math.abs(currentCam.x - prevCam.x);
  const vy = Math.abs(currentCam.y - prevCam.y);
  const vz = Math.abs(currentCam.z - prevCam.z);

  const blurX = Math.min(26, vx * 0.15);
  const blurY = Math.min(26, vy * 0.15);
  const hasVelocityBlur = blurX > 0.25 || blurY > 0.25;

  // Dynamic Chromatic Aberration (RGB split) proportional to camera velocity
  const chromaPx = theme.isDark
    ? Math.min(14, Math.hypot(vx, vy) * 0.16 + vz * 0.06)
    : 0;

  // Map lyric IDs once for O(1) lookup
  const lyricsMap = useMemo(() => {
    const m = new Map<string, LyricEvent>();
    for (const l of LYRIC_EVENTS) {
      m.set(l.id, l);
    }
    return m;
  }, []);

  // Inverse 2.5D camera matrix applied to the shared World Stage
  const worldStageTransform = `translate3d(0px, 0px, ${(-currentCam.z).toFixed(2)}px) rotateZ(${(-currentCam.rotateZ).toFixed(3)}deg) translate3d(${(-currentCam.x).toFixed(2)}px, ${(-currentCam.y).toFixed(2)}px, 0px)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        overflow: "hidden",
        fontFamily: INTER_FONT,
      }}
    >
      {/* Synced Master Audio */}
      {enableAudio ? <Audio src={staticFile(MV_CONFIG.audioFile)} /> : null}

      {/* Deterministic SVG Velocity Motion Blur Filter */}
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
      >
        <defs>
          <filter id="velocity-blur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`}
            />
          </filter>
        </defs>
      </svg>

      {/* Subtle Radial Studio Lighting Falloff (no filler particles/grids) */}
      {theme.isDark && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 75% 65% at 50% 45%, rgba(255,255,255,0.045) 0%, rgba(7,7,9,0) 70%)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Velocity Motion Blur Layer (outside perspective container so Chromium preserves 3D Z-planes!) */}
      <AbsoluteFill
        style={{
          filter: hasVelocityBlur ? "url(#velocity-blur)" : undefined,
        }}
      >
        {/* Outer Perspective Viewport */}
        <AbsoluteFill
          style={{
            perspective: 1200,
            perspectiveOrigin: "50% 50%",
          }}
        >
          {/* 2.5D WORLD STAGE (preserve-3d) */}
          <AbsoluteFill
            style={{
              transformStyle: "preserve-3d",
              transform: worldStageTransform,
            }}
          >
        {SCENE_MODULES.map((mod) => {
          const startFrame = Math.max(0, Math.round(mod.startSec * fps));
          const endFrame = Math.min(durationInFrames, Math.round(mod.endSec * fps));
          const modDuration = Math.max(1, endFrame - startFrame);

          const modLyrics = mod.lyricIds
            .map((id) => lyricsMap.get(id))
            .filter((item): item is LyricEvent => Boolean(item));
          if (modLyrics.length === 0) return null;

          // Object-driven match-cut depth opacity:
          // Smoothly dissolves a card only right as the camera dives past its Z-plane (relZ > 680 -> 1080)
          const relZ = mod.pose.z - currentCam.z;
          const depthPassOpacity = mod.zDiveExit
            ? interpolate(relZ, [650, 1080], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : relZ > 1120
              ? 0
              : 1;

          // Fast clean exit fade in last 10 frames for non-Z-dive modules
          const exitOpacity = mod.zDiveExit
            ? 1
            : interpolate(frame, [endFrame - 12, endFrame], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

          const finalOpacity = Math.max(0, Math.min(1, depthPassOpacity * exitOpacity));

          return (
            <Sequence
              key={mod.id}
              from={startFrame}
              durationInFrames={modDuration}
              layout="none"
            >
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transformStyle: "preserve-3d",
                  transform: `translate3d(${mod.pose.x}px, ${mod.pose.y}px, ${mod.pose.z}px) rotateZ(${mod.pose.rotateZ}deg) translate(-50%, -50%)`,
                  opacity: finalOpacity,
                  willChange: "transform, opacity",
                }}
              >
                {mod.type === "lockscreen-notification" && (
                  <LockscreenNotification
                    lyrics={modLyrics}
                    moduleStartSec={mod.startSec}
                    sender={mod.sender}
                    clockTime={mod.clockTime}
                    dateLabel={mod.dateLabel}
                    timestampLabel={mod.timestampLabel}
                    variant={mod.variant === "stack" ? "stack" : "single"}
                    theme={theme}
                    fontFamily={INTER_FONT}
                    chromaPx={chromaPx}
                  />
                )}

                {mod.type === "social-notes-bubble" && (
                  <SocialNotesBubble
                    lyrics={modLyrics}
                    moduleStartSec={mod.startSec}
                    variant={mod.variant === "note" ? "note" : "chat"}
                    sender={mod.sender}
                    timestampLabel={mod.timestampLabel}
                    theme={theme}
                    fontFamily={INTER_FONT}
                    chromaPx={chromaPx}
                  />
                )}

                {mod.type === "spotify-player-card" && (
                  <SpotifyPlayerCard
                    lyrics={modLyrics}
                    moduleStartSec={mod.startSec}
                    globalFrame={frame}
                    totalDurationFrames={durationInFrames}
                    trackTitle={MV_CONFIG.trackTitle}
                    artist={MV_CONFIG.artist}
                    variant={mod.variant === "climax" ? "climax" : "single"}
                    theme={theme}
                    fontFamily={INTER_FONT}
                    chromaPx={chromaPx}
                  />
                )}

                {mod.type === "macro-kinetic-word" && (
                  <MacroKineticWord
                    lyrics={modLyrics}
                    moduleStartSec={mod.startSec}
                    subLabel={mod.subLabel}
                    variant={mod.variant === "whisper" ? "whisper" : "climax"}
                    theme={theme}
                    fontFamily={INTER_FONT}
                    chromaPx={chromaPx}
                  />
                )}
              </div>
            </Sequence>
          );
        })}
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Full-Screen Deterministic SVG Film Grain Overlay (Option A: opacity 0.045) */}
      {theme.isDark && (
        <svg
          width="100%"
          height="100%"
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.045,
            mixBlendMode: "overlay",
            pointerEvents: "none",
          }}
        >
          <filter id={`film-grain-${frame}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves={2}
              seed={frame}
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter={`url(#film-grain-${frame})`} />
        </svg>
      )}
    </AbsoluteFill>
  );
};
