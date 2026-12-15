import React from "react";
import { AbsoluteFill } from "remotion";
import {
  AureliaLyricLine,
  LuminousSpotlightStage,
  OrbitingPearlsField,
  PendulumMotionTileFinale,
  PendulumSlideCue,
  SculptedSoftBadge,
  StickerBevelPhotoCard,
  TwinHorizonJewelStage,
} from "../components/AureliaEngines";
import { PALETTE, PHOTOS } from "../presets/mvConfig";

/**
 * WORLD 4 (17:00 - 24:00, f1020..f1444) — PRE-CHORUS 1:
 * Rapid Soft Hue-Flipping Stage (Mauve Rose -> Apricot Blush -> Soft Sage Mist)
 * combining Sculpted Elastic Badges + Orbiting 3D Botanical Pearls + Sticker-Bevel 1:1 Photos 4 & 5!
 */
export const World4BadgesAndPearls: React.FC<{ frame: number }> = ({ frame }) => {
  const phase: 0 | 1 | 2 = frame < 1146 ? 0 : frame < 1264 ? 1 : 2;

  const themes = {
    0: {
      edge: PALETTE.mauveEdge,
      mid: PALETTE.mauveRose,
      pearlLight: PALETTE.roseGoldGlow,
      pearlDeep: PALETTE.berryInk,
    },
    1: {
      edge: PALETTE.apricotEdge,
      mid: PALETTE.apricotBlush,
      pearlLight: PALETTE.champagneGold,
      pearlDeep: PALETTE.espressoInk,
    },
    2: {
      edge: PALETTE.sageEdge,
      mid: PALETTE.sageMist,
      pearlLight: PALETTE.sageMist,
      pearlDeep: PALETTE.sageDeep,
    },
  };

  const th = themes[phase];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <LuminousSpotlightStage
        edgeColor={th.edge}
        midColor={th.mid}
        frame={frame}
      />

      <OrbitingPearlsField
        frame={frame}
        tintLight={th.pearlLight}
        tintDeep={th.pearlDeep}
      />

      {phase === 0 && (
        /* Phase 4A (f1020..f1146): Center Sculpted Elastic Badge "Tak peduli" */
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingRight: 84,
            gap: 34,
          }}
        >
          <SculptedSoftBadge
            text="Tak peduli"
            frame={frame}
            startFrame={1026}
            bg={PALETTE.berryInk}
            color={PALETTE.warmCream}
            borderColor={PALETTE.champagneGold}
            fontSize={86}
            tiltDeg={-2.8}
          />
        </AbsoluteFill>
      )}

      {phase === 1 && (
        /* Phase 4B (f1146..f1264): Locked Sticker-Bevel 1:1 Photo 4 + Elastic Badge "Langit" */
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 84,
              top: 380,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <StickerBevelPhotoCard
              photo={PHOTOS.p4}
              frame={frame}
              enterFrame={1146}
              size={530}
              rotZ={2.2}
            />
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 84,
              top: 1010,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <SculptedSoftBadge
              text="Langit"
              frame={frame}
              startFrame={1242}
              bg={PALETTE.espressoInk}
              color={PALETTE.champagneGold}
              borderColor={PALETTE.apricotEdge}
              fontSize={82}
              tiltDeg={2.4}
            />
          </div>
        </AbsoluteFill>
      )}

      {phase === 2 && (
        /* Phase 4C (f1264..f1444): Locked Sticker-Bevel 1:1 Photo 5 + Crisp Badge "MENERTAWAKANKU" (<= 84% width!) */
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 84,
              top: 380,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <StickerBevelPhotoCard
              photo={PHOTOS.p5}
              frame={frame}
              enterFrame={1264}
              size={530}
              rotZ={-2.0}
            />
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 84,
              top: 1010,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <SculptedSoftBadge
              text="MENERTAWAKANKU"
              frame={frame}
              startFrame={1294}
              bg={PALETTE.sageDeep}
              color={PALETTE.warmCream}
              borderColor={PALETTE.warmCream}
              fontSize={52}
              tiltDeg={-1.8}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/**
 * WORLD 5 (24:00 - 32:00, f1440..f1920) — PRE-CHORUS 2 SIGNATURE WOW SHOT:
 * Twin Luminous Rose-Gold & Champagne Horizon Spheres + 3D Refractive Glass Jewel Tile
 * + Floating 1:1 Medallion (Photo 6 -> Photo 7)!
 */
export const World5TwinHorizonJewel: React.FC<{ frame: number }> = ({
  frame,
}) => {
  const isPartB = frame >= 1670;

  if (!isPartB) {
    return (
      <TwinHorizonJewelStage
        frame={frame}
        startFrame={1440}
        photo={PHOTOS.p6}
        lines={[
          {
            text: "KAU",
            startFrame: 1456,
            color: PALETTE.champagneGold,
            fontSize: 112,
          },
          {
            text: "MENCURI",
            startFrame: 1498,
            color: PALETTE.roseGoldGlow,
            fontSize: 124,
          },
        ]}
      />
    );
  }

  return (
    <TwinHorizonJewelStage
      frame={frame}
      startFrame={1670}
      photo={PHOTOS.p7}
      lines={[
        {
          text: "HATIKU",
          startFrame: 1674,
          color: PALETTE.champagneGold,
          fontSize: 102,
        },
        {
          text: "MIMPIKU",
          startFrame: 1737,
          color: PALETTE.roseGoldGlow,
          fontSize: 102,
        },
        {
          text: "SEMUA RINDUKU",
          startFrame: 1800,
          color: PALETTE.warmCream,
          fontSize: 78,
        },
      ]}
    />
  );
};

/**
 * WORLD 6 (32:00 - 40:05, f1916..f2403) — CHORUS FINALE:
 * Smooth Elastic Pendulum MotionTile 3x3 Portrait Showcase (NO harsh JJ!)
 * cycling smoothly through Photo 8 -> Photo 1 -> Photo 6 -> Photo 3 -> Photo 2 -> Photo 5
 * with razor-sharp Warm Ivory Cream lyrics over soft Mulberry-Espresso bottom scrim!
 */
const PENDULUM_CUES: PendulumSlideCue[] = [
  { startFrame: 1916, photo: PHOTOS.p8, swayDir: 1 },
  { startFrame: 2005, photo: PHOTOS.p1, swayDir: -1 },
  { startFrame: 2092, photo: PHOTOS.p6, swayDir: 1 },
  { startFrame: 2178, photo: PHOTOS.p3, swayDir: -1 },
  { startFrame: 2265, photo: PHOTOS.p2, swayDir: 1 },
  { startFrame: 2340, photo: PHOTOS.p5, swayDir: -1 },
];

export const World6PendulumFinale: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <AbsoluteFill>
      <PendulumMotionTileFinale cues={PENDULUM_CUES} frame={frame} />

      {/* Locked Lower Safe-Zone Chorus Lyrics (Photo NEVER shifts when words mount below!) */}
      {frame < 2110 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 88,
            top: 1200,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <AureliaLyricLine
            frame={frame}
            gap={18}
            words={[
              {
                text: "Karena",
                startFrame: 1918,
                fontSize: 66,
                role: "italic",
                color: PALETTE.warmCream,
              },
              {
                text: "kamu",
                startFrame: 1962,
                fontSize: 66,
                role: "italic",
                color: PALETTE.roseGoldGlow,
              },
            ]}
          />
          <AureliaLyricLine
            frame={frame}
            words={[
              {
                text: "CANTIK",
                startFrame: 2005,
                fontSize: 164,
                role: "tall",
                color: PALETTE.warmCream,
              },
            ]}
          />
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 88,
            top: 1172,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <AureliaLyricLine
            frame={frame}
            gap={16}
            words={[
              {
                text: "Kan ku",
                startFrame: 2116,
                fontSize: 56,
                role: "italic",
                color: PALETTE.champagneGold,
              },
              {
                text: "BERI",
                startFrame: 2142,
                fontSize: 96,
                role: "tall",
                color: PALETTE.warmCream,
              },
            ]}
          />
          <AureliaLyricLine
            frame={frame}
            words={[
              {
                text: "SEGALANYA",
                startFrame: 2168,
                fontSize: 126,
                role: "tall",
                color: PALETTE.warmCream,
              },
            ]}
          />
          <AureliaLyricLine
            frame={frame}
            gap={16}
            words={[
              {
                text: "apa yang ku",
                startFrame: 2265,
                fontSize: 54,
                role: "italic",
                color: PALETTE.roseGoldGlow,
              },
              {
                text: "PUNYA",
                startFrame: 2319,
                fontSize: 102,
                role: "tall",
                color: PALETTE.champagneGold,
              },
            ]}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};
