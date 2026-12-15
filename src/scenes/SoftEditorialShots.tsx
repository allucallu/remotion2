import React from "react";
import { interpolate } from "remotion";
import {
  EditorialPhotoCard,
  EditorialWordLine,
  ShotAnchor,
} from "../components/SoftEditorialEngines";
import { EASINGS, PALETTE, PHOTOS, STATION_BY_ID } from "../presets/mvConfig";

export const SoftEditorialShots: React.FC<{ frame: number }> = ({ frame }) => {
  // Shot 4 phase crossfade (Tak peduli -> Langit menertawakanku) cleanly in center-bottom
  const shot4PhaseAOpacity = interpolate(frame, [1226, 1244], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.silky,
  });

  // Shot 1 delicate left architectural vertical hairline draw
  const introLineScale = interpolate(frame, [8, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.silky,
  });

  return (
    <>
      {/* ============================================================
          SHOT 1 (00:00 - 03:50, f0..f216): INTRO — SLOW 3D DOLLY-OUT
          Asymmetric Right-Center 1:1 Photo + Delicate Left Editorial Balance
         ============================================================ */}
      {frame <= 228 && (
        <ShotAnchor station={STATION_BY_ID.shot1_intro}>
          <div
            style={{
              position: "relative",
              width: 840,
              height: 1160,
            }}
          >
            {/* Delicate Thin Vertical Rose Hairline balancing left negative space */}
            <div
              style={{
                position: "absolute",
                left: 34,
                top: 260,
                width: 2,
                height: 290,
                backgroundColor: PALETTE.roseHairline,
                transformOrigin: "50% 0%",
                transform: `scaleY(${introLineScale.toFixed(4)})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 34,
                top: 630,
                width: 140,
                height: 1.5,
                backgroundColor: PALETTE.lavenderHairline,
                transformOrigin: "0% 50%",
                transform: `scaleX(${introLineScale.toFixed(4)})`,
              }}
            />

            {/* Delicate Left-Column Thin Editorial Opener (real lyrics starting at 2.60s / f156) */}
            <div
              style={{
                position: "absolute",
                left: 56,
                top: 392,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 10,
              }}
            >
              <EditorialWordLine
                frame={frame}
                justify="flex-start"
                words={[
                  {
                    text: "Bukan",
                    startFrame: 154,
                    fontSize: 74,
                    variant: "italic",
                    color: PALETTE.espressoPlum,
                  },
                ]}
              />
              <EditorialWordLine
                frame={frame}
                justify="flex-start"
                words={[
                  {
                    text: "karena",
                    startFrame: 170,
                    fontSize: 74,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
            </div>

            {/* Locked Photo 1 (1:1) poised asymmetrically at RIGHT-CENTER */}
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 310,
              }}
            >
              <EditorialPhotoCard
                photo={PHOTOS.p1}
                frame={frame}
                enterFrame={0}
                size={490}
              />
            </div>
          </div>
        </ShotAnchor>
      )}

      {/* ============================================================
          SHOT 2 (03:50 - 09:50, f200..f588): VERSE 1 — PURE TYPOGRAPHY
          NO PHOTO! Diagonal Asymmetric Layout Filling ~70% Safe Height
          NOTE: Strictly "Atau lipstik merah itu" (NO "di bibirmu"!)
         ============================================================ */}
      {frame >= 186 && frame <= 596 && (
        <ShotAnchor station={STATION_BY_ID.shot2_typo}>
          <div
            style={{
              position: "relative",
              width: 840,
              height: 1160,
            }}
          >
            {/* Row 1 & 2 — Upper-Left */}
            <div style={{ position: "absolute", left: 16, top: 84 }}>
              <EditorialWordLine
                frame={frame}
                justify="flex-start"
                gap={16}
                words={[
                  {
                    text: "Bukan",
                    startFrame: 159,
                    fontSize: 64,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                  },
                  {
                    text: "karena",
                    startFrame: 174,
                    fontSize: 64,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                  },
                ]}
              />
            </div>

            <div style={{ position: "absolute", left: 16, top: 176 }}>
              <EditorialWordLine
                frame={frame}
                justify="flex-start"
                words={[
                  {
                    text: "MAKE UP",
                    startFrame: 204,
                    fontSize: 108,
                    variant: "bold",
                    color: PALETTE.espressoPlum,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
            </div>

            {/* Row 3 — Center-Right */}
            <div style={{ position: "absolute", right: 16, top: 388 }}>
              <EditorialWordLine
                frame={frame}
                justify="flex-end"
                gap={18}
                words={[
                  {
                    text: "di",
                    startFrame: 276,
                    fontSize: 70,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                  },
                  {
                    text: "WAJAHMU",
                    startFrame: 296,
                    fontSize: 94,
                    variant: "bold",
                    color: PALETTE.espressoPlum,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
            </div>

            {/* Row 4 — Lower-Left */}
            <div style={{ position: "absolute", left: 16, top: 650 }}>
              <EditorialWordLine
                frame={frame}
                justify="flex-start"
                gap={18}
                words={[
                  {
                    text: "Atau",
                    startFrame: 372,
                    fontSize: 70,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                  },
                  {
                    text: "LIPSTIK",
                    startFrame: 402,
                    fontSize: 98,
                    variant: "bold",
                    color: PALETTE.espressoPlum,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
            </div>

            {/* Row 5 — Bottom-Right: Strictly "MERAH itu" (no "di bibirmu") */}
            <div style={{ position: "absolute", right: 16, top: 866 }}>
              <EditorialWordLine
                frame={frame}
                justify="flex-end"
                gap={20}
                words={[
                  {
                    text: "MERAH",
                    startFrame: 474,
                    fontSize: 104,
                    variant: "bold",
                    color: PALETTE.mutedBerry,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                  {
                    text: "itu",
                    startFrame: 514,
                    fontSize: 76,
                    variant: "italic",
                    color: PALETTE.espressoPlum,
                  },
                ]}
              />
            </div>
          </div>
        </ShotAnchor>
      )}

      {/* ============================================================
          SHOT 3A (09:50 - 13:10, f560..f804): ASYMMETRIC DUET #1
          Photo 2 Locked LEFT-CENTER + Lyrics Cleanly on RIGHT & LOWER-RIGHT
         ============================================================ */}
      {frame >= 554 && frame <= 808 && (
        <ShotAnchor station={STATION_BY_ID.shot3a_duet_left}>
          <div
            style={{
              position: "relative",
              width: 840,
              height: 1160,
            }}
          >
            {/* Locked Photo 2 (1:1) on LEFT-CENTER (NEVER moves when lyrics mount!) */}
            <div style={{ position: "absolute", left: 0, top: 240 }}>
              <EditorialPhotoCard
                photo={PHOTOS.p2}
                frame={frame}
                enterFrame={574}
                size={444}
              />
            </div>

            {/* Lyrics tucked cleanly into RIGHT negative space */}
            <div
              style={{
                position: "absolute",
                right: 6,
                top: 296,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 14,
              }}
            >
              <EditorialWordLine
                frame={frame}
                justify="flex-end"
                words={[
                  {
                    text: "Lembut",
                    startFrame: 600,
                    fontSize: 76,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                  },
                ]}
              />
              <EditorialWordLine
                frame={frame}
                justify="flex-end"
                words={[
                  {
                    text: "HATI",
                    startFrame: 636,
                    fontSize: 112,
                    variant: "bold",
                    color: PALETTE.espressoPlum,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
            </div>

            {/* Lower-Right balanced completion filling bottom space */}
            <div style={{ position: "absolute", right: 6, top: 760 }}>
              <EditorialWordLine
                frame={frame}
                justify="flex-end"
                gap={20}
                words={[
                  {
                    text: "tutur",
                    startFrame: 699,
                    fontSize: 74,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                  },
                  {
                    text: "KATA",
                    startFrame: 735,
                    fontSize: 102,
                    variant: "bold",
                    color: PALETTE.espressoPlum,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
            </div>
          </div>
        </ShotAnchor>
      )}

      {/* ============================================================
          SHOT 3B (13:10 - 17:00, f766..f1030): ASYMMETRIC DUET #2
          Lyrics in UPPER-LEFT + Photo 3 Locked RIGHT-BOTTOM (Balanced!)
         ============================================================ */}
      {frame >= 766 && frame <= 1036 && (
        <ShotAnchor station={STATION_BY_ID.shot3b_duet_right}>
          <div
            style={{
              position: "relative",
              width: 840,
              height: 1160,
            }}
          >
            {/* Upper-Left Editorial Lyrics */}
            <div
              style={{
                position: "absolute",
                left: 10,
                top: 110,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 14,
              }}
            >
              <EditorialWordLine
                frame={frame}
                justify="flex-start"
                words={[
                  {
                    text: "Terciptalah",
                    startFrame: 798,
                    fontSize: 78,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                  },
                ]}
              />
              <EditorialWordLine
                frame={frame}
                justify="flex-start"
                words={[
                  {
                    text: "CINTA",
                    startFrame: 864,
                    fontSize: 118,
                    variant: "bold",
                    color: PALETTE.espressoPlum,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
              <div style={{ marginTop: 12 }}>
                <EditorialWordLine
                  frame={frame}
                  justify="flex-start"
                  gap={18}
                  words={[
                    {
                      text: "yang ku",
                      startFrame: 912,
                      fontSize: 68,
                      variant: "italic",
                      color: PALETTE.mutedBerry,
                    },
                    {
                      text: "PUJA",
                      startFrame: 951,
                      fontSize: 96,
                      variant: "bold",
                      color: PALETTE.espressoPlum,
                    },
                  ]}
                />
              </div>
            </div>

            {/* Locked Photo 3 (1:1) anchored gracefully at RIGHT-BOTTOM */}
            <div style={{ position: "absolute", right: 0, top: 586 }}>
              <EditorialPhotoCard
                photo={PHOTOS.p3}
                frame={frame}
                enterFrame={786}
                size={456}
              />
            </div>
          </div>
        </ShotAnchor>
      )}

      {/* ============================================================
          SHOT 4 (17:00 - 24:00, f994..f1452): PRE-CHORUS 1 — 3D ORBIT
          2 Background 1:1 Photos (Z: -200, subtle DOF) + Center-Bottom Crisp Typography
         ============================================================ */}
      {frame >= 992 && frame <= 1456 && (
        <ShotAnchor station={STATION_BY_ID.shot4_orbit}>
          <div
            style={{
              position: "relative",
              width: 840,
              height: 1160,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Background Floating 1:1 Photo A (Z: -200, subtle calm DOF blur) */}
            <div
              style={{
                position: "absolute",
                left: 6,
                top: 90,
                transformStyle: "preserve-3d",
              }}
            >
              <EditorialPhotoCard
                photo={PHOTOS.p4}
                frame={frame}
                enterFrame={1012}
                size={390}
                rotY={10}
                z={-200}
                dofBlur={3.2}
                opacity={0.92}
              />
            </div>

            {/* Background Floating 1:1 Photo B (Z: -200, subtle calm DOF blur) */}
            <div
              style={{
                position: "absolute",
                right: 6,
                top: 230,
                transformStyle: "preserve-3d",
              }}
            >
              <EditorialPhotoCard
                photo={PHOTOS.p5}
                frame={frame}
                enterFrame={1020}
                size={390}
                rotY={-10}
                z={-200}
                dofBlur={3.2}
                opacity={0.92}
              />
            </div>

            {/* Crisp Center-Bottom Typography — Phase 4A: "Tak PEDULI" */}
            {shot4PhaseAOpacity > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 740,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  opacity: Number(shot4PhaseAOpacity.toFixed(3)),
                  transform: "translate3d(0px, 0px, 40px)",
                }}
              >
                <EditorialWordLine
                  frame={frame}
                  words={[
                    {
                      text: "Tak",
                      startFrame: 1026,
                      fontSize: 78,
                      variant: "italic",
                      color: PALETTE.mutedBerry,
                    },
                  ]}
                />
                <EditorialWordLine
                  frame={frame}
                  words={[
                    {
                      text: "PEDULI",
                      startFrame: 1065,
                      fontSize: 112,
                      variant: "bold",
                      color: PALETTE.espressoPlum,
                      underline: true,
                      underlineColor: PALETTE.roseHairline,
                    },
                  ]}
                />
              </div>
            )}

            {/* Crisp Center-Bottom Typography — Phase 4B: "Langit MENERTAWAKANKU" (<= 74% width!) */}
            {frame >= 1242 && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 740,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 16,
                  transform: "translate3d(0px, 0px, 40px)",
                }}
              >
                <EditorialWordLine
                  frame={frame}
                  words={[
                    {
                      text: "Langit",
                      startFrame: 1248,
                      fontSize: 78,
                      variant: "italic",
                      color: PALETTE.mutedBerry,
                    },
                  ]}
                />
                <EditorialWordLine
                  frame={frame}
                  words={[
                    {
                      text: "MENERTAWAKANKU",
                      startFrame: 1296,
                      fontSize: 64,
                      variant: "bold",
                      color: PALETTE.espressoPlum,
                      underline: true,
                      underlineColor: PALETTE.roseHairline,
                    },
                  ]}
                />
              </div>
            )}
          </div>
        </ShotAnchor>
      )}

      {/* ============================================================
          SHOT 5 (24:00 - 32:00, f1412..f1924): 3-STATION DIAGONAL GALLERY
          Photo positions alternate cleanly: LEFT -> RIGHT -> CENTER
         ============================================================ */}

      {/* Station 5A — LEFT Photo (Photo 6) + Right-Lower "Kau MENCURI" */}
      {frame >= 1412 && frame <= 1680 && (
        <ShotAnchor station={STATION_BY_ID.shot5a_gal_left}>
          <div style={{ position: "relative", width: 840, height: 1160 }}>
            <div style={{ position: "absolute", left: 0, top: 210 }}>
              <EditorialPhotoCard
                photo={PHOTOS.p6}
                frame={frame}
                enterFrame={1436}
                size={452}
              />
            </div>

            <div
              style={{
                position: "absolute",
                right: 4,
                top: 676,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 10,
              }}
            >
              <EditorialWordLine
                frame={frame}
                justify="flex-end"
                words={[
                  {
                    text: "Kau",
                    startFrame: 1458,
                    fontSize: 76,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                  },
                ]}
              />
              <EditorialWordLine
                frame={frame}
                justify="flex-end"
                words={[
                  {
                    text: "MENCURI",
                    startFrame: 1500,
                    fontSize: 94,
                    variant: "bold",
                    color: PALETTE.espressoPlum,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
            </div>
          </div>
        </ShotAnchor>
      )}

      {/* Station 5B — RIGHT Photo (Photo 7) + Left-Lower "HATIKU, MIMPIKU" */}
      {frame >= 1640 && frame <= 1812 && (
        <ShotAnchor station={STATION_BY_ID.shot5b_gal_right}>
          <div style={{ position: "relative", width: 840, height: 1160 }}>
            <div style={{ position: "absolute", right: 0, top: 210 }}>
              <EditorialPhotoCard
                photo={PHOTOS.p7}
                frame={frame}
                enterFrame={1660}
                size={452}
              />
            </div>

            <div
              style={{
                position: "absolute",
                left: 6,
                top: 668,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 14,
              }}
            >
              <EditorialWordLine
                frame={frame}
                justify="flex-start"
                words={[
                  {
                    text: "HATIKU,",
                    startFrame: 1674,
                    fontSize: 88,
                    variant: "bold",
                    color: PALETTE.espressoPlum,
                  },
                ]}
              />
              <EditorialWordLine
                frame={frame}
                justify="flex-start"
                words={[
                  {
                    text: "MIMPIKU",
                    startFrame: 1737,
                    fontSize: 88,
                    variant: "bold",
                    color: PALETTE.mutedBerry,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
            </div>
          </div>
        </ShotAnchor>
      )}

      {/* Station 5C — CENTER Photo (Photo 8, LOCKED position!) + Lower "semua RINDUKU" */}
      {frame >= 1776 && frame <= 1932 && (
        <ShotAnchor station={STATION_BY_ID.shot5c_gal_center}>
          <div style={{ position: "relative", width: 840, height: 1160 }}>
            {/* Locked Center Photo (NEVER shifts vertically when text mounts below!) */}
            <div style={{ position: "absolute", left: 185, top: 170 }}>
              <EditorialPhotoCard
                photo={PHOTOS.p8}
                frame={frame}
                enterFrame={1792}
                size={470}
              />
            </div>

            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 706,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
              }}
            >
              <EditorialWordLine
                frame={frame}
                words={[
                  {
                    text: "semua",
                    startFrame: 1800,
                    fontSize: 74,
                    variant: "italic",
                    color: PALETTE.mutedBerry,
                  },
                ]}
              />
              <EditorialWordLine
                frame={frame}
                words={[
                  {
                    text: "RINDUKU",
                    startFrame: 1849,
                    fontSize: 102,
                    variant: "bold",
                    color: PALETTE.espressoPlum,
                    underline: true,
                    underlineColor: PALETTE.roseHairline,
                  },
                ]}
              />
            </div>
          </div>
        </ShotAnchor>
      )}
    </>
  );
};
