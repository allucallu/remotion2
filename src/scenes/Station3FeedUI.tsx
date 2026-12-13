import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { PALETTE, PHOTOS, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import { getFeedRecoilScale } from "../rig/beatHelpers";
import {
  LiveCommentCard3D,
  SocialPostCard3D,
  StationAnchor3D,
} from "../components/SocialUIPrimitives";

interface StationProps {
  frame: number;
  cam: SampledCamera;
}

const F1_HITS = [1110, 1213, 1312];
const F2_HITS = [1363, 1508, 1606];
const F3_HITS = [1624, 1737, 1834];
const F4_HITS = [1891, 1966, 2057, 2130];

/**
 * STASIUN 3 (18:50 - 36:47, Frames 1110 .. 2188) — 3D Social Feed & Live Comment Cascade:
 * - Fixed top / center-post / bottom slots keep all photo posts rock-solid (0px layout jump!)
 * - Stacked & side-by-side 3D Social Post Cards appearing one-by-one with Like-Heart bursts,
 *   beat-punch recoil (1.0 -> 1.13), and 3x3 Mirrored MotionTile!
 * - Live Comment Notification Pills popping word-by-word with active-word highlight!
 */
export const Station3FeedUI: React.FC<StationProps> = ({ frame, cam }) => {
  const { fps } = useVideoConfig();

  const f1Recoil = getFeedRecoilScale(frame, F1_HITS);
  const f2Recoil = getFeedRecoilScale(frame, F2_HITS);
  const f3Recoil = getFeedRecoilScale(frame, F3_HITS);
  const f4Recoil = getFeedRecoilScale(frame, F4_HITS);

  const springPop = (start: number) =>
    spring({
      frame: Math.max(0, frame - start),
      fps,
      config: { mass: 0.74, stiffness: 220, damping: 14 },
    });

  return (
    <>
      {/* FEED 1 (2980, 1640): "Kalau bulan bisa ngomong / dia pasti kan bicara" + 3-Post Cascading Stack (foto2 -> foto4 -> foto1) */}
      {frame >= 1110 && frame <= 1366 && (
        <StationAnchor3D station={STATION_BY_ID.ui_feed_1} cam={cam}>
          {/* Fixed Top Live Comment Cascade */}
          <div
            style={{
              height: 175,
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 12,
            }}
          >
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto2}
              frame={frame}
              startFrame={1110}
              tint="white"
              words={[
                { text: "Kalau", startFrame: 1110, endFrame: 1128, role: "serif", accentColor: PALETTE.roseDeep, fontSize: 42 },
                { text: "bulan", startFrame: 1128, endFrame: 1164, role: "display", accentColor: PALETTE.periwinkleDeep, fontSize: 44 },
              ]}
            />
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto4}
              frame={frame}
              startFrame={1162}
              tint="periwinkle"
              words={[
                { text: "bisa", startFrame: 1164, endFrame: 1196, role: "ui", fontSize: 40 },
                { text: "ngomong", startFrame: 1196, endFrame: 1249, role: "display", accentColor: PALETTE.periwinkleDeep, fontSize: 44 },
              ]}
            />
          </div>

          {/* Fixed Center 3D Cascading Social Posts (foto2 -> foto4 -> foto1 hero!) */}
          <div
            style={{
              position: "relative",
              width: 720,
              height: 430,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Post 1 (f1110): foto2 left-back */}
            <div
              style={{
                position: "absolute",
                zIndex: 1,
                transform: "translate3d(-155px, 14px, 0px) rotate(-7deg)",
              }}
            >
              <SocialPostCard3D
                slot={PHOTOS.foto2}
                frame={frame}
                startFrame={1110}
                photoSize={245}
                showChrome={false}
              />
            </div>

            {/* Post 2 (f1213 snare): foto4 right-mid */}
            {frame >= 1212 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 2,
                  transform: `translate3d(${interpolate(springPop(1213), [0, 1], [235, 155]).toFixed(1)}px, -10px, 0px) rotate(7deg)`,
                }}
              >
                <SocialPostCard3D
                  slot={PHOTOS.foto4}
                  frame={frame}
                  startFrame={1213}
                  photoSize={245}
                  showChrome={false}
                />
              </div>
            )}

            {/* Post 3 (f1312 kick): foto1 front-center full Social Post Card with Like-Heart Burst! */}
            {frame >= 1310 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 3,
                  transform: `translate3d(0px, ${interpolate(springPop(1312), [0, 1], [52, 4]).toFixed(1)}px, 24px) rotate(-1.5deg)`,
                }}
              >
                <SocialPostCard3D
                  slot={PHOTOS.foto1}
                  frame={frame}
                  startFrame={1312}
                  photoSize={275}
                  extraScale={f1Recoil}
                  likeBurstFrame={1314}
                  showChrome
                />
              </div>
            )}
          </div>

          {/* Fixed Bottom Live Comment Notification */}
          <div
            style={{
              height: 165,
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
              gap: 12,
            }}
          >
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto1}
              frame={frame}
              startFrame={1247}
              tint="peach"
              words={[
                { text: "dia", startFrame: 1249, endFrame: 1257, role: "serif", fontSize: 40 },
                { text: "pasti", startFrame: 1257, endFrame: 1278, role: "ui", fontSize: 40 },
                { text: "kan", startFrame: 1278, endFrame: 1298, role: "ui", fontSize: 38 },
                { text: "bicara!", startFrame: 1298, endFrame: 1353, role: "display", accentColor: PALETTE.roseDeep, fontSize: 44 },
              ]}
            />
          </div>
        </StationAnchor3D>
      )}

      {/* FEED 2 (2980, 3060): "Ingin sekali berdendang / menghibur dengan suara" + 2-Post Side-by-Side Twin Pair (foto3 + foto6) */}
      {frame >= 1340 && frame <= 1638 && (
        <StationAnchor3D station={STATION_BY_ID.ui_feed_2} cam={cam}>
          {/* Fixed Top Live Comment */}
          <div
            style={{
              height: 145,
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto3}
              frame={frame}
              startFrame={1361}
              tint="white"
              words={[
                { text: "Ingin", startFrame: 1363, endFrame: 1388, role: "serif", accentColor: PALETTE.roseDeep, fontSize: 42 },
                { text: "sekali", startFrame: 1388, endFrame: 1426, role: "ui", fontSize: 40 },
                { text: "berdendang", startFrame: 1426, endFrame: 1508, role: "display", accentColor: PALETTE.periwinkleDeep, fontSize: 44 },
              ]}
            />
          </div>

          {/* Fixed Center 2-Post Side-by-Side Twin Social Posts (foto3 left -> foto6 right!) */}
          <div
            style={{
              position: "relative",
              width: 730,
              height: 425,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Left Social Post (f1363): foto3 */}
            <div
              style={{
                position: "absolute",
                transform: "translate3d(-172px, -4px, 0px) rotate(-3.5deg)",
              }}
            >
              <SocialPostCard3D
                slot={PHOTOS.foto3}
                frame={frame}
                startFrame={1363}
                photoSize={275}
                extraScale={f2Recoil}
                likeBurstFrame={1475}
                showChrome
              />
            </div>

            {/* Right Social Post (f1508): foto6 pops neatly beside foto3! */}
            {frame >= 1506 && (
              <div
                style={{
                  position: "absolute",
                  transform: `translate3d(${interpolate(springPop(1508), [0, 1], [240, 172]).toFixed(1)}px, 6px, 0px) rotate(3.5deg)`,
                }}
              >
                <SocialPostCard3D
                  slot={PHOTOS.foto6}
                  frame={frame}
                  startFrame={1508}
                  photoSize={275}
                  extraScale={f2Recoil}
                  likeBurstFrame={1574}
                  showChrome
                />
              </div>
            )}
          </div>

          {/* Fixed Bottom Live Comment */}
          <div
            style={{
              height: 145,
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
            }}
          >
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto6}
              frame={frame}
              startFrame={1506}
              tint="periwinkle"
              words={[
                { text: "menghibur", startFrame: 1508, endFrame: 1529, role: "ui", fontSize: 40 },
                { text: "dengan", startFrame: 1529, endFrame: 1558, role: "serif", accentColor: PALETTE.periwinkleDeep, fontSize: 42 },
                { text: "suara!", startFrame: 1558, endFrame: 1624, role: "display", accentColor: PALETTE.roseDeep, fontSize: 46 },
              ]}
            />
          </div>
        </StationAnchor3D>
      )}

      {/* FEED 3 (1460, 3560): PANTUN — "Adakah sumur di ladang / bolehlah menumpang mandi" + 3-Post Staggered Fan (foto4 -> foto7 -> foto2) */}
      {frame >= 1612 && frame <= 1906 && (
        <StationAnchor3D station={STATION_BY_ID.ui_feed_3} cam={cam}>
          {/* Fixed Top Live Comments */}
          <div
            style={{
              height: 175,
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 12,
            }}
          >
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto4}
              frame={frame}
              startFrame={1622}
              tint="white"
              words={[
                { text: "Adakah", startFrame: 1624, endFrame: 1648, role: "serif", accentColor: PALETTE.periwinkleDeep, fontSize: 42 },
                { text: "sumur", startFrame: 1648, endFrame: 1697, role: "display", accentColor: PALETTE.slateNavy, fontSize: 44 },
              ]}
            />
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto7}
              frame={frame}
              startFrame={1695}
              tint="peach"
              words={[
                { text: "di", startFrame: 1697, endFrame: 1716, role: "ui", fontSize: 40 },
                { text: "ladang", startFrame: 1716, endFrame: 1775, role: "display", accentColor: PALETTE.roseDeep, fontSize: 46 },
              ]}
            />
          </div>

          {/* Fixed Center 3-Post Staggered Fan (foto4 left -> foto7 right -> foto2 center hero!) */}
          <div
            style={{
              position: "relative",
              width: 740,
              height: 430,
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
                transform: "translate3d(-200px, 16px, 0px) rotate(-8deg)",
              }}
            >
              <SocialPostCard3D
                slot={PHOTOS.foto4}
                frame={frame}
                startFrame={1624}
                photoSize={235}
                showChrome={false}
              />
            </div>

            {/* Right Wing (f1737 kick): foto7 */}
            {frame >= 1735 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 2,
                  transform: `translate3d(${interpolate(springPop(1737), [0, 1], [270, 200]).toFixed(1)}px, 14px, 0px) rotate(8deg)`,
                }}
              >
                <SocialPostCard3D
                  slot={PHOTOS.foto7}
                  frame={frame}
                  startFrame={1737}
                  photoSize={235}
                  showChrome={false}
                />
              </div>
            )}

            {/* Center Front Hero (f1834): foto2 full Social Post Card with Like-Heart Burst! */}
            {frame >= 1832 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 3,
                  transform: `translate3d(0px, ${interpolate(springPop(1834), [0, 1], [48, -4]).toFixed(1)}px, 24px) rotate(-1.5deg)`,
                }}
              >
                <SocialPostCard3D
                  slot={PHOTOS.foto2}
                  frame={frame}
                  startFrame={1834}
                  photoSize={275}
                  extraScale={f3Recoil}
                  likeBurstFrame={1836}
                  showChrome
                />
              </div>
            )}
          </div>

          {/* Fixed Bottom Live Comment */}
          <div
            style={{
              height: 155,
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
            }}
          >
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto2}
              frame={frame}
              startFrame={1773}
              tint="periwinkle"
              words={[
                { text: "bolehlah", startFrame: 1775, endFrame: 1794, role: "ui", fontSize: 38 },
                { text: "menumpang", startFrame: 1794, endFrame: 1834, role: "ui", accentColor: PALETTE.periwinkleDeep, fontSize: 38 },
                { text: "mandi!", startFrame: 1834, endFrame: 1891, role: "display", accentColor: PALETTE.roseDeep, fontSize: 44 },
              ]}
            />
          </div>
        </StationAnchor3D>
      )}

      {/* FEED 4 (0, 3960): GRAND FINALE — "Kalaulah umurku panjang / kita kan berjumpa lagi" + 3-Post Waving Finale Trio (foto1 -> foto5 -> foto8!) */}
      {frame >= 1878 && (
        <StationAnchor3D station={STATION_BY_ID.ui_feed_4} cam={cam}>
          {/* Fixed Top Live Comment */}
          <div
            style={{
              height: 135,
              marginBottom: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto1}
              frame={frame}
              startFrame={1889}
              tint="white"
              words={[
                { text: "Kalaulah", startFrame: 1891, endFrame: 1920, role: "serif", accentColor: PALETTE.periwinkleDeep, fontSize: 40 },
                { text: "umurku", startFrame: 1920, endFrame: 1968, role: "ui", fontSize: 40 },
                { text: "panjang", startFrame: 1968, endFrame: 2032, role: "display", accentColor: PALETTE.roseDeep, fontSize: 44 },
              ]}
            />
          </div>

          {/* Fixed Center 3-Post Waving Finale Trio (foto1 left -> foto5 right -> foto8 waving hero!) */}
          <div
            style={{
              position: "relative",
              width: 750,
              height: 440,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Left Post (f1891): foto1 */}
            <div
              style={{
                position: "absolute",
                zIndex: 1,
                transform: "translate3d(-205px, 18px, 0px) rotate(-9deg)",
              }}
            >
              <SocialPostCard3D
                slot={PHOTOS.foto1}
                frame={frame}
                startFrame={1891}
                photoSize={235}
                showChrome={false}
              />
            </div>

            {/* Right Post (f1966 kick): foto5 */}
            {frame >= 1964 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 2,
                  transform: `translate3d(${interpolate(springPop(1966), [0, 1], [275, 205]).toFixed(1)}px, 16px, 0px) rotate(9deg)`,
                }}
              >
                <SocialPostCard3D
                  slot={PHOTOS.foto5}
                  frame={frame}
                  startFrame={1966}
                  photoSize={235}
                  showChrome={false}
                />
              </div>
            )}

            {/* Center Waving Social Post Hero (f2057 "berjumpa"): foto8 with big finale Like-Heart Burst! */}
            {frame >= 2055 && (
              <div
                style={{
                  position: "absolute",
                  zIndex: 3,
                  transform: `translate3d(0px, ${interpolate(springPop(2057), [0, 1], [52, -4]).toFixed(1)}px, 28px) rotate(-1deg)`,
                }}
              >
                <SocialPostCard3D
                  slot={PHOTOS.foto8}
                  frame={frame}
                  startFrame={2057}
                  photoSize={285}
                  extraScale={f4Recoil}
                  likeBurstFrame={2130}
                  showChrome
                />
              </div>
            )}
          </div>

          {/* Fixed Bottom Live Comments */}
          <div
            style={{
              height: 175,
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
              gap: 12,
            }}
          >
            <LiveCommentCard3D
              avatarSlot={PHOTOS.foto8}
              frame={frame}
              startFrame={2030}
              tint="peach"
              words={[
                { text: "kita", startFrame: 2032, endFrame: 2042, role: "serif", fontSize: 40 },
                { text: "kan", startFrame: 2042, endFrame: 2057, role: "ui", fontSize: 38 },
                { text: "berjumpa", startFrame: 2057, endFrame: 2100, role: "display", accentColor: PALETTE.periwinkleDeep, fontSize: 42 },
                { text: "lagi!", startFrame: 2100, endFrame: 2200, role: "display", accentColor: PALETTE.roseDeep, fontSize: 48 },
              ]}
            />
          </div>
        </StationAnchor3D>
      )}
    </>
  );
};
