import React from "react";
import { interpolate } from "remotion";
import { evolvePath } from "@remotion/paths";
import { EASINGS, PALETTE, PHOTOS, STATION_BY_ID } from "../presets/mvConfig";
import { SampledCamera } from "../rig/WorldCamera";
import {
  ScrapbookWordLine,
  StationAnchorZine,
  TornScrapbookPhoto,
} from "../components/ScrapbookPrimitives";

interface ActProps {
  frame: number;
  cam: SampledCamera;
}

const INTRO_DOODLE_PATH = "M 10 26 C 65 4, 130 44, 195 16 C 245 -4, 290 28, 330 14";
const ARROW_TO_ACT2_PATH = "M 18 14 C 72 22, 130 48, 174 88 M 148 92 L 178 92 L 172 62";

/**
 * BABAK 1 (00:00 - 18:50, Frames 0 .. 1110) — Perjalanan Scrapbook:
 * Fixed-height top / center-photo / bottom slots keep all torn-paper photos 100% anchored (0px jump!).
 * - Z0 (1100, 900): Opening journal page + Coral marker loop on "DATANG!"
 * - Z1 (2560, 1520): Torn-paper foto6 (bright smile) + Sage/Lavender Stabilo
 * - Z2 (4040, 2380): Torn-paper foto7 (glasses pose) + Butter Stabilo & Coral marker oval
 * - Z3 (2480, 3340): Torn-paper foto5 (cute pout) + Coral marker arrow into Act 2!
 */
