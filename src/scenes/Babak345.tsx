import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import {
  CurvedPhotoCarousel3D,
  DenseBgStrokeEchoes,
  KineticMarqueeBand,
  MaskedBaselineLine,
  Semi3DPhotoCard,
} from "../components/MographEngines";
import {
  ALL_PHOTOS_ORDERED,
  EASINGS,
  PALETTE,
  PHOTOS,
} from "../presets/mvConfig";

/**
 * BABAK 3 (17:00 - 24:00, f1000..f1446) — PRE-CHORUS 1:
 * Kinetic Marquee Bands + Staggered Floating Semi-3D 1:1 Photo Accents + Central Bold Lyrics
 * + Built-in TRANSITION 4 Typography Letter Zoom-Through (scale 1.0 -> 14x on f1414..f1438)!
 */
export const Babak3KineticMarquee: React.FC<{ frame: number }> = ({ frame }) => {
  const isPartB = frame >= 1244;

  // Transition 4 (~24:00, f1414..f1438): Typography Letter Zoom-Through (scale 1.0 -> 14x)
  const zoomP = interpolate(frame, [1414, 1438], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.zoomThrough,
  });
  const letterZoomScale = interpolate(zoomP, [0, 1], [1.0, 14.0]);

  // Subtle serene floating semi-3D drift on the 2 depth-staggered photo accents
  const floatA = Math.sin(frame * 0.035) * 14;
  const floatB = Math.cos(frame * 0.032) * 14;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.pastelPeriwinkle,
        backgroundImage: `linear-gradient(165deg, ${PALETTE.pastelPeriwinkle} 0%, ${PALETTE.milkIvory} 54%, ${PALETTE.dustyRose} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* 3 Full-Width Tilted Kinetic Marquee Ribbons Filling Depth Background */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 230,
          transform: "translateX(-50%)",
          opacity: 0.9,
        }}
      >
        <KineticMarqueeBand
          text="TAK PEDULI  /  LANGIT MENERTAWAKANKU"
          frame={frame}
          bg={PALETTE.milkIvory}
          color={PALETTE.periwinkleDeep}
          tiltDeg={-3.2}
          speed={2.8}
          direction={-1}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 930,
          transform: "translateX(-50%)",
          opacity: 0.85,
        }}
      >
        <KineticMarqueeBand
          text="TAK PEDULI  /  LANGIT MENERTAWAKANKU"
          frame={frame}
          bg={PALETTE.warmPeachCream}
          color={PALETTE.espressoPlum}
          tiltDeg={2.8}
          speed={2.4}
          direction={1}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 1470,
          transform: "translateX(-50%)",
          opacity: 0.9,
        }}
      >
        <KineticMarqueeBand
          text="TAK PEDULI  /  LANGIT MENERTAWAKANKU"
          frame={frame}
          bg={PALETTE.espressoPlum}
          color={PALETTE.pureWarmCream}
          tiltDeg={-2.5}
          speed={3.1}
          direction={-1}
        />
      </div>

      {/* Depth-Staggered Floating Semi-3D Photo Card #1 (Upper-Left, tilted in 3D) */}
      <div
        style={{
          position: "absolute",
          left: 56,
          top: 326 + floatA,
          perspective: 1000,
        }}
      >
        <Semi3DPhotoCard
          photo={PHOTOS.p3}
          frame={frame}
          enterFrame={1020}
          size={330}
          rotY={18}
          rotX={6}
          rotZ={-5}
        />
      </div>

      {/* Depth-Staggered Floating Semi-3D Photo Card #2 (Lower-Right, opposite 3D tilt) */}
      <div
        style={{
          position: "absolute",
          right: 126,
          top: 1090 + floatB,
          perspective: 1000,
        }}
      >
        <Semi3DPhotoCard
          photo={PHOTOS.p4}
          frame={frame}
          enterFrame={1044}
          size={330}
          rotY={-18}
          rotX={-6}
          rotZ={5}
        />
      </div>

      {/* Crisp Central Typography Plaque + Transition 4 Zoom-Through Target (scale 1.0 -> 14x) */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingRight: 88,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            backgroundColor: zoomP > 0.02 ? "transparent" : "rgba(250, 247, 242, 0.92)",
            padding: "28px 34px 32px 34px",
            borderRadius: 16,
            boxShadow:
              zoomP > 0.02
                ? "none"
                : "0 24px 60px rgba(39, 29, 43, 0.16), 0 0 0 1.5px rgba(39, 29, 43, 0.08)",
            transformOrigin: "50% 62%",
            transform: `scale(${letterZoomScale.toFixed(4)})`,
          }}
        >
          {!isPartB ? (
            <>
              <MaskedBaselineLine
                frame={frame}
                words={[
                  {
                    text: "Tak",
                    startFrame: 1026,
                    fontSize: 72,
                    role: "italic",
                    color: PALETTE.periwinkleDeep,
                  },
                ]}
              />
              <MaskedBaselineLine
                frame={frame}
                words={[
                  {
                    text: "PEDULI",
                    startFrame: 1065,
                    fontSize: 174,
                    role: "condensed",
                    color: PALETTE.espressoPlum,
                  },
                ]}
              />
            </>
          ) : (
            <>
              <MaskedBaselineLine
                frame={frame}
                words={[
                  {
                    text: "Langit",
                    startFrame: 1248,
                    fontSize: 72,
                    role: "italic",
                    color: PALETTE.periwinkleDeep,
                  },
                ]}
              />
              {/* Dynamically sized <= 84% width so 14-letter word NEVER overflows */}
              <MaskedBaselineLine
                frame={frame}
                words={[
                  {
                    text: "MENERTAWAKANKU",
                    startFrame: 1296,
                    fontSize: 112,
                    role: "condensed",
                    color: PALETTE.espressoPlum,
                  },
                ]}
              />
            </>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * BABAK 4 (24:00 - 32:00, f1436..f1932) — PRE-CHORUS 2:
 * Split-Color Kinetic Beats (2 contrasting soft color blocks swapping rhythmically per phrase!)
 * + Diagonal Spring-Pop Semi-3D 1:1 Photo Reveals (Photos 5, 6, 7).
 */
export const Babak4SplitColorBeats: React.FC<{ frame: number }> = ({ frame }) => {
  const phase: 0 | 1 | 2 = frame < 1668 ? 0 : frame < 1796 ? 1 : 2;

  const blockPairs: Record<
    0 | 1 | 2,
    { topBg: string; botBg: string; tilt: number; inkBot: string; accentBot: string }
  > = {
    0: {
      topBg: PALETTE.dustyRose,
      botBg: PALETTE.milkIvory,
      tilt: -6,
      inkBot: PALETTE.espressoPlum,
      accentBot: PALETTE.roseDeep,
    },
    1: {
      topBg: PALETTE.pastelPeriwinkle,
      botBg: PALETTE.warmPeachCream,
      tilt: 6,
      inkBot: PALETTE.espressoPlum,
      accentBot: PALETTE.periwinkleDeep,
    },
    2: {
      topBg: PALETTE.warmPeachCream,
      botBg: PALETTE.espressoPlum,
      tilt: -5,
      inkBot: PALETTE.pureWarmCream,
      accentBot: PALETTE.dustyRose,
    },
  };

  const scheme = blockPairs[phase];

  const photoRotY =
    phase === 0
      ? interpolate(frame, [1442, 1660], [-14, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : phase === 1
        ? interpolate(frame, [1668, 1792], [14, -6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : interpolate(frame, [1796, 1916], [-10, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: scheme.topBg,
        overflow: "hidden",
      }}
    >
      {/* Bottom Contrasting Soft Split-Color Block (50% Diagonal Split) */}
      <div
        style={{
          position: "absolute",
          left: "-20%",
          top: "51%",
          width: "140%",
          height: "70%",
          backgroundColor: scheme.botBg,
          transform: `rotateZ(${scheme.tilt}deg)`,
          boxShadow: "0 -18px 52px rgba(39, 29, 43, 0.14)",
        }}
      />

      <DenseBgStrokeEchoes
        words={
          phase === 0
            ? ["MENCURI", "MENCURI", "MENCURI"]
            : phase === 1
              ? ["HATIKU", "MIMPIKU", "HATIKU"]
              : ["SEMUA", "RINDUKU", "RINDUKU"]
        }
        frame={frame}
        strokeColor={
          phase === 2 ? "rgba(255, 253, 251, 0.12)" : "rgba(39, 29, 43, 0.10)"
        }
        fillColor={
          phase === 2 ? "rgba(243, 198, 211, 0.08)" : "rgba(255, 253, 251, 0.25)"
        }
      />

      {/* Locked Upper Semi-3D Photo Reveal Zone (Photos 5 -> 6 -> 7, NEVER shifts!) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 88,
          top: 320,
          display: "flex",
          justifyContent: "center",
          perspective: 1050,
        }}
      >
        {phase === 0 && (
          <Semi3DPhotoCard
            photo={PHOTOS.p5}
            frame={frame}
            enterFrame={1442}
            size={496}
            rotY={photoRotY}
            rotX={6}
          />
        )}
        {phase === 1 && (
          <Semi3DPhotoCard
            photo={PHOTOS.p6}
            frame={frame}
            enterFrame={1668}
            size={496}
            rotY={photoRotY}
            rotX={-6}
          />
        )}
        {phase === 2 && (
          <Semi3DPhotoCard
            photo={PHOTOS.p7}
            frame={frame}
            enterFrame={1796}
            size={496}
            rotY={photoRotY}
            rotX={5}
          />
        )}
      </div>

      {/* Dedicated Lower Contrasting Block Typography */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 88,
          top: 1030,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        {phase === 0 && (
          <>
            <MaskedBaselineLine
              frame={frame}
              words={[
                {
                  text: "Kau",
                  startFrame: 1458,
                  fontSize: 74,
                  role: "italic",
                  color: scheme.accentBot,
                },
              ]}
            />
            <MaskedBaselineLine
              frame={frame}
              words={[
                {
                  text: "MENCURI",
                  startFrame: 1500,
                  fontSize: 162,
                  role: "condensed",
                  color: scheme.inkBot,
                },
              ]}
            />
          </>
        )}

        {phase === 1 && (
          <>
            <MaskedBaselineLine
              frame={frame}
              words={[
                {
                  text: "HATIKU,",
                  startFrame: 1674,
                  fontSize: 138,
                  role: "condensed",
                  color: scheme.inkBot,
                },
              ]}
            />
            <MaskedBaselineLine
              frame={frame}
              words={[
                {
                  text: "MIMPIKU",
                  startFrame: 1737,
                  fontSize: 138,
                  role: "condensed",
                  color: PALETTE.pureWarmCream,
                  bgChip: PALETTE.espressoPlum,
                },
              ]}
            />
          </>
        )}

        {phase === 2 && (
          <>
            <MaskedBaselineLine
              frame={frame}
              words={[
                {
                  text: "semua",
                  startFrame: 1800,
                  fontSize: 76,
                  role: "italic",
                  color: scheme.accentBot,
                },
              ]}
            />
            <MaskedBaselineLine
              frame={frame}
              words={[
                {
                  text: "RINDUKU",
                  startFrame: 1849,
                  fontSize: 168,
                  role: "condensed",
                  color: scheme.inkBot,
                },
              ]}
            />
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

/**
 * BABAK 5 (32:00 - 40:05, f1916..f2403) — CHORUS KLIMAKS:
 * 3D CURVED PHOTO CAROUSEL FINALE (NO jedag-jedug!)
 * Active front photo big & sharp, previous/next neighbors angled rotateY +/-28deg + subtle DOF blur,
 * soft dark-plum bottom gradient scrim + razor-sharp Pure Warm Cream (#FFFDFB) chorus lyrics.
 */
export const Babak5CurvedCarousel: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.dustyRose,
        backgroundImage: `linear-gradient(160deg, ${PALETTE.warmPeachCream} 0%, ${PALETTE.dustyRose} 48%, ${PALETTE.pastelPeriwinkle} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Dense Slow-Drifting Fill-vs-Stroke Backdrop */}
      <DenseBgStrokeEchoes
        words={["CANTIK", "SEGALANYA", "PUNYA"]}
        frame={frame}
        strokeColor="rgba(255, 253, 251, 0.34)"
        fillColor="rgba(39, 29, 43, 0.05)"
      />

      {/* Subtle Upper Editorial Kinetic Ribbon Accent */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 235,
          transform: "translateX(-50%)",
          opacity: 0.92,
        }}
      >
        <KineticMarqueeBand
          text="KARENA KAMU CANTIK  •  KAN KU BERI SEGALANYA"
          frame={frame}
          bg={PALETTE.espressoPlum}
          color={PALETTE.pureWarmCream}
          tiltDeg={-2.0}
          speed={2.5}
          direction={-1}
        />
      </div>

      {/* LOCKED 3D Curved Photo Carousel (NEVER shifts vertically when lyrics mount below!) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 320,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <CurvedPhotoCarousel3D
          photos={ALL_PHOTOS_ORDERED}
          frame={frame}
          startFrame={1916}
        />
      </div>

      {/* Soft Espresso-Plum Bottom Gradient Scrim for 100% Contrast Warm Cream Lyrics */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 820,
          background:
            "linear-gradient(180deg, transparent 0%, rgba(39, 29, 43, 0.56) 38%, rgba(39, 29, 43, 0.88) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Dedicated Lower Safe-Zone Chorus Lyrics (Pure Warm Cream #FFFDFB) */}
      {frame < 2110 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 88,
            top: 1176,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <MaskedBaselineLine
            frame={frame}
            gap={18}
            words={[
              {
                text: "Karena",
                startFrame: 1918,
                fontSize: 70,
                role: "italic",
                color: PALETTE.pureWarmCream,
              },
              {
                text: "kamu",
                startFrame: 1962,
                fontSize: 70,
                role: "italic",
                color: PALETTE.dustyRose,
              },
            ]}
          />
          <MaskedBaselineLine
            frame={frame}
            words={[
              {
                text: "CANTIK",
                startFrame: 2005,
                fontSize: 186,
                role: "condensed",
                color: PALETTE.pureWarmCream,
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
            top: 1152,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <MaskedBaselineLine
            frame={frame}
            gap={16}
            words={[
              {
                text: "Kan ku",
                startFrame: 2116,
                fontSize: 56,
                role: "italic",
                color: PALETTE.warmPeachCream,
              },
              {
                text: "BERI",
                startFrame: 2142,
                fontSize: 108,
                role: "condensed",
                color: PALETTE.pureWarmCream,
              },
            ]}
          />
          <MaskedBaselineLine
            frame={frame}
            words={[
              {
                text: "SEGALANYA",
                startFrame: 2168,
                fontSize: 136,
                role: "condensed",
                color: PALETTE.pureWarmCream,
              },
            ]}
          />
          <MaskedBaselineLine
            frame={frame}
            gap={16}
            words={[
              {
                text: "apa yang ku",
                startFrame: 2265,
                fontSize: 54,
                role: "italic",
                color: PALETTE.dustyRose,
              },
              {
                text: "PUNYA",
                startFrame: 2319,
                fontSize: 114,
                role: "condensed",
                color: PALETTE.espressoPlum,
                bgChip: PALETTE.pureWarmCream,
              },
            ]}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};
