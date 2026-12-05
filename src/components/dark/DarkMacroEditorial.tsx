import React from "react";
import { clamp, evalCharAnimStyle, prog, TypeAnimPreset } from "../../lib/kmp";
import { DARK_THEME, LyricEvent, SongActRole } from "../../types/mv";

export interface DarkMacroEditorialProps {
  lyrics: LyricEvent[];
  sceneStartSec: number;
  tSec: number;
  role: SongActRole;
  typeAnim: TypeAnimPreset;
  fontFamily: string;
  subLabel?: string;
}

/**
 * Dark Editorial Macro Kinetic Typography:
 * - Single Inter family: 300-weight wide-tracked curved context + 900-weight luminous hero (138-198px safe for zoom!)
 * - Supports KMP blur, rise, fillRise (DELICATE), and velocityReveal (01:11 beat drop!)
 * - Restrained crimson-rose accent glow on peak drop/climax
 */
export const DarkMacroEditorial: React.FC<DarkMacroEditorialProps> = ({
  lyrics,
  sceneStartSec,
  tSec,
  role,
  typeAnim,
  fontFamily,
  subLabel,
}) => {
  const activeIdx = Math.max(
    0,
    lyrics.reduce((acc, l, idx) => (tSec >= l.startSec - 0.05 ? idx : acc), 0)
  );
  const active = lyrics[activeIdx] || lyrics[0];
  const heroWord = active.heroWord.replace(/[.,!?;:]/g, "").toUpperCase();
  const triggerT = activeIdx === 0 ? Math.min(active.startSec, sceneStartSec + 0.08) : active.startSec;
  const isClimax = role === "drop" || role === "climax";

  // Sized safely inside 912px width so snapZoom / beatPunch never touches frame edges!
  const heroFontSize =
    heroWord.length <= 4
      ? 198
      : heroWord.length <= 6
        ? 172
        : heroWord.length <= 7
          ? 152
          : 134;

  const qSub = prog(tSec, triggerT, 0.4);
  const subSt = evalCharAnimStyle(typeAnim === "fillRise" ? "blur" : typeAnim, qSub);
  const heroChars = Array.from(heroWord);
  const fillProg = clamp(prog(tSec, triggerT, Math.max(0.85, active.endSec - triggerT - 0.25)));

  const subText = (subLabel || active.text).toUpperCase();
  const subChars = Array.from(subText);

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily,
        transformStyle: "preserve-3d",
      }}
    >
      {/* Tier 1: Curved 300-weight wide-tracked sub-lyric (36px readable!) */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          marginBottom: 24,
          maxWidth: 880,
          ...subSt,
        }}
      >
        {subChars.map((ch, ci) => {
          const norm = subChars.length <= 1 ? 0 : ci / (subChars.length - 1) - 0.5;
          const rotY = norm * 16;
          return (
            <span
              key={ci}
              style={{
                display: "inline-block",
                fontSize: 36,
                fontWeight: 300,
                letterSpacing: "0.22em",
                color: DARK_THEME.fgMuted,
                transform: `perspective(900px) rotateY(${rotY.toFixed(1)}deg)`,
              }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          );
        })}
      </div>

      {/* Tier 2: Massive 900-weight Luminous Hero Word */}
      {typeAnim === "fillRise" ? (
        <div
          style={{
            fontSize: heroFontSize,
            fontWeight: 900,
            lineHeight: 0.94,
            letterSpacing: "-0.04em",
            textTransform: "uppercase",
            textAlign: "center",
            WebkitTextStroke: "2.5px rgba(255, 255, 255, 0.72)",
            color: "transparent",
            backgroundImage: `linear-gradient(to top, ${DARK_THEME.accent} ${(fillProg * 100).toFixed(1)}%, transparent ${(fillProg * 100).toFixed(1)}%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            filter: "drop-shadow(0 0 28px rgba(244, 63, 94, 0.35))",
          }}
        >
          {heroWord}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            fontSize: heroFontSize,
            fontWeight: 900,
            lineHeight: 0.94,
            letterSpacing: "-0.04em",
            textTransform: "uppercase",
            color: "#FFFFFF",
            textShadow: isClimax
              ? "0 0 38px rgba(255, 255, 255, 0.72), 0 0 88px rgba(244, 63, 94, 0.45)"
              : "0 0 32px rgba(255, 255, 255, 0.52), 0 0 70px rgba(255, 255, 255, 0.16)",
          }}
        >
          {heroChars.map((ch, ci) => {
            const each = typeAnim === "velocityReveal" ? 0.032 : 0.028;
            const q = prog(tSec, triggerT + ci * each, 0.42);
            const st = evalCharAnimStyle(typeAnim, q);
            return (
              <span key={`${active.id}_dhc_${ci}`} style={{ display: "inline-block", ...st }}>
                {ch}
              </span>
            );
          })}
        </div>
      )}

      {/* Tier 3: Frosted Glass Synced Context Pill (ensures full lyric readability) */}
      <div
        style={{
          marginTop: 40,
          padding: "22px 32px",
          borderRadius: 24,
          backgroundColor: DARK_THEME.glassBg,
          border: `1px solid ${isClimax ? "rgba(244, 63, 94, 0.36)" : DARK_THEME.glassBorder}`,
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 14px",
          maxWidth: 880,
          fontSize: 40,
          fontWeight: 600,
          lineHeight: 1.2,
          letterSpacing: "-0.015em",
        }}
      >
        {active.words.map((w, wi) => {
          const sung = tSec >= w.startSec - 0.04;
          const isHero =
            w.word.replace(/[^a-zA-Z0-9']/g, "").toUpperCase() === heroWord;
          return (
            <span
              key={`${active.id}_dsw_${wi}`}
              style={{
                color: sung && isHero ? DARK_THEME.accent : "#FFFFFF",
                opacity: sung ? 1 : 0.24,
                textShadow:
                  sung && isHero ? "0 0 22px rgba(244, 63, 94, 0.55)" : "none",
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
