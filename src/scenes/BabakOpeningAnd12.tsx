import React from "react";
import { AbsoluteFill, interpolate, spring } from "remotion";
import {
  DenseBgStrokeEchoes,
  MaskedBaselineLine,
  RibbonPiercingBlock,
  Semi3DPhotoCard,
} from "../components/MographEngines";
import {
  EASINGS,
  FONTS,
  PALETTE,
  PHOTOS,
  SPRING_SOFT,
  VIDEO_CONFIG,
} from "../presets/mvConfig";

/**
 * OPENING (00:00 - 03:50, f0..f228) — NO PHOTO!
 * Cinematic Soft Letterbox Bars (narrow -> opening to full 9:16) + Semi-3D Orbiting
 * Geometric Music Title + Diagonal Pastel Sweeping Ribbons.
 */
export const BabakOpening: React.FC<{ frame: number }> = ({ frame }) => {
  // Soft Letterbox bars start cinema-narrow (380px), then open gracefully toward full 9:16
  const barHeight = interpolate(frame, [0, 54, 128, 198], [410, 340, 320, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.flow,
  });

  // Gentle Semi-3D orbiting title motion
  const orbitRotY = interpolate(frame, [0, 195], [-18, 16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.flow,
  });
  const orbitRotX = interpolate(frame, [0, 195], [10, -6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.flow,
  });
  const ringSpin = (frame * 1.1) % 360;

  // Sweeping pastel diagonal ribbons across the intro stage
  const sweepA = interpolate(frame, [0, 195], [-260, 260]);
  const sweepB = interpolate(frame, [0, 195], [240, -240]);

  const titlePop = spring({
    fps: VIDEO_CONFIG.fps,
    frame: Math.max(0, frame - 8),
    config: SPRING_SOFT,
  });

  const eqHeights = [0.45, 0.85, 0.62, 1.0, 0.72, 0.92, 0.5];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.warmPeachCream,
        backgroundImage: `linear-gradient(155deg, ${PALETTE.warmPeachCream} 0%, ${PALETTE.milkIvory} 48%, ${PALETTE.pastelPeriwinkle} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Sweeping Pastel Ribbons Behind Title (zero empty canvas!) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "38%",
          width: 1900,
          height: 110,
          backgroundColor: PALETTE.dustyRose,
          opacity: 0.75,
          transform: `translate(-50%, -50%) rotateZ(-14deg) translate3d(${sweepA.toFixed(1)}px, 0px, 0px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "64%",
          width: 1900,
          height: 86,
          backgroundColor: PALETTE.pastelPeriwinkle,
          opacity: 0.85,
          transform: `translate(-50%, -50%) rotateZ(12deg) translate3d(${sweepB.toFixed(1)}px, 0px, 0px)`,
        }}
      />

      <DenseBgStrokeEchoes
        words={["CANTIK", "CANTIK", "CANTIK"]}
        frame={frame}
        strokeColor="rgba(39, 29, 43, 0.085)"
        fillColor="rgba(243, 198, 211, 0.28)"
      />

      {/* Semi-3D Orbiting Geometric Music Centerpiece */}
      <AbsoluteFill
        style={{
          perspective: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 820,
            height: 820,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transformStyle: "preserve-3d",
            transform: `rotateX(${orbitRotX.toFixed(2)}deg) rotateY(${orbitRotY.toFixed(2)}deg) scale(${(0.84 + titlePop * 0.16).toFixed(4)})`,
          }}
        >
          {/* Outer Orbiting Geometric Music Ring */}
          <div
            style={{
              position: "absolute",
              width: 640,
              height: 640,
              borderRadius: "50%",
              border: `2.5px solid rgba(39, 29, 43, 0.18)`,
              transform: `translate3d(0px, 0px, -90px) rotateZ(${ringSpin.toFixed(1)}deg)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 520,
              height: 520,
              borderRadius: "50%",
              border: `3px dashed rgba(184, 94, 120, 0.38)`,
              transform: `translate3d(0px, 0px, -45px) rotateZ(${(-ringSpin * 1.4).toFixed(1)}deg)`,
            }}
          />

          {/* Animated Geometric Audio Equalizer Bars */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 12,
              height: 64,
              marginBottom: 24,
              transform: "translate3d(0px, 0px, 35px)",
            }}
          >
            {eqHeights.map((base, i) => {
              const wave = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.11 + i * 0.9));
              const h = Math.round(18 + base * wave * 48);
              return (
                <div
                  key={i}
                  style={{
                    width: 10,
                    height: h,
                    borderRadius: 5,
                    backgroundColor:
                      i % 2 === 0 ? PALETTE.espressoPlum : PALETTE.roseDeep,
                  }}
                />
              );
            })}
          </div>

          {/* Orbiting Song Teaser Title (strictly from real lyrics!) */}
          <div
            style={{
              fontFamily: FONTS.serifItalic,
              fontStyle: "italic",
              fontSize: 64,
              color: PALETTE.roseDeep,
              lineHeight: 1.0,
              marginBottom: 8,
              transform: "translate3d(0px, 0px, 50px)",
              whiteSpace: "nowrap",
            }}
          >
            Karena kamu
          </div>
          <div
            style={{
              fontFamily: FONTS.condensed,
              fontWeight: 900,
              fontSize: 224,
              lineHeight: 0.86,
              letterSpacing: "-0.025em",
              color: PALETTE.espressoPlum,
              transform: "translate3d(0px, 0px, 75px)",
              whiteSpace: "nowrap",
            }}
          >
            CANTIK
          </div>

          {/* First vocal cue arriving smoothly as letterbox opens (~2.60s / f156) */}
          <div
            style={{
              marginTop: 42,
              height: 76,
              transform: "translate3d(0px, 0px, 60px)",
            }}
          >
            <MaskedBaselineLine
              frame={frame}
              gap={16}
              words={[
                {
                  text: "Bukan",
                  startFrame: 156,
                  fontSize: 56,
                  role: "italic",
                  color: PALETTE.espressoPlum,
                },
                {
                  text: "karena",
                  startFrame: 172,
                  fontSize: 56,
                  role: "italic",
                  color: PALETTE.roseDeep,
                },
              ]}
            />
          </div>
        </div>
      </AbsoluteFill>

      {/* Soft Cinematic Letterbox Bars (Top & Bottom — smoothly opening to full 9:16) */}
      {barHeight > 1 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: barHeight,
              backgroundColor: PALETTE.espressoPlum,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: barHeight,
              backgroundColor: PALETTE.espressoPlum,
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

/**
 * BABAK 1 (03:50 - 09:50, f196..f592) — VERSE 1: RIBBON PIERCING TYPOGRAPHY
 * Dense Soft Dusty Rose & Milk Ivory Color-Block Canvas + Giant Uppercase Keywords
 * pierced across the center by tilted contrasting ribbons holding Instrument Serif Italic!
 * Strictly "Atau lipstik merah itu" (NO "di bibirmu").
 */
export const Babak1RibbonPiercing: React.FC<{ frame: number }> = ({ frame }) => {
  const isPartB = frame >= 370;

  // Smooth diagonal color-block shift between Phrase A & Phrase B
  const swapP = interpolate(frame, [364, 384], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.flow,
  });

  const gentleDriftY = Math.sin(frame * 0.03) * 10;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isPartB ? PALETTE.warmPeachCream : PALETTE.dustyRose,
        overflow: "hidden",
      }}
    >
      {/* Dynamic Soft Diagonal Secondary Color Block (keeps canvas dense & editorial!) */}
      <div
        style={{
          position: "absolute",
          left: "-20%",
          top: `${(52 - swapP * 6).toFixed(1)}%`,
          width: "140%",
          height: "75%",
          backgroundColor: isPartB ? PALETTE.dustyRose : PALETTE.milkIvory,
          transform: `rotateZ(${(-6 + swapP * 11).toFixed(2)}deg)`,
          boxShadow: "0 -14px 44px rgba(39, 29, 43, 0.08)",
        }}
      />

      <DenseBgStrokeEchoes
        words={isPartB ? ["LIPSTIK", "MERAH", "LIPSTIK"] : ["MAKE UP", "WAJAHMU", "MAKE UP"]}
        frame={frame}
        strokeColor="rgba(39, 29, 43, 0.11)"
        fillColor="rgba(255, 253, 251, 0.34)"
      />

      {/* Full-Height Balanced Ribbon Piercing Stage (safe zone y: 260..1460) */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingRight: 88,
          transform: `translate3d(0px, ${gentleDriftY.toFixed(1)}px, 0px)`,
        }}
      >
        {!isPartB ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 112,
            }}
          >
            {/* Phrase 1A Top: "Bukan karena" piercing giant "MAKE UP" */}
            <RibbonPiercingBlock
              heroWord="MAKE UP"
              ribbonText="Bukan karena"
              frame={frame}
              heroStart={202}
              ribbonStart={210}
              heroSize={224}
              heroColor={PALETTE.espressoPlum}
              ribbonBg={PALETTE.milkIvory}
              ribbonColor={PALETTE.espressoPlum}
              ribbonTilt={-3.4}
            />

            {/* Phrase 1A Bottom: "di" piercing giant "WAJAHMU" */}
            <RibbonPiercingBlock
              heroWord="WAJAHMU"
              ribbonText="di"
              frame={frame}
              heroStart={282}
              ribbonStart={294}
              heroSize={214}
              heroColor={PALETTE.espressoPlum}
              ribbonBg={PALETTE.espressoPlum}
              ribbonColor={PALETTE.pureWarmCream}
              ribbonTilt={3.2}
            />
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 112,
            }}
          >
            {/* Phrase 1B Top: "Atau" piercing giant "LIPSTIK" */}
            <RibbonPiercingBlock
              heroWord="LIPSTIK"
              ribbonText="Atau"
              frame={frame}
              heroStart={376}
              ribbonStart={388}
              heroSize={228}
              heroColor={PALETTE.espressoPlum}
              ribbonBg={PALETTE.milkIvory}
              ribbonColor={PALETTE.espressoPlum}
              ribbonTilt={-3.2}
            />

            {/* Phrase 1B Bottom: "itu" piercing giant "MERAH" (strictly NO "di bibirmu"!) */}
            <RibbonPiercingBlock
              heroWord="MERAH"
              ribbonText="itu"
              frame={frame}
              heroStart={468}
              ribbonStart={492}
              heroSize={234}
              heroColor={PALETTE.espressoPlum}
              ribbonBg={PALETTE.espressoPlum}
              ribbonColor={PALETTE.pureWarmCream}
              ribbonTilt={3.4}
            />
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * BABAK 2 (09:50 - 17:00, f584..f1038) — VERSE 2:
 * Semi-3D Tilted 1:1 Photo Card (rotY -16deg -> +12deg, rotX 8deg) + Fill-vs-Stroke BG Echoes
 * + Locked Photo Position while Lyrics Appear Below.
 */
export const Babak2Semi3DPhoto: React.FC<{ frame: number }> = ({ frame }) => {
  const isPartB = frame >= 792;

  // Smooth semi-3D camera-like card swing (-16deg -> +12deg)
  const rotY = !isPartB
    ? interpolate(frame, [584, 790], [-16, 12], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.flow,
      })
    : interpolate(frame, [792, 1004], [15, -12], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASINGS.flow,
      });

  const rotX = !isPartB ? 8 : 7;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isPartB ? PALETTE.dustyRose : PALETTE.warmPeachCream,
        overflow: "hidden",
      }}
    >
      {/* Contrasting Soft Milk Ivory Editorial Color Block on Upper Half */}
      <div
        style={{
          position: "absolute",
          left: "-15%",
          top: "-10%",
          width: "130%",
          height: "54%",
          backgroundColor: PALETTE.milkIvory,
          transform: `rotateZ(${isPartB ? 4 : -4}deg)`,
          boxShadow: "0 16px 46px rgba(39, 29, 43, 0.08)",
        }}
      />

      {/* Dense Fill-vs-Stroke Background Typography Behind Tilted 3D Photo */}
      <DenseBgStrokeEchoes
        words={isPartB ? ["CINTA", "PUJA", "CINTA"] : ["LEMBUT", "HATI", "KATA"]}
        frame={frame}
        strokeColor="rgba(39, 29, 43, 0.11)"
        fillColor="rgba(255, 253, 251, 0.36)"
      />

      {/* Locked Semi-3D Photo Zone (NEVER moves vertically when lyrics appear below!) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 88,
          top: 340,
          display: "flex",
          justifyContent: "center",
          perspective: 1100,
        }}
      >
        {!isPartB ? (
          <Semi3DPhotoCard
            photo={PHOTOS.p1}
            frame={frame}
            enterFrame={584}
            size={526}
            rotY={rotY}
            rotX={rotX}
          />
        ) : (
          <Semi3DPhotoCard
            photo={PHOTOS.p2}
            frame={frame}
            enterFrame={792}
            size={526}
            rotY={rotY}
            rotX={rotX}
          />
        )}
      </div>

      {/* Dedicated Lower Safe-Zone Typography (never overlaps face or shifts photo!) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 88,
          top: 964,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        {!isPartB ? (
          <>
            <MaskedBaselineLine
              frame={frame}
              gap={18}
              words={[
                {
                  text: "Lembut",
                  startFrame: 600,
                  fontSize: 74,
                  role: "italic",
                  color: PALETTE.roseDeep,
                },
                {
                  text: "HATI",
                  startFrame: 636,
                  fontSize: 152,
                  role: "condensed",
                  color: PALETTE.espressoPlum,
                },
              ]}
            />
            <MaskedBaselineLine
              frame={frame}
              gap={18}
              words={[
                {
                  text: "tutur",
                  startFrame: 699,
                  fontSize: 70,
                  role: "italic",
                  color: PALETTE.espressoPlum,
                },
                {
                  text: "KATA",
                  startFrame: 735,
                  fontSize: 136,
                  role: "condensed",
                  color: PALETTE.pureWarmCream,
                  bgChip: PALETTE.espressoPlum,
                },
              ]}
            />
          </>
        ) : (
          <>
            <MaskedBaselineLine
              frame={frame}
              gap={16}
              words={[
                {
                  text: "Terciptalah",
                  startFrame: 798,
                  fontSize: 72,
                  role: "italic",
                  color: PALETTE.espressoPlum,
                },
              ]}
            />
            <MaskedBaselineLine
              frame={frame}
              gap={18}
              words={[
                {
                  text: "CINTA",
                  startFrame: 864,
                  fontSize: 162,
                  role: "condensed",
                  color: PALETTE.espressoPlum,
                },
              ]}
            />
            <MaskedBaselineLine
              frame={frame}
              gap={16}
              words={[
                {
                  text: "yang ku",
                  startFrame: 912,
                  fontSize: 66,
                  role: "italic",
                  color: PALETTE.espressoPlum,
                },
                {
                  text: "PUJA",
                  startFrame: 951,
                  fontSize: 128,
                  role: "condensed",
                  color: PALETTE.pureWarmCream,
                  bgChip: PALETTE.espressoPlum,
                },
              ]}
            />
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};
