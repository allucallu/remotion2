import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { PALETTE, PHOTOS, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getScrapbookRecoilScale } from "../rig/beatHelpers";
import {
  ScrapbookClippedWord,
  ScrapbookWordLine,
  StationAnchorZine,
  TornScrapbookPhoto,
} from "../components/ScrapbookPrimitives";

interface ActProps {
  frame: number;
  cam: SampledCamera;
}

const Z4_HITS = [1110, 1213, 1312];
const Z5_HITS = [1363, 1508, 1606];
const Z6_HITS = [1624, 1737, 1834];
const Z7_HITS = [1891, 1966, 2057, 2130];

/**
 * BABAK 2 (18:50 - 36:47, Frames 1110 .. 2188) — Klimaks Reff Pantun:
 * - Signature Track Matte / Clipped-Photo Display Typography ("NGOMONG", "SUARA!", "LAGI!")
 * - Stacked & Side-by-Side Torn-Paper 1:1 Photo Spreads with Pastel Washi Tape,
 *   beat-punch recoil (1.0 -> 1.14), and MotionTile 3x3 mirrored!
 * - Strict fixed-height slots guarantee 0px vertical photo jump!
 */
export const ScrapbookAct2: React.FC<ActProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();

  const z4Recoil = getScrapbookRecoilScale(frame, Z4_HITS);
  const z5Recoil = getScrapbookRecoilScale(frame, Z5_HITS);
  const z6Recoil = getScrapbookRecoilScale(frame, Z6_HITS);
  const z7Recoil = getScrapbookRecoilScale(frame, Z7_HITS);

  const springPop = (start: number) =>
    spring({
      frame: Math.max(0, frame - start),
      fps,
      config: { mass: 0.72, stiffness: 225, damping: 14 },
    });

  return (
    <>
      {/* Z4 (4160, 4480): ACT 2 TRACK MATTE CLIMAX — Clipped-Photo "NGOMONG" + Cascading Torn foto2/foto4/foto1 */}
      {frame >= 1098 && frame <= 1372 && (
        <StationAnchorZine station={STATION_BY_ID.z4_ngomong} cam={cam}>
          {/* Fixed Top Slot with Track Matte Clipped-Photo Headline */}
          <div
            style={{
              height: 225,
              marginBottom: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "Kalau", startFrame: 1110, fontSize: 54, role: "journal", color: PALETTE.coralMarker },
                { text: "BULAN", startFrame: 1128, fontSize: 60, role: "headline", stabiloBg: PALETTE.warmButter },
                { text: "bisa", startFrame: 1164, fontSize: 52, role: "journal", color: PALETTE.espressoCocoa },
              ]}
            />
            <ScrapbookClippedWord
              text="NGOMONG"
              photo={PHOTOS.foto2}
              frame={frame}
              startFrame={1196}
              fontSize={108}
            />
          </div>

          {/* Fixed Center Slot: 3 Torn-Paper 1:1 Cascading Spread (foto2 -> foto4 -> foto1) */}
          <div
            style={{
              position: "relative",
              width: 720,
              height: 390,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                zIndex: 1,
                transform: "translate3d(-155px, 12px, 0px)",
              }}
            >
              <TornScrapbookPhoto
                slot={PHOTOS.foto2}
                frame={frame}
                startFrame={1110}
                photoSize={250}
                tiltZ={-7}
                tapeTopColor={PALETTE.pastelSage}
                showBottomTape={false}
              />
            </div>

            {frame >= 1212 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 2,
                  transform: `translate3d(${interpolate(springPop(1213), [0, 1], [235, 155]).toFixed(1)}px, -10px, 0px)`,
                }}
              >
                <TornScrapbookPhoto
                  slot={PHOTOS.foto4}
                  frame={frame}
                  startFrame={1213}
                  photoSize={250}
                  tiltZ={7}
                  tapeTopColor={PALETTE.dustyLavender}
                  showBottomTape={false}
                />
              </div>
            )}

            {frame >= 1310 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 3,
                  transform: `translate3d(0px, ${interpolate(springPop(1312), [0, 1], [50, 4]).toFixed(1)}px, 0px)`,
                }}
              >
                <TornScrapbookPhoto
                  slot={PHOTOS.foto1}
                  frame={frame}
                  startFrame={1312}
                  photoSize={295}
                  tiltZ={-2}
                  tapeTopColor={PALETTE.coralMarker}
                  tapeBottomColor={PALETTE.warmButter}
                  extraScale={z4Recoil}
                />
              </div>
            )}
          </div>

          {/* Fixed Bottom Slot */}
          <div
            style={{
              height: 175,
              marginTop: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={14}
              words={[
                { text: "dia", startFrame: 1249, fontSize: 52, role: "journal", color: PALETTE.espressoCocoa },
                { text: "PASTI", startFrame: 1257, fontSize: 54, role: "headline" },
                { text: "KAN", startFrame: 1278, fontSize: 36, role: "mono", color: PALETTE.mutedCocoa },
              ]}
            />
            <ScrapbookWordLine
              frame={frame}
              words={[
                {
                  text: "BICARA!",
                  startFrame: 1298,
                  fontSize: 70,
                  role: "headline",
                  mode: "stamp",
                  stabiloBg: PALETTE.warmButter,
                  markerAccent: "circle",
                },
              ]}
            />
          </div>
        </StationAnchorZine>
      )}

      {/* Z5 (2460, 5520): Side-by-Side Torn Pair (foto3 + foto6) + TRACK MATTE "SUARA!" */}
      {frame >= 1338 && frame <= 1642 && (
        <StationAnchorZine station={STATION_BY_ID.z5_suara} cam={cam}>
          {/* Fixed Top Slot */}
          <div
            style={{
              height: 185,
              marginBottom: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "Ingin", startFrame: 1363, fontSize: 58, role: "journal", color: PALETTE.coralMarker },
                {
                  text: "SEKALI",
                  startFrame: 1388,
                  fontSize: 64,
                  role: "headline",
                  stabiloBg: PALETTE.dustyLavender,
                },
              ]}
            />
            <ScrapbookWordLine
              frame={frame}
              words={[
                {
                  text: "BERDENDANG",
                  startFrame: 1426,
                  fontSize: 60,
                  role: "headline",
                  mode: "stamp",
                  markerAccent: "underline",
                },
              ]}
            />
          </div>

          {/* Fixed Center Slot: 2 Torn-Paper 1:1 Cutouts Side-by-Side (foto3 left -> foto6 right) */}
          <div
            style={{
              position: "relative",
              width: 720,
              height: 360,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                transform: "translate3d(-174px, -4px, 0px)",
              }}
            >
              <TornScrapbookPhoto
                slot={PHOTOS.foto3}
                frame={frame}
                startFrame={1363}
                photoSize={280}
                tiltZ={-4}
                tapeTopColor={PALETTE.pastelSage}
                tapeBottomColor={PALETTE.warmButter}
                extraScale={z5Recoil}
              />
            </div>

            {frame >= 1506 && (
              <div
                style={{
                  position: "absolute",
                  transform: `translate3d(${interpolate(springPop(1508), [0, 1], [240, 174]).toFixed(1)}px, 6px, 0px)`,
                }}
              >
                <TornScrapbookPhoto
                  slot={PHOTOS.foto6}
                  frame={frame}
                  startFrame={1508}
                  photoSize={280}
                  tiltZ={4}
                  tapeTopColor={PALETTE.coralMarker}
                  tapeBottomColor={PALETTE.dustyLavender}
                  extraScale={z5Recoil}
                />
              </div>
            )}
          </div>

          {/* Fixed Bottom Slot with Track Matte Clipped-Photo "SUARA!" */}
          <div
            style={{
              height: 215,
              marginTop: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "MENGHIBUR", startFrame: 1508, fontSize: 54, role: "headline" },
                { text: "dengan", startFrame: 1529, fontSize: 56, role: "journal", color: PALETTE.coralMarker },
              ]}
            />
            <ScrapbookClippedWord
              text="SUARA!"
              photo={PHOTOS.foto1}
              frame={frame}
              startFrame={1558}
              fontSize={122}
            />
          </div>
        </StationAnchorZine>
      )}

      {/* Z6 (4120, 6520): PANTUN SPREAD — Torn Fan (foto4, foto7, foto2) + Coral Marker Accents */}
      {frame >= 1610 && frame <= 1908 && (
        <StationAnchorZine station={STATION_BY_ID.z6_pantun} cam={cam}>
          {/* Fixed Top Slot */}
          <div
            style={{
              height: 195,
              marginBottom: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "Adakah", startFrame: 1624, fontSize: 56, role: "journal", color: PALETTE.coralMarker },
                {
                  text: "SUMUR",
                  startFrame: 1648,
                  fontSize: 66,
                  role: "headline",
                  stabiloBg: PALETTE.warmButter,
                },
              ]}
            />
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "di", startFrame: 1697, fontSize: 52, role: "journal" },
                {
                  text: "LADANG",
                  startFrame: 1716,
                  fontSize: 68,
                  role: "headline",
                  mode: "stamp",
                  markerAccent: "circle",
                },
              ]}
            />
          </div>

          {/* Fixed Center Slot: 3 Torn-Paper 1:1 Cutouts Staggered Fan (foto4 -> foto7 -> foto2 hero) */}
          <div
            style={{
              position: "relative",
              width: 740,
              height: 375,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                zIndex: 1,
                transform: "translate3d(-200px, 16px, 0px)",
              }}
            >
              <TornScrapbookPhoto
                slot={PHOTOS.foto4}
                frame={frame}
                startFrame={1624}
                photoSize={235}
                tiltZ={-9}
                tapeTopColor={PALETTE.warmButter}
                showBottomTape={false}
              />
            </div>

            {frame >= 1735 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 2,
                  transform: `translate3d(${interpolate(springPop(1737), [0, 1], [265, 200]).toFixed(1)}px, 14px, 0px)`,
                }}
              >
                <TornScrapbookPhoto
                  slot={PHOTOS.foto7}
                  frame={frame}
                  startFrame={1737}
                  photoSize={235}
                  tiltZ={9}
                  tapeTopColor={PALETTE.dustyLavender}
                  showBottomTape={false}
                />
              </div>
            )}

            {frame >= 1832 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 3,
                  transform: `translate3d(0px, ${interpolate(springPop(1834), [0, 1], [48, -6]).toFixed(1)}px, 0px)`,
                }}
              >
                <TornScrapbookPhoto
                  slot={PHOTOS.foto2}
                  frame={frame}
                  startFrame={1834}
                  photoSize={295}
                  tiltZ={-2}
                  tapeTopColor={PALETTE.pastelSage}
                  tapeBottomColor={PALETTE.coralMarker}
                  extraScale={z6Recoil}
                />
              </div>
            )}
          </div>

          {/* Fixed Bottom Slot */}
          <div
            style={{
              height: 185,
              marginTop: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={14}
              words={[
                { text: "BOLEHLAH", startFrame: 1775, fontSize: 48, role: "headline" },
                { text: "MENUMPANG", startFrame: 1794, fontSize: 48, role: "headline", color: PALETTE.coralMarker },
              ]}
            />
            <ScrapbookWordLine
              frame={frame}
              words={[
                {
                  text: "MANDI!",
                  startFrame: 1834,
                  fontSize: 70,
                  role: "headline",
                  mode: "stamp",
                  stabiloBg: PALETTE.pastelSage,
                  markerAccent: "underline",
                },
              ]}
            />
          </div>
        </StationAnchorZine>
      )}

      {/* Z7 (2480, 7420): GRAND SCRAPBOOK FINALE — 3 Torn-Paper Collage (foto1, foto5, foto8 waving!) + TRACK MATTE "LAGI!" */}
      {frame >= 1876 && (
        <StationAnchorZine station={STATION_BY_ID.z7_finale} cam={cam}>
          {/* Fixed Top Slot */}
          <div
            style={{
              height: 145,
              marginBottom: 20,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={14}
              words={[
                { text: "Kalaulah", startFrame: 1891, fontSize: 50, role: "journal", color: PALETTE.coralMarker },
                {
                  text: "UMURKU",
                  startFrame: 1920,
                  fontSize: 52,
                  role: "headline",
                  stabiloBg: PALETTE.dustyLavender,
                },
                { text: "PANJANG", startFrame: 1968, fontSize: 52, role: "headline" },
              ]}
            />
          </div>

          {/* Fixed Center Slot: 3 Torn-Paper 1:1 Waving Finale Collage (foto1 -> foto5 -> foto8 hero!) */}
          <div
            style={{
              position: "relative",
              width: 750,
              height: 390,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                zIndex: 1,
                transform: "translate3d(-200px, 16px, 0px)",
              }}
            >
              <TornScrapbookPhoto
                slot={PHOTOS.foto1}
                frame={frame}
                startFrame={1891}
                photoSize={235}
                tiltZ={-10}
                tapeTopColor={PALETTE.pastelSage}
                showBottomTape={false}
              />
            </div>

            {frame >= 1964 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 2,
                  transform: `translate3d(${interpolate(springPop(1966), [0, 1], [270, 200]).toFixed(1)}px, 14px, 0px)`,
                }}
              >
                <TornScrapbookPhoto
                  slot={PHOTOS.foto5}
                  frame={frame}
                  startFrame={1966}
                  photoSize={235}
                  tiltZ={10}
                  tapeTopColor={PALETTE.warmButter}
                  showBottomTape={false}
                />
              </div>
            )}

            {frame >= 2055 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 3,
                  transform: `translate3d(0px, ${interpolate(springPop(2057), [0, 1], [50, -4]).toFixed(1)}px, 0px)`,
                }}
              >
                <TornScrapbookPhoto
                  slot={PHOTOS.foto8}
                  frame={frame}
                  startFrame={2057}
                  photoSize={305}
                  tiltZ={-1.5}
                  tapeTopColor={PALETTE.coralMarker}
                  tapeBottomColor={PALETTE.dustyLavender}
                  extraScale={z7Recoil}
                />
              </div>
            )}
          </div>

          {/* Fixed Bottom Slot with Track Matte Clipped-Photo "LAGI!" */}
          <div
            style={{
              height: 220,
              marginTop: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "kita", startFrame: 2032, fontSize: 52, role: "journal", color: PALETTE.coralMarker },
                { text: "KAN", startFrame: 2042, fontSize: 36, role: "mono", color: PALETTE.mutedCocoa },
                {
                  text: "BERJUMPA",
                  startFrame: 2057,
                  fontSize: 58,
                  role: "headline",
                  stabiloBg: PALETTE.warmButter,
                },
              ]}
            />
            <ScrapbookClippedWord
              text="LAGI!"
              photo={PHOTOS.foto8}
              frame={frame}
              startFrame={2100}
              fontSize={128}
            />
          </div>
        </StationAnchorZine>
      )}
    </>
  );
};
