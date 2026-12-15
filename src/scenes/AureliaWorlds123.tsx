import React from "react";
import { AbsoluteFill, interpolate, spring } from "remotion";
import {
  AureliaLyricLine,
  LuminousSpotlightStage,
  OrbitingPearlsField,
  RadialSpeedLines,
  StickerBevelPhotoCard,
} from "../components/AureliaEngines";
import {
  EASINGS,
  FONTS,
  PALETTE,
  PHOTOS,
  SPRING_ELASTIC,
  VIDEO_CONFIG,
} from "../presets/mvConfig";

/**
 * WORLD 1 (00:00 - 03:50, f0..f214) — OPENING (NO PHOTO):
 * Soft-feathered cinema letterbox bars framing a luminous Sage-Ivory spotlight stage,
 * orbiting golden-rose kinetic ring & compass facet snapping into "KARENA KAMU ✦ CANTIK",
 * then opening cleanly into World 2!
 */
export const World1LetterboxOrbit: React.FC<{ frame: number }> = ({ frame }) => {
  // Soft feathered letterbox opening gracefully from cinema strip to full 9:16
  const barH = interpolate(frame, [0, 75, 145, 208], [460, 400, 340, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snap,
  });

  // Phase 1 (f0..f76): orbiting ring formation; Phase 2 (f76..f160): crisp horizontal lock-in
  const lockP = interpolate(frame, [52, 92], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snap,
  });

  const ringSpin = (frame * 2.4) % 360;
  const orbitDeg = interpolate(frame, [0, 78], [-125, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.popOut,
  });

  const leftWordX = interpolate(lockP, [0, 1], [-180, -210]);
  const leftWordY = interpolate(lockP, [0, 1], [150, 0]);
  const leftWordRot = interpolate(lockP, [0, 1], [-32, 0]);

  const rightWordX = interpolate(lockP, [0, 1], [190, 210]);
  const rightWordY = interpolate(lockP, [0, 1], [-120, 0]);
  const rightWordRot = interpolate(lockP, [0, 1], [28, 0]);

  const compassScale = interpolate(lockP, [0, 1], [1.45, 1.0]);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <LuminousSpotlightStage
        edgeColor={PALETTE.sageEdge}
        midColor={PALETTE.sageMist}
        frame={frame}
      />

      <OrbitingPearlsField
        frame={frame}
        tintLight={PALETTE.champagneGold}
        tintDeep={PALETTE.apricotEdge}
      />

      {/* Orbiting Golden Ring + Compass Star Centerpiece */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingRight: 60,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 860,
            height: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Orbiting Brush-Gold Ring (fades gently as horizontal lock completes) */}
          <div
            style={{
              position: "absolute",
              width: 310,
              height: 310,
              borderRadius: "50%",
              border: `6px solid ${PALETTE.apricotEdge}`,
              opacity: Number((1 - lockP * 0.68).toFixed(3)),
              transform: `rotateZ(${(orbitDeg + ringSpin * 0.4).toFixed(1)}deg) scale(${(1.15 - lockP * 0.35).toFixed(3)})`,
            }}
          />

          {/* Center Compass Facet Star */}
          <svg
            width={116}
            height={116}
            viewBox="0 0 100 100"
            style={{
              position: "absolute",
              transform: `rotateZ(${ringSpin.toFixed(1)}deg) scale(${compassScale.toFixed(3)})`,
              filter: "drop-shadow(0 8px 22px rgba(54, 97, 81, 0.25))",
            }}
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="30"
              fill="none"
              stroke={PALETTE.sageDeep}
              strokeWidth="4"
            />
            <path
              d="M50 4 C53 38 62 47 96 50 C62 53 53 62 50 96 C47 62 38 53 4 50 C38 47 47 38 50 4 Z"
              fill={PALETTE.berryInk}
            />
          </svg>

          {/* Left Orbiting Word -> Snaps into Horizontal Lock ("KAMU") */}
          <div
            style={{
              position: "absolute",
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 94,
              letterSpacing: "-0.02em",
              color: PALETTE.sageDeep,
              whiteSpace: "nowrap",
              transform: `translate3d(${leftWordX.toFixed(1)}px, ${leftWordY.toFixed(1)}px, 0px) rotateZ(${leftWordRot.toFixed(1)}deg)`,
            }}
          >
            KAMU
          </div>

          {/* Right Orbiting Word -> Snaps into Horizontal Lock ("CANTIK") */}
          <div
            style={{
              position: "absolute",
              fontFamily: FONTS.display,
              fontWeight: 800,
              fontSize: 94,
              letterSpacing: "-0.02em",
              color: PALETTE.espressoInk,
              whiteSpace: "nowrap",
              transform: `translate3d(${rightWordX.toFixed(1)}px, ${rightWordY.toFixed(1)}px, 0px) rotateZ(${rightWordRot.toFixed(1)}deg)`,
            }}
          >
            CANTIK
          </div>

          {/* Vocal Opener gliding smoothly below as letterbox widens (~2.60s / f156) */}
          <div
            style={{
              position: "absolute",
              top: 410,
            }}
          >
            <AureliaLyricLine
              frame={frame}
              gap={16}
              words={[
                {
                  text: "Bukan",
                  startFrame: 156,
                  fontSize: 64,
                  role: "italic",
                  color: PALETTE.berryInk,
                },
                {
                  text: "karena",
                  startFrame: 174,
                  fontSize: 64,
                  role: "italic",
                  color: PALETTE.espressoInk,
                },
              ]}
            />
          </div>
        </div>
      </AbsoluteFill>

      {/* Soft-Feathered Dark Mulberry Cinema Letterbox Bars */}
      {barH > 2 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: barH + 54,
              background: `linear-gradient(180deg, ${PALETTE.mulberryDeep} 0%, ${PALETTE.mulberryDeep} 82%, transparent 100%)`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: barH + 54,
              background: `linear-gradient(0deg, ${PALETTE.mulberryDeep} 0%, ${PALETTE.mulberryDeep} 82%, transparent 100%)`,
              pointerEvents: "none",
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

/**
 * WORLD 2 (03:50 - 09:50, f210..f584) — VERSE 1:
 * Part 2A (f210..f372): Radial Speed-Lines + Extreme Z-Axis Kinetic Typography ("MAKE UP di WAJAHMU")
 * Part 2B (f372..f584): Hue-Flip to Sunlit Apricot Spotlight + Orbiting Pearls + Locked Sticker-Bevel
 *                       1:1 Photo 1 (foto1.jpg) + "Atau LIPSTIK MERAH itu" (NO "di bibirmu"!)
 */
export const World2SpeedLinesAndSticker: React.FC<{ frame: number }> = ({
  frame,
}) => {
  const isPartB = frame >= 372;

  // Smooth Z-axis forward drift in Part 2A
  const partAZScale = interpolate(frame, [210, 368], [0.94, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.glide,
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <LuminousSpotlightStage
        edgeColor={isPartB ? PALETTE.apricotEdge : PALETTE.sageEdge}
        midColor={isPartB ? PALETTE.apricotBlush : PALETTE.sageMist}
        frame={frame}
      />

      {/* Perimeter Radial Speed Lines matching reference energy */}
      <RadialSpeedLines
        frame={frame}
        color={isPartB ? "rgba(138, 63, 86, 0.36)" : "rgba(54, 97, 81, 0.38)"}
        opacity={0.72}
      />

      <OrbitingPearlsField
        frame={frame}
        tintLight={isPartB ? PALETTE.champagneGold : PALETTE.sageMist}
        tintDeep={isPartB ? PALETTE.berryInk : PALETTE.sageDeep}
      />

      {!isPartB ? (
        /* Part 2A: Z-Axis Kinetic Typography Explosion ("Bukan karena MAKE UP di WAJAHMU") */
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingRight: 84,
            gap: 24,
            transform: `scale(${partAZScale.toFixed(4)})`,
          }}
        >
          <AureliaLyricLine
            frame={frame}
            gap={16}
            words={[
              {
                text: "Bukan",
                startFrame: 210,
                fontSize: 66,
                role: "italic",
                color: PALETTE.sageDeep,
              },
              {
                text: "karena",
                startFrame: 218,
                fontSize: 66,
                role: "italic",
                color: PALETTE.berryInk,
              },
            ]}
          />

          <AureliaLyricLine
            frame={frame}
            words={[
              {
                text: "MAKE UP",
                startFrame: 224,
                fontSize: 158,
                role: "tall",
                color: PALETTE.espressoInk,
              },
            ]}
          />

          <AureliaLyricLine
            frame={frame}
            gap={20}
            words={[
              {
                text: "di",
                startFrame: 276,
                fontSize: 72,
                role: "italic",
                color: PALETTE.berryInk,
              },
              {
                text: "WAJAHMU",
                startFrame: 294,
                fontSize: 132,
                role: "tall",
                color: PALETTE.sageDeep,
              },
            ]}
          />
        </AbsoluteFill>
      ) : (
        /* Part 2B: Locked Sticker-Bevel 1:1 Photo 1 + "Atau LIPSTIK MERAH itu" */
        <AbsoluteFill>
          {/* Locked Photo Container (NEVER shifts when lyrics appear below!) */}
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
              photo={PHOTOS.p1}
              frame={frame}
              enterFrame={372}
              size={530}
              rotZ={-2.5}
            />
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 84,
              top: 1005,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <AureliaLyricLine
              frame={frame}
              gap={18}
              words={[
                {
                  text: "Atau",
                  startFrame: 376,
                  fontSize: 72,
                  role: "italic",
                  color: PALETTE.berryInk,
                },
                {
                  text: "LIPSTIK",
                  startFrame: 404,
                  fontSize: 134,
                  role: "tall",
                  color: PALETTE.espressoInk,
                },
              ]}
            />
            <AureliaLyricLine
              frame={frame}
              gap={18}
              words={[
                {
                  text: "MERAH",
                  startFrame: 472,
                  fontSize: 138,
                  role: "tall",
                  color: PALETTE.berryInk,
                },
                {
                  text: "itu",
                  startFrame: 514,
                  fontSize: 74,
                  role: "italic",
                  color: PALETTE.espressoInk,
                },
              ]}
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/**
 * WORLD 3 (09:50 - 17:00, f582..f1024) — VERSE 2:
 * Original 3D Frosted Glass Lyric Stream (adapting 00:08-00:10 curved-glass depth & FG glowing bokeh,
 * WITHOUT WhatsApp phone chrome or cartoon emojis!):
 * Curved blurred botanical ribbons behind + tilted 3D glass sheet holding docked 1:1 Photo 2 & Photo 3
 * while translucent frosted lyric bubbles pop sequentially below!
 */
export const World3FrostedGlassStream: React.FC<{ frame: number }> = ({
  frame,
}) => {
  const isPartB = frame >= 792;
  const local = frame - 582;

  // Fluid 3D camera-like tilt sweeping cleanly across the glass story sheet
  const sheetRotY = interpolate(frame, [582, 792, 1020], [-14, 6, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.glide,
  });
  const sheetRotX = interpolate(frame, [582, 1020], [10, 4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.glide,
  });
  const sheetRotZ = interpolate(frame, [582, 792, 1020], [-4, 2.5, -3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.glide,
  });

  const bubblesA = [
    { text: "Lembut hati", start: 600, align: "flex-start" as const, accent: false },
    { text: "tutur kata", start: 699, align: "flex-end" as const, accent: true },
  ];

  const bubblesB = [
    { text: "Terciptalah cinta", start: 798, align: "flex-start" as const, accent: false },
    { text: "yang ku puja", start: 912, align: "flex-end" as const, accent: true },
  ];

  const activeBubbles = isPartB ? bubblesB : bubblesA;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#253430",
        backgroundImage:
          "radial-gradient(ellipse 86% 64% at 48% 42%, #4A6A60 0%, #2D403A 56%, #1D2826 100%)",
        overflow: "hidden",
      }}
    >
      {/* Curved Soft-Blurred Architectural Ribbons Behind the 3D Glass Sheet (matching 00:08-00:10 depth!) */}
      <div
        style={{
          position: "absolute",
          left: -260,
          top: 180 + Math.sin(local * 0.02) * 35,
          width: 1500,
          height: 520,
          borderRadius: "50%",
          border: "64px solid rgba(203, 227, 214, 0.24)",
          filter: "blur(12px)",
          transform: "rotateZ(-18deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -280,
          bottom: 120 + Math.cos(local * 0.022) * 35,
          width: 1460,
          height: 540,
          borderRadius: "50%",
          border: "58px solid rgba(251, 216, 196, 0.22)",
          filter: "blur(14px)",
          transform: "rotateZ(16deg)",
        }}
      />

      {/* 3D Perspective Frosted Glass Story Sheet */}
      <AbsoluteFill
        style={{
          perspective: 1050,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingRight: 78,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 790,
            height: 1120,
            borderRadius: 36,
            background:
              "linear-gradient(148deg, rgba(255, 253, 249, 0.22) 0%, rgba(203, 227, 214, 0.14) 52%, rgba(251, 216, 196, 0.16) 100%)",
            border: "2.5px solid rgba(255, 253, 249, 0.42)",
            boxShadow:
              "0 44px 96px rgba(14, 22, 20, 0.48), inset 0 2px 12px rgba(255, 253, 249, 0.48)",
            transform: `rotateX(${sheetRotX.toFixed(2)}deg) rotateY(${sheetRotY.toFixed(2)}deg) rotateZ(${sheetRotZ.toFixed(2)}deg)`,
            padding: "44px 40px",
            boxSizing: "border-box",
          }}
        >
          {/* Locked 1:1 Photo Docked at Top-Center of the Frosted Glass Sheet (NEVER shifts!) */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 52,
              display: "flex",
              justifyContent: "center",
            }}
          >
            {!isPartB ? (
              <StickerBevelPhotoCard
                photo={PHOTOS.p2}
                frame={frame}
                enterFrame={584}
                size={490}
              />
            ) : (
              <StickerBevelPhotoCard
                photo={PHOTOS.p3}
                frame={frame}
                enterFrame={792}
                size={490}
              />
            )}
          </div>

          {/* Sequentially Popping Frosted Glass Lyric Bubbles in Dedicated Lower Zone */}
          <div
            style={{
              position: "absolute",
              left: 44,
              right: 44,
              top: 616,
              display: "flex",
              flexDirection: "column",
              gap: 28,
            }}
          >
            {activeBubbles.map((b, idx) => {
              const bLocal = frame - b.start;
              if (bLocal < 0) return null;
              const sp = spring({
                fps: VIDEO_CONFIG.fps,
                frame: bLocal,
                config: SPRING_ELASTIC,
              });
              const ySlide = interpolate(sp, [0, 1], [46, 0]);

              return (
                <div
                  key={`${b.text}_${idx}`}
                  style={{
                    display: "flex",
                    justifyContent: b.align,
                    transform: `translate3d(0px, ${ySlide.toFixed(1)}px, 0px)`,
                    opacity: interpolate(bLocal, [0, 6], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }),
                  }}
                >
                  <div
                    style={{
                      background: b.accent
                        ? "linear-gradient(135deg, rgba(251, 216, 196, 0.92), rgba(241, 206, 219, 0.92))"
                        : "rgba(255, 253, 249, 0.92)",
                      borderRadius: 24,
                      padding: "24px 38px",
                      boxShadow: "0 18px 40px rgba(14, 22, 20, 0.28)",
                      border: "1.5px solid rgba(255, 253, 249, 0.9)",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: b.accent ? FONTS.display : FONTS.italic,
                        fontWeight: b.accent ? 800 : 700,
                        fontStyle: b.accent ? "normal" : "italic",
                        fontSize: b.accent ? 62 : 64,
                        color: PALETTE.espressoInk,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {b.text}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>

      {/* Luminous Floating FG Bokeh Specks Drifting Across the Camera Lens (00:09-00:10 DNA!) */}
      {[
        { x: 140, y: 310, s: 46, phase: 0.4 },
        { x: 890, y: 460, s: 64, phase: 1.5 },
        { x: 220, y: 1180, s: 58, phase: 2.8 },
        { x: 820, y: 1410, s: 72, phase: 3.9 },
        { x: 520, y: 240, s: 40, phase: 5.1 },
      ].map((sp, i) => {
        const dx = Math.sin(local * 0.03 + sp.phase) * 28;
        const dy = ((local * 1.4 + i * 240) % 1600) - 800;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: sp.x + dx,
              top: (sp.y + dy + 1920) % 1920,
              width: sp.s,
              height: sp.s,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255, 253, 249, 0.92) 0%, rgba(252, 224, 194, 0.48) 52%, transparent 74%)",
              filter: "blur(3px)",
              pointerEvents: "none",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
