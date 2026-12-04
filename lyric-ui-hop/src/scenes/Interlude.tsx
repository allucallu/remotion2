import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneCamera } from "../components/SceneCamera";
import { E, SPRING } from "../core/easing";
import { FONTS } from "../core/fonts";
import { HIERARCHY, scaledPx } from "../core/hierarchy";
import { useStage } from "../core/stage";
import { THEME } from "../core/theme";
import type { BeatsData, Moment, SongMeta } from "../core/types";
import { StatusBar } from "../ui-kit/StatusBar";

interface InterludeProps {
  moment: Moment;
  song: SongMeta;
  beats: BeatsData;
}

const BAR_COUNT = 48;

/**
 * PRD-REV2 Part C (P3): Dark Interlude scene for instrumental gaps >= 2.5s.
 * 48-bar symmetric visualizer driven by 30Hz energy + bass, small title/meta (34px/28px),
 * and next-line lyric teaser (84px) with animated countdown progress.
 */
export const Interlude: React.FC<InterludeProps> = ({ moment, song, beats }) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useStage();
  const globalFrame = moment.startFrame + localFrame;
  const totalDur = Math.max(30, moment.endFrame - moment.startFrame);

  const spec = HIERARCHY.Interlude;
  const teaserPx = scaledPx(spec.lyric, stage.W);
  const titlePx = scaledPx(spec.meta[0], stage.W);
  const tagPx = scaledPx(spec.meta[1], stage.W);

  const energyArr = beats.energy ?? [];
  const bassArr = beats.bass ?? [];
  const clampIdx = (idx: number, len: number) => Math.max(0, Math.min(len - 1, idx));
  const energy = energyArr.length > 0 ? energyArr[clampIdx(globalFrame, energyArr.length)] : 0.5;
  const bass = bassArr.length > 0 ? bassArr[clampIdx(globalFrame, bassArr.length)] : 0.4;

  const progress = Math.min(1, localFrame / totalDur);
  // Never spoil sung lyrics during instrumental intro — show track title/status instead
  const isIntroInterlude = moment.id.includes("intro");
  const cardHeading = isIntroInterlude ? "INSTRUMENTAL INTRO" : "UP NEXT";
  const teaser = isIntroInterlude
    ? `${song.trackTitle ?? song.title} — ${song.trackArtist ?? song.artist}`
    : moment.teaserText || moment.lines[0]?.text || song.title;

  const entrySpring = spring({
    frame: localFrame,
    fps,
    config: SPRING.settle,
  });

  const idleZoom = interpolate(localFrame, [0, totalDur], [1.0, 1.045], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.soft,
  });

  const contentW = Math.round(stage.W * 0.9);
  const contentLeft = Math.round((stage.W - contentW) / 2);

  // Dynamic ambient radial glow following bass + time
  const glowScale = 0.92 + bass * 0.28;
  const glowShiftX = Math.sin(localFrame * 0.08) * 60;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(170deg, #12151e 0%, #191d28 52%, #0e1017 100%)",
        fontFamily: FONTS.ui,
        overflow: "hidden",
      }}
    >
      {/* Dynamic radial audio aura behind visualizer */}
      <div
        style={{
          position: "absolute",
          left: Math.round(stage.W / 2 - 420 + glowShiftX),
          top: Math.round(stage.safe.y + stage.safe.h * 0.16),
          width: 840,
          height: 520,
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse at center, rgba(63,183,198,0.28) 0%, rgba(91,134,240,0.14) 45%, rgba(0,0,0,0) 74%)",
          transform: `scale(${glowScale.toFixed(3)})`,
          pointerEvents: "none",
        }}
      />

      <StatusBar tone="dark" />

      <SceneCamera zoom={idleZoom}>
        <div
          style={{
            position: "absolute",
            left: contentLeft,
            top: stage.safe.y - 20,
            width: contentW,
            height: stage.safe.h + 40,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Top track title & live BPM badge */}
          <div
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "20px 28px",
              borderRadius: 22,
              backgroundColor: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.10)",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span
                style={{
                  fontSize: titlePx,
                  fontWeight: 700,
                  color: THEME.textOnDark,
                  letterSpacing: "-0.02em",
                }}
              >
                {song.trackTitle ?? song.title}
              </span>
              <span
                style={{
                  fontSize: tagPx,
                  fontWeight: 500,
                  color: THEME.textOnDarkMuted,
                }}
              >
                {song.trackArtist ?? song.artist}
              </span>
            </div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: tagPx,
                fontWeight: 700,
                color: THEME.accentTeal,
                letterSpacing: "0.1em",
              }}
            >
              {Math.round(beats.bpm)} BPM
            </div>
          </div>

          {/* 48-bar symmetric audio visualizer driven by 30Hz energy + bass */}
          <div
            style={{
              width: "100%",
              height: 460,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 7,
              padding: "20px 0",
            }}
          >
            {Array.from({ length: BAR_COUNT }, (_, i) => {
              const normX = (i - (BAR_COUNT - 1) / 2) / (BAR_COUNT / 2); // -1..1
              const distCenter = Math.abs(normX);
              const envelope = Math.max(0.22, 1 - distCenter * 0.72);

              // Sample slightly offset frames across bars to create traveling wave energy
              const lagIdx = clampIdx(globalFrame - Math.round(distCenter * 6), Math.max(1, energyArr.length));
              const localE = energyArr.length > 0 ? energyArr[lagIdx] : energy;
              const localB = bassArr.length > 0 ? bassArr[lagIdx] : bass;

              const harmonic =
                0.52 +
                0.30 * Math.sin(localFrame * 0.34 + i * 0.42) +
                0.18 * Math.cos(localFrame * 0.21 - i * 0.75);

              // Center bars respond strongly to bass; outer bars respond to overall energy
              const bandDrive = (1 - distCenter) * (0.45 + 0.55 * localB) + distCenter * (0.4 + 0.6 * localE);
              const barH = Math.max(
                26,
                Math.min(410, Math.round((48 + bandDrive * 320 * envelope) * harmonic))
              );

              const isInner = distCenter < 0.38;
              const barGrad = isInner
                ? "linear-gradient(180deg, #8ce8ff 0%, #3fb7c6 55%, #1f8bff 100%)"
                : "linear-gradient(180deg, #5b86f0 0%, #3fb7c6 60%, #1d4f7a 100%)";

              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  {/* Floating peak cap */}
                  <div
                    style={{
                      width: "100%",
                      height: 8,
                      borderRadius: 99,
                      backgroundColor: isInner ? "#c4f5ff" : THEME.accentTeal,
                      opacity: 0.75 + 0.25 * bass,
                    }}
                  />
                  {/* Main glowing bar */}
                  <div
                    style={{
                      width: "100%",
                      height: barH,
                      borderRadius: 99,
                      background: barGrad,
                      boxShadow: isInner ? "0 0 18px rgba(79,216,255,0.42)" : "none",
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Next-line lyric teaser card (84px lyric) + animated progress bar */}
          <div
            style={{
              width: "100%",
              padding: "32px 36px",
              borderRadius: 28,
              backgroundColor: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(63,183,198,0.30)",
              display: "flex",
              flexDirection: "column",
              gap: 18,
              opacity: entrySpring,
              transform: `translateY(${((1 - entrySpring) * 28).toFixed(1)}px) scale(${(1 + bass * 0.018).toFixed(4)})`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: FONTS.mono,
                fontSize: tagPx,
                fontWeight: 700,
                color: THEME.accentTeal,
                letterSpacing: "0.14em",
              }}
            >
              <span>{cardHeading}</span>
              <span>{Math.round(progress * 100)}%</span>
            </div>

            <div
              style={{
                fontSize: teaserPx,
                fontWeight: 800,
                color: THEME.textOnDark,
                lineHeight: 1.1,
                letterSpacing: "-0.025em",
              }}
            >
              {isIntroInterlude ? teaser : `“${teaser}”`}
            </div>

            {/* Smooth countdown progress line */}
            <div
              style={{
                width: "100%",
                height: 8,
                borderRadius: 99,
                backgroundColor: "rgba(255,255,255,0.12)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${(progress * 100).toFixed(1)}%`,
                  height: "100%",
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${THEME.accentTeal}, ${THEME.uiBlueStart})`,
                }}
              />
            </div>
          </div>
        </div>
      </SceneCamera>
    </AbsoluteFill>
  );
};
