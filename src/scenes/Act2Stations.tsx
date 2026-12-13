import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { PALETTE, PHOTOS, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getKickRecoilScale } from "../rig/beatHelpers";
import {
  ActiveWordPopLine,
  BeatSnapGridWords,
  FlipIn3DWords,
  MaskedSlamWords,
  RibbonWordCascade,
  SyneKineticMarquee,
} from "../components/WordKineticMechanics";
import { StationAnchor, StickerPhotoCard } from "../components/NeoPopCards";

interface ActProps {
  frame: number;
  cam: SampledCamera;
}

const S4_CUTS = [1110, 1213, 1312];
const S5_CUTS = [1363, 1475, 1508, 1574, 1606];
const S6_CUTS = [1624, 1737, 1836, 1868];
const S7_KICKS = [1891, 1966, 2057, 2130];

/**
 * BABAK 2 (18:50 - 36:47, Frames 1110 .. 2188) — Reff Pantun Drop & Velocity 1:1 Showcase:
 * - S4 (f1110..f1353): Periwinkle Sky + Mechanic 5 (Ribbon-Split Cascade + Syne Marquee) + Velocity foto2->foto4->foto1 (1.0->1.16 recoil!)
 * - S5 (f1353..f1624): Soft Buttercream + Mechanic 1 & 3 + Velocity foto5->foto3 (1.0->1.16 recoil!)
 * - S6 (f1624..f1891): PANTUN DROP Mint->Sky + Mechanic 2 & 5 + Velocity foto4->foto2->foto1 (1.0->1.16 recoil!)
 * - S7 (f1891..f2188): PANTUN FINALE Buttercream->Cloud + Mechanic 4 (Active-Word Pop) + 3-Card Trio Showcase (foto3, foto1, foto5)!
 */
