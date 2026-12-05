import React from "react";
import { spring } from "remotion";
import { evalCharAnimStyle, prog, TypeAnimPreset } from "../../lib/kmp";
import { LyricEvent, SWISS_THEME, SwissSurfaceId } from "../../types/mv";

export interface SwissLockscreenProps {
  lyrics: LyricEvent[];
  sceneStartSec: number;
  tSec: number;
  fps: number;
  surface: SwissSurfaceId;
  typeAnim: TypeAnimPreset;
  displayFont: string;
  monoFont: string;
  sender?: string;
  clockTime?: string;
  dateLabel?: string;
  statusTag?: string;
}

export const SwissLockscreen: React.FC<SwissLockscreenProps> = ({
  lyrics,
  sceneStartSec,
  tSec,
  fps,
  surface,
  typeAnim,
  displayFont,
  monoFont,
  sender = "ALI GATIE",
  clockTime = "02:14",
  dateLabel = "FRI • 04 DEC",
  statusTag = "NOW",
}) => {
  const pal = SWISS_THEME[surface];
  const localFrame = Math.max(0, Math.round((tSec - sceneStartSec) * fps));
  const clockSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 175, mass: 0.8 },
  });

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {/* Monumental Swiss Grotesque Clock */}
      <div
        style={{
          width: "100%",
          textAlign: "left",
          marginBottom: 46,
          transform: `translateY(${((1 - clockSpring) * 44).toFixed(1)}px)`,
          opacity: Math.min(1, clockSpring * 1.4),
        }}
      >
        <div
          style={{
            fontFamily: monoFont,
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: "0.18em",
            color: pal.fgMuted,
            marginBottom: 8,
          }}
        >
          {dateLabel}
        </div>
        <div
          style={{
            fontFamily: displayFont,
            fontSize: 184,
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: "-0.04em",
            color: pal.fg,
          }}
        >
          {clockTime}
        </div>
      </div>

      {/* Crisp White Swiss Notification Cards with Hard Offset Shadow */}
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 26 }}>
        {lyrics.map((lyric, idx) => {
          const triggerT = idx === 0 && lyric.startSec - sceneStartSec > 0.5 ? lyric.startSec : Math.max(sceneStartSec, lyric.startSec);
          const triggerF = Math.max(0, Math.round((triggerT - sceneStartSec) * fps));
          const cardSpring = spring({
            frame: Math.max(0, localFrame - triggerF),
            fps,
            config: { damping: 14, stiffness: 185, mass: 0.8 },
          });
          const appeared = tSec >= triggerT - 0.08;

          return (
            <div
              key={lyric.id}
              style={{
                width: "100%",
                backgroundColor: pal.cardBg,
                color: pal.cardFg,
                border: `3px solid ${pal.cardBorder}`,
                boxShadow: surface === "ink" ? "12px 12px 0px #E5A91A" : "12px 12px 0px #0D0D0D",
                padding: "32px 34px",
                opacity: appeared ? Math.min(1, cardSpring * 1.4) : 0,
                transform: `translate3d(0, ${((1 - cardSpring) * 72).toFixed(1)}px, 0) scale(${(0.9 + cardSpring * 0.1).toFixed(4)})`,
              }}
            >
              {/* Swiss Notification Top Row */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingBottom: 16,
                  marginBottom: 20,
                  borderBottom: "2px solid rgba(13,13,13,0.16)",
                  fontFamily: monoFont,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      backgroundColor: "#0D0D0D",
                      color: "#E5A91A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: 18,
                    }}
                  >
                    MSG
                  </div>
                  <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: "0.06em" }}>
                    {sender}
                  </span>
                </div>
                <span style={{ fontSize: 22, fontWeight: 600, opacity: 0.65 }}>
                  {idx === 0 ? statusTag : "JUST NOW"}
                </span>
              </div>

              {/* Word-Synced Swiss Grotesque Notification Message */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px 16px",
                  fontFamily: displayFont,
                  fontSize: 58,
                  fontWeight: 900,
                  lineHeight: 1.08,
                  letterSpacing: "-0.02em",
                  textTransform: "uppercase",
                }}
              >
                {lyric.words.map((w, wi) => {
                  const q = prog(tSec, w.startSec - 0.04, 0.28);
                  const st = evalCharAnimStyle(typeAnim, q);
                  const isHero =
                    w.word.replace(/[^a-zA-Z0-9']/g, "").toLowerCase() ===
                    lyric.heroWord.toLowerCase();
                  return (
                    <span key={`${lyric.id}_nw_${wi}`} style={{ display: "inline-block", overflow: "hidden", paddingBottom: 4 }}>
                      <span
                        style={{
                          display: "inline-block",
                          ...(q > 0 ? st : { transform: "translateY(0px)", opacity: 0.18 }),
                          color: "#0D0D0D",
                          backgroundColor: isHero && q > 0.2 ? "#E5A91A" : "transparent",
                          padding: isHero ? "0 8px" : undefined,
                        }}
                      >
                        {w.word}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
