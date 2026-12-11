import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import {
  ACT_FRAMES,
  EASINGS,
  FONTS,
  PALETTE,
  SAFE_ZONE,
} from "../presets/mvConfig";
import { getSnarePulse } from "../rig/beatHelpers";
import { ComicBurst, InkPath, SpringPill } from "../components/KineticWord";

interface ActProps {
  frame: number;
}

/**
 * ACT 5 (f1534..f1835): Smooth Z-Axis Pull-Back -> "YEAH YOU!" Echo accented on final snare
 * f1652 -> Tactile Editorial Closing Colophon with continuous ink signature & micro-drift.
 */
export const Act5Outro: React.FC<ActProps> = ({ frame }) => {
  const { fps } = useVideoConfig();
  if (frame < ACT_FRAMES.act5Start) return null;

  const snare = getSnarePulse(frame);
  const local = frame - ACT_FRAMES.act5Start;

  const cardSpring = spring({
    frame: Math.max(0, local - 6),
    fps,
    config: { mass: 0.9, stiffness: 185, damping: 16 },
  });

  const cardScale = interpolate(cardSpring, [0, 1], [0.86, 1]);

  // Subtle closing float (keeps frame visibly alive all the way to f1835)
  const floatY = Math.sin((local / 60) * 1.9) * 10;
  const ringSpin = local * 0.45;

  const showFinalStamp = frame >= ACT_FRAMES.outroSnare;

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
      <ComicBurst
        frame={frame}
        triggerFrame={ACT_FRAMES.outroSnare}
        color={PALETTE.vermilion}
        size={700}
        rays={16}
      />

      {/* Slowly Rotating Editorial Seal Behind Closing Typography */}
      <div
        style={{
          position: "absolute",
          width: 540,
          height: 540,
          borderRadius: "50%",
          border: `3px solid ${PALETTE.ink}24`,
          transform: `rotate(${ringSpin.toFixed(2)}deg)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -8,
            width: 14,
            height: 14,
            marginLeft: -7,
            borderRadius: "50%",
            backgroundColor: PALETTE.vermilion,
          }}
        />
      </div>

      {/* Main Echo & Colophon Block */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22,
          transform: `translate3d(0px, ${floatY.toFixed(1)}px, 0px) scale(${cardScale.toFixed(4)})`,
        }}
      >
        {/* Echo Badge "YEAH YOU!" */}
        <SpringPill
          text="YEAH YOU!"
          frame={frame}
          startFrame={ACT_FRAMES.act5Start + 10}
          bgColor={PALETTE.vermilion}
          textColor={PALETTE.ivory}
          borderColor={PALETTE.ink}
          fontSize={114}
          rotateDeg={-3}
        />

        {/* Editorial Title Lockup */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginTop: 18,
            gap: 6,
            opacity: interpolate(local, [34, 62], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASINGS.glide,
            }),
          }}
        >
          <span
            style={{
              fontFamily: FONTS.script,
              fontSize: 82,
              fontWeight: 700,
              color: PALETTE.ink,
              lineHeight: 0.9,
              whiteSpace: "nowrap",
              transform: `rotate(${(-2 + snare.energy * 3).toFixed(2)}deg)`,
            }}
          >
            somebody to you
          </span>

          {/* Animated Signature Ink Flourish */}
          <InkPath
            d="M 48 34 C 150 6, 310 52, 460 18 C 520 6, 560 32, 608 16"
            frame={frame}
            startFrame={ACT_FRAMES.act5Start + 42}
            durationFrames={95}
            stroke={PALETTE.vermilion}
            strokeWidth={8}
            width={650}
            height={58}
          />
        </div>

        {/* Final Snare Editorial Stamp (appears cleanly at f1652) */}
        {showFinalStamp && (
          <div
            style={{
              marginTop: 12,
              padding: "14px 32px",
              border: `3.5px solid ${PALETTE.ink}`,
              backgroundColor: PALETTE.ivory,
              boxShadow: `8px 8px 0px ${PALETTE.ink}`,
              display: "flex",
              alignItems: "center",
              gap: 18,
              fontFamily: FONTS.mono,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.2em",
              color: PALETTE.ink,
              whiteSpace: "nowrap",
              transform: `scale(${interpolate(frame, [ACT_FRAMES.outroSnare, ACT_FRAMES.outroSnare + 14], [1.18, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASINGS.punchIn,
              }).toFixed(3)})`,
            }}
          >
            <span style={{ color: PALETTE.vermilion }}>●</span>
            <span>SIDE A // END</span>
            <span style={{ color: PALETTE.vermilion }}>●</span>
          </div>
        )}
      </div>
    </div>
  );
};