export const Act2Stations: React.FC<ActProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();

  // S4 Velocity Photo Cuts (f1110 -> foto2, f1213 snare -> foto4, f1312 kick -> foto1)
  const s4Photo =
    frame < 1213 ? PHOTOS.foto2 : frame < 1312 ? PHOTOS.foto4 : PHOTOS.foto1;
  const s4Recoil = getKickRecoilScale(frame, S4_CUTS);

  // S5 Velocity Photo Cuts (f1363 -> foto5, f1508 -> foto3)
  const s5Photo = frame < 1508 ? PHOTOS.foto5 : PHOTOS.foto3;
  const s5Recoil = getKickRecoilScale(frame, S5_CUTS);

  // S6 Pantun Velocity Cuts (f1624 -> foto4, f1737 kick -> foto2, f1836 kick -> foto1)
  const s6Photo =
    frame < 1737 ? PHOTOS.foto4 : frame < 1836 ? PHOTOS.foto2 : PHOTOS.foto1;
  const s6Recoil = getKickRecoilScale(frame, S6_CUTS);

  // S7 Finale 3-Card Trio spring fan-out + finale kick recoil
  const trioFan = spring({
    frame: Math.max(0, frame - 1900),
    fps,
    config: { mass: 0.78, stiffness: 210, damping: 14 },
  });
  const s7Recoil = getKickRecoilScale(frame, S7_KICKS);

  return (
    <>
      {/* S4 (1280, 2660): ACT 2 DROP — Periwinkle Sky + MECHANIC 5: Ribbon-Split Cascade + Velocity 1:1 */}
      {frame >= 1110 && frame <= 1366 && (
        <StationAnchor station={STATION_BY_ID.s4_bulan} cam={cam}>
          <div style={{ marginBottom: 14 }}>
            <SyneKineticMarquee
              text="KALAU BULAN BISA NGOMONG"
              frame={frame}
              bg={PALETTE.indigoSlate}
              textColor={PALETTE.buttercream}
              rotateDeg={-2}
            />
          </div>

          <div style={{ marginBottom: 26 }}>
            <RibbonWordCascade
              frame={frame}
              rows={[
                {
                  bg: PALETTE.buttercream,
                  textColor: PALETTE.indigoSlate,
                  rotateDeg: -2.2,
                  fromSide: "left",
                  words: [
                    { text: "KALAU", startFrame: 1110, fontSize: 50, variant: "display" },
                    { text: "BULAN", startFrame: 1128, fontSize: 50, variant: "punch", color: PALETTE.skyCobalt },
                  ],
                },
                {
                  bg: PALETTE.indigoSlate,
                  textColor: PALETTE.cloudMilk,
                  rotateDeg: 2.0,
                  fromSide: "right",
                  words: [
                    { text: "bisa", startFrame: 1164, fontSize: 48, variant: "script", color: PALETTE.coralRose },
                    { text: "NGOMONG", startFrame: 1196, fontSize: 46, variant: "punch" },
                  ],
                },
              ]}
            />
          </div>

          {/* Velocity 1:1 Photo Showcase with 1.0 -> 1.16 Kick Recoil + MotionTile 3x3 */}
          <StickerPhotoCard
            slot={s4Photo}
            frame={frame}
            startFrame={1110}
            photoSize={360}
            tiltZ={frame < 1213 ? -2.5 : frame < 1312 ? 2.5 : -1.5}
            outerBorderColor={PALETTE.coralRose}
            starColor={PALETTE.buttercream}
            extraScale={s4Recoil}
          />

          <div style={{ marginTop: 26 }}>
            <RibbonWordCascade
              frame={frame}
              rows={[
                {
                  bg: PALETTE.mintIce,
                  textColor: PALETTE.indigoSlate,
                  rotateDeg: -2,
                  fromSide: "left",
                  words: [
                    { text: "dia", startFrame: 1249, fontSize: 48, variant: "script", color: PALETTE.mintDeep },
                    { text: "PASTI", startFrame: 1257, fontSize: 50, variant: "display" },
                    { text: "KAN", startFrame: 1278, fontSize: 40, variant: "mono" },
                  ],
                },
                {
                  bg: PALETTE.coralRose,
                  textColor: PALETTE.indigoSlate,
                  rotateDeg: 2,
                  fromSide: "right",
                  words: [
                    { text: "BICARA!", startFrame: 1298, fontSize: 56, variant: "punch" },
                  ],
                },
              ]}
            />
          </div>
        </StationAnchor>
      )}

      {/* S5 (2680, 2220): Soft Buttercream — MECHANIC 1 (Slam-Up) + MECHANIC 3 (3D Flip-In) + Velocity foto5->foto3 */}
      {frame >= 1340 && frame <= 1638 && (
        <StationAnchor station={STATION_BY_ID.s5_berdendang} cam={cam}>
          <div
            style={{
              marginBottom: 52,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <MaskedSlamWords
              frame={frame}
              gap={16}
              words={[
                { text: "Ingin", startFrame: 1363, fontSize: 62, color: PALETTE.coralDeep, variant: "script" },
                { text: "SEKALI", startFrame: 1388, fontSize: 68, color: PALETTE.indigoSlate, variant: "display" },
              ]}
            />
            <MaskedSlamWords
              frame={frame}
              words={[
                {
                  text: "BERDENDANG",
                  startFrame: 1426,
                  fontSize: 46,
                  variant: "punch",
                  badgeBg: PALETTE.mintIce,
                  badgeTextColor: PALETTE.indigoSlate,
                },
              ]}
            />
          </div>

          <StickerPhotoCard
            slot={s5Photo}
            frame={frame}
            startFrame={1358}
            photoSize={350}
            tiltZ={frame < 1508 ? 2.5 : -2.5}
            outerBorderColor={PALETTE.periwinkleSky}
            starColor={PALETTE.coralRose}
            extraScale={s5Recoil}
          />

          <div
            style={{
              marginTop: 52,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <FlipIn3DWords
              frame={frame}
              gap={16}
              words={[
                { text: "MENGHIBUR", startFrame: 1508, fontSize: 56, color: PALETTE.indigoSlate, variant: "display" },
                { text: "dengan", startFrame: 1529, fontSize: 56, color: PALETTE.skyCobalt, variant: "script" },
              ]}
            />
            <FlipIn3DWords
              frame={frame}
              words={[
                {
                  text: "SUARA!",
                  startFrame: 1558,
                  fontSize: 64,
                  variant: "punch",
                  badgeBg: PALETTE.indigoSlate,
                  badgeTextColor: PALETTE.coralRose,
                },
              ]}
            />
          </div>
        </StationAnchor>
      )}

      {/* S6 (2680, 3680): PANTUN DROP — Mint -> Sky + MECHANIC 2 (Stagger Grid) & 5 (Ribbon Cascade) + Velocity foto4->foto2->foto1 */}
      {frame >= 1612 && frame <= 1906 && (
        <StationAnchor station={STATION_BY_ID.s6_pantun} cam={cam}>
          <div style={{ marginBottom: 24 }}>
            <BeatSnapGridWords
              frame={frame}
              width={690}
              words={[
                { text: "Adakah", startFrame: 1624, fontSize: 54, color: PALETTE.mintDeep, variant: "script", tiltDeg: -5 },
                {
                  text: "SUMUR",
                  startFrame: 1648,
                  fontSize: 62,
                  variant: "display",
                  badgeBg: PALETTE.buttercream,
                  badgeTextColor: PALETTE.indigoSlate,
                  tiltDeg: 5,
                },
                {
                  text: "di LADANG",
                  startFrame: 1697,
                  fontSize: 52,
                  variant: "punch",
                  badgeBg: PALETTE.coralRose,
                  badgeTextColor: PALETTE.indigoSlate,
                  tiltDeg: -3,
                },
              ]}
            />
          </div>

          <StickerPhotoCard
            slot={s6Photo}
            frame={frame}
            startFrame={1624}
            photoSize={360}
            tiltZ={frame < 1737 ? -2.5 : frame < 1836 ? 2.5 : -2}
            outerBorderColor={PALETTE.buttercream}
            starColor={PALETTE.coralRose}
            extraScale={s6Recoil}
          />

          <div style={{ marginTop: 24 }}>
            <RibbonWordCascade
              frame={frame}
              rows={[
                {
                  bg: PALETTE.indigoSlate,
                  textColor: PALETTE.cloudMilk,
                  rotateDeg: -2.2,
                  fromSide: "left",
                  words: [
                    { text: "BOLEHLAH", startFrame: 1775, fontSize: 48, variant: "display" },
                    { text: "MENUMPANG", startFrame: 1794, fontSize: 48, variant: "display", color: PALETTE.coralRose },
                  ],
                },
                {
                  bg: PALETTE.buttercream,
                  textColor: PALETTE.indigoSlate,
                  rotateDeg: 2.2,
                  fromSide: "right",
                  words: [
                    { text: "MANDI!", startFrame: 1834, fontSize: 58, variant: "punch" },
                  ],
                },
              ]}
            />
          </div>
        </StationAnchor>
      )}

      {/* S7 (1240, 4420): PANTUN GRAND FINALE — MECHANIC 4 (Active-Word Pop & Recede) + 3-Card Trio Showcase! */}
      {frame >= 1878 && (
        <StationAnchor station={STATION_BY_ID.s7_finale} cam={cam}>
          <div style={{ marginBottom: 14 }}>
            <SyneKineticMarquee
              text="KITA KAN BERJUMPA LAGI"
              frame={frame}
              bg={PALETTE.periwinkleSky}
              textColor={PALETTE.indigoSlate}
              rotateDeg={1.8}
              reverse
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <ActiveWordPopLine
              frame={frame}
              activeColor={PALETTE.skyCobalt}
              activeGlow={PALETTE.coralRose}
              gap={14}
              words={[
                { text: "Kalaulah", startFrame: 1891, endFrame: 1920, fontSize: 48, variant: "script" },
                { text: "UMURKU", startFrame: 1920, endFrame: 1968, fontSize: 52, variant: "display" },
                { text: "PANJANG", startFrame: 1968, endFrame: 2032, fontSize: 46, variant: "punch", color: PALETTE.coralDeep },
              ]}
            />
          </div>

          {/* 3-Card Neo-Pop Double-Border Trio Showcase (Left: foto3, Center Hero: foto1, Right: foto5) */}
          <div
            style={{
              position: "relative",
              width: 750,
              height: 415,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                transform: `translate3d(${interpolate(trioFan, [0, 1], [0, -210]).toFixed(1)}px, 22px, 0px) rotate(${interpolate(trioFan, [0, 1], [0, -10]).toFixed(1)}deg)`,
              }}
            >
              <StickerPhotoCard
                slot={PHOTOS.foto3}
                frame={frame}
                startFrame={1898}
                photoSize={245}
                tiltZ={-2}
                outerBorderColor={PALETTE.mintIce}
                showStars={false}
              />
            </div>

            <div
              style={{
                position: "absolute",
                transform: `translate3d(${interpolate(trioFan, [0, 1], [0, 210]).toFixed(1)}px, 22px, 0px) rotate(${interpolate(trioFan, [0, 1], [0, 10]).toFixed(1)}deg)`,
              }}
            >
              <StickerPhotoCard
                slot={PHOTOS.foto5}
                frame={frame}
                startFrame={1904}
                photoSize={245}
                tiltZ={2}
                outerBorderColor={PALETTE.buttercream}
                showStars={false}
              />
            </div>

            <div style={{ position: "relative", zIndex: 3 }}>
              <StickerPhotoCard
                slot={PHOTOS.foto1}
                frame={frame}
                startFrame={1891}
                photoSize={335}
                tiltZ={-1}
                outerBorderColor={PALETTE.periwinkleSky}
                starColor={PALETTE.coralRose}
                extraScale={s7Recoil}
              />
            </div>
          </div>

          <div
            style={{
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ActiveWordPopLine
              frame={frame}
              activeColor={PALETTE.mintDeep}
              activeGlow={PALETTE.buttercream}
              gap={18}
              words={[
                { text: "kita", startFrame: 2032, endFrame: 2042, fontSize: 58, variant: "script" },
                { text: "KAN", startFrame: 2042, endFrame: 2057, fontSize: 48, variant: "mono" },
                { text: "BERJUMPA", startFrame: 2057, endFrame: 2100, fontSize: 66, variant: "display", color: PALETTE.skyCobalt },
              ]}
            />
            <ActiveWordPopLine
              frame={frame}
              activeColor={PALETTE.coralDeep}
              activeGlow={PALETTE.periwinkleSky}
              words={[
                { text: "LAGI!", startFrame: 2100, endFrame: 2200, fontSize: 88, variant: "punch", color: PALETTE.indigoSlate },
              ]}
            />
          </div>
        </StationAnchor>
      )}
    </>
  );
};
