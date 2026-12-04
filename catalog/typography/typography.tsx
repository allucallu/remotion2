import React from "react";
import { AbsoluteFill, spring } from "remotion";
import { clamp01, mapRange } from "../motion/easings";
import { PaletteSpec } from "../effects/effects";

export type TypographyPresetId =
  | "ide_code_caret"
  | "neon_code_reflection"
  | "puddle_ripple_hand"
  | "fisheye_arc_glow"
  | "depth_echo_stack"
  | "clustered_3d_extrude_neon"
  | "orbital_frame_path"
  | "diagonal_split_poster_type"
  | "mixed_weight_dual_color"
  | "scrapbook_sticker_pills"
  | "chalk_silhouette_sky"
  | "framed_box_corner_scatter"
  | "editorial_serif_italic"
  | "wall_projected_3d_condensed"
  | "depth_occluded_hollow"
  | "minimal_synced_lyric_card";

export const ALL_TYPOGRAPHY_PRESETS: TypographyPresetId[] = [
  "ide_code_caret",
  "neon_code_reflection",
  "puddle_ripple_hand",
  "fisheye_arc_glow",
  "depth_echo_stack",
  "clustered_3d_extrude_neon",
  "orbital_frame_path",
  "diagonal_split_poster_type",
  "mixed_weight_dual_color",
  "scrapbook_sticker_pills",
  "chalk_silhouette_sky",
  "framed_box_corner_scatter",
  "editorial_serif_italic",
  "wall_projected_3d_condensed",
  "depth_occluded_hollow",
  "minimal_synced_lyric_card",
];

export interface TimedWord {
  word: string;
  startSec: number;
  endSec: number;
}

export interface TypographyRenderProps {
  preset: TypographyPresetId;
  lines: string[]; // Wrapped clean display lines (1-3 lines)
  heroWord?: string;
  prevLine?: string;
  nextLine?: string;
  words?: TimedWord[];
  localFrame: number;
  durationFrames: number;
  sceneStartSec: number;
  fps: number;
  palette: PaletteSpec;
  beatPulse: number;
  energy: number;
  isLightMode?: boolean;
  width: number;
  height: number;
}

const FONT_STACKS = {
  sans: '"Space Grotesk", "Inter", "Segoe UI", -apple-system, sans-serif',
  condensed: '"Bebas Neue", "Anton", "Impact", "Arial Narrow", sans-serif',
  serif: '"Playfair Display", "Cormorant Garamond", Georgia, "Times New Roman", serif',
  mono: '"JetBrains Mono", "Fira Code", Consolas, "Courier New", monospace',
  rounded: '"Fredoka", "Nunito", "Trebuchet MS", "Segoe UI", sans-serif',
  hand: '"Caveat", "Segoe Print", "Bradley Hand", cursive',
};

const pickHero = (lines: string[], heroWord?: string): string => {
  if (heroWord && heroWord.trim()) return heroWord.trim().toLowerCase();
  const all = lines.join(" ").split(/\s+/).filter(Boolean);
  if (!all.length) return "";
  return all.reduce((a, b) => (b.replace(/[^a-zA-Z0-9]/g, "").length >= a.replace(/[^a-zA-Z0-9]/g, "").length ? b : a), all[0]).toLowerCase();
};

const hexLuma = (hex: string): number => {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return 128;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};

