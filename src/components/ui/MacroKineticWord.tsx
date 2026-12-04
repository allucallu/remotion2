import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LyricEvent, ThemePalette } from "../../types/mv";

export interface MacroKineticWordProps {
  lyrics: LyricEvent[];
  moduleStartSec: number;
  subLabel?: string;
  variant?: "climax" | "whisper";
  theme: ThemePalette;
  fontFamily: string;
  chromaPx: number;
}

const buildMacroShadow = (theme: ThemePalette, chromaPx: number, intense: boolean): string => {
  const parts: string[] = [];
  if (theme.isDark) {
    parts.push(
      intense ? "0 0 42px rgba(255, 255, 255, 0.72)" : "0 0 24px rgba(255, 255, 255, 0.42)",
      intense ? "0 0 96px rgba(255, 255, 255, 0.28)" : "0 0 54px rgba(255, 255, 255, 0.14)"
    );
  }
  if (chromaPx > 0.35) {
    const c = (chromaPx * 1.35).toFixed(1);
    parts.push(`${c}px 0 0 rgba(255, 45, 95, 0.72)`, `${-Number(c)}px 0 0 rgba(0, 224, 255, 0.72)`);
  }
  return parts.length > 0 ? parts.join(", ") : "none";
};

export const MacroKineticWord: React.FC<MacroKineticWordProps> = ({
  lyrics,
  moduleStartSec,
  subLabel,
  variant = "climax",
  theme,
  fontFamily,
  chromaPx,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalSec = moduleStartSec + localFrame / fps;

  // Select currently active lyric line inside this macro stage
  const activeIdx = Math.max(
    0,
    lyrics.reduce((acc, l, idx) => (globalSec >= l.startSec - 0.05 ? idx : acc), 0)
  );
  const active = lyrics[activeIdx] || lyrics[0];
  const heroTarget = (active.heroWord || active.words[active.words.length - 1]?.word || active.text)
    .replace(/[^a-zA-Z0-9']/g, "")
    .toUpperCase();

  // Split words into supporting sub-lyrics vs massive 900-weight hero word
  const cleanWords = active.words.length > 0
    ? active.words
    : active.text.split(/\s+/).map((w, i) => ({
        word: w,
        startSec: active.startSec + i * 0.25,
        endSec: active.endSec,
      }));

  const heroWordObj =
    cleanWords.find((w) => w.word.replace(/[^a-zA-Z0-9']/g, "").toUpperCase() === heroTarget) ||
    cleanWords[cleanWords.length - 1];

  const heroDisplay = heroWordObj.word.replace(/[.,!?;:]/g, "").toUpperCase();
  const supportingLine = subLabel || active.text.toUpperCase();

  const rawLineTrigger = Math.max(0, Math.round((active.startSec - moduleStartSec) * fps));
  // Ensure the first lyric in a module begins springing in as the camera arrives (no blank whip-pan landing)
  const lineTriggerFrame = activeIdx === 0 ? Math.min(rawLineTrigger, 4) : rawLineTrigger;
  const heroTriggerFrame = Math.max(lineTriggerFrame, Math.round((heroWordObj.startSec - moduleStartSec) * fps));

  const subSpring = spring({
    frame: Math.max(0, localFrame - lineTriggerFrame),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });
  const heroSpring = spring({
    frame: Math.max(0, localFrame - Math.min(heroTriggerFrame, lineTriggerFrame + Math.round(fps * 0.14))),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });

  // Dynamic hero font sizing: 140px - 220px strictly based on word length
  const heroFontSize =
    heroDisplay.length <= 4
      ? 216
      : heroDisplay.length <= 6
        ? 188
        : heroDisplay.length <= 8
          ? 162
          : 142;

  // Subtle 3D cylindrical / perspective curvature on wide lyric lines (Option A Lens FX)
  const curveAngle = interpolate(
    localFrame - lineTriggerFrame,
    [0, Math.round(fps * 2.4)],
    [variant === "whisper" ? 6 : 12, variant === "whisper" ? -4 : -8],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    }
  );

  // Split supporting line into characters for true cylindrical arc curvature
  const subChars = supportingLine.split("");

  return (
    <div
      style={{
        width: 980,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
        color: theme.fg,
        transformStyle: "preserve-3d",
      }}
    >
      {/* Swiss Pop optional 45deg geometric anchor block (only active in Option B) */}
      {!theme.isDark && (
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            backgroundColor: "#F5F5F7",
            border: "3px solid #0D0D0D",
            transform: `translateZ(-80px) rotate(45deg) scale(${(0.75 + heroSpring * 0.25).toFixed(4)})`,
            zIndex: -1,
          }}
        />
      )}

      {/* Tiny 300-weight wide-tracked sub-lyric with subtle 3D cylindrical curvature */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          maxWidth: 920,
          marginBottom: 28,
          opacity: Math.min(1, subSpring * 1.3),
          transform: `perspective(1000px) rotateX(${(curveAngle * 0.45).toFixed(2)}deg) translate3d(0, ${((1 - subSpring) * 34).toFixed(1)}px, 0)`,
        }}
      >
        {subChars.map((ch, ci) => {
          const norm = subChars.length <= 1 ? 0 : ci / (subChars.length - 1) - 0.5;
          const zCurve = -Math.pow(norm * 2, 2) * 34;
          const rotY = norm * 22;
          return (
            <span
              key={ci}
              style={{
                display: "inline-block",
                fontSize: 30,
                fontWeight: 300,
                letterSpacing: "0.26em",
                color: theme.isDark ? "rgba(255, 255, 255, 0.72)" : "#0D0D0D",
                transform: `translate3d(0, 0, ${zCurve.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg)`,
                textShadow: chromaPx > 0.6 ? buildMacroShadow(theme, chromaPx * 0.5, false) : "none",
              }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          );
        })}
      </div>

      {/* Massive 900-weight Hero Word (140px - 220px) */}
      <div
        style={{
          fontSize: heroFontSize,
          fontWeight: 900,
          lineHeight: 0.92,
          letterSpacing: "-0.045em",
          textAlign: "center",
          textTransform: "uppercase",
          color: theme.isDark ? "#FFFFFF" : "#0D0D0D",
          textShadow: buildMacroShadow(theme, chromaPx, variant === "climax"),
          transform: `perspective(1100px) rotateY(${(curveAngle * 0.75).toFixed(2)}deg) scale(${(0.76 + heroSpring * 0.24).toFixed(4)}) translate3d(0, ${((1 - heroSpring) * 70).toFixed(1)}px, 40px)`,
          opacity: Math.min(1, heroSpring * 1.4),
        }}
      >
        {heroDisplay}
      </div>

      {/* Secondary hollow outline / echo contrast below hero word */}
      <div
        style={{
          marginTop: 28,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 18px",
          opacity: Math.min(1, subSpring),
          transform: `translate3d(0, ${((1 - subSpring) * -18).toFixed(1)}px, 0)`,
        }}
      >
        {cleanWords.map((w, wi) => {
          const isSung = globalSec >= w.startSec - 0.04;
          const isHero = w.word.replace(/[^a-zA-Z0-9']/g, "").toUpperCase() === heroDisplay;
          return (
            <span
              key={`${active.id}_mw_${wi}`}
              style={{
                fontSize: 34,
                fontWeight: isHero ? 700 : 300,
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                color: !theme.isDark && isHero ? "transparent" : theme.fg,
                WebkitTextStroke: !theme.isDark && isHero ? "2px #0D0D0D" : undefined,
                opacity: isSung ? (isHero ? 0.95 : 0.62) : 0.18,
                textShadow: isSung && isHero ? buildMacroShadow(theme, chromaPx * 0.7, false) : "none",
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
