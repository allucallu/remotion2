import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { E, SPRING } from "../core/easing";
import { FONT_FAMILIES } from "../core/fonts";
import type { ThemeTokens } from "../core/theme";

export type SketchVariant =
  | "moon-night"
  | "mended-heart"
  | "heartbeat"
  | "cassette"
  | "flower-stem"
  | "mini-polaroid";

interface PageSketchProps {
  variant: SketchVariant;
  x: number;
  y: number;
  startFrame: number;
  theme: ThemeTokens;
}

const StrokePath: React.FC<{
  d: string;
  progress: number;
  stroke: string;
  strokeWidth?: number;
  opacity?: number;
}> = ({ d, progress, stroke, strokeWidth = 3.2, opacity = 0.78 }) => {
  if (progress <= 0) return null;
  const ev = evolvePath(Math.min(1, progress), d);
  return (
    <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      strokeDasharray={ev.strokeDasharray}
      strokeDashoffset={ev.strokeDashoffset}
    />
  );
};

/**
 * Thematic hand-drawn ink/pencil sketches filling the lower open space of diary pages.
 * All paths animate deterministically via evolvePath; zero overlap with lyric lines.
 */
export const PageSketch: React.FC<PageSketchProps> = ({
  variant,
  x,
  y,
  startFrame,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame) return null;

  const p1 = interpolate(frame, [startFrame, startFrame + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.writing,
  });
  const p2 = interpolate(frame, [startFrame + 16, startFrame + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.writing,
  });
  const p3 = interpolate(frame, [startFrame + 28, startFrame + 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: E.writing,
  });

  const ink = theme.inkBlue;
  const pencil = theme.pencil;
  const red = theme.inkRed;

  if (variant === "mini-polaroid") {
    const pop = spring({ frame: frame - startFrame, fps, config: SPRING.pop });
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: 220,
          height: 262,
          padding: "14px 14px 40px 14px",
          backgroundColor: "#fbf8f1",
          transform: `scale(${pop.toFixed(3)}) rotate(-5.5deg)`,
          boxShadow: `0 12px 26px ${theme.shadow}`,
          pointerEvents: "none",
        }}
      >
        {/* Top washi strip holding the polaroid */}
        <div
          style={{
            position: "absolute",
            left: 52,
            top: -16,
            width: 116,
            height: 30,
            backgroundColor: theme.washi[0],
            opacity: 0.88,
            transform: "rotate(3deg)",
            clipPath: "polygon(3% 0, 97% 0, 100% 50%, 96% 100%, 2% 100%, 0 45%)",
          }}
        />
        {/* Night sky photo area */}
        <div
          style={{
            width: "100%",
            height: 178,
            background: "linear-gradient(160deg, #101528 0%, #1e2847 62%, #3a2d4c 100%)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <svg width={192} height={178} viewBox="0 0 192 178">
            <path
              d="M 118 42 A 26 26 0 1 0 144 82 A 20 20 0 1 1 118 42 Z"
              fill="#f8e3b2"
              opacity={0.92}
            />
            <circle cx={42} cy={38} r={2} fill="#fff5d6" opacity={0.85} />
            <circle cx={74} cy={26} r={1.5} fill="#fff5d6" opacity={0.7} />
            <circle cx={158} cy={32} r={1.8} fill="#fff5d6" opacity={0.8} />
            <circle cx={56} cy={78} r={1.4} fill="#fff5d6" opacity={0.65} />
            <path
              d="M 0 144 Q 52 122, 104 138 T 192 132 L 192 178 L 0 178 Z"
              fill="#0c1020"
            />
          </svg>
        </div>
        <div
          style={{
            marginTop: 10,
            textAlign: "center",
            fontFamily: FONT_FAMILIES.label,
            fontSize: 22,
            color: theme.inkBlack,
            opacity: 0.85,
          }}
        >
          late night · 11:32
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
      }}
    >
      {variant === "moon-night" && (
        <svg width={260} height={190} viewBox="0 0 260 190" style={{ overflow: "visible" }}>
          {/* Crescent moon */}
          <StrokePath
            d="M 96 34 C 60 36, 38 66, 44 102 C 50 138, 86 156, 118 140 C 86 138, 70 112, 74 82 C 76 62, 84 46, 96 34"
            progress={p1}
            stroke={ink}
            strokeWidth={3.4}
          />
          {/* Soft wispy cloud */}
          <StrokePath
            d="M 98 134 C 98 118, 118 112, 132 120 C 142 104, 174 106, 180 124 C 196 124, 204 142, 188 148 L 106 148 C 96 148, 94 140, 98 134"
            progress={p2}
            stroke={pencil}
            strokeWidth={3}
          />
          {/* Twinkling stars */}
          <StrokePath
            d="M 164 40 L 164 66 M 151 53 L 177 53 M 206 72 L 206 88 M 198 80 L 214 80"
            progress={p3}
            stroke={red}
            strokeWidth={2.8}
          />
        </svg>
      )}

      {variant === "mended-heart" && (
        <svg width={240} height={200} viewBox="0 0 240 200" style={{ overflow: "visible" }}>
          {/* Hand-drawn heart */}
          <StrokePath
            d="M 118 164 C 66 130, 38 90, 56 54 C 70 28, 104 34, 118 60 C 132 34, 166 28, 180 54 C 198 90, 170 130, 118 164"
            progress={p1}
            stroke={ink}
            strokeWidth={3.6}
          />
          {/* Crack line down the middle */}
          <StrokePath
            d="M 118 62 L 108 86 L 126 108 L 112 134 L 119 156"
            progress={p2}
            stroke={red}
            strokeWidth={3}
          />
          {/* Little adhesive bandage / tape holding it together */}
          <StrokePath
            d="M 88 104 L 146 84 L 154 106 L 96 126 Z M 112 96 L 118 114 M 126 91 L 132 109"
            progress={p3}
            stroke={pencil}
            strokeWidth={2.8}
          />
        </svg>
      )}

      {variant === "heartbeat" && (
        <svg width={440} height={130} viewBox="0 0 440 130" style={{ overflow: "visible" }}>
          <StrokePath
            d="M 10 74 L 122 74 L 142 56 L 158 92 L 180 24 L 202 110 L 220 62 L 238 74 L 352 74"
            progress={p1}
            stroke={red}
            strokeWidth={3.4}
            opacity={0.76}
          />
          {/* Tiny heart at end of pulse */}
          <StrokePath
            d="M 388 90 C 370 76, 364 60, 374 50 C 380 44, 386 48, 388 54 C 390 48, 396 44, 402 50 C 412 60, 406 76, 388 90"
            progress={p2}
            stroke={ink}
            strokeWidth={3}
          />
        </svg>
      )}

      {variant === "cassette" && (
        <svg width={310} height={200} viewBox="0 0 310 200" style={{ overflow: "visible" }}>
          {/* Cassette shell */}
          <StrokePath
            d="M 24 34 L 246 28 L 250 154 L 28 160 Z"
            progress={p1}
            stroke={ink}
            strokeWidth={3.4}
          />
          {/* Inner label window + two spools */}
          <StrokePath
            d="M 48 54 L 222 50 L 224 114 L 50 118 Z M 94 84 A 15 15 0 1 0 94.1 84 M 176 82 A 15 15 0 1 0 176.1 82 M 112 84 L 158 82"
            progress={p2}
            stroke={pencil}
            strokeWidth={2.8}
          />
          {/* Loose curling tape ribbon spilling out */}
          <StrokePath
            d="M 192 156 C 216 184, 266 176, 276 146 C 284 122, 260 112, 256 130 C 252 146, 282 162, 302 150"
            progress={p3}
            stroke={red}
            strokeWidth={2.6}
          />
          {p2 > 0.5 && (
            <text
              x={96}
              y={46}
              fill={pencil}
              fontFamily={FONT_FAMILIES.label}
              fontSize={18}
              opacity={interpolate(p2, [0.5, 1], [0, 0.85], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}
            >
              side A · it&apos;s you
            </text>
          )}
        </svg>
      )}

      {variant === "flower-stem" && (
        <svg width={220} height={240} viewBox="0 0 220 240" style={{ overflow: "visible" }}>
          {/* Stem + leaves */}
          <StrokePath
            d="M 104 220 C 98 172, 108 124, 118 68 M 102 162 C 74 150, 62 132, 74 124 C 86 118, 98 136, 102 154 M 108 134 C 134 124, 150 108, 138 98 C 128 92, 114 110, 108 126"
            progress={p1}
            stroke={ink}
            strokeWidth={3.2}
          />
          {/* Delicate blossom petals */}
          <StrokePath
            d="M 118 66 C 102 44, 118 22, 132 42 C 154 32, 166 56, 142 68 C 158 88, 136 102, 120 82 C 100 96, 84 74, 104 64 C 88 46, 106 32, 118 66"
            progress={p2}
            stroke={red}
            strokeWidth={3}
          />
          {/* Small diagonal washi tape holding the pressed stem */}
          {p3 > 0.1 && (
            <rect
              x={64}
              y={168}
              width={86}
              height={22}
              fill={theme.washi[2]}
              opacity={0.82 * p3}
              transform="rotate(-18 107 179)"
            />
          )}
        </svg>
      )}
    </div>
  );
};
