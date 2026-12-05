import React from "react";
import { clamp, evalCharAnimStyle, prog, TypeAnimPreset } from "../../lib/kmp";
import { LyricEvent, SWISS_THEME, SwissSurfaceId } from "../../types/mv";

export interface SwissMacroTypeProps {
  lyrics: LyricEvent[];
  sceneStartSec: number;
  tSec: number;
  surface: SwissSurfaceId;
  typeAnim: TypeAnimPreset;
  displayFont: string;
  monoFont: string;
  subLabel?: string;
}

/**
 * Swiss Grotesque Giant Display Layout:
 * - Stacked 3-tier hierarchy (support mono >=36px -> GIANT 900 UPPER hero filling 85-100% width -> outline/solid synced words)
 * - Uses KMP slam (chorus), fillRise (bridge), skew (prechorus), rise (verse)
 */
export const SwissMacroType: React.FC<SwissMacroTypeProps> = ({
  lyrics,
  sceneStartSec,
  tSec,
  surface,
  typeAnim,
  displayFont,
  monoFont,
  subLabel,
}) => {
  const pal = SWISS_THEME[surface];
  const activeIdx = Math.max(
    0,
    lyrics.reduce((acc, l, idx) => (tSec >= l.startSec - 0.05 ? idx : acc), 0)
  );
  const active = lyrics[activeIdx] || lyrics[0];
  const heroWord = active.heroWord.replace(/[.,!?;:]/g, "").toUpperCase();
  const triggerT = activeIdx === 0 ? Math.min(active.startSec, sceneStartSec + 0.08) : active.startSec;

  // Dynamic font size so giant uppercase hero fills ~90% of safe 916px width
  const heroFontSize =
    heroWord.length <= 4
      ? 220
      : heroWord.length <= 6
        ? 192
        : heroWord.length <= 7
          ? 168
          : 146;

  const qSub = prog(tSec, triggerT, 0.34);
  const subStyle = evalCharAnimStyle(typeAnim === "fillRise" ? "rise" : typeAnim, qSub);

  const heroChars = Array.from(heroWord);
  const fillProg = clamp(prog(tSec, triggerT, Math.max(0.7, active.endSec - triggerT - 0.25)));

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      {/* Tier 1: Support Mono Context (>=38px, high contrast) */}
      <div
        style={{
          fontFamily: monoFont,
          fontSize: 38,
          fontWeight: 700,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: pal.fg,
          paddingBottom: 14,
          marginBottom: 22,
          borderBottom: `3px solid ${pal.fg}`,
          width: "100%",
          ...subStyle,
        }}
      >
        {subLabel || active.text.toUpperCase()}
      </div>

      {/* Tier 2: Giant 900-Weight Swiss Grotesque Hero Word */}
      {typeAnim === "fillRise" ? (
        <div
          style={{
            fontFamily: displayFont,
            fontSize: heroFontSize,
            fontWeight: 900,
            lineHeight: 0.94,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
            WebkitTextStroke: `3px ${pal.fg}`,
            color: "transparent",
            backgroundImage: `linear-gradient(to top, ${pal.accent} ${(fillProg * 100).toFixed(1)}%, transparent ${(fillProg * 100).toFixed(1)}%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            width: "100%",
          }}
        >
          {heroWord}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexWrap: "nowrap",
            alignItems: "baseline",
            width: "100%",
            fontFamily: displayFont,
            fontSize: heroFontSize,
            fontWeight: 900,
            lineHeight: 0.94,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
            color: surface === "ink" ? "#E5A91A" : pal.fg,
          }}
        >
          {heroChars.map((ch, ci) => {
            const each = typeAnim === "slam" ? 0.042 : 0.03;
            const q = prog(tSec, triggerT + ci * each, typeAnim === "slam" ? 0.42 : 0.36);
            const st = evalCharAnimStyle(typeAnim, q);
            return (
              <span key={`${active.id}_hc_${ci}`} style={{ display: "inline-block", ...st }}>
                {ch}
              </span>
            );
          })}
        </div>
      )}

      {/* Tier 3: Crisp Swiss Outline / Solid Synced Full Lyric Bar */}
      <div
        style={{
          marginTop: 34,
          width: "100%",
          padding: "24px 28px",
          backgroundColor: pal.cardBg,
          color: pal.cardFg,
          border: `3px solid ${pal.cardBorder}`,
          boxShadow: surface === "ink" ? "10px 10px 0px #E5A91A" : "10px 10px 0px #0D0D0D",
          display: "flex",
          flexWrap: "wrap",
          gap: "8px 16px",
          fontFamily: displayFont,
          fontSize: 44,
          fontWeight: 900,
          lineHeight: 1.12,
          letterSpacing: "-0.015em",
          textTransform: "uppercase",
        }}
      >
        {active.words.map((w, wi) => {
          const sung = tSec >= w.startSec - 0.04;
          const isHero =
            w.word.replace(/[^a-zA-Z0-9']/g, "").toUpperCase() === heroWord;
          return (
            <span
              key={`${active.id}_sw_${wi}`}
              style={{
                opacity: sung ? 1 : 0.22,
                color: isHero && sung ? "transparent" : "#0D0D0D",
                WebkitTextStroke: isHero && sung ? "2px #0D0D0D" : undefined,
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
