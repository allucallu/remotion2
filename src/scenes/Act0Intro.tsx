import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import {
  ACT_FRAMES,
  EASINGS,
  FONTS,
  PALETTE,
  SAFE_ZONE,
} from "../presets/mvConfig";
import { getKickPulse } from "../rig/beatHelpers";
import { ComicBurst, InkPath } from "../components/KineticWord";

interface ActProps {
  frame: number;
}

/**
 * ACT 0 (f0..f203): Pre-Drop Riser.
 * Editorial zine cover reveal synced to the 4 pre-chorus kicks (f44, f86, f127, f169),
 * sweeping red ink guide path, and tightening iris frame right into Drop 1 (f203).
 */
export const Act0Intro: React.FC<ActProps> = ({ frame }) => {
  const { fps } = useVideoConfig();
  if (frame >= ACT_FRAMES.drop1) return null;

  const kick = getKickPulse(frame);

  // Beat-synced step counter (4 pulses before drop: f44, f86, f127, f169)
  const stepIndex =
    frame < 44 ? 1 : frame < 86 ? 2 : frame < 127 ? 3 : frame < 169 ? 4 : 5;

  const mastheadSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { mass: 0.85, stiffness: 210, damping: 16 },
  });

  const stampScale = interpolate(mastheadSpring, [0, 1], [0.65, 1]);

  // Tension build-up iris / frame contraction before drop at f203
  const riserTighten = interpolate(frame, [135, 202], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });

  const frameInset = interpolate(riserTighten, [0, 1], [0, 44]);

  // Kinetic beat pulse label
  const beatLabels = ["READY", "01 / PULSE", "02 / BUILD", "03 / RISER", "NOW!"];
  const currentBeatLabel = beatLabels[Math.min(beatLabels.length - 1, stepIndex - 1)];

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
      {/* Pre-drop radial impact bursts on kick pulses */}
      <ComicBurst frame={frame} triggerFrame={44} color={PALETTE.vermilion} size={620} rays={12} />
      <ComicBurst frame={frame} triggerFrame={86} color={PALETTE.ink} size={660} rays={14} />
      <ComicBurst frame={frame} triggerFrame={127} color={PALETTE.vermilion} size={700} rays={16} />

      {/* Editorial Poster Inner Border tightening during pre-drop riser */}
      <div
        style={{
          position: "absolute",
          left: 16 + frameInset,
          right: 16 + frameInset,
          top: 90 + frameInset * 1.4,
          bottom: 90 + frameInset * 1.4,
          border: `4px solid ${PALETTE.ink}`,
          transform: `scale(${(1 + kick.energy * 0.03).toFixed(4)})`,
          pointerEvents: "none",
        }}
      >
        {/* Corner Registration Squares */}
        {[
          { left: -8, top: -8 },
          { right: -8, top: -8 },
          { left: -8, bottom: -8 },
          { right: -8, bottom: -8 },
        ].map((pos, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              ...pos,
              width: 14,
              height: 14,
              backgroundColor: PALETTE.vermilion,
            }}
          />
        ))}
      </div>

      {/* Main Zine Masthead Stack */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          transform: `scale(${(stampScale + kick.energy * 0.045).toFixed(4)})`,
        }}
      >
        {/* Top Script Tag */}
        <div
          style={{
            fontFamily: FONTS.script,
            fontSize: 78,
            fontWeight: 700,
            color: PALETTE.vermilion,
            lineHeight: 0.9,
            whiteSpace: "nowrap",
            transform: `rotate(-4deg) translate3d(0px, ${interpolate(frame, [0, 35], [30, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.punchIn,
            }).toFixed(1)}px, 0px)`,
          }}
        >
          yeah you — listen
        </div>

        {/* Colossal Editorial Title */}
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 158,
            lineHeight: 0.9,
            color: PALETTE.ink,
            whiteSpace: "nowrap",
            letterSpacing: "0.01em",
          }}
        >
          SOMEBODY
        </div>

        {/* Vermilion Ribbon Band */}
        <div
          style={{
            backgroundColor: PALETTE.vermilion,
            padding: "10px 42px",
            transform: `rotate(-2.2deg) scale(${(1 + kick.energy * 0.06).toFixed(4)})`,
            boxShadow: `10px 10px 0px ${PALETTE.ink}`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: 126,
              lineHeight: 0.94,
              color: PALETTE.ivory,
              whiteSpace: "nowrap",
              letterSpacing: "0.04em",
            }}
          >
            TO YOU
          </span>
        </div>

        {/* Animated Sweeping Vermilion Guide Path leading downward into the Drop */}
        <div style={{ marginTop: 22 }}>
          <InkPath
            d="M 40 24 C 140 8, 280 54, 410 26 C 480 12, 540 36, 580 18"
            frame={frame}
            startFrame={22}
            durationFrames={75}
            stroke={PALETTE.vermilion}
            strokeWidth={8}
            width={620}
            height={60}
          />
        </div>

        {/* Pre-drop Synced Beat Counter Pill */}
        <div
          style={{
            marginTop: 18,
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            padding: "12px 30px",
            borderRadius: 999,
            backgroundColor: stepIndex >= 5 ? PALETTE.vermilion : PALETTE.ink,
            color: PALETTE.ivory,
            fontFamily: FONTS.mono,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.18em",
            whiteSpace: "nowrap",
            transform: `scale(${(1 + kick.energy * 0.09).toFixed(4)})`,
          }}
        >
          <span>{currentBeatLabel}</span>
          <span>●</span>
          <span>{`DROP IN ${Math.max(0, (ACT_FRAMES.drop1 - frame) / 60).toFixed(1)}S`}</span>
        </div>
      </div>

      {/* Expanding Vermilion Drop Preview Ring right before frame 203 */}
      {frame >= 186 && (
        <div
          style={{
            position: "absolute",
            width: 140,
            height: 140,
            borderRadius: "50%",
            border: `10px solid ${PALETTE.vermilion}`,
            transform: `scale(${interpolate(frame, [186, 202], [0.2, 6.2], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.whip,
            }).toFixed(3)})`,
            opacity: interpolate(frame, [186, 194, 202], [0, 0.9, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );
};
