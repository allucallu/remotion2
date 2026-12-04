import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { RADIUS, SHADOWS } from "../core/constants";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import type { BeatsData, Moment, SongMeta } from "../core/types";
import { MusicAppIcon } from "../ui-kit/Icons";
import { StatusBar } from "../ui-kit/StatusBar";

interface PlayerNowPlayingProps {
  moment: Moment;
  song: SongMeta;
  beats: BeatsData;
}

const WAVE_BARS = 32;

/**
 * PRD-REV2 Part B.1: Generic dark Music Player — 78%W cover art pulsing with bass (1 + 0.03*bass),
 * 32-bar live waveform driven by 30Hz energy, 120px typed title within <=0.8s,
 * progress bar, controls, and 72px first-lyric teaser below progress.
 */
export const PlayerNowPlaying: React.FC<PlayerNowPlayingProps> = ({
  moment,
  song,
  beats,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;

  const spec = HIERARCHY.PlayerNowPlaying;
  const titlePx = scaledPx(spec.lyric, stage.W);
  const teaserPx = scaledPx(spec.lyricInactive ?? 72, stage.W);
  const metaPx = scaledPx(spec.meta[0], stage.W);
  const labelPx = scaledPx(spec.meta[1], stage.W);

  const title = song.trackTitle ?? song.title;
  const artist = song.trackArtist ?? song.artist;
  const teaser = moment.teaserText || moment.lines[0]?.text || "It's you, it's always you";

  const energy = beats.energy?.[Math.min(globalFrame, (beats.energy?.length ?? 1) - 1)] ?? 0.45;
  const bass = beats.bass?.[Math.min(globalFrame, (beats.bass?.length ?? 1) - 1)] ?? 0.35;

  // Quick icon pop (0..8) -> dive into player (8..16) so title finishes within <= 0.8s (24f)
  const iconPop = spring({ frame: localFrame, fps, config: SPRING.pop });
  const diveT = interpolate(localFrame, [6, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.snap,
  });

  const iconScale = localFrame < 6 ? 0.65 + 0.35 * iconPop : 1 + 6 * diveT * diveT;
  const iconOpacity = interpolate(diveT, [0.5, 0.85], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const playerOpacity = interpolate(diveT, [0.25, 0.7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const playerScale = interpolate(diveT, [0.25, 1], [1.24, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.settle,
  });

  const driftZoom = interpolate(localFrame, [15, 90], [1.0, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  // Cover art pulses directly with 30Hz bass signal (PRD-REV2 B.1: 1 + 0.03*bass)
  const coverWidth = Math.round(stage.W * 0.78);
  const coverHeight = Math.round(stage.safe.h * 0.48);
  const coverPulse = 1 + 0.03 * bass;

  // Typed title completes within <= 0.8s (localFrame 10..24)
  const charsShown = Math.floor(
    interpolate(localFrame, [10, 24], [0, title.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const typedTitle = title.slice(0, charsShown);
  const caretOn = localFrame < 28 || Math.floor(localFrame / 14) % 2 === 0;

  // First lyric teaser slides in right after title finishes typing
  const teaserSpring = spring({
    frame: Math.max(0, localFrame - 22),
    fps,
    config: SPRING.settle,
  });

  const progressPct = Math.min(92, 8 + localFrame * 0.65);
  const secElapsed = Math.floor((moment.startFrame + localFrame) / fps);
  const secFormatted = `0:${String(secElapsed % 60).padStart(2, "0")}`;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.darkBg, fontFamily: FONTS.ui }}>
      <SceneCamera zoom={playerScale * driftZoom}>
        <AbsoluteFill style={{ opacity: playerOpacity }}>
          <StatusBar tone="dark" />

          {/* Centered vertical composition filling stage.safe (bbox_cy ~ safe_cy) */}
          <div
            style={{
              position: "absolute",
              left: Math.round((stage.W - coverWidth) / 2),
              top: stage.safe.y - 84,
              width: coverWidth,
              height: stage.safe.h + 150,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* Header label */}
            <div
              style={{
                fontSize: labelPx,
                fontWeight: 600,
                letterSpacing: "0.16em",
                color: THEME.textOnDarkMuted,
                textTransform: "uppercase",
              }}
            >
              MUSIC · NOW PLAYING
            </div>

            {/* 78%W cover art with bass pulse */}
            <div
              style={{
                width: coverWidth,
                height: coverHeight,
                borderRadius: RADIUS.card,
                overflow: "hidden",
                boxShadow: SHADOWS.darkUi,
                position: "relative",
                transform: `scale(${coverPulse.toFixed(4)})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(145deg, #1b2845 0%, #3a2356 46%, #7b2d5b 100%)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.poster,
                    fontSize: 210,
                    color: "rgba(255,255,255,0.16)",
                    letterSpacing: "-0.03em",
                    lineHeight: 0.9,
                  }}
                >
                  {title.slice(0, 2).toUpperCase()}
                </div>
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: labelPx,
                    color: "rgba(255,255,255,0.7)",
                    letterSpacing: "0.16em",
                    marginTop: 10,
                  }}
                >
                  {artist.toUpperCase()}
                </div>
              </div>
            </div>

            {/* 32-bar live waveform driven by 30Hz energy */}
            <div
              style={{
                width: coverWidth,
                height: 64,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              {Array.from({ length: WAVE_BARS }, (_, i) => {
                const centerWeight = 1 - Math.abs(i - (WAVE_BARS - 1) / 2) / (WAVE_BARS / 1.7);
                const wave =
                  0.5 +
                  0.5 *
                    Math.sin(localFrame * 0.28 + i * 0.55) *
                    Math.cos(localFrame * 0.13 - i * 0.22);
                const barH = Math.max(
                  10,
                  Math.round(12 + (0.28 + energy * 0.72) * (0.35 + centerWeight * 0.65) * wave * 52)
                );
                const active = i / WAVE_BARS <= progressPct / 100 + 0.15;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: barH,
                      borderRadius: 99,
                      backgroundColor: active ? THEME.musicAccent : "rgba(255,255,255,0.22)",
                      opacity: active ? 0.95 : 0.55,
                    }}
                  />
                );
              })}
            </div>

            {/* Track title (120px typed) + Artist (34px) */}
            <div style={{ width: coverWidth, textAlign: "left" }}>
              <div
                style={{
                  fontSize: titlePx,
                  fontWeight: 800,
                  color: THEME.textOnDark,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.02,
                  minHeight: Math.round(titlePx * 1.05),
                }}
              >
                {typedTitle}
                <span
                  style={{
                    display: "inline-block",
                    width: 6,
                    height: "0.84em",
                    marginLeft: 6,
                    backgroundColor: THEME.musicAccent,
                    opacity: caretOn ? 1 : 0,
                    verticalAlign: "-0.06em",
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: metaPx,
                  fontWeight: 500,
                  color: THEME.textOnDarkMuted,
                  marginTop: 6,
                }}
              >
                {artist}
              </div>
            </div>

            {/* Progress bar */}
            <div style={{ width: coverWidth }}>
              <div
                style={{
                  height: 10,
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
                    top: -7,
                    width: 24,
                    height: 24,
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
                  fontSize: metaPx,
                  color: THEME.textOnDarkMuted,
                  fontFamily: FONTS.mono,
                }}
              >
                <span>{secFormatted}</span>
                <span>1:20</span>
              </div>
            </div>

            {/* First-lyric teaser (72px muted gray, below progress per B.1) */}
            <div
              style={{
                width: coverWidth,
                padding: "22px 28px",
                borderRadius: 24,
                backgroundColor: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.10)",
                opacity: teaserSpring,
                transform: `translateY(${((1 - teaserSpring) * 24).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontSize: teaserPx,
                  fontWeight: 700,
                  color: "rgba(220, 225, 236, 0.72)",
                  lineHeight: 1.12,
                  letterSpacing: "-0.02em",
                }}
              >
                {teaser}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      </SceneCamera>

      {/* Quick opening music icon dive */}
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
            <MusicAppIcon size={210} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
