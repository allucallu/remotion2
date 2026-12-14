import React from "react";
import { interpolate } from "remotion";
import { EASINGS, PALETTE, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickPulse } from "../rig/beatHelpers";
import {
  CinemaDualMarquee,
  SlitTrackingLine,
  SplitCurtainTextBlock,
  StationAnchorCinema,
  ZTunnelWord3D,
} from "../components/CinemaTypographyEngines";

interface ActsProps {
  frame: number;
  cam: SampledCamera;
}

/**
 * ALL 3 VELVET CINEMA ACTS (00:00 - 40:05, Frames 0 .. 2403):
 * - ACT 1 (00:00 - 17:00, C0..C3): Split-Curtain & Slit-Mask Tracking Snap + Extreme Scale Contrast
 * - ACT 2 (17:00 - 31:85, C4..C7): 6-Layer 3D Z-Tunnel Typography Echoes & Venetian Blind Slices
 * - ACT 3 (31:85 - 40:05, C8..C9): Hard Color-Inversion Chorus Explosion + Dual Marquee + 1.18x Kick Recoil
 */
export const CinemaActs: React.FC<ActsProps> = ({ frame, cam }) => {
  const kick = getKickPulse(frame);

  // Opening anamorphic cinema light-slit shutters pulsing strictly on intro riff (f0..f160)
  const introOpen = interpolate(frame, [0, 28, 138, 162], [0.1, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.whip,
  });

  return (
    <>
      {/* ============================================================
          ACT 1 (00:00 - 17:00): SPLIT-CURTAIN & SLIT-MASK TYPOGRAPHY
         ============================================================ */}

      {/* C0 (0, 0): Intro Anamorphic Slits + "Bukan karena MAKE UP di WAJAHMU" */}
      {frame <= 375 && (
        <StationAnchorCinema station={STATION_BY_ID.c0_makeup} cam={cam}>
          {/* Opening Anamorphic Light Bars during Instrumental Intro (f0..f158) */}
          {introOpen > 0.01 && (
            <div
              style={{
                position: "absolute",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 24,
                opacity: introOpen,
              }}
            >
              {[0, 1, 2, 3, 4].map((i) => {
                const w =
                  interpolate(
                    Math.abs(Math.sin(frame * 0.14 + i * 0.9)),
                    [0, 1],
                    [220, 660]
                  ) *
                  (1 + kick.energy * 0.14);
                return (
                  <div
                    key={i}
                    style={{
                      width: Math.round(w),
                      height: i === 2 ? 12 : 4,
                      backgroundColor:
                        i === 2
                          ? PALETTE.champagne
                          : i % 2 === 0
                          ? PALETTE.dustyRose
                          : PALETTE.periwinkleMist,
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Verse 2 Line 1: Extreme Scale Contrast + Split-Curtain Inversion */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <SlitTrackingLine
              frame={frame}
              gap={20}
              words={[
                { text: "Bukan", startFrame: 159, fontSize: 74, role: "romance", color: PALETTE.dustyRose },
                { text: "karena", startFrame: 192, fontSize: 74, role: "romance", color: PALETTE.champagne },
              ]}
            />

            <SplitCurtainTextBlock
              text="MAKE UP"
              frame={frame}
              startFrame={231}
              invertFrame={252}
              fontSize={196}
              baseBg={PALETTE.velvetPlum}
              baseText={PALETTE.champagne}
              panelABg={PALETTE.champagne}
              panelAText={PALETTE.velvetPlum}
              panelBBg={PALETTE.dustyRose}
              panelBText={PALETTE.velvetPlum}
              orientation="horizontal"
            />

            <SlitTrackingLine
              frame={frame}
              gap={22}
              words={[
                { text: "di", startFrame: 285, fontSize: 70, role: "romance", color: PALETTE.periwinkleMist },
                {
                  text: "WAJAHMU",
                  startFrame: 303,
                  fontSize: 138,
                  role: "architect",
                  color: PALETTE.champagne,
                },
              ]}
            />
          </div>
        </StationAnchorCinema>
      )}

      {/* C1 (1380, -320): "Atau LIPSTIK MERAH itu (di bibirmu)" */}
      {frame >= 352 && frame <= 604 && (
        <StationAnchorCinema station={STATION_BY_ID.c1_lipstik} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <SlitTrackingLine
              frame={frame}
              words={[
                { text: "Atau", startFrame: 372, fontSize: 76, role: "romance", color: PALETTE.periwinkleMist },
              ]}
            />

            <SplitCurtainTextBlock
              text="LIPSTIK"
              frame={frame}
              startFrame={411}
              invertFrame={436}
              fontSize={198}
              baseBg={PALETTE.deepAubergine}
              baseText={PALETTE.champagne}
              panelABg={PALETTE.dustyRose}
              panelAText={PALETTE.velvetPlum}
              panelBBg={PALETTE.champagne}
              panelBText={PALETTE.velvetPlum}
              orientation="vertical"
            />

            <SlitTrackingLine
              frame={frame}
              gap={22}
              words={[
                {
                  text: "MERAH",
                  startFrame: 459,
                  fontSize: 158,
                  role: "architect",
                  color: PALETTE.velvetPlum,
                  invertBg: PALETTE.dustyRose,
                },
                { text: "itu", startFrame: 504, fontSize: 78, role: "romance", color: PALETTE.champagne },
              ]}
            />

            <SlitTrackingLine
              frame={frame}
              words={[
                { text: "di bibirmu", startFrame: 546, fontSize: 64, role: "romance", color: PALETTE.periwinkleMist },
              ]}
            />
          </div>
        </StationAnchorCinema>
      )}

      {/* C2 (1380, 1120): "Lembut HATI tutur KATA" */}
      {frame >= 582 && frame <= 804 && (
        <StationAnchorCinema station={STATION_BY_ID.c2_lembut} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <SlitTrackingLine
              frame={frame}
              words={[
                { text: "Lembut", startFrame: 600, fontSize: 80, role: "romance", color: PALETTE.dustyRose },
              ]}
            />

            <SplitCurtainTextBlock
              text="HATI"
              frame={frame}
              startFrame={651}
              invertFrame={672}
              fontSize={224}
              baseBg={PALETTE.velvetPlum}
              baseText={PALETTE.champagne}
              panelABg={PALETTE.champagne}
              panelAText={PALETTE.velvetPlum}
              panelBBg={PALETTE.periwinkleMist}
              panelBText={PALETTE.velvetPlum}
              orientation="horizontal"
            />

            <SlitTrackingLine
              frame={frame}
              gap={24}
              words={[
                { text: "tutur", startFrame: 699, fontSize: 78, role: "romance", color: PALETTE.champagne },
                {
                  text: "KATA",
                  startFrame: 735,
                  fontSize: 166,
                  role: "architect",
                  color: PALETTE.velvetPlum,
                  invertBg: PALETTE.periwinkleMist,
                },
              ]}
            />
          </div>
        </StationAnchorCinema>
      )}

      {/* C3 (-120, 1580): "Terciptalah CINTA yang ku PUJA" */}
      {frame >= 780 && frame <= 1034 && (
        <StationAnchorCinema station={STATION_BY_ID.c3_puja} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <SlitTrackingLine
              frame={frame}
              words={[
                { text: "Terciptalah", startFrame: 798, fontSize: 74, role: "romance", color: PALETTE.periwinkleMist },
              ]}
            />

            <SplitCurtainTextBlock
              text="CINTA"
              frame={frame}
              startFrame={864}
              invertFrame={876}
              fontSize={222}
              baseBg={PALETTE.deepAubergine}
              baseText={PALETTE.champagne}
              panelABg={PALETTE.dustyRose}
              panelAText={PALETTE.velvetPlum}
              panelBBg={PALETTE.champagne}
              panelBText={PALETTE.velvetPlum}
              orientation="vertical"
            />

            <SlitTrackingLine
              frame={frame}
              gap={18}
              words={[
                { text: "yang", startFrame: 912, fontSize: 72, role: "romance", color: PALETTE.champagne },
                { text: "ku", startFrame: 933, fontSize: 72, role: "romance", color: PALETTE.dustyRose },
                {
                  text: "PUJA",
                  startFrame: 951,
                  fontSize: 168,
                  role: "architect",
                  color: PALETTE.velvetPlum,
                  invertBg: PALETTE.champagne,
                },
              ]}
            />
          </div>
        </StationAnchorCinema>
      )}

      {/* ============================================================
          ACT 2 (17:00 - 31:85): 3D Z-TUNNELS & VENETIAN BLIND SLICES
         ============================================================ */}

      {/* C4 (1420, 2640): Z-TUNNEL #1 — "Tak PEDULIIII" */}
      {frame >= 1012 && frame <= 1252 && (
        <StationAnchorCinema station={STATION_BY_ID.c4_peduli} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <SlitTrackingLine
              frame={frame}
              words={[
                { text: "Tak", startFrame: 1026, fontSize: 82, role: "romance", color: PALETTE.dustyRose },
              ]}
            />
            <ZTunnelWord3D
              text="PEDULI"
              frame={frame}
              startFrame={1065}
              durationFrames={170}
              fontSize={196}
              accentColor={PALETTE.dustyRose}
            />
          </div>
        </StationAnchorCinema>
      )}

      {/* C5 (2860, 2200): Venetian Slice -> "Langit MENERTAWAKANKU" */}
      {frame >= 1230 && frame <= 1464 && (
        <StationAnchorCinema station={STATION_BY_ID.c5_langit} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <SlitTrackingLine
              frame={frame}
              words={[
                { text: "Langit", startFrame: 1248, fontSize: 84, role: "romance", color: PALETTE.periwinkleMist },
              ]}
            />
            <ZTunnelWord3D
              text="MENERTAWAKANKU"
              frame={frame}
              startFrame={1299}
              durationFrames={150}
              fontSize={98}
              accentColor={PALETTE.periwinkleMist}
            />
          </div>
        </StationAnchorCinema>
      )}

      {/* C6 (2860, 3660): Z-TUNNEL #2 — "Kau MENCURIIII" */}
      {frame >= 1442 && frame <= 1678 && (
        <StationAnchorCinema station={STATION_BY_ID.c6_mencuri} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <SlitTrackingLine
              frame={frame}
              words={[
                { text: "Kau", startFrame: 1458, fontSize: 82, role: "romance", color: PALETTE.periwinkleMist },
              ]}
            />
            <ZTunnelWord3D
              text="MENCURI"
              frame={frame}
              startFrame={1500}
              durationFrames={164}
              fontSize={186}
              accentColor={PALETTE.dustyRose}
            />
          </div>
        </StationAnchorCinema>
      )}

      {/* C7 (1380, 4460): Pre-Chorus Climax Climb — "HATIKU / MIMPIKU / semua RINDUKU" -> Inversion Portal */}
      {frame >= 1656 && frame <= 1922 && (
        <StationAnchorCinema station={STATION_BY_ID.c7_rinduku} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
            }}
          >
            <SlitTrackingLine
              frame={frame}
              words={[
                { text: "HATIKU", startFrame: 1674, fontSize: 128, role: "architect", color: PALETTE.champagne },
              ]}
            />
            <SlitTrackingLine
              frame={frame}
              words={[
                {
                  text: "MIMPIKU",
                  startFrame: 1737,
                  fontSize: 128,
                  role: "architect",
                  color: PALETTE.velvetPlum,
                  invertBg: PALETTE.dustyRose,
                },
              ]}
            />
            <SlitTrackingLine
              frame={frame}
              words={[
                { text: "semua", startFrame: 1800, fontSize: 74, role: "romance", color: PALETTE.periwinkleMist },
              ]}
            />
            <ZTunnelWord3D
              text="RINDUKU"
              frame={frame}
              startFrame={1849}
              durationFrames={70}
              fontSize={174}
              accentColor={PALETTE.dustyRose}
            />
          </div>
        </StationAnchorCinema>
      )}

      {/* ============================================================
          ACT 3 (31:85 - 40:05): HARD COLOR-INVERSION CHORUS EXPLOSION!
          Canvas flips to Warm Champagne (#F5E6D3) + Dusty Rose (#E898A8)
          with sharp Plum-Charcoal (#16121C) typography & 1.18x kick punch!
         ============================================================ */}

      {/* C8 (0, 5480): CHORUS PART 1 — "Karena kamu CANTIK" */}
      {frame >= 1912 && frame <= 2116 && (
        <StationAnchorCinema station={STATION_BY_ID.c8_cantik} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
            }}
          >
            <CinemaDualMarquee
              text="KARENA KAMU CANTIK"
              frame={frame}
              rotateDeg={-2.5}
            />

            <SlitTrackingLine
              frame={frame}
              gap={22}
              words={[
                { text: "Karena", startFrame: 1918, fontSize: 82, role: "romance", color: PALETTE.velvetPlum },
                { text: "kamu", startFrame: 1972, fontSize: 82, role: "romance", color: PALETTE.deepAubergine },
              ]}
            />

            <SplitCurtainTextBlock
              text="CANTIK"
              frame={frame}
              startFrame={2018}
              invertFrame={2033}
              fontSize={228}
              baseBg={PALETTE.velvetPlum}
              baseText={PALETTE.champagne}
              panelABg={PALETTE.dustyRose}
              panelAText={PALETTE.velvetPlum}
              panelBBg={PALETTE.velvetPlum}
              panelBText={PALETTE.dustyRose}
              orientation="horizontal"
            />
          </div>
        </StationAnchorCinema>
      )}

      {/* C9 (1480, 6220): CHORUS FINALE — "Kan ku BERI SEGALANYA / apa yang ku PUNYA" */}
      {frame >= 2096 && (
        <StationAnchorCinema station={STATION_BY_ID.c9_segalanya} cam={cam}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <CinemaDualMarquee
              text="APA YANG KU PUNYA"
              frame={frame}
              rotateDeg={2.2}
            />

            <SlitTrackingLine
              frame={frame}
              gap={18}
              words={[
                { text: "Kan", startFrame: 2112, fontSize: 70, role: "romance", color: PALETTE.velvetPlum },
                { text: "ku", startFrame: 2144, fontSize: 70, role: "romance", color: PALETTE.deepAubergine },
                {
                  text: "BERI",
                  startFrame: 2166,
                  fontSize: 138,
                  role: "architect",
                  color: PALETTE.velvetPlum,
                },
              ]}
            />

            <SplitCurtainTextBlock
              text="SEGALANYA"
              frame={frame}
              startFrame={2197}
              invertFrame={2231}
              fontSize={164}
              baseBg={PALETTE.velvetPlum}
              baseText={PALETTE.champagne}
              panelABg={PALETTE.dustyRose}
              panelAText={PALETTE.velvetPlum}
              panelBBg={PALETTE.velvetPlum}
              panelBText={PALETTE.champagne}
              orientation="vertical"
            />

            <SlitTrackingLine
              frame={frame}
              gap={18}
              words={[
                { text: "apa", startFrame: 2252, fontSize: 70, role: "romance", color: PALETTE.velvetPlum },
                { text: "yang", startFrame: 2285, fontSize: 70, role: "romance", color: PALETTE.deepAubergine },
                { text: "ku", startFrame: 2306, fontSize: 70, role: "romance", color: PALETTE.velvetPlum },
              ]}
            />

            <SlitTrackingLine
              frame={frame}
              words={[
                {
                  text: "PUNYA",
                  startFrame: 2319,
                  fontSize: 196,
                  role: "architect",
                  color: PALETTE.champagne,
                  invertBg: PALETTE.velvetPlum,
                },
              ]}
            />
          </div>
        </StationAnchorCinema>
      )}
    </>
  );
};
