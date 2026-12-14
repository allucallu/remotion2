import React from "react";
import {
  EditorialDualMarquee,
  SlitTrackingLine,
  SplitCurtainPhotoWindow,
  SplitCurtainTextBlock,
  StationAnchor,
  VelocityPhotoShowcase,
  VenetianBlindPhotoSlice,
  ZTunnelWord3D,
} from "../components/EditorialEngines";
import { PALETTE, PHOTOS, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";

export const EditorialActs: React.FC<{
  frame: number;
  cam: SampledCamera;
}> = ({ frame, cam }) => {
  return (
    <>
      {/* ============================================================
          BABAK 1 (00:00 - 17:00): SPLIT-CURTAIN PANELS & 1:1 WINDOWS
         ============================================================ */}

      {/* E0 (0, 0): Opening Split-Curtain Panel Unveil -> Photo 1 (0.40s / f24) */}
      {frame <= 172 && (
        <StationAnchor station={STATION_BY_ID.e0_intro} cam={cam}>
          <div
            style={{
              width: 860,
              height: 620,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <SplitCurtainPhotoWindow
              photo={PHOTOS.p1}
              frame={frame}
              revealFrame={24}
              size={560}
              leftCurtainColor={PALETTE.silkSand}
              rightCurtainColor={PALETTE.dustyRose}
            />
          </div>
        </StationAnchor>
      )}

      {/* E1 (1380, -260): "Bukan karena MAKE UP di WAJAHMU" + Photo 2 (3.87s / f232) */}
      {frame >= 148 && frame <= 378 && (
        <StationAnchor station={STATION_BY_ID.e1_makeup} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 860,
              height: 980,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                words={[
                  {
                    text: "Bukan karena",
                    startFrame: 159,
                    fontSize: 66,
                    role: "romance",
                    color: PALETTE.mochaSoft,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 90,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SplitCurtainTextBlock
                text="MAKE UP"
                frame={frame}
                startFrame={198}
                invertFrame={216}
                fontSize={148}
                baseBg={PALETTE.porcelainPure}
                baseText={PALETTE.mochaPlum}
                panelABg={PALETTE.silkSand}
                panelAText={PALETTE.mochaPlum}
                panelBBg={PALETTE.dustyRose}
                panelBText={PALETTE.mochaPlum}
                orientation="vertical"
              />
            </div>

            {/* Locked Photo Slot (NEVER shifts vertically when lyrics appear below) */}
            <div
              style={{
                position: "absolute",
                top: 274,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SplitCurtainPhotoWindow
                photo={PHOTOS.p2}
                frame={frame}
                revealFrame={232}
                size={466}
                leftCurtainColor={PALETTE.silkSand}
                rightCurtainColor={PALETTE.dustyRose}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 774,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                gap={20}
                words={[
                  {
                    text: "di",
                    startFrame: 276,
                    fontSize: 66,
                    role: "romance",
                    color: PALETTE.dustyRoseDeep,
                  },
                  {
                    text: "WAJAHMU",
                    startFrame: 296,
                    fontSize: 132,
                    role: "architect",
                    color: PALETTE.mochaPlum,
                    invertBg: PALETTE.silkSand,
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor>
      )}

      {/* E2 (2660, 460): "Atau LIPSTIK MERAH itu (di bibirmu)" + Photo 3 (7.30s / f438) */}
      {frame >= 352 && frame <= 608 && (
        <StationAnchor station={STATION_BY_ID.e2_lipstik} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 860,
              height: 1020,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 8,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                words={[
                  {
                    text: "Atau",
                    startFrame: 372,
                    fontSize: 64,
                    role: "romance",
                    color: PALETTE.dustyRoseDeep,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 84,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SplitCurtainTextBlock
                text="LIPSTIK"
                frame={frame}
                startFrame={402}
                invertFrame={422}
                fontSize={146}
                baseBg={PALETTE.porcelainPure}
                baseText={PALETTE.mochaPlum}
                panelABg={PALETTE.dustyRose}
                panelAText={PALETTE.mochaPlum}
                panelBBg={PALETTE.periwinkleMist}
                panelBText={PALETTE.mochaPlum}
                orientation="horizontal"
              />
            </div>

            {/* Locked Photo Slot */}
            <div
              style={{
                position: "absolute",
                top: 264,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SplitCurtainPhotoWindow
                photo={PHOTOS.p3}
                frame={frame}
                revealFrame={438}
                size={460}
                leftCurtainColor={PALETTE.dustyRose}
                rightCurtainColor={PALETTE.periwinkleMist}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 756,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                gap={20}
                words={[
                  {
                    text: "MERAH",
                    startFrame: 474,
                    fontSize: 126,
                    role: "architect",
                    color: PALETTE.mochaPlum,
                    invertBg: PALETTE.dustyRose,
                  },
                  {
                    text: "itu",
                    startFrame: 514,
                    fontSize: 64,
                    role: "romance",
                    color: PALETTE.mochaPlum,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 904,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                gap={16}
                words={[
                  {
                    text: "di",
                    startFrame: 538,
                    fontSize: 54,
                    role: "romance",
                    color: PALETTE.periwinkleDeep,
                  },
                  {
                    text: "bibirmu",
                    startFrame: 554,
                    fontSize: 60,
                    role: "romance",
                    color: PALETTE.mochaSoft,
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor>
      )}

      {/* E3 (1340, 1220): Pure Architectural Scale Contrast — "Lembut HATI tutur KATA" */}
      {frame >= 582 && frame <= 804 && (
        <StationAnchor station={STATION_BY_ID.e3_lembut} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 860,
              height: 620,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 20,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                words={[
                  {
                    text: "Lembut",
                    startFrame: 600,
                    fontSize: 80,
                    role: "romance",
                    color: PALETTE.periwinkleDeep,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 120,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SplitCurtainTextBlock
                text="HATI"
                frame={frame}
                startFrame={636}
                invertFrame={654}
                fontSize={214}
                baseBg={PALETTE.porcelainPure}
                baseText={PALETTE.mochaPlum}
                panelABg={PALETTE.periwinkleMist}
                panelAText={PALETTE.mochaPlum}
                panelBBg={PALETTE.silkSand}
                panelBText={PALETTE.mochaPlum}
                orientation="vertical"
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 376,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                gap={24}
                words={[
                  {
                    text: "tutur",
                    startFrame: 699,
                    fontSize: 74,
                    role: "romance",
                    color: PALETTE.mochaSoft,
                  },
                  {
                    text: "KATA",
                    startFrame: 735,
                    fontSize: 158,
                    role: "architect",
                    color: PALETTE.porcelain,
                    invertBg: PALETTE.mochaPlum,
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor>
      )}

      {/* E4 (-160, 1780): "Terciptalah CINTA yang ku PUJA" + Photo 4 (13.53s / f812) */}
      {frame >= 782 && frame <= 1036 && (
        <StationAnchor station={STATION_BY_ID.e4_puja} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 860,
              height: 1000,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 8,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                words={[
                  {
                    text: "Terciptalah",
                    startFrame: 798,
                    fontSize: 68,
                    role: "romance",
                    color: PALETTE.periwinkleDeep,
                  },
                ]}
              />
            </div>

            {/* Locked Photo Slot */}
            <div
              style={{
                position: "absolute",
                top: 98,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SplitCurtainPhotoWindow
                photo={PHOTOS.p4}
                frame={frame}
                revealFrame={812}
                size={466}
                leftCurtainColor={PALETTE.periwinkleMist}
                rightCurtainColor={PALETTE.silkSand}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 594,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SplitCurtainTextBlock
                text="CINTA"
                frame={frame}
                startFrame={864}
                invertFrame={878}
                fontSize={154}
                baseBg={PALETTE.porcelainPure}
                baseText={PALETTE.mochaPlum}
                panelABg={PALETTE.dustyRose}
                panelAText={PALETTE.mochaPlum}
                panelBBg={PALETTE.silkSand}
                panelBText={PALETTE.mochaPlum}
                orientation="vertical"
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 786,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                gap={18}
                words={[
                  {
                    text: "yang",
                    startFrame: 912,
                    fontSize: 66,
                    role: "romance",
                    color: PALETTE.mochaSoft,
                  },
                  {
                    text: "ku",
                    startFrame: 933,
                    fontSize: 66,
                    role: "romance",
                    color: PALETTE.dustyRoseDeep,
                  },
                  {
                    text: "PUJA",
                    startFrame: 951,
                    fontSize: 136,
                    role: "architect",
                    color: PALETTE.porcelain,
                    invertBg: PALETTE.mochaPlum,
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor>
      )}

      {/* ============================================================
          BABAK 2 (17:00 - 31:85): VENETIAN BLIND PHOTO SLICES & 3D Z-TUNNEL
         ============================================================ */}

      {/* E5 (1440, 2820): Venetian Blind Photo 5 (17.37s / f1042) + 3D Z-Tunnel "Tak PEDULI" */}
      {frame >= 1012 && frame <= 1252 && (
        <StationAnchor station={STATION_BY_ID.e5_peduli} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 900,
              height: 1020,
              transformStyle: "preserve-3d",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                zIndex: 5,
              }}
            >
              <SlitTrackingLine
                frame={frame}
                words={[
                  {
                    text: "Tak",
                    startFrame: 1026,
                    fontSize: 74,
                    role: "romance",
                    color: PALETTE.dustyRoseDeep,
                  },
                ]}
              />
            </div>

            {/* 6-Slat Venetian Blind Photo behind 3D Z-Tunnel Typography */}
            <div
              style={{
                position: "absolute",
                top: 84,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                zIndex: 2,
              }}
            >
              <VenetianBlindPhotoSlice
                photo={PHOTOS.p5}
                frame={frame}
                revealFrame={1042}
                size={470}
              />
            </div>

            {/* 6-Layer 3D Z-Tunnel cleanly anchored in front below face center */}
            <div
              style={{
                position: "absolute",
                top: 522,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                zIndex: 10,
              }}
            >
              <ZTunnelWord3D
                text="PEDULI"
                frame={frame}
                startFrame={1065}
                durationFrames={165}
                fontSize={182}
                accentColor={PALETTE.dustyRoseDeep}
              />
            </div>
          </div>
        </StationAnchor>
      )}

      {/* E6 (2880, 2360): Pure 3D Z-Tunnel Fly-Through — "Langit MENERTAWAKANKU" */}
      {frame >= 1230 && frame <= 1464 && (
        <StationAnchor station={STATION_BY_ID.e6_langit} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 900,
              height: 520,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
            }}
          >
            <SlitTrackingLine
              frame={frame}
              words={[
                {
                  text: "Langit",
                  startFrame: 1248,
                  fontSize: 82,
                  role: "romance",
                  color: PALETTE.periwinkleDeep,
                },
              ]}
            />
            <ZTunnelWord3D
              text="MENERTAWAKANKU"
              frame={frame}
              startFrame={1299}
              durationFrames={148}
              fontSize={96}
              accentColor={PALETTE.periwinkleDeep}
            />
          </div>
        </StationAnchor>
      )}

      {/* E7 (2880, 3820): Venetian Blind Photo 6 (24.53s / f1472) + 3D Z-Tunnel "Kau MENCURI" */}
      {frame >= 1442 && frame <= 1678 && (
        <StationAnchor station={STATION_BY_ID.e7_mencuri} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 900,
              height: 1020,
              transformStyle: "preserve-3d",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                zIndex: 5,
              }}
            >
              <SlitTrackingLine
                frame={frame}
                words={[
                  {
                    text: "Kau",
                    startFrame: 1458,
                    fontSize: 74,
                    role: "romance",
                    color: PALETTE.periwinkleDeep,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 84,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                zIndex: 2,
              }}
            >
              <VenetianBlindPhotoSlice
                photo={PHOTOS.p6}
                frame={frame}
                revealFrame={1472}
                size={470}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 522,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                zIndex: 10,
              }}
            >
              <ZTunnelWord3D
                text="MENCURI"
                frame={frame}
                startFrame={1500}
                durationFrames={160}
                fontSize={174}
                accentColor={PALETTE.dustyRoseDeep}
              />
            </div>
          </div>
        </StationAnchor>
      )}

      {/* E8 (1380, 4620): Pre-Chorus Climax — Venetian Photo 7 (28.10s / f1686) + "HATIKU / MIMPIKU / semua RINDUKU" */}
      {frame >= 1656 && frame <= 1924 && (
        <StationAnchor station={STATION_BY_ID.e8_rinduku} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 860,
              height: 1000,
            }}
          >
            {/* Locked Venetian Blind Photo Slot */}
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <VenetianBlindPhotoSlice
                photo={PHOTOS.p7}
                frame={frame}
                revealFrame={1686}
                size={444}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 486,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                words={[
                  {
                    text: "HATIKU",
                    startFrame: 1674,
                    fontSize: 108,
                    role: "architect",
                    color: PALETTE.mochaPlum,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 604,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                words={[
                  {
                    text: "MIMPIKU",
                    startFrame: 1737,
                    fontSize: 108,
                    role: "architect",
                    color: PALETTE.mochaPlum,
                    invertBg: PALETTE.dustyRose,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 748,
                left: 0,
                right: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
              }}
            >
              <SlitTrackingLine
                frame={frame}
                words={[
                  {
                    text: "semua",
                    startFrame: 1800,
                    fontSize: 58,
                    role: "romance",
                    color: PALETTE.mochaSoft,
                  },
                ]}
              />
              <SplitCurtainTextBlock
                text="RINDUKU"
                frame={frame}
                startFrame={1849}
                invertFrame={1864}
                fontSize={126}
                baseBg={PALETTE.porcelainPure}
                baseText={PALETTE.mochaPlum}
                panelABg={PALETTE.periwinkleMist}
                panelAText={PALETTE.mochaPlum}
                panelBBg={PALETTE.mochaPlum}
                panelBText={PALETTE.porcelain}
                orientation="vertical"
              />
            </div>
          </div>
        </StationAnchor>
      )}

      {/* ============================================================
          BABAK 3 (31:85 - 40:05): EXPANDING SLIT PORTAL & 1:1 VELOCITY SHOWCASE
         ============================================================ */}

      {/* E9 (1380, 6040): Dual-Band Marquee + Velocity Photo Showcase + "Karena kamu CANTIK" */}
      {frame >= 1912 && frame <= 2124 && (
        <StationAnchor station={STATION_BY_ID.e9_cantik} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 880,
              height: 1020,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: -120,
                right: -120,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <EditorialDualMarquee
                frame={frame}
                startFrame={1916}
                topText="KARENA KAMU CANTIK"
                bottomText="CANTIK SEGALANYA"
              />
            </div>

            {/* Locked 1:1 Velocity Photo Showcase (MotionTile 3x3 + 1.16x kick punch) */}
            <div
              style={{
                position: "absolute",
                top: 146,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <VelocityPhotoShowcase
                frame={frame}
                size={496}
                cues={[
                  { startFrame: 1916, photo: PHOTOS.p8, tiltDir: 1 },
                  { startFrame: 1995, photo: PHOTOS.p1, tiltDir: -1 },
                  { startFrame: 2033, photo: PHOTOS.p6, tiltDir: 1 },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 672,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                gap={18}
                words={[
                  {
                    text: "Karena",
                    startFrame: 1918,
                    fontSize: 66,
                    role: "romance",
                    color: PALETTE.mochaPlum,
                  },
                  {
                    text: "kamu",
                    startFrame: 1962,
                    fontSize: 66,
                    role: "romance",
                    color: PALETTE.dustyRoseDeep,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 758,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SplitCurtainTextBlock
                text="CANTIK"
                frame={frame}
                startFrame={2005}
                invertFrame={2033}
                fontSize={174}
                baseBg={PALETTE.porcelainPure}
                baseText={PALETTE.mochaPlum}
                panelABg={PALETTE.dustyRose}
                panelAText={PALETTE.mochaPlum}
                panelBBg={PALETTE.periwinkleMist}
                panelBText={PALETTE.mochaPlum}
                orientation="horizontal"
              />
            </div>
          </div>
        </StationAnchor>
      )}

      {/* E10 (2840, 6460): Finale Dual-Band Marquee + Velocity Photo Showcase + "Kan ku BERI SEGALANYA apa yang ku PUNYA" */}
      {frame >= 2102 && (
        <StationAnchor station={STATION_BY_ID.e10_segalanya} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 880,
              height: 1040,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: -120,
                right: -120,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <EditorialDualMarquee
                frame={frame}
                startFrame={2112}
                topText="KAN KU BERI SEGALANYA"
                bottomText="APA YANG KU PUNYA"
              />
            </div>

            {/* Locked 1:1 Velocity Photo Showcase cycling on 132.51 BPM kicks */}
            <div
              style={{
                position: "absolute",
                top: 144,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <VelocityPhotoShowcase
                frame={frame}
                size={488}
                cues={[
                  { startFrame: 2112, photo: PHOTOS.p2, tiltDir: -1 },
                  { startFrame: 2168, photo: PHOTOS.p4, tiltDir: 1 },
                  { startFrame: 2231, photo: PHOTOS.p7, tiltDir: -1 },
                  { startFrame: 2265, photo: PHOTOS.p3, tiltDir: 1 },
                  { startFrame: 2319, photo: PHOTOS.p5, tiltDir: -1 },
                  { startFrame: 2365, photo: PHOTOS.p8, tiltDir: 1 },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 656,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                gap={16}
                words={[
                  {
                    text: "Kan ku",
                    startFrame: 2116,
                    fontSize: 56,
                    role: "romance",
                    color: PALETTE.mochaSoft,
                  },
                  {
                    text: "BERI",
                    startFrame: 2142,
                    fontSize: 92,
                    role: "architect",
                    color: PALETTE.mochaPlum,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 752,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SplitCurtainTextBlock
                text="SEGALANYA"
                frame={frame}
                startFrame={2168}
                invertFrame={2231}
                fontSize={114}
                baseBg={PALETTE.porcelainPure}
                baseText={PALETTE.mochaPlum}
                panelABg={PALETTE.periwinkleMist}
                panelAText={PALETTE.mochaPlum}
                panelBBg={PALETTE.dustyRose}
                panelBText={PALETTE.mochaPlum}
                orientation="vertical"
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 898,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <SlitTrackingLine
                frame={frame}
                gap={16}
                words={[
                  {
                    text: "apa yang ku",
                    startFrame: 2265,
                    fontSize: 56,
                    role: "romance",
                    color: PALETTE.mochaSoft,
                  },
                  {
                    text: "PUNYA",
                    startFrame: 2319,
                    fontSize: 102,
                    role: "architect",
                    color: PALETTE.porcelain,
                    invertBg: PALETTE.mochaPlum,
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor>
      )}
    </>
  );
};
