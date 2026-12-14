import React from "react";
import {
  DepthSandwichOutlineBand,
  IridescentAcrylicCard3D,
  KineticFrontLyricLine,
  SpinningCD3D,
  StationAnchor3D,
  ZTunnelIridescent3D,
} from "../components/Iridescent3DEngines";
import { PHOTOS, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";

export const IridescentActs: React.FC<{
  frame: number;
  cam: SampledCamera;
}> = ({ frame, cam }) => {
  // Subtle continuous orbital angle for Babak 2 floating background cards
  const orbitT = frame * 0.032;

  return (
    <>
      {/* ============================================================
          BABAK 1 (00:00 - 17:00): 3D SPINNING CD + IRIDESCENT ACRYLIC
          FRAME + FULL 3-LAYER DEPTH SANDWICH
         ============================================================ */}

      {/* S0 (0, 0): Opening 3D Spinning CD + Tilted Acrylic Hero -> 4.2x Zoom-Through */}
      {frame <= 162 && (
        <StationAnchor3D station={STATION_BY_ID.s0_cd_intro} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 860,
              height: 820,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Depth Sandwich BACK: Giant moving outline typography behind CD & card */}
            <DepthSandwichOutlineBand
              text="CANTIK"
              frame={frame}
              yOffset={-155}
              direction={1}
              fontSize={196}
              strokeColor="rgba(140, 111, 232, 0.34)"
            />
            <DepthSandwichOutlineBand
              text="SEGALANYA"
              frame={frame}
              yOffset={180}
              direction={-1}
              fontSize={164}
              strokeColor="rgba(232, 141, 174, 0.34)"
            />

            {/* 3D Spinning Holographic CD orbiting beside & behind acrylic frame */}
            <div
              style={{
                position: "absolute",
                right: 26,
                top: 110,
                transformStyle: "preserve-3d",
              }}
            >
              <SpinningCD3D
                photo={PHOTOS.p1}
                frame={frame}
                size={410}
                tiltX={10}
                tiltY={16}
                z={-125}
                spinSpeed={2.8}
              />
            </div>

            {/* 3D Tilted Glossy Acrylic Card featuring full 1:1 face */}
            <div
              style={{
                position: "absolute",
                left: 64,
                top: 195,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p1}
                frame={frame}
                enterFrame={6}
                size={460}
                rotX={7}
                rotY={-14}
                rotZ={-4}
                z={55}
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* S1 (1680, -320): "Bukan karena MAKE UP di WAJAHMU" + CD & Acrylic Depth Sandwich */}
      {frame >= 150 && frame <= 368 && (
        <StationAnchor3D station={STATION_BY_ID.s1_makeup_cd} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 880,
              height: 980,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Depth Sandwich BACK */}
            <DepthSandwichOutlineBand
              text="MAKE UP"
              frame={frame}
              yOffset={-180}
              direction={1}
              fontSize={188}
              strokeColor="rgba(140, 111, 232, 0.36)"
            />
            <DepthSandwichOutlineBand
              text="WAJAHMU"
              frame={frame}
              yOffset={150}
              direction={-1}
              fontSize={174}
              strokeColor="rgba(232, 141, 174, 0.36)"
            />

            {/* 3D Spinning CD peeking dynamically out from upper-right */}
            <div
              style={{
                position: "absolute",
                right: 36,
                top: 96,
                transformStyle: "preserve-3d",
              }}
            >
              <SpinningCD3D
                photo={PHOTOS.p1}
                frame={frame}
                size={360}
                tiltX={-8}
                tiltY={18}
                z={-130}
                spinSpeed={2.6}
              />
            </div>

            {/* 3D Tilted Iridescent Acrylic Card (Photo 2) */}
            <div
              style={{
                position: "absolute",
                left: 118,
                top: 158,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p2}
                frame={frame}
                enterFrame={158}
                size={484}
                rotX={6}
                rotY={-14}
                rotZ={-3}
                z={55}
              />
            </div>

            {/* Depth Sandwich FRONT: Word-by-word lyrics floating IN FRONT of bottom acrylic edge */}
            <div
              style={{
                position: "absolute",
                top: 56,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={90}
                words={[
                  {
                    text: "Bukan karena",
                    startFrame: 159,
                    fontSize: 66,
                    fontRole: "fraunces",
                    tone: "indigo",
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 610,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={95}
                words={[
                  {
                    text: "MAKE UP",
                    startFrame: 198,
                    fontSize: 84,
                    fontRole: "syne",
                    tone: "glossWhite",
                    floorEcho: true,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 766,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={105}
                gap={20}
                words={[
                  {
                    text: "di",
                    startFrame: 276,
                    fontSize: 64,
                    fontRole: "fraunces",
                    tone: "roseGold",
                  },
                  {
                    text: "WAJAHMU",
                    startFrame: 296,
                    fontSize: 102,
                    fontRole: "jakarta",
                    tone: "indigo",
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* S2 (3260, 480): "Atau LIPSTIK MERAH itu (di bibirmu)" + CD & Acrylic Card (Photo 3) */}
      {frame >= 352 && frame <= 596 && (
        <StationAnchor3D station={STATION_BY_ID.s2_lipstik_cd} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 880,
              height: 1000,
              transformStyle: "preserve-3d",
            }}
          >
            <DepthSandwichOutlineBand
              text="LIPSTIK"
              frame={frame}
              yOffset={-175}
              direction={-1}
              fontSize={188}
              strokeColor="rgba(232, 141, 174, 0.38)"
            />
            <DepthSandwichOutlineBand
              text="MERAH"
              frame={frame}
              yOffset={160}
              direction={1}
              fontSize={192}
              strokeColor="rgba(140, 111, 232, 0.34)"
            />

            {/* 3D Spinning CD peeking dynamically from upper-left */}
            <div
              style={{
                position: "absolute",
                left: 34,
                top: 96,
                transformStyle: "preserve-3d",
              }}
            >
              <SpinningCD3D
                photo={PHOTOS.p2}
                frame={frame}
                size={360}
                tiltX={8}
                tiltY={-18}
                z={-130}
                spinSpeed={-2.5}
              />
            </div>

            {/* 3D Tilted Iridescent Acrylic Card (Photo 3) */}
            <div
              style={{
                position: "absolute",
                right: 112,
                top: 154,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p3}
                frame={frame}
                enterFrame={360}
                size={484}
                rotX={-6}
                rotY={14}
                rotZ={3}
                z={55}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 52,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={95}
                words={[
                  {
                    text: "Atau",
                    startFrame: 372,
                    fontSize: 66,
                    fontRole: "fraunces",
                    tone: "roseGold",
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
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={95}
                words={[
                  {
                    text: "LIPSTIK",
                    startFrame: 402,
                    fontSize: 84,
                    fontRole: "syne",
                    tone: "glossWhite",
                    floorEcho: true,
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
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={105}
                gap={18}
                words={[
                  {
                    text: "MERAH",
                    startFrame: 474,
                    fontSize: 104,
                    fontRole: "jakarta",
                    tone: "indigo",
                  },
                  {
                    text: "itu",
                    startFrame: 514,
                    fontSize: 64,
                    fontRole: "fraunces",
                    tone: "violet",
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 874,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={100}
                gap={14}
                words={[
                  {
                    text: "di",
                    startFrame: 538,
                    fontSize: 54,
                    fontRole: "fraunces",
                    tone: "indigo",
                  },
                  {
                    text: "bibirmu",
                    startFrame: 554,
                    fontSize: 58,
                    fontRole: "fraunces",
                    tone: "roseGold",
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* S3 (1580, 1460): "Lembut HATI tutur KATA" + Dual 3D CD & Acrylic Frame (Photo 7) */}
      {frame >= 580 && frame <= 796 && (
        <StationAnchor3D station={STATION_BY_ID.s3_lembut_cd} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 880,
              height: 980,
              transformStyle: "preserve-3d",
            }}
          >
            <DepthSandwichOutlineBand
              text="LEMBUT"
              frame={frame}
              yOffset={-165}
              direction={1}
              fontSize={188}
              strokeColor="rgba(140, 111, 232, 0.36)"
            />
            <DepthSandwichOutlineBand
              text="HATI"
              frame={frame}
              yOffset={170}
              direction={-1}
              fontSize={210}
              strokeColor="rgba(232, 141, 174, 0.36)"
            />

            <div
              style={{
                position: "absolute",
                right: 40,
                top: 110,
                transformStyle: "preserve-3d",
              }}
            >
              <SpinningCD3D
                photo={PHOTOS.p4}
                frame={frame}
                size={360}
                tiltX={10}
                tiltY={18}
                z={-130}
                spinSpeed={2.7}
              />
            </div>

            <div
              style={{
                position: "absolute",
                left: 112,
                top: 158,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p7}
                frame={frame}
                enterFrame={590}
                size={480}
                rotX={7}
                rotY={-14}
                rotZ={-3}
                z={55}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 52,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={95}
                words={[
                  {
                    text: "Lembut",
                    startFrame: 600,
                    fontSize: 72,
                    fontRole: "fraunces",
                    tone: "violet",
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
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={95}
                words={[
                  {
                    text: "HATI",
                    startFrame: 636,
                    fontSize: 110,
                    fontRole: "syne",
                    tone: "glossWhite",
                    floorEcho: true,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 780,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={105}
                gap={20}
                words={[
                  {
                    text: "tutur",
                    startFrame: 699,
                    fontSize: 68,
                    fontRole: "fraunces",
                    tone: "indigo",
                  },
                  {
                    text: "KATA",
                    startFrame: 735,
                    fontSize: 112,
                    fontRole: "jakarta",
                    tone: "indigo",
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* S4 (-120, 2240): "Terciptalah CINTA yang ku PUJA" + CD & Photo 4 -> 4.1x Zoom-Through */}
      {frame >= 778 && frame <= 1022 && (
        <StationAnchor3D station={STATION_BY_ID.s4_puja_cd} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 880,
              height: 980,
              transformStyle: "preserve-3d",
            }}
          >
            <DepthSandwichOutlineBand
              text="CINTA"
              frame={frame}
              yOffset={-165}
              direction={-1}
              fontSize={204}
              strokeColor="rgba(232, 141, 174, 0.38)"
            />
            <DepthSandwichOutlineBand
              text="PUJA"
              frame={frame}
              yOffset={170}
              direction={1}
              fontSize={204}
              strokeColor="rgba(140, 111, 232, 0.36)"
            />

            <div
              style={{
                position: "absolute",
                left: 34,
                top: 102,
                transformStyle: "preserve-3d",
              }}
            >
              <SpinningCD3D
                photo={PHOTOS.p3}
                frame={frame}
                size={360}
                tiltX={-8}
                tiltY={-18}
                z={-130}
                spinSpeed={-2.8}
              />
            </div>

            <div
              style={{
                position: "absolute",
                right: 112,
                top: 158,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p4}
                frame={frame}
                enterFrame={788}
                size={484}
                rotX={-6}
                rotY={14}
                rotZ={3}
                z={55}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 52,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={95}
                words={[
                  {
                    text: "Terciptalah",
                    startFrame: 798,
                    fontSize: 68,
                    fontRole: "fraunces",
                    tone: "violet",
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
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={95}
                words={[
                  {
                    text: "CINTA",
                    startFrame: 864,
                    fontSize: 104,
                    fontRole: "syne",
                    tone: "glossWhite",
                    floorEcho: true,
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 782,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={105}
                gap={18}
                words={[
                  {
                    text: "yang",
                    startFrame: 912,
                    fontSize: 64,
                    fontRole: "fraunces",
                    tone: "indigo",
                  },
                  {
                    text: "ku",
                    startFrame: 933,
                    fontSize: 64,
                    fontRole: "fraunces",
                    tone: "roseGold",
                  },
                  {
                    text: "PUJA",
                    startFrame: 951,
                    fontSize: 114,
                    fontRole: "jakarta",
                    tone: "indigo",
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* ============================================================
          BABAK 2 (17:00 - 31:85): 3D FLOATING PHOTO ORBIT & Z-TUNNEL LYRICS
         ============================================================ */}

      {/* S5 (1640, 3480): 3D Floating Photo Orbit (3 depths + DOF blur) + Z-Tunnel "Tak PEDULI" */}
      {frame >= 1014 && frame <= 1244 && (
        <StationAnchor3D station={STATION_BY_ID.s5_orbit_peduli} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 920,
              height: 1020,
              transformStyle: "preserve-3d",
            }}
          >
            <DepthSandwichOutlineBand
              text="PEDULI"
              frame={frame}
              yOffset={-180}
              direction={1}
              fontSize={196}
              strokeColor="rgba(140, 111, 232, 0.34)"
            />

            {/* Orbiting Far-Left Card (Z: -240px, real DOF blur 5.5px) */}
            <div
              style={{
                position: "absolute",
                left: -20 + Math.sin(orbitT) * 24,
                top: 60 + Math.cos(orbitT) * 18,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p1}
                frame={frame}
                enterFrame={1018}
                size={270}
                rotX={12}
                rotY={30}
                rotZ={-10}
                z={-240}
                dofBlur={5.5}
                opacity={0.86}
              />
            </div>

            {/* Orbiting Far-Right Card (Z: -210px, real DOF blur 4.8px) */}
            <div
              style={{
                position: "absolute",
                right: -20 + Math.cos(orbitT) * 24,
                top: 140 - Math.sin(orbitT) * 20,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p8}
                frame={frame}
                enterFrame={1020}
                size={270}
                rotX={-10}
                rotY={-28}
                rotZ={9}
                z={-210}
                dofBlur={4.8}
                opacity={0.88}
              />
            </div>

            {/* Hero Focus 3D Card (Photo 5, Z: +20px, razor sharp) */}
            <div
              style={{
                position: "absolute",
                left: 235,
                top: 108,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p5}
                frame={frame}
                enterFrame={1022}
                size={450}
                rotX={7}
                rotY={-10}
                rotZ={-2}
                z={20}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 16,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={100}
                words={[
                  {
                    text: "Tak",
                    startFrame: 1026,
                    fontSize: 76,
                    fontRole: "fraunces",
                    tone: "roseGold",
                  },
                ]}
              />
            </div>

            {/* 6-Layer Iridescent 3D Z-Tunnel flying forward */}
            <div
              style={{
                position: "absolute",
                top: 562,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
                transform: "translate3d(0px, 0px, 35px)",
              }}
            >
              <ZTunnelIridescent3D
                text="PEDULI"
                frame={frame}
                startFrame={1065}
                durationFrames={165}
                fontSize={86}
                fontRole="syne"
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* S6 (3320, 2860): 3D Floating Photo Orbit + Z-Tunnel "Langit MENERTAWAKANKU" */}
      {frame >= 1234 && frame <= 1456 && (
        <StationAnchor3D station={STATION_BY_ID.s6_orbit_langit} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 920,
              height: 1000,
              transformStyle: "preserve-3d",
            }}
          >
            <DepthSandwichOutlineBand
              text="LANGIT"
              frame={frame}
              yOffset={-170}
              direction={-1}
              fontSize={196}
              strokeColor="rgba(232, 141, 174, 0.34)"
            />

            {/* Orbiting Far Cards */}
            <div
              style={{
                position: "absolute",
                left: -10 + Math.cos(orbitT) * 22,
                top: 150 + Math.sin(orbitT) * 18,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p2}
                frame={frame}
                enterFrame={1240}
                size={260}
                rotX={-10}
                rotY={28}
                rotZ={-9}
                z={-240}
                dofBlur={5.8}
                opacity={0.86}
              />
            </div>

            <div
              style={{
                position: "absolute",
                right: -10 - Math.sin(orbitT) * 22,
                top: 68 + Math.cos(orbitT) * 18,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p4}
                frame={frame}
                enterFrame={1242}
                size={260}
                rotX={10}
                rotY={-28}
                rotZ={9}
                z={-215}
                dofBlur={5.0}
                opacity={0.88}
              />
            </div>

            {/* Hero Focus 3D Card (Photo 7) */}
            <div
              style={{
                position: "absolute",
                left: 245,
                top: 108,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p7}
                frame={frame}
                enterFrame={1244}
                size={430}
                rotX={-7}
                rotY={14}
                rotZ={2}
                z={25}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 18,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={100}
                words={[
                  {
                    text: "Langit",
                    startFrame: 1248,
                    fontSize: 78,
                    fontRole: "fraunces",
                    tone: "violet",
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 568,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
                transform: "translate3d(0px, 0px, 35px)",
              }}
            >
              <ZTunnelIridescent3D
                text="MENERTAWAKANKU"
                frame={frame}
                startFrame={1299}
                durationFrames={148}
                fontSize={58}
                fontRole="jakarta"
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* S7 (3320, 4460): 3D Floating Photo Orbit (Photo 6 Focus) + Z-Tunnel "Kau MENCURI" */}
      {frame >= 1440 && frame <= 1668 && (
        <StationAnchor3D station={STATION_BY_ID.s7_orbit_mencuri} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 920,
              height: 1020,
              transformStyle: "preserve-3d",
            }}
          >
            <DepthSandwichOutlineBand
              text="MENCURI"
              frame={frame}
              yOffset={-180}
              direction={1}
              fontSize={188}
              strokeColor="rgba(140, 111, 232, 0.36)"
            />

            <div
              style={{
                position: "absolute",
                left: -20 + Math.sin(orbitT) * 22,
                top: 86 + Math.cos(orbitT) * 20,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p3}
                frame={frame}
                enterFrame={1448}
                size={270}
                rotX={11}
                rotY={28}
                rotZ={-8}
                z={-240}
                dofBlur={5.4}
                opacity={0.86}
              />
            </div>

            <div
              style={{
                position: "absolute",
                right: -20 + Math.cos(orbitT) * 22,
                top: 150 - Math.sin(orbitT) * 20,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p5}
                frame={frame}
                enterFrame={1450}
                size={270}
                rotX={-11}
                rotY={-28}
                rotZ={8}
                z={-210}
                dofBlur={4.8}
                opacity={0.88}
              />
            </div>

            {/* Hero Focus 3D Card (Photo 6) */}
            <div
              style={{
                position: "absolute",
                left: 235,
                top: 108,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p6}
                frame={frame}
                enterFrame={1452}
                size={450}
                rotX={6}
                rotY={12}
                rotZ={2}
                z={25}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 16,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={100}
                words={[
                  {
                    text: "Kau",
                    startFrame: 1458,
                    fontSize: 76,
                    fontRole: "fraunces",
                    tone: "violet",
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 562,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
                transform: "translate3d(0px, 0px, 35px)",
              }}
            >
              <ZTunnelIridescent3D
                text="MENCURI"
                frame={frame}
                startFrame={1500}
                durationFrames={160}
                fontSize={78}
                fontRole="syne"
              />
            </div>
          </div>
        </StationAnchor3D>
      )}

      {/* S8 (1640, 5480): Pre-Chorus Climax Orbit -> "HATIKU / MIMPIKU / semua RINDUKU" -> 4.2x Zoom-Through */}
      {frame >= 1658 && frame <= 1918 && (
        <StationAnchor3D station={STATION_BY_ID.s8_orbit_rinduku} cam={cam}>
          <div
            style={{
              position: "relative",
              width: 900,
              height: 1020,
              transformStyle: "preserve-3d",
            }}
          >
            <DepthSandwichOutlineBand
              text="RINDUKU"
              frame={frame}
              yOffset={-150}
              direction={-1}
              fontSize={192}
              strokeColor="rgba(232, 141, 174, 0.38)"
            />

            {/* Far Orbiting Cards */}
            <div
              style={{
                position: "absolute",
                left: -18 + Math.cos(orbitT) * 20,
                top: 66 + Math.sin(orbitT) * 16,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p6}
                frame={frame}
                enterFrame={1664}
                size={250}
                rotX={10}
                rotY={26}
                rotZ={-9}
                z={-230}
                dofBlur={5.2}
                opacity={0.86}
              />
            </div>

            <div
              style={{
                position: "absolute",
                right: -18 - Math.sin(orbitT) * 20,
                top: 112 + Math.cos(orbitT) * 16,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p1}
                frame={frame}
                enterFrame={1666}
                size={250}
                rotX={-10}
                rotY={-26}
                rotZ={9}
                z={-230}
                dofBlur={5.2}
                opacity={0.86}
              />
            </div>

            {/* Hero Focus 3D Card (Photo 8) */}
            <div
              style={{
                position: "absolute",
                left: 230,
                top: 30,
                transformStyle: "preserve-3d",
              }}
            >
              <IridescentAcrylicCard3D
                photo={PHOTOS.p8}
                frame={frame}
                enterFrame={1668}
                size={440}
                rotX={6}
                rotY={-10}
                rotZ={-2}
                z={25}
              />
            </div>

            {/* Escalating Front Climax Words */}
            <div
              style={{
                position: "absolute",
                top: 492,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={110}
                words={[
                  {
                    text: "HATIKU",
                    startFrame: 1674,
                    fontSize: 94,
                    fontRole: "jakarta",
                    tone: "indigo",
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
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={115}
                words={[
                  {
                    text: "MIMPIKU",
                    startFrame: 1737,
                    fontSize: 96,
                    fontRole: "jakarta",
                    tone: "violet",
                  },
                ]}
              />
            </div>

            <div
              style={{
                position: "absolute",
                top: 724,
                left: 0,
                right: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                transformStyle: "preserve-3d",
              }}
            >
              <KineticFrontLyricLine
                frame={frame}
                z={108}
                words={[
                  {
                    text: "semua",
                    startFrame: 1800,
                    fontSize: 60,
                    fontRole: "fraunces",
                    tone: "roseGold",
                  },
                ]}
              />
              <KineticFrontLyricLine
                frame={frame}
                z={125}
                words={[
                  {
                    text: "RINDUKU",
                    startFrame: 1849,
                    fontSize: 106,
                    fontRole: "syne",
                    tone: "indigo",
                    floorEcho: true,
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchor3D>
      )}
    </>
  );
};
