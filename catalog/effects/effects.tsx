import React from "react";
import { AbsoluteFill, random } from "remotion";
import { clamp01 } from "../motion/easings";

export type EffectId =
  | "bg_mesh_gradient"
  | "starfield_void"
  | "polaroid_floating_bg"
  | "rain_streaks"
  | "floating_particles"
  | "volumetric_rays"
  | "audio_pulse_ring"
  | "specular_floor_reflection"
  | "highlight_bloom"
  | "rgb_chroma_split"
  | "light_leak_overlay"
  | "crt_scanlines"
  | "halftone_dots"
  | "torn_paper_border"
  | "fisheye_lens_vignette"
  | "film_grain"
  | "dynamic_vignette"
  | "color_grade_lut";

export interface PaletteSpec {
  id: string;
  bg: string;
  bg_alt: string;
  surface: string;
  text: string;
  text_alt: string;
  accent: string;
  climax_accent: string;
  glow: string;
}

export interface FxLayerProps {
  effects: EffectId[];
  palette: PaletteSpec;
  frame: number;
  fps: number;
  beatPulse: number; // 0..1
  energy: number; // 0..1
  isLightMode?: boolean;
  seed?: string;
}

export const BackgroundEffectsLayer: React.FC<FxLayerProps> = ({
  effects,
  palette,
  frame,
  fps,
  beatPulse,
  energy,
  isLightMode = false,
  seed = "mv",
}) => {
  const t = frame / Math.max(1, fps);
  const bp = clamp01(beatPulse);
  const bgBase = isLightMode ? palette.bg_alt : palette.bg;
  const accent = energy > 0.78 ? palette.climax_accent : palette.accent;

  return (
    <AbsoluteFill style={{ backgroundColor: bgBase, overflow: "hidden" }}>
      {/* Layer 1: Animated Ambient Mesh Gradient (never flat solid!) */}
      {effects.includes("bg_mesh_gradient") && (
        <AbsoluteFill
          style={{
            background: `
              radial-gradient(circle at ${(30 + Math.sin(t * 0.45) * 18).toFixed(1)}% ${(28 + Math.cos(t * 0.35) * 16).toFixed(1)}%, ${accent}${isLightMode ? "30" : "40"} 0%, transparent 56%),
              radial-gradient(circle at ${(72 + Math.cos(t * 0.4) * 16).toFixed(1)}% ${(74 + Math.sin(t * 0.5) * 14).toFixed(1)}%, ${palette.surface}${isLightMode ? "55" : "bb"} 0%, transparent 62%),
              radial-gradient(circle at 50% 50%, ${palette.climax_accent}${Math.round(12 + bp * 26).toString(16).padStart(2, "0")} 0%, transparent 70%)
            `,
          }}
        />
      )}

      {/* Halftone editorial texture */}
      {effects.includes("halftone_dots") && (
        <AbsoluteFill
          style={{
            opacity: isLightMode ? 0.14 : 0.12,
            backgroundImage: `radial-gradient(${isLightMode ? palette.text_alt : palette.text} 1.5px, transparent 1.5px)`,
            backgroundSize: "18px 18px",
            transform: `translate(${(Math.sin(t * 0.4) * 6).toFixed(1)}px, ${(Math.cos(t * 0.4) * 6).toFixed(1)}px)`,
          }}
        />
      )}

      {/* Starfield Void (Rioo S06) */}
      {effects.includes("starfield_void") && (
        <AbsoluteFill>
          {Array.from({ length: 42 }).map((_, i) => {
            const x = random(`${seed}_sx_${i}`) * 100;
            const y = ((random(`${seed}_sy_${i}`) * 100) + t * (1.2 + (i % 4) * 0.6)) % 100;
            const sz = 1.5 + random(`${seed}_ss_${i}`) * 3.2;
            const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * (1.5 + (i % 5) * 0.4) + i));
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: `${x.toFixed(2)}%`,
                  top: `${y.toFixed(2)}%`,
                  width: sz,
                  height: sz,
                  borderRadius: "50%",
                  backgroundColor: isLightMode ? palette.text_alt : "#ffffff",
                  opacity: twinkle * (0.55 + bp * 0.35),
                  boxShadow: sz > 3 ? `0 0 8px ${palette.glow}` : undefined,
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {/* Volumetric God Rays (Rioo S09) - GPU/CPU fast soft gradient falloff */}
      {effects.includes("volumetric_rays") && (
        <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: isLightMode ? "multiply" : "screen" }}>
          {[0, 1, 2].map((i) => {
            const left = 16 + i * 28 + Math.sin(t * 0.35 + i * 2.1) * 10;
            const alphaA = Math.round(28 + bp * 42).toString(16).padStart(2, "0");
            const alphaB = Math.round(16 + bp * 26).toString(16).padStart(2, "0");
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: "-20%",
                  left: `${left.toFixed(1)}%`,
                  width: `${22 + i * 6}%`,
                  height: "140%",
                  transform: `rotate(${(-14 + i * 6 + Math.sin(t * 0.25 + i) * 3).toFixed(1)}deg)`,
                  background: `linear-gradient(90deg, transparent 0%, ${accent}${alphaA} 42%, #ffffff${alphaB} 52%, ${accent}${alphaA} 62%, transparent 100%)`,
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {/* Floating 3D Polaroid Frames (Rioo S01/S10) */}
      {effects.includes("polaroid_floating_bg") && (
        <AbsoluteFill style={{ perspective: 900, pointerEvents: "none" }}>
          {Array.from({ length: 5 }).map((_, i) => {
            const baseX = 10 + i * 19;
            const y = ((i * 27 - t * (5 + (i % 3) * 2)) % 120 + 120) % 120 - 15;
            const rot = (i % 2 === 0 ? 1 : -1) * (8 + i * 4) + Math.sin(t * 0.6 + i) * 5;
            const w = 110 + (i % 3) * 36;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: `${baseX}%`,
                  top: `${y.toFixed(1)}%`,
                  width: w,
                  height: w * 1.22,
                  backgroundColor: isLightMode ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.09)",
                  border: `1.5px solid ${isLightMode ? "rgba(15,23,42,0.16)" : "rgba(255,255,255,0.22)"}`,
                  padding: "8px 8px 24px 8px",
                  boxShadow: "0 14px 36px rgba(0,0,0,0.32)",
                  transform: `rotate(${rot.toFixed(1)}deg) rotateY(${(Math.sin(t * 0.5 + i) * 18).toFixed(1)}deg)`,
                  opacity: 0.42 + (i % 2) * 0.16,
                }}
              >
                <div style={{ width: "100%", height: "100%", backgroundColor: isLightMode ? "#0b0d14" : "rgba(0,0,0,0.75)" }} />
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {/* Rain Streaks (Dqkoo) */}
      {effects.includes("rain_streaks") && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          {Array.from({ length: 34 }).map((_, i) => {
            const x = random(`${seed}_rx_${i}`) * 110 - 5;
            const speed = 42 + (i % 5) * 14;
            const y = ((random(`${seed}_ry_${i}`) * 120) + t * speed) % 120 - 10;
            const len = 34 + (i % 4) * 18;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: `${x.toFixed(1)}%`,
                  top: `${y.toFixed(1)}%`,
                  width: 1.5,
                  height: len,
                  transform: "rotate(12deg)",
                  background: `linear-gradient(180deg, transparent, ${isLightMode ? palette.text_alt : "#e0f2fe"}88)`,
                  opacity: 0.35 + (i % 3) * 0.14,
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {/* Audio Pulse Halo Ring */}
      {effects.includes("audio_pulse_ring") && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <div
            style={{
              width: "54%",
              aspectRatio: "1 / 1",
              borderRadius: "50%",
              border: `2px solid ${accent}`,
              opacity: 0.18 + bp * 0.42,
              transform: `scale(${(0.92 + bp * 0.22 + energy * 0.08).toFixed(3)})`,
              boxShadow: `0 0 ${Math.round(24 + bp * 44)}px ${palette.glow}`,
            }}
          />
        </AbsoluteFill>
      )}

      {/* Floating Bokeh / Dust Particles */}
      {effects.includes("floating_particles") && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          {Array.from({ length: 24 }).map((_, i) => {
            const x = (random(`${seed}_px_${i}`) * 100 + Math.sin(t * 0.5 + i) * 3) % 100;
            const y = ((random(`${seed}_py_${i}`) * 100) - t * (2.5 + (i % 4) * 1.4) + 1000) % 100;
            const sz = 4 + random(`${seed}_ps_${i}`) * 10;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: `${x.toFixed(2)}%`,
                  top: `${y.toFixed(2)}%`,
                  width: sz,
                  height: sz,
                  borderRadius: "50%",
                  backgroundColor: i % 3 === 0 ? accent : isLightMode ? palette.text_alt : "#ffffff",
                  opacity: 0.14 + (i % 4) * 0.08 + bp * 0.12,
                  filter: sz > 9 ? "blur(3px)" : undefined,
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const PostFxOverlayLayer: React.FC<FxLayerProps> = ({
  effects,
  palette,
  frame,
  fps,
  beatPulse,
  energy,
  isLightMode = false,
}) => {
  const t = frame / Math.max(1, fps);
  const bp = clamp01(beatPulse);
  const grainSeed = (frame % 24) + 1;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* Layer 4: Color Grade LUT Wash */}
      {effects.includes("color_grade_lut") && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(155deg, ${palette.accent}18 0%, transparent 45%, ${palette.climax_accent}14 100%)`,
            mixBlendMode: isLightMode ? "multiply" : "screen",
          }}
        />
      )}

      {/* Highlight Bloom Pulse */}
      {effects.includes("highlight_bloom") && (
        <AbsoluteFill
          style={{
            opacity: 0.12 + bp * 0.24 + energy * 0.1,
            background: `radial-gradient(circle at 50% 48%, ${palette.glow} 0%, transparent 64%)`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Light Leak Edge Sweep */}
      {effects.includes("light_leak_overlay") && (
        <AbsoluteFill
          style={{
            opacity: 0.2 + 0.16 * Math.sin(t * 0.85) + bp * 0.14,
            background: `radial-gradient(ellipse 55% 85% at ${(10 + Math.sin(t * 0.4) * 14).toFixed(1)}% 20%, #fb923c66 0%, #f59e0b22 45%, transparent 78%)`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* CRT Scanlines */}
      {effects.includes("crt_scanlines") && (
        <AbsoluteFill
          style={{
            opacity: 0.18,
            backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 1px, transparent 1px, transparent 4px)",
          }}
        />
      )}

      {/* Fisheye Lens Rim Vignette */}
      {effects.includes("fisheye_lens_vignette") && (
        <AbsoluteFill
          style={{
            boxShadow: "inset 0 0 110px rgba(0,0,0,0.72)",
            borderRadius: "5%",
          }}
        />
      )}

      {/* Layer 5: Dynamic Vignette */}
      {effects.includes("dynamic_vignette") && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 78% 78% at 50% 50%, transparent 48%, rgba(0,0,0,${(isLightMode ? 0.18 : 0.56 + bp * 0.12).toFixed(2)}) 100%)`,
          }}
        />
      )}

      {/* Tactile Torn-Paper Scrapbook Border (raphihi) */}
      {effects.includes("torn_paper_border") && (
        <AbsoluteFill
          style={{
            border: "14px solid #f7f4ee",
            boxShadow: "inset 0 0 0 2px rgba(15,23,42,0.12), inset 0 0 28px rgba(0,0,0,0.22)",
          }}
        />
      )}

      {/* Layer 5: Fast Deterministic Animated 35mm Film Grain (zero software feTurbulence overhead) */}
      {effects.includes("film_grain") && (
        <AbsoluteFill
          style={{
            opacity: isLightMode ? 0.045 : 0.065,
            backgroundImage:
              "repeating-radial-gradient(circle at 17% 32%, rgba(255,255,255,0.5) 0, rgba(255,255,255,0.5) 1px, transparent 1px, transparent 4px), repeating-radial-gradient(circle at 83% 68%, rgba(0,0,0,0.6) 0, rgba(0,0,0,0.6) 1px, transparent 1px, transparent 5px)",
            backgroundSize: "19px 19px, 23px 23px",
            backgroundPosition: `${(grainSeed * 7) % 23}px ${(grainSeed * 11) % 19}px, ${(grainSeed * 13) % 19}px ${(grainSeed * 5) % 23}px`,
            mixBlendMode: "overlay",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
