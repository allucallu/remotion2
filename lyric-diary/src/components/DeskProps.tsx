import React from "react";
import { useCurrentFrame } from "remotion";
import type { ThemeTokens } from "../core/theme";

interface DeskPropsLayerProps {
  theme: ThemeTokens;
  layer: "far" | "near";
}

/**
 * Layer 1 (far props, blur 1.5px) & Layer 7 (near props, blur 3px).
 * Placed strictly outside CONTENT_BOX (x:80..960, y:240..1400).
 */
export const DeskProps: React.FC<DeskPropsLayerProps> = ({ theme, layer }) => {
  const frame = useCurrentFrame();

  if (layer === "far") {
    const steamShift1 = Math.sin(frame * 0.045) * 6;
    const steamShift2 = Math.cos(frame * 0.038 + 1.2) * 7;
    const steamOpacity = 0.22 + (Math.sin(frame * 0.03) * 0.5 + 0.5) * 0.14;

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          filter: "blur(1.2px)",
        }}
      >
        {/* Warm ceramic coffee mug top-right outside content box */}
        <svg
          width={240}
          height={240}
          viewBox="0 0 240 240"
          style={{ position: "absolute", right: -38, top: -24 }}
        >
          {/* Mug drop shadow (light from top-left -> shadow bottom-right) */}
          <circle cx={136} cy={138} r={82} fill={theme.shadow} />
          {/* Mug handle */}
          <path
            d="M 192 98 C 228 98, 228 148, 192 148"
            fill="none"
            stroke="#d8cfc0"
            strokeWidth={18}
            strokeLinecap="round"
          />
          {/* Ceramic rim */}
          <circle cx={120} cy={120} r={80} fill="#e5ddd0" stroke="#c8beb0" strokeWidth={5} />
          {/* Dark coffee liquid */}
          <circle cx={120} cy={120} r={64} fill="#2b1a10" />
          {/* Warm lamp reflection on coffee */}
          <ellipse
            cx={102}
            cy={102}
            rx={28}
            ry={14}
            transform="rotate(-28 102 102)"
            fill={theme.lampGlow}
            opacity={0.22}
          />
          {/* Gentle animated steam curls */}
          <path
            d={`M ${100 + steamShift1} 125 Q ${86 - steamShift1} 92, ${108 + steamShift2} 60`}
            fill="none"
            stroke="#ffffff"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={steamOpacity}
          />
          <path
            d={`M ${132 - steamShift2} 130 Q ${148 + steamShift1} 98, ${126 - steamShift1} 66`}
            fill="none"
            stroke="#ffffff"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={steamOpacity * 0.85}
          />
        </svg>

        {/* Metallic paperclip bottom-left on desk */}
        <svg
          width={90}
          height={140}
          viewBox="0 0 90 140"
          style={{
            position: "absolute",
            left: 16,
            bottom: 110,
            transform: "rotate(-24deg)",
          }}
        >
          <path
            d="M 32 22 L 32 98 C 32 114, 58 114, 58 98 L 58 36 C 58 24, 40 24, 40 36 L 40 86"
            fill="none"
            stroke="#9aa4b8"
            strokeWidth={5}
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  // Layer 7: Near foreground props (wooden pencil at bottom edge, outside CONTENT_BOX)
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        filter: "blur(2.5px)",
      }}
    >
      <svg
        width={420}
        height={64}
        viewBox="0 0 420 64"
        style={{
          position: "absolute",
          right: -60,
          bottom: 130,
          transform: "rotate(-11deg)",
        }}
      >
        <rect x={16} y={28} width={390} height={22} rx={6} fill={theme.shadow} />
        <rect x={54} y={16} width={300} height={20} fill="#d9a14a" />
        <rect x={54} y={22} width={300} height={8} fill="#c48a35" />
        <rect x={354} y={16} width={22} height={20} fill="#b0b7c4" />
        <rect x={376} y={16} width={26} height={20} rx={4} fill="#e08b94" />
        <polygon points="54,16 14,26 54,36" fill="#ead3b0" />
        <polygon points="26,23 14,26 26,29" fill="#2c2d33" />
      </svg>
    </div>
  );
};