export const KineticTypography: React.FC<TypographyRenderProps> = ({
  preset,
  lines,
  heroWord,
  prevLine,
  nextLine,
  words,
  localFrame,
  durationFrames,
  sceneStartSec,
  fps,
  palette,
  beatPulse,
  energy,
  isLightMode = false,
  width,
  height,
}) => {
  const safeLines = lines.length > 0 ? lines : ["..."];
  const fullText = safeLines.join(" ");
  const heroClean = pickHero(safeLines, heroWord).replace(/[^a-zA-Z0-9']/g, "");
  const fg = isLightMode ? palette.text_alt : palette.text;
  const rawAccent = energy > 0.78 ? palette.climax_accent : palette.accent;
  const accent = isLightMode && hexLuma(rawAccent) > 170 ? "#be123c" : rawAccent;
  const currentSec = sceneStartSec + localFrame / Math.max(1, fps);
  const scaleFactor = Math.min(width, height) / 1080;
  const fs = (px: number) => Math.round(px * scaleFactor);

  // Non-linear entrance & fast exit envelope
  const exitFrames = Math.max(6, Math.round(fps * 0.28));
  const exitT = localFrame > durationFrames - exitFrames
    ? mapRange(localFrame, durationFrames - exitFrames, durationFrames, 0, 1, "expoIn")
    : 0;
  const enterSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 150, mass: 0.8 },
  });
  const idleY = Math.sin((localFrame / fps) * 2.4) * fs(5);
  const bp = clamp01(beatPulse);

  const isWordActive = (_wText: string, idx: number, total: number): { revealed: boolean; active: boolean; prog: number } => {
    if (words && words.length > 0) {
      const matched = words[Math.min(idx, words.length - 1)];
      const rel = currentSec - matched.startSec;
      const revealed = rel >= -0.05;
      const active = currentSec >= matched.startSec - 0.04 && currentSec <= matched.endSec + 0.12;
      const prog = spring({
        frame: Math.max(0, Math.round(rel * fps)),
        fps,
        config: { damping: 14, stiffness: 180, mass: 0.7 },
      });
      return { revealed, active, prog };
    }
    const stagger = Math.max(2, Math.min(5, Math.floor((durationFrames * 0.45) / Math.max(1, total))));
    const f = localFrame - idx * stagger;
    const revealed = f >= 0;
    const active = f >= 0 && f < stagger * 2 + 10;
    const prog = spring({ frame: Math.max(0, f), fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });
    return { revealed, active, prog };
  };

  const baseWrapperStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: `${Math.round(height * 0.14)}px ${Math.round(width * 0.08)}px ${Math.round(height * 0.18)}px`,
    opacity: 1 - exitT,
    transform: `translateY(${(idleY - exitT * fs(28)).toFixed(1)}px) scale(${(1 - exitT * 0.06).toFixed(4)})`,
  };

  // 1. IDE CODE CARET (Arijiq)
  if (preset === "ide_code_caret") {
    const totalChars = fullText.length;
    const typedChars = Math.min(totalChars, Math.max(1, Math.floor(mapRange(localFrame, 0, Math.max(12, durationFrames * 0.72), 1, totalChars + 1, "cinematicEase"))));
    const typed = fullText.slice(0, typedChars);
    const caretOn = Math.floor(localFrame / 7) % 2 === 0;
    return (
      <AbsoluteFill style={{ ...baseWrapperStyle, alignItems: "flex-start" }}>
        <div
          style={{
            width: "100%",
            backgroundColor: "rgba(10, 20, 30, 0.86)",
            border: `1.5px solid ${accent}44`,
            borderRadius: fs(18),
            padding: `${fs(26)}px ${fs(32)}px`,
            boxShadow: `0 ${fs(24)}px ${fs(60)}px rgba(0,0,0,0.55), 0 0 ${fs(30)}px ${palette.glow}`,
            transform: `perspective(900px) rotateY(-5deg) rotateX(3deg) scale(${(0.92 + enterSpring * 0.08).toFixed(4)})`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: fs(10), marginBottom: fs(20), opacity: 0.75 }}>
            <span style={{ width: fs(12), height: fs(12), borderRadius: "50%", backgroundColor: "#fb7185" }} />
            <span style={{ width: fs(12), height: fs(12), borderRadius: "50%", backgroundColor: "#fbbf24" }} />
            <span style={{ width: fs(12), height: fs(12), borderRadius: "50%", backgroundColor: "#34d399" }} />
            <span style={{ fontFamily: FONT_STACKS.mono, fontSize: fs(20), color: accent, marginLeft: fs(12) }}>feelings.ts</span>
          </div>
          <div style={{ fontFamily: FONT_STACKS.mono, fontSize: fs(24), color: "#64748b", marginBottom: fs(10) }}>
            <span style={{ color: "#c084fc" }}>const</span> <span style={{ color: accent }}>lyric</span> = (
          </div>
          <div
            style={{
              fontFamily: FONT_STACKS.mono,
              fontSize: fs(56),
              fontWeight: 700,
              lineHeight: 1.25,
              color: "#fda4af",
              textShadow: `0 0 ${fs(20)}px ${palette.glow}`,
              wordBreak: "break-word",
            }}
          >
            &quot;{typed}
            <span
              style={{
                display: "inline-block",
                width: fs(5),
                height: fs(54),
                backgroundColor: accent,
                marginLeft: fs(4),
                verticalAlign: "middle",
                opacity: caretOn ? 1 : 0.15,
                boxShadow: `0 0 ${fs(16)}px ${accent}`,
              }}
            />
            &quot;
          </div>
          <div style={{ fontFamily: FONT_STACKS.mono, fontSize: fs(22), color: "#64748b", marginTop: fs(14) }}>
            ); <span style={{ color: "#475569" }}>// bpm synced</span>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 2. 3D MACRO NEON CODE + FLOOR REFLECTION (Dim)
  if (preset === "neon_code_reflection") {
    const totalWords = safeLines.reduce((acc, l) => acc + l.split(/\s+/).filter(Boolean).length, 0);
    let globalIdx = 0;
    const content = (
      <div style={{ fontFamily: FONT_STACKS.mono, fontSize: fs(68), fontWeight: 800, lineHeight: 1.15, textAlign: "center", letterSpacing: "-0.02em" }}>
        {safeLines.map((ln, li) => (
          <div key={li} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: fs(16) }}>
            {ln.split(/\s+/).filter(Boolean).map((w, wi) => {
              const idx = globalIdx++;
              const isHero = w.toLowerCase().replace(/[^a-z0-9']/g, "") === heroClean;
              const st = isWordActive(w, idx, totalWords);
              return (
                <span
                  key={wi}
                  style={{
                    color: isHero ? accent : fg,
                    textShadow: `0 0 ${fs(24 + bp * 20)}px ${isHero ? accent : palette.glow}`,
                    opacity: st.revealed ? 1 : 0.08,
                    transform: `translateY(${((1 - st.prog) * fs(32)).toFixed(1)}px) scale(${(0.86 + st.prog * 0.14 + (isHero ? bp * 0.08 : 0)).toFixed(3)})`,
                    display: "inline-block",
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    );
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        <div style={{ transform: `perspective(900px) rotateX(6deg) scale(${(1 + bp * 0.04).toFixed(3)})` }}>
          {content}
          {/* Specular Floor Mirror Reflection */}
          <div
            style={{
              marginTop: fs(10),
              transform: "scaleY(-0.72)",
              opacity: 0.34,
              filter: `blur(${fs(4)}px)`,
              WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 82%)",
              maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 82%)",
              pointerEvents: "none",
            }}
          >
            {content}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 3. PUDDLE RIPPLE HAND-LETTERED (Dqkoo)
  if (preset === "puddle_ripple_hand") {
    const waveFreq = (0.015 + Math.sin(localFrame * 0.12) * 0.004).toFixed(4);
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <defs>
            <filter id={`puddle_${localFrame % 60}`}>
              <feTurbulence type="fractalNoise" baseFrequency={`${waveFreq} 0.045`} numOctaves={2} seed={3} />
              <feDisplacementMap in="SourceGraphic" scale={fs(10)} />
            </filter>
          </defs>
        </svg>
        <div
          style={{
            fontFamily: FONT_STACKS.rounded,
            fontSize: fs(76),
            fontWeight: 800,
            lineHeight: 1.15,
            textAlign: "center",
            color: fg,
            transform: `translateY(${((1 - enterSpring) * fs(42)).toFixed(1)}px) scale(${(0.92 + enterSpring * 0.08).toFixed(3)})`,
            textShadow: `0 ${fs(6)}px ${fs(24)}px rgba(0,0,0,0.28)`,
          }}
        >
          {safeLines.map((ln, i) => (
            <div key={i}>{ln}</div>
          ))}
        </div>
        {/* Puddle ground-plane ripple echo */}
        <div
          style={{
            marginTop: fs(18),
            fontFamily: FONT_STACKS.rounded,
            fontSize: fs(68),
            fontWeight: 800,
            textAlign: "center",
            color: accent,
            opacity: 0.42,
            transform: "perspective(520px) rotateX(58deg) scaleY(-0.85)",
            filter: `url(#puddle_${localFrame % 60}) blur(${fs(1.5)}px)`,
          }}
        >
          {safeLines[safeLines.length - 1]}
        </div>
      </AbsoluteFill>
    );
  }

  // 4. FISHEYE CURVED ARC GLOW (home_xansyntax)
  if (preset === "fisheye_arc_glow") {
    const arcText = safeLines[0];
    const subArc = safeLines.slice(1).join(" ");
    const chars = arcText.split("");
    const radius = fs(740);
    const arcSpan = Math.min(62, Math.max(22, chars.length * 4.4));
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        <div
          style={{
            position: "relative",
            width: "100%",
            height: fs(190),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${(0.9 + enterSpring * 0.1 + bp * 0.05).toFixed(3)})`,
          }}
        >
          {chars.map((ch, idx) => {
            const frac = chars.length <= 1 ? 0 : idx / (chars.length - 1) - 0.5;
            const deg = frac * arcSpan;
            const rad = (deg * Math.PI) / 180;
            const x = Math.sin(rad) * radius;
            const y = (1 - Math.cos(rad)) * radius * 0.65;
            const st = spring({ frame: Math.max(0, localFrame - Math.floor(idx * 0.7)), fps, config: { damping: 13, stiffness: 180 } });
            return (
              <span
                key={idx}
                style={{
                  position: "absolute",
                  fontFamily: FONT_STACKS.sans,
                  fontSize: fs(68),
                  fontWeight: 800,
                  color: fg,
                  textShadow: `0 0 ${fs(22 + bp * 16)}px ${palette.glow}`,
                  opacity: st,
                  transform: `translate(${x.toFixed(1)}px, ${(y + (1 - st) * fs(28)).toFixed(1)}px) rotate(${deg.toFixed(1)}deg) scale(${(0.88 + Math.cos(rad) * 0.22).toFixed(3)})`,
                }}
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            );
          })}
        </div>
        {subArc && (
          <div
            style={{
              marginTop: fs(12),
              fontFamily: FONT_STACKS.sans,
              fontSize: fs(46),
              fontWeight: 600,
              letterSpacing: "0.06em",
              color: accent,
              opacity: enterSpring,
              textShadow: `0 0 ${fs(18)}px ${palette.glow}`,
            }}
          >
            {subArc}
          </div>
        )}
      </AbsoluteFill>
    );
  }

  // 5. ETHEREAL 3D DEPTH-ECHO STACK (Rioo + home_xansyntax)
  if (preset === "depth_echo_stack") {
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        <div style={{ position: "relative", width: "100%", textAlign: "center" }}>
          {/* Blurred distant echo layers */}
          {[-2, -1, 1, 2].map((layer) => {
            const dy = layer * fs(46) * enterSpring;
            const sc = 1 - Math.abs(layer) * 0.09;
            return (
              <div
                key={layer}
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  fontFamily: FONT_STACKS.sans,
                  fontSize: fs(74),
                  fontWeight: 600,
                  letterSpacing: `${(0.06 + Math.abs(layer) * 0.03).toFixed(2)}em`,
                  color: layer % 2 === 0 ? accent : fg,
                  opacity: Math.max(0.08, 0.34 - Math.abs(layer) * 0.11),
                  filter: `blur(${fs(Math.abs(layer) * 4.5)}px)`,
                  transform: `translateY(${dy.toFixed(1)}px) scale(${sc.toFixed(3)})`,
                  pointerEvents: "none",
                }}
              >
                {safeLines.map((l, i) => <div key={i}>{l}</div>)}
              </div>
            );
          })}
          {/* Crisp foreground hero */}
          <div
            style={{
              position: "relative",
              fontFamily: FONT_STACKS.sans,
              fontSize: fs(76),
              fontWeight: 700,
              lineHeight: 1.16,
              letterSpacing: "0.03em",
              color: fg,
              textShadow: `0 0 ${fs(28)}px ${palette.glow}`,
              transform: `scale(${(0.92 + enterSpring * 0.08 + bp * 0.03).toFixed(3)})`,
            }}
          >
            {safeLines.map((ln, i) => <div key={i}>{ln}</div>)}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 6. CLUSTERED MICRO/MACRO 3D EXTRUDE NEON (jericho)
  if (preset === "clustered_3d_extrude_neon") {
    const allWords = fullText.split(/\s+/).filter(Boolean);
    const extrudeShadow = Array.from({ length: 8 })
      .map((_, i) => `${fs(i + 1)}px ${fs(i + 1)}px 0 ${palette.surface}`)
      .concat([`0 0 ${fs(26 + bp * 24)}px ${accent}`])
      .join(", ");
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "center", gap: `${fs(14)}px ${fs(22)}px`, maxWidth: "95%" }}>
          {allWords.map((w, idx) => {
            const isHero = w.toLowerCase().replace(/[^a-z0-9']/g, "") === heroClean;
            const st = isWordActive(w, idx, allWords.length);
            return (
              <span
                key={idx}
                style={{
                  fontFamily: isHero ? FONT_STACKS.condensed : FONT_STACKS.sans,
                  fontSize: isHero ? fs(132) : fs(48),
                  fontWeight: isHero ? 900 : 600,
                  textTransform: isHero ? "uppercase" : "lowercase",
                  color: isHero ? accent : fg,
                  textShadow: isHero ? extrudeShadow : `0 0 ${fs(12)}px rgba(0,0,0,0.6)`,
                  opacity: st.revealed ? 1 : 0,
                  transform: `translateY(${((1 - st.prog) * fs(50)).toFixed(1)}px) scale(${(0.7 + st.prog * 0.3 + (isHero ? bp * 0.1 : 0)).toFixed(3)}) rotate(${isHero ? -2.5 : 0}deg)`,
                  display: "inline-block",
                  lineHeight: 0.98,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  // 7. EXPANDING NEON FRAME + ORBITAL PATH (jericho S07-S08)
  if (preset === "orbital_frame_path") {
    const boxSize = Math.round(Math.min(width, height) * 0.72);
    const frameScale = 0.78 + enterSpring * 0.22 + bp * 0.05;
    const rot = (localFrame / fps) * 14;
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        <div
          style={{
            position: "relative",
            width: boxSize,
            height: boxSize,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: `${fs(5)}px solid ${accent}`,
            boxShadow: `0 0 ${fs(34)}px ${accent}, inset 0 0 ${fs(24)}px ${accent}66`,
            transform: `scale(${frameScale.toFixed(3)}) rotate(${(Math.sin(localFrame * 0.05) * 3).toFixed(1)}deg)`,
            padding: fs(36),
          }}
        >
          {/* Secondary nested echo frame */}
          <div
            style={{
              position: "absolute",
              inset: fs(18),
              border: `1.5px solid ${fg}44`,
              transform: `rotate(${(-rot * 0.35).toFixed(1)}deg)`,
              pointerEvents: "none",
            }}
          />
          <div style={{ fontFamily: FONT_STACKS.mono, fontSize: fs(20), letterSpacing: "0.35em", color: accent, marginBottom: fs(18), textTransform: "uppercase" }}>
            • {heroClean.toUpperCase()} •
          </div>
          <div
            style={{
              fontFamily: FONT_STACKS.condensed,
              fontSize: fs(88),
              fontWeight: 900,
              textAlign: "center",
              lineHeight: 1.04,
              color: fg,
              textTransform: "uppercase",
              textShadow: `0 0 ${fs(20)}px ${palette.glow}`,
            }}
          >
            {safeLines.map((ln, i) => <div key={i}>{ln}</div>)}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 8. DIAGONAL SPLIT-COLOR EDITORIAL POSTER (M_E_A_R_S S06)
  if (preset === "diagonal_split_poster_type") {
    const topLine = safeLines[0];
    const bottomLines = safeLines.slice(1).join(" ") || topLine;
    return (
      <AbsoluteFill style={{ overflow: "hidden", opacity: 1 - exitT }}>
        {/* Diagonal accent plane */}
        <AbsoluteFill
          style={{
            backgroundColor: accent,
            clipPath: `polygon(${Math.round((1 - enterSpring) * 100)}% 0%, 100% 0%, 100% 100%, ${Math.round(32 + (1 - enterSpring) * 68)}% 100%)`,
          }}
        />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `rotate(-14deg) scale(${(0.9 + enterSpring * 0.1 + bp * 0.04).toFixed(3)})`, padding: fs(48) }}>
          <div
            style={{
              fontFamily: FONT_STACKS.condensed,
              fontSize: fs(104),
              fontWeight: 900,
              lineHeight: 0.96,
              color: "transparent",
              WebkitTextStroke: `${fs(3)}px ${fg}`,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              transform: `translateX(${((1 - enterSpring) * fs(90)).toFixed(1)}px)`,
            }}
          >
            {topLine}
          </div>
          <div
            style={{
              fontFamily: FONT_STACKS.condensed,
              fontSize: fs(120),
              fontWeight: 900,
              lineHeight: 0.95,
              color: isLightMode ? palette.text_alt : "#ffffff",
              textTransform: "uppercase",
              textShadow: `0 ${fs(8)}px ${fs(24)}px rgba(0,0,0,0.35)`,
              transform: `translateX(${(-(1 - enterSpring) * fs(90)).toFixed(1)}px)`,
            }}
          >
            {bottomLines}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // 9. MIXED-WEIGHT DUAL-COLOR LOCKUP (M_E_A_R_S S07)
  if (preset === "mixed_weight_dual_color") {
    const first = safeLines[0];
    const rest = safeLines.slice(1).join(" ");
    const firstWords = first.split(/\s+/);
    const half = Math.max(1, Math.ceil(firstWords.length / 2));
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        <div style={{ textAlign: "center", transform: `translateY(${((1 - enterSpring) * fs(36)).toFixed(1)}px)` }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: fs(16) }}>
            <span style={{ fontFamily: FONT_STACKS.condensed, fontSize: fs(108), fontWeight: 900, color: fg, textTransform: "uppercase", lineHeight: 1 }}>
              {firstWords.slice(0, half).join(" ")}
            </span>
            {firstWords.slice(half).length > 0 && (
              <span style={{ fontFamily: FONT_STACKS.sans, fontSize: fs(94), fontWeight: 300, color: accent, textTransform: "uppercase", lineHeight: 1 }}>
                {firstWords.slice(half).join(" ")}
              </span>
            )}
          </div>
          {rest && (
            <div
              style={{
                marginTop: fs(16),
                fontFamily: FONT_STACKS.sans,
                fontSize: fs(36),
                fontWeight: 600,
                letterSpacing: "0.42em",
                textTransform: "uppercase",
                color: fg,
                opacity: 0.85,
              }}
            >
              {rest}
            </div>
          )}
        </div>
      </AbsoluteFill>
    );
  }

  // 10. SCRAPBOOK STICKER-PILL STACK + STARBURST (raphihi S01-S04)
  if (preset === "scrapbook_sticker_pills") {
    const pillColors = ["#22c55e", "#f59e0b", "#fb7185"];
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        {/* Pop-art starburst behind stickers */}
        <svg
          width={fs(640)}
          height={fs(640)}
          viewBox="-100 -100 200 200"
          style={{
            position: "absolute",
            opacity: 0.9,
            transform: `scale(${(0.5 + enterSpring * 0.5 + bp * 0.06).toFixed(3)}) rotate(${(localFrame * 0.4).toFixed(1)}deg)`,
          }}
        >
          <polygon
            fill={accent}
            points={Array.from({ length: 24 })
              .map((_, i) => {
                const a = (i * Math.PI * 2) / 24;
                const r = i % 2 === 0 ? 94 : 46;
                return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
              })
              .join(" ")}
          />
        </svg>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: fs(16) }}>
          {safeLines.map((ln, idx) => {
            const st = spring({ frame: Math.max(0, localFrame - idx * 5), fps, config: { damping: 11, stiffness: 160 } });
            const tilt = idx % 2 === 0 ? -5 : 4;
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: pillColors[idx % pillColors.length],
                  color: "#ffffff",
                  fontFamily: FONT_STACKS.rounded,
                  fontSize: fs(62),
                  fontWeight: 800,
                  textTransform: "uppercase",
                  padding: `${fs(14)}px ${fs(34)}px`,
                  borderRadius: fs(20),
                  boxShadow: `0 ${fs(10)}px ${fs(24)}px rgba(0,0,0,0.32)`,
                  border: `${fs(3)}px solid #ffffff`,
                  opacity: st,
                  transform: `rotate(${tilt}deg) scale(${(0.65 + st * 0.35).toFixed(3)}) translateY(${((1 - st) * fs(36)).toFixed(1)}px)`,
                }}
              >
                {ln}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  // 11. HANDWRITTEN CHALK MOONLIGHT SILHOUETTE (raphihi S05)
  if (preset === "chalk_silhouette_sky") {
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        {/* Glowing full moon behind */}
        <div
          style={{
            position: "absolute",
            width: fs(420),
            height: fs(420),
            borderRadius: "50%",
            backgroundColor: "#f8fafc",
            opacity: 0.14 + bp * 0.05,
            boxShadow: `0 0 ${fs(90)}px rgba(248,250,252,0.35)`,
            transform: `translateY(${fs(140)}px)`,
          }}
        />
        <div
          style={{
            position: "relative",
            fontFamily: FONT_STACKS.hand,
            fontSize: fs(82),
            fontWeight: 700,
            lineHeight: 1.2,
            textAlign: "center",
            color: fg,
            textShadow: `0 0 ${fs(14)}px rgba(255,255,255,0.4)`,
            transform: `translateY(${((1 - enterSpring) * fs(24)).toFixed(1)}px)`,
          }}
        >
          {safeLines.map((ln, i) => (
            <div key={i} style={{ opacity: mapRange(localFrame, i * 6, i * 6 + 14, 0, 1, "cinematicEase") }}>
              {ln}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }

  // 12. FRAMED EDITORIAL BOX + CORNER SCATTER ECHO (Rioo S07-S08)
  if (preset === "framed_box_corner_scatter") {
    const echoWord = safeLines[safeLines.length - 1].split(/\s+/).pop() || heroClean;
    const corners = [
      { top: "16%", left: "10%", rot: -16 },
      { top: "20%", right: "12%", rot: 14 },
      { bottom: "22%", left: "14%", rot: 12 },
      { bottom: "19%", right: "10%", rot: -14 },
    ];
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        {corners.map((c, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              ...c,
              fontFamily: FONT_STACKS.sans,
              fontSize: fs(28),
              fontWeight: 500,
              color: fg,
              opacity: 0.38 * enterSpring,
              transform: `rotate(${c.rot}deg) translateY(${(Math.sin(localFrame * 0.06 + idx) * fs(8)).toFixed(1)}px)`,
            }}
          >
            {echoWord}
          </div>
        ))}
        <div
          style={{
            border: `${fs(3)}px solid ${fg}`,
            padding: `${fs(24)}px ${fs(44)}px`,
            transform: `scale(${(0.9 + enterSpring * 0.1 + bp * 0.03).toFixed(3)})`,
            boxShadow: `0 0 ${fs(28)}px ${palette.glow}`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_STACKS.sans,
              fontSize: fs(68),
              fontWeight: 700,
              lineHeight: 1.18,
              textAlign: "center",
              color: fg,
              letterSpacing: "0.02em",
            }}
          >
            {safeLines.map((ln, i) => <div key={i}>{ln}</div>)}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 13. EDITORIAL SERIF + CRIMSON ITALIC CONTRAST (tiktok S01-S02)
  if (preset === "editorial_serif_italic") {
    const totalWords = safeLines.reduce((acc, l) => acc + l.split(/\s+/).filter(Boolean).length, 0);
    let globalIdx = 0;
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        <div style={{ textAlign: "center", maxWidth: "92%" }}>
          {safeLines.map((ln, li) => (
            <div key={li} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: fs(18), lineHeight: 1.14 }}>
              {ln.split(/\s+/).filter(Boolean).map((w, wi) => {
                const idx = globalIdx++;
                const isHero = w.toLowerCase().replace(/[^a-z0-9']/g, "") === heroClean;
                const st = isWordActive(w, idx, totalWords);
                return (
                  <span
                    key={wi}
                    style={{
                      fontFamily: FONT_STACKS.serif,
                      fontSize: isHero ? fs(88) : fs(74),
                      fontWeight: isHero ? 700 : 500,
                      fontStyle: isHero ? "italic" : "normal",
                      color: isHero ? accent : fg,
                      textShadow: isHero ? `0 0 ${fs(26)}px ${palette.glow}` : "none",
                      opacity: st.revealed ? 1 : 0,
                      transform: `translateY(${((1 - st.prog) * fs(26)).toFixed(1)}px)`,
                      display: "inline-block",
                    }}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }

  // 14. 3D ARCHITECTURAL WALL-PROJECTED CONDENSED (tiktok S03-S04)
  if (preset === "wall_projected_3d_condensed") {
    return (
      <AbsoluteFill style={baseWrapperStyle}>
        <div
          style={{
            perspective: 950,
            width: "100%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: palette.surface,
              borderLeft: `${fs(10)}px solid ${accent}`,
              padding: `${fs(42)}px ${fs(48)}px`,
              transform: `rotateY(-24deg) rotateX(6deg) skewY(-4deg) scale(${(0.88 + enterSpring * 0.12 + bp * 0.04).toFixed(3)})`,
              boxShadow: `${fs(24)}px ${fs(28)}px ${fs(64)}px rgba(0,0,0,0.6)`,
            }}
          >
            {safeLines.map((ln, idx) => {
              const st = spring({ frame: Math.max(0, localFrame - idx * 4), fps, config: { damping: 14, stiffness: 190 } });
              return (
                <div
                  key={idx}
                  style={{
                    fontFamily: FONT_STACKS.condensed,
                    fontSize: fs(96),
                    fontWeight: 900,
                    lineHeight: 0.98,
                    textTransform: "uppercase",
                    color: idx === safeLines.length - 1 ? accent : "#ffffff",
                    letterSpacing: "0.02em",
                    opacity: st,
                    transform: `translateX(${((1 - st) * fs(48)).toFixed(1)}px)`,
                  }}
                >
                  {ln}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 15. DEPTH-OCCLUDED HOLLOW OUTLINE + WINDOW MULLIONS (tiktok S07)
  if (preset === "depth_occluded_hollow") {
    return (
      <AbsoluteFill style={{ overflow: "hidden", opacity: 1 - exitT }}>
        <AbsoluteFill style={{ ...baseWrapperStyle, opacity: 1 }}>
          <div
            style={{
              fontFamily: FONT_STACKS.condensed,
              fontSize: fs(104),
              fontWeight: 900,
              lineHeight: 1.04,
              textAlign: "center",
              textTransform: "uppercase",
              color: "transparent",
              WebkitTextStroke: `${fs(3.2)}px ${fg}`,
              letterSpacing: "0.05em",
              transform: `translateX(${(Math.sin(localFrame * 0.04) * fs(14)).toFixed(1)}px) scale(${(0.92 + enterSpring * 0.08).toFixed(3)})`,
            }}
          >
            {safeLines.map((ln, i) => <div key={i}>{ln}</div>)}
          </div>
        </AbsoluteFill>
        {/* Architectural foreground window mullions occluding text cleanly */}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: "16%", width: fs(14), backgroundColor: isLightMode ? "#0f172a" : "#050608", opacity: 0.78 }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, right: "16%", width: fs(14), backgroundColor: isLightMode ? "#0f172a" : "#050608", opacity: 0.78 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: "24%", height: fs(12), backgroundColor: isLightMode ? "#0f172a" : "#050608", opacity: 0.72 }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: "24%", height: fs(12), backgroundColor: isLightMode ? "#0f172a" : "#050608", opacity: 0.72 }} />
      </AbsoluteFill>
    );
  }

  // 16. MINIMAL SYNCED MUSIC-CARD LYRIC STACK (M_E_A_R_S S10 / home_xansyntax S05)
  return (
    <AbsoluteFill style={baseWrapperStyle}>
      <div
        style={{
          width: "100%",
          backgroundColor: isLightMode ? "rgba(255,255,255,0.82)" : "rgba(18, 20, 28, 0.72)",
          backdropFilter: "blur(16px)",
          border: `1.5px solid ${accent}44`,
          borderRadius: fs(28),
          padding: `${fs(38)}px ${fs(36)}px`,
          boxShadow: `0 ${fs(24)}px ${fs(64)}px rgba(0,0,0,0.42)`,
          transform: `scale(${(0.94 + enterSpring * 0.06).toFixed(3)})`,
        }}
      >
        {prevLine && (
          <div style={{ fontFamily: FONT_STACKS.sans, fontSize: fs(38), fontWeight: 600, color: fg, opacity: 0.28, marginBottom: fs(18), lineHeight: 1.2 }}>
            {prevLine}
          </div>
        )}
        <div
          style={{
            fontFamily: FONT_STACKS.sans,
            fontSize: fs(62),
            fontWeight: 800,
            color: fg,
            lineHeight: 1.18,
            textShadow: `0 0 ${fs(22)}px ${palette.glow}`,
            transform: `translateY(${((1 - enterSpring) * fs(18)).toFixed(1)}px)`,
          }}
        >
          {safeLines.map((ln, i) => <div key={i}>{ln}</div>)}
        </div>
        {nextLine && (
          <div style={{ fontFamily: FONT_STACKS.sans, fontSize: fs(38), fontWeight: 600, color: fg, opacity: 0.32, marginTop: fs(18), lineHeight: 1.2 }}>
            {nextLine}
          </div>
        )}
        {/* Minimal animated progress bar (zero brand logos) */}
        <div style={{ marginTop: fs(28), height: fs(6), borderRadius: fs(4), backgroundColor: `${fg}22`, overflow: "hidden" }}>
          <div
            style={{
              width: `${Math.round(clamp01(localFrame / Math.max(1, durationFrames)) * 100)}%`,
              height: "100%",
              backgroundColor: accent,
              boxShadow: `0 0 ${fs(12)}px ${accent}`,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