export const ScrapbookAct1: React.FC<ActProps> = ({ frame, cam }) => {
  const introDoodleP = interpolate(frame, [10, 74], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });
  const introDoodle = evolvePath(introDoodleP, INTRO_DOODLE_PATH);

  const arrowP = interpolate(frame, [1052, 1088], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.punchIn,
  });
  const arrowEvo = evolvePath(arrowP, ARROW_TO_ACT2_PATH);

  return (
    <>
      {/* Z0 (1100, 900): Opening Scrapbook Journal Spread — "Yang ditunggu / kini telah DATANG!" */}
      {frame <= 360 && (
        <StationAnchorZine station={STATION_BY_ID.z0_ditunggu} cam={cam}>
          <div
            style={{
              height: 460,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: 20,
            }}
          >
            {/* Opening Hand-Drawn Coral Marker Swirl alive from f10..f74 */}
            <svg width={340} height={46} viewBox="0 0 340 46" aria-hidden="true">
              <path
                d={INTRO_DOODLE_PATH}
                fill="none"
                stroke={PALETTE.coralMarker}
                strokeWidth={5.5}
                strokeLinecap="round"
                strokeDasharray={introDoodle.strokeDasharray}
                strokeDashoffset={introDoodle.strokeDashoffset}
              />
            </svg>

            <div style={{ height: 100, display: "flex", alignItems: "center" }}>
              <ScrapbookWordLine
                frame={frame}
                gap={18}
                words={[
                  { text: "Yang", startFrame: 76, fontSize: 66, role: "journal", color: PALETTE.coralMarker },
                  {
                    text: "DITUNGGU",
                    startFrame: 103,
                    fontSize: 78,
                    role: "headline",
                    stabiloBg: PALETTE.warmButter,
                  },
                ]}
              />
            </div>

            <div style={{ height: 92, display: "flex", alignItems: "center" }}>
              <ScrapbookWordLine
                frame={frame}
                gap={18}
                words={[
                  { text: "KINI", startFrame: 198, fontSize: 68, role: "headline", mode: "stamp" },
                  { text: "telah", startFrame: 230, fontSize: 68, role: "journal", color: PALETTE.espressoCocoa },
                ]}
              />
            </div>

            <div style={{ height: 120, display: "flex", alignItems: "center" }}>
              <ScrapbookWordLine
                frame={frame}
                words={[
                  {
                    text: "DATANG!",
                    startFrame: 272,
                    fontSize: 92,
                    role: "headline",
                    mode: "stamp",
                    markerAccent: "circle",
                  },
                ]}
              />
            </div>
          </div>
        </StationAnchorZine>
      )}

      {/* Z1 (2560, 1520): Torn-Paper foto6 (Bright Smile!) — "Yang menunggu / lagi senyum-senyum" */}
      {frame >= 325 && frame <= 590 && (
        <StationAnchorZine station={STATION_BY_ID.z1_senyum} cam={cam}>
          <div
            style={{
              height: 140,
              marginBottom: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "Yang", startFrame: 372, fontSize: 60, role: "journal", color: PALETTE.coralMarker },
                {
                  text: "MENUNGGU",
                  startFrame: 384,
                  fontSize: 68,
                  role: "headline",
                  stabiloBg: PALETTE.pastelSage,
                },
              ]}
            />
          </div>

          <div
            style={{
              height: 430,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TornScrapbookPhoto
              slot={PHOTOS.foto6}
              frame={frame}
              startFrame={348}
              photoSize={380}
              tiltZ={-3}
              tapeTopColor={PALETTE.pastelSage}
              tapeBottomColor={PALETTE.warmButter}
            />
          </div>

          <div
            style={{
              height: 155,
              marginTop: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
              gap: 8,
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "lagi", startFrame: 456, fontSize: 54, role: "journal", color: PALETTE.espressoCocoa },
                {
                  text: "SENYUM-SENYUM",
                  startFrame: 482,
                  fontSize: 52,
                  role: "headline",
                  mode: "stamp",
                  stabiloBg: PALETTE.dustyLavender,
                  markerAccent: "underline",
                },
              ]}
            />
          </div>
        </StationAnchorZine>
      )}

      {/* Z2 (4040, 2380): Torn-Paper foto7 (Glasses Cheek Pose!) — "Sebenarnya hati / tak sabar berjumpa" */}
      {frame >= 554 && frame <= 872 && (
        <StationAnchorZine station={STATION_BY_ID.z2_berjumpa} cam={cam}>
          <div
            style={{
              height: 140,
              marginBottom: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "SEBENARNYA", startFrame: 579, fontSize: 62, role: "headline" },
                { text: "hati", startFrame: 674, fontSize: 66, role: "journal", color: PALETTE.coralMarker },
              ]}
            />
          </div>

          <div
            style={{
              height: 430,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TornScrapbookPhoto
              slot={PHOTOS.foto7}
              frame={frame}
              startFrame={578}
              photoSize={380}
              tiltZ={3}
              tapeTopColor={PALETTE.dustyLavender}
              tapeBottomColor={PALETTE.coralMarker}
            />
          </div>

          <div
            style={{
              height: 185,
              marginTop: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center",
              gap: 12,
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "TAK", startFrame: 736, fontSize: 40, role: "mono", color: PALETTE.mutedCocoa },
                {
                  text: "SABAR",
                  startFrame: 749,
                  fontSize: 62,
                  role: "headline",
                  stabiloBg: PALETTE.warmButter,
                },
              ]}
            />
            <ScrapbookWordLine
              frame={frame}
              words={[
                {
                  text: "BERJUMPA",
                  startFrame: 774,
                  fontSize: 68,
                  role: "headline",
                  mode: "stamp",
                  markerAccent: "circle",
                },
              ]}
            />
          </div>
        </StationAnchorZine>
      )}

      {/* Z3 (2480, 3340): Torn-Paper foto5 (Cute Pout!) — "Namun ada sesuatu / yang buat tertunda" + Coral Arrow -> Act 2 */}
      {frame >= 836 && frame <= 1126 && (
        <StationAnchorZine station={STATION_BY_ID.z3_tertunda} cam={cam}>
          <div
            style={{
              height: 140,
              marginBottom: 22,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <ScrapbookWordLine
              frame={frame}
              gap={16}
              words={[
                { text: "Namun", startFrame: 855, fontSize: 56, role: "journal", color: PALETTE.espressoCocoa },
                { text: "ADA", startFrame: 910, fontSize: 58, role: "headline" },
                {
                  text: "SESUATU",
                  startFrame: 929,
                  fontSize: 60,
                  role: "headline",
                  stabiloBg: PALETTE.softBlush,
                },
              ]}
            />
          </div>

          <div
            style={{
              height: 430,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TornScrapbookPhoto
              slot={PHOTOS.foto5}
              frame={frame}
              startFrame={858}
              photoSize={380}
              tiltZ={-2.5}
              tapeTopColor={PALETTE.warmButter}
              tapeBottomColor={PALETTE.pastelSage}
            />
          </div>

          <div
            style={{
              position: "relative",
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
              gap={16}
              words={[
                { text: "yang", startFrame: 1002, fontSize: 54, role: "journal", color: PALETTE.coralMarker },
                { text: "BUAT", startFrame: 1023, fontSize: 58, role: "headline" },
              ]}
            />
            <ScrapbookWordLine
              frame={frame}
              words={[
                {
                  text: "TERTUNDA",
                  startFrame: 1041,
                  fontSize: 70,
                  role: "headline",
                  mode: "stamp",
                  stabiloBg: PALETTE.dustyLavender,
                  markerAccent: "underline",
                },
              ]}
            />

            {/* Hand-Drawn Coral Arrow pointing down-right toward Act 2 Climax */}
            {frame >= 1052 && (
              <svg
                width={195}
                height={106}
                viewBox="0 0 195 106"
                style={{
                  position: "absolute",
                  right: -135,
                  bottom: -24,
                  pointerEvents: "none",
                }}
                aria-hidden="true"
              >
                <path
                  d={ARROW_TO_ACT2_PATH}
                  fill="none"
                  stroke={PALETTE.coralMarker}
                  strokeWidth={6.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={arrowEvo.strokeDasharray}
                  strokeDashoffset={arrowEvo.strokeDashoffset}
                />
              </svg>
            )}
          </div>
        </StationAnchorZine>
      )}
    </>
  );
};
