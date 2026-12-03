import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { RADIUS, SHADOWS, TYPO } from "../core/constants";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import type { Moment, SongMeta } from "../core/types";
import { MusicAppIcon } from "../ui-kit/Icons";
import { StatusBar } from "../ui-kit/StatusBar";

interface PlayerNowPlayingProps {
  moment: Moment;
  song: SongMeta;
}

/**
 * PRD 8.2: Generic dark Music Player — icon pop -> diveZoom into Now Playing screen
 * with drifting gradient cover art, typed track title, progress bar, and playback controls.
 */
export const PlayerNowPlaying: React.FC<PlayerNowPlayingProps> = ({
  moment,
  song,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();

  const title = song.trackTitle ?? song.title;
  const artist = song.trackArtist ?? song.artist;

  // Phase 1 (t=0..12): icon pop; Phase 2 (t=12..26): diveZoom into player
  const iconPop = spring({ frame: localFrame, fps, config: SPRING.pop });
  const diveT = interpolate(localFrame, [12, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.snap,
  });

  const iconScale =
    localFrame < 12 ? 0.6 + 0.4 * iconPop : 1 + 6 * diveT * diveT;
  const iconOpacity = interpolate(diveT, [0.55, 0.85], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const playerOpacity = interpolate(diveT, [0.3, 0.72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const playerScale = interpolate(diveT, [0.3, 1], [1.35, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });

  // Gentle idle drift after landing (PRD 6.6)
  const driftZoom = interpolate(localFrame, [26, 96], [1.0, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });
  const coverScale = interpolate(localFrame, [20, 110], [1.0, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  // Typed title reveal over t=26..52
  const charsShown = Math.floor(
    interpolate(localFrame, [24, 52], [0, title.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const typedTitle = title.slice(0, charsShown);
  const caretOn = localFrame < 56 || Math.floor(localFrame / 15) % 2 === 0;

  const progressPct = Math.min(92, 12 + localFrame * 0.45);
  const coverSize = Math.min(stage.safe.w - 40, 720);

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.darkBg, fontFamily: FONTS.ui }}>
      {/* Phase 2: Now Playing UI */}
      <SceneCamera zoom={playerScale * driftZoom}>
        <AbsoluteFill style={{ opacity: playerOpacity }}>
          <StatusBar tone="dark" />

          <div
            style={{
              position: "absolute",
              left: stage.safe.x,
              top: stage.safe.y,
              width: stage.safe.w,
              height: stage.safe.h,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 34,
            }}
          >
            {/* Top pill "SEDANG DIPUTAR" */}
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: "0.18em",
                color: THEME.textOnDarkMuted,
                textTransform: "uppercase",
              }}
            >
              MUSIK · SEDANG DIPUTAR
            </div>

            {/* Generated gradient cover art with Ken Burns drift */}
            <div
              style={{
                width: coverSize,
                height: coverSize,
                borderRadius: RADIUS.card,
                overflow: "hidden",
                boxShadow: SHADOWS.darkUi,
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: `scale(${coverScale.toFixed(4)})`,
                  background:
                    "linear-gradient(145deg, #1b2845 0%, #3a2356 48%, #7b2d5b 100%)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.poster,
                    fontSize: 180,
                    color: "rgba(255,255,255,0.14)",
                    letterSpacing: "-0.03em",
                  }}
                >
                  {title.slice(0, 2).toUpperCase()}
                </div>
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 24,
                    color: "rgba(255,255,255,0.65)",
                    letterSpacing: "0.14em",
                    marginTop: 8,
                  }}
                >
                  {artist.toUpperCase()}
                </div>
              </div>
            </div>

            {/* Track title (typed) + Artist */}
            <div style={{ width: coverSize, textAlign: "left" }}>
              <div
                style={{
                  fontSize: TYPO.playerTitle,
                  fontWeight: 800,
                  color: THEME.textOnDark,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.08,
                  minHeight: 96,
                }}
              >
                {typedTitle}
                <span
                  style={{
                    display: "inline-block",
                    width: 4,
                    height: "0.85em",
                    marginLeft: 4,
                    backgroundColor: THEME.musicAccent,
                    opacity: caretOn ? 1 : 0,
                    verticalAlign: "-0.06em",
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 500,
                  color: THEME.textOnDarkMuted,
                  marginTop: 6,
                }}
              >
                {artist}
              </div>
            </div>

            {/* Progress bar */}
            <div style={{ width: coverSize }}>
              <div
                style={{
                  height: 8,
                  borderRadius: 99,
                  backgroundColor: "rgba(255,255,255,0.16)",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: "100%",
                    borderRadius: 99,
                    backgroundColor: THEME.textOnDark,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: `${progressPct}%`,
                    top: -6,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    backgroundColor: THEME.textOnDark,
                    transform: "translateX(-50%)",
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 12,
                  fontSize: 22,
                  color: THEME.textOnDarkMuted,
                  fontFamily: FONTS.mono,
                }}
              >
                <span>0:0{(Math.floor((moment.startFrame + localFrame) / fps) % 9)}</span>
                <span>1:20</span>
              </div>
            </div>

            {/* Playback controls (prev / play ring / next) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 64,
                marginTop: 4,
              }}
            >
              <svg width={44} height={44} viewBox="0 0 24 24" fill={THEME.textOnDark}>
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
              </svg>
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: "50%",
                  border: `4px solid ${THEME.textOnDark}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width={42} height={42} viewBox="0 0 24 24" fill={THEME.textOnDark}>
                  <rect x={6} y={5} width={4} height={14} rx={1.5} />
                  <rect x={14} y={5} width={4} height={14} rx={1.5} />
                </svg>
              </div>
              <svg width={44} height={44} viewBox="0 0 24 24" fill={THEME.textOnDark}>
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </div>
          </div>
        </AbsoluteFill>
      </SceneCamera>

      {/* Phase 1: Centered music app icon zooming into the player */}
      {iconOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            opacity: iconOpacity,
            pointerEvents: "none",
          }}
        >
          <div style={{ transform: `scale(${iconScale.toFixed(3)})` }}>
            <MusicAppIcon size={188} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
