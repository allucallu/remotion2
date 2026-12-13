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

const S4_KICKS = [1110, 1213, 1312];
const S5_KICKS = [1363, 1508, 1606];
const S6_KICKS = [1624, 1737, 1834];
const S7_KICKS = [1891, 1966, 2057, 2130];

/**
 * BABAK 2 (18:50 - 36:47, Frames 1110 .. 2188) — Reff Pantun & Stacked/Side-by-Side Photo Showcases:
 * - Fixed-height top / center-photo / bottom slots guarantee 0.00px vertical shift when lyrics appear!
 * - ZERO in-frame photo swaps: photos appear one-by-one as cascading layered stacks or side-by-side pairs/trios!
 * - Reduced jedag-jedug: gentle cushion pop (1.0 -> 1.055) on beats.
 * - S4: 3-Photo Cascading Layered Stack (foto2 -> foto4 -> foto1)
 * - S5: 2-Photo Side-by-Side Twin Pair (foto3 left -> foto6 right)
 * - S6: 3-Photo Staggered Side-by-Side Fan Row (foto4 left -> foto7 right -> foto2 center hero)
 * - S7: 3-Photo Waving Grand Finale Trio (foto1 left -> foto5 right -> foto8 waving center hero!)
 */
export const Act2Stations: React.FC<ActProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();

  const s4Pop = getKickRecoilScale(frame, S4_KICKS);
  const s5Pop = getKickRecoilScale(frame, S5_KICKS);
  const s6Pop = getKickRecoilScale(frame, S6_KICKS);
  const s7Pop = getKickRecoilScale(frame, S7_KICKS);

  // Smooth spring entrances for cascading / side-by-side cards
  const springPop = (start: number) =>
    spring({
      frame: Math.max(0, frame - start),
      fps,
      config: { mass: 0.78, stiffness: 210, damping: 14 },
    });

  return (
    <>
      {/* S4 (1280, 2660): ACT 2 DROP — Periwinkle Sky + MECHANIC 5 + 3-Photo Cascading Layered Stack (foto2 -> foto4 -> foto1) */}
      {frame >= 1110 && frame <= 1366 && (
        <StationAnchor station={STATION_BY_ID.s4_bulan} cam={cam}>
          {/* Fixed-height Top Slot */}
          <div
            style={{
              height: 255,
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 14,
            }}
          >
            <SyneKineticMarquee
              text="KALAU BULAN BISA NGOMONG"
              frame={frame}
              bg={PALETTE.indigoSlate}
              textColor={PALETTE.buttercream}
              rotateDeg={-2}
            />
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

          {/* Fixed Center Slot: 3-Photo Cascading Stacked Deck appearing one-by-one! */}
          <div
            style={{
              position: "relative",
              width: 720,
              height: 395,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Card 1 (f1110): foto2 left-back of stack */}
            <div
              style={{
                position: "absolute",
                zIndex: 1,
                transform: `translate3d(-155px, 14px, 0px) rotate(-8deg)`,
              }}
            >
              <StickerPhotoCard
                slot={PHOTOS.foto2}
                frame={frame}
                startFrame={1110}
                photoSize={265}
                tiltZ={0}
                outerBorderColor={PALETTE.buttercream}
                showStars={false}
              />
            </div>

            {/* Card 2 (f1213 snare): foto4 cascades on top right-mid */}
            {frame >= 1212 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 2,
                  transform: `translate3d(${interpolate(springPop(1213), [0, 1], [240, 155]).toFixed(1)}px, -10px, 0px) rotate(7deg)`,
                }}
              >
                <StickerPhotoCard
                  slot={PHOTOS.foto4}
                  frame={frame}
                  startFrame={1213}
                  photoSize={265}
                  tiltZ={0}
                  outerBorderColor={PALETTE.mintIce}
                  showStars={false}
                />
              </div>
            )}

            {/* Card 3 (f1312 kick): foto1 lands front-center hero of the stack! */}
            {frame >= 1311 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 3,
                  transform: `translate3d(0px, ${interpolate(springPop(1312), [0, 1], [55, 8]).toFixed(1)}px, 0px) rotate(-2deg)`,
                }}
              >
                <StickerPhotoCard
                  slot={PHOTOS.foto1}
                  frame={frame}
                  startFrame={1312}
                  photoSize={305}
                  tiltZ={0}
                  outerBorderColor={PALETTE.coralRose}
                  starColor={PALETTE.buttercream}
                  extraScale={s4Pop}
                />
              </div>
            )}
          </div>

          {/* Fixed-height Bottom Slot */}
          <div
            style={{
              height: 195,
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
            }}
          >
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

      {/* S5 (2680, 2220): Soft Buttercream — MECHANIC 1 & 3 + 2-Photo Side-by-Side Twin Pair (foto3 left -> foto6 right) */}
      {frame >= 1340 && frame <= 1638 && (
        <StationAnchor station={STATION_BY_ID.s5_berdendang} cam={cam}>
          {/* Fixed-height Top Slot */}
          <div
            style={{
              height: 195,
              marginBottom: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 12,
            }}
          >
            <MaskedSlamWords
              frame={frame}
              gap={16}
              words={[
                { text: "Ingin", startFrame: 1363, fontSize: 60, color: PALETTE.coralDeep, variant: "script" },
                { text: "SEKALI", startFrame: 1388, fontSize: 66, color: PALETTE.indigoSlate, variant: "display" },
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

          {/* Fixed Center Slot: 2-Photo Side-by-Side Twin Pair appearing one-by-one! */}
          <div
            style={{
              position: "relative",
              width: 720,
              height: 375,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Left Twin (f1363): foto3 anchored strictly at left side */}
            <div
              style={{
                position: "absolute",
                transform: `translate3d(-178px, -4px, 0px) rotate(-4deg)`,
              }}
            >
              <StickerPhotoCard
                slot={PHOTOS.foto3}
                frame={frame}
                startFrame={1363}
                photoSize={295}
                tiltZ={0}
                outerBorderColor={PALETTE.periwinkleSky}
                starColor={PALETTE.coralRose}
                extraScale={s5Pop}
              />
            </div>

            {/* Right Twin (f1508): foto6 pops neatly beside foto3 without moving foto3! */}
            {frame >= 1506 && (
              <div
                style={{
                  position: "absolute",
                  transform: `translate3d(${interpolate(springPop(1508), [0, 1], [245, 178]).toFixed(1)}px, 6px, 0px) rotate(4deg)`,
                }}
              >
                <StickerPhotoCard
                  slot={PHOTOS.foto6}
                  frame={frame}
                  startFrame={1508}
                  photoSize={295}
                  tiltZ={0}
                  outerBorderColor={PALETTE.coralRose}
                  starColor={PALETTE.mintIce}
                  extraScale={s5Pop}
                />
              </div>
            )}
          </div>

          {/* Fixed-height Bottom Slot */}
          <div
            style={{
              height: 195,
              marginTop: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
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

      {/* S6 (2680, 3680): PANTUN DROP — Mint -> Sky + MECHANIC 2 & 5 + 3-Photo Side-by-Side Fan Row (foto4 -> foto7 -> foto2) */}
      {frame >= 1612 && frame <= 1906 && (
        <StationAnchor station={STATION_BY_ID.s6_pantun} cam={cam}>
          {/* Fixed-height Top Slot */}
          <div
            style={{
              height: 235,
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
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

          {/* Fixed Center Slot: 3-Photo Staggered Side-by-Side Fan appearing one-by-one! */}
          <div
            style={{
              position: "relative",
              width: 740,
              height: 385,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Left Wing (f1624): foto4 */}
            <div
              style={{
                position: "absolute",
                zIndex: 1,
                transform: `translate3d(-205px, 16px, 0px) rotate(-9deg)`,
              }}
            >
              <StickerPhotoCard
                slot={PHOTOS.foto4}
                frame={frame}
                startFrame={1624}
                photoSize={245}
                tiltZ={0}
                outerBorderColor={PALETTE.buttercream}
                showStars={false}
              />
            </div>

            {/* Right Wing (f1737 kick): foto7 pops cleanly on the right */}
            {frame >= 1736 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 2,
                  transform: `translate3d(${interpolate(springPop(1737), [0, 1], [275, 205]).toFixed(1)}px, 14px, 0px) rotate(9deg)`,
                }}
              >
                <StickerPhotoCard
                  slot={PHOTOS.foto7}
                  frame={frame}
                  startFrame={1737}
                  photoSize={245}
                  tiltZ={0}
                  outerBorderColor={PALETTE.coralRose}
                  showStars={false}
                />
              </div>
            )}

            {/* Center Front Hero (f1834): foto2 lands in front on "MANDI!" */}
            {frame >= 1832 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 3,
                  transform: `translate3d(0px, ${interpolate(springPop(1834), [0, 1], [48, -6]).toFixed(1)}px, 0px) rotate(-1.5deg)`,
                }}
              >
                <StickerPhotoCard
                  slot={PHOTOS.foto2}
                  frame={frame}
                  startFrame={1834}
                  photoSize={305}
                  tiltZ={0}
                  outerBorderColor={PALETTE.periwinkleSky}
                  starColor={PALETTE.buttercream}
                  extraScale={s6Pop}
                />
              </div>
            )}
          </div>

          {/* Fixed-height Bottom Slot */}
          <div
            style={{
              height: 195,
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
            }}
          >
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

      {/* S7 (1240, 4420): PANTUN GRAND FINALE — MECHANIC 4 + 3-Photo Waving Trio (foto1 -> foto5 -> foto8 hero!) */}
      {frame >= 1878 && (
        <StationAnchor station={STATION_BY_ID.s7_finale} cam={cam}>
          {/* Fixed-height Top Slot */}
          <div
            style={{
              height: 180,
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 14,
            }}
          >
            <SyneKineticMarquee
              text="KITA KAN BERJUMPA LAGI"
              frame={frame}
              bg={PALETTE.periwinkleSky}
              textColor={PALETTE.indigoSlate}
              rotateDeg={1.8}
              reverse
            />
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

          {/* Fixed Center Slot: 3-Photo Waving Trio appearing one-by-one (foto1 left -> foto5 right -> foto8 waving center hero!) */}
          <div
            style={{
              position: "relative",
              width: 750,
              height: 400,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Left Card (f1891): foto1 */}
            <div
              style={{
                position: "absolute",
                zIndex: 1,
                transform: `translate3d(-205px, 18px, 0px) rotate(-10deg)`,
              }}
            >
              <StickerPhotoCard
                slot={PHOTOS.foto1}
                frame={frame}
                startFrame={1891}
                photoSize={245}
                tiltZ={0}
                outerBorderColor={PALETTE.mintIce}
                showStars={false}
              />
            </div>

            {/* Right Card (f1966 kick): foto5 */}
            {frame >= 1965 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 2,
                  transform: `translate3d(${interpolate(springPop(1966), [0, 1], [275, 205]).toFixed(1)}px, 16px, 0px) rotate(10deg)`,
                }}
              >
                <StickerPhotoCard
                  slot={PHOTOS.foto5}
                  frame={frame}
                  startFrame={1966}
                  photoSize={245}
                  tiltZ={0}
                  outerBorderColor={PALETTE.buttercream}
                  showStars={false}
                />
              </div>
            )}

            {/* Center Waving Hero (f2057 "BERJUMPA"): foto8 waving hello/goodbye! */}
            {frame >= 2055 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 3,
                  transform: `translate3d(0px, ${interpolate(springPop(2057), [0, 1], [54, -4]).toFixed(1)}px, 0px) rotate(-1deg)`,
                }}
              >
                <StickerPhotoCard
                  slot={PHOTOS.foto8}
                  frame={frame}
                  startFrame={2057}
                  photoSize={325}
                  tiltZ={0}
                  outerBorderColor={PALETTE.periwinkleSky}
                  starColor={PALETTE.coralRose}
                  extraScale={s7Pop}
                />
              </div>
            )}
          </div>

          {/* Fixed-height Bottom Slot */}
          <div
            style={{
              height: 195,
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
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
                { text: "kita", startFrame: 2032, endFrame: 2042, fontSize: 56, variant: "script" },
                { text: "KAN", startFrame: 2042, endFrame: 2057, fontSize: 46, variant: "mono" },
                { text: "BERJUMPA", startFrame: 2057, endFrame: 2100, fontSize: 64, variant: "display", color: PALETTE.skyCobalt },
              ]}
            />
            <ActiveWordPopLine
              frame={frame}
              activeColor={PALETTE.coralDeep}
              activeGlow={PALETTE.periwinkleSky}
              words={[
                { text: "LAGI!", startFrame: 2100, endFrame: 2200, fontSize: 78, variant: "punch", color: PALETTE.indigoSlate },
              ]}
            />
          </div>
        </StationAnchor>
      )}
    </>
  );
};
