import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  EditorialFinaleStage,
  EditorialWordLine,
  FinalePortraitSlide,
} from "./components/SoftEditorialEngines";
import {
  CAMERA_WAYPOINTS,
  PALETTE,
  PHOTOS,
  VIDEO_CONFIG,
} from "./presets/mvConfig";
import { PostProcess } from "./rig/PostProcess";
import { cameraVelocityBlur, WorldCamera } from "./rig/WorldCamera";
import {
  SoftEditorialBackdrop,
  SoftEditorialBgLayer,
  SoftEditorialFgLayer,
} from "./scenes/SoftEditorialBackdrop";
import { SoftEditorialShots } from "./scenes/SoftEditorialShots";

/**
 * Shot 6 (32:00 - 40:05) Editorial Portrait Finale Slides:
 * Smooth romantic cross-glide + subtle 3D tilt (ZERO jedag-jedug!)
 */
const FINALE_SLIDES: FinalePortraitSlide[] = [
  { startFrame: 1916, photo: PHOTOS.p1, tiltDir: 1 },
  { startFrame: 2048, photo: PHOTOS.p6, tiltDir: -1 },
  { startFrame: 2168, photo: PHOTOS.p3, tiltDir: 1 },
  { startFrame: 2288, photo: PHOTOS.p8, tiltDir: -1 },
];

export const SoftEditorialCinemaMV: React.FC = () => {
  const frame = useCurrentFrame();
  const { curr: cam, blurX, blurY } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );

  const showWorldStage = frame <= 1936;
  const showFinale = frame >= 1916;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.warmPearl }}>
      {/* Audio strictly mounted once outside PostProcess */}
      <Audio src={staticFile(VIDEO_CONFIG.audioPath)} />

      <PostProcess frame={frame} blurX={blurX} blurY={blurY}>
        {/* Shots 1 - 5: Silky Semi-3D WorldCamera Stage */}
        {showWorldStage && (
          <AbsoluteFill>
            <SoftEditorialBackdrop frame={frame} />
            <WorldCamera
              cam={cam}
              bgLayer={<SoftEditorialBgLayer />}
              midLayer={<SoftEditorialShots frame={frame} />}
              fgLayer={<SoftEditorialFgLayer frame={frame} />}
            />
          </AbsoluteFill>
        )}

        {/* Shot 6 (32:00 - 40:05): Editorial Portrait Finale + Warm Cream Lyrics over Soft Scrim */}
        {showFinale && (
          <AbsoluteFill>
            <EditorialFinaleStage slides={FINALE_SLIDES} frame={frame} />

            {/* Locked Chorus Lyrics Zone (Photo NEVER moves when words mount below!) */}
            {frame < 2110 ? (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 88,
                  top: 1188,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <EditorialWordLine
                  frame={frame}
                  gap={18}
                  words={[
                    {
                      text: "Karena",
                      startFrame: 1918,
                      fontSize: 68,
                      variant: "italic",
                      color: PALETTE.warmCream,
                    },
                    {
                      text: "kamu",
                      startFrame: 1962,
                      fontSize: 68,
                      variant: "italic",
                      color: PALETTE.blushMist,
                    },
                  ]}
                />
                <EditorialWordLine
                  frame={frame}
                  words={[
                    {
                      text: "CANTIK",
                      startFrame: 2005,
                      fontSize: 108,
                      variant: "bold",
                      color: PALETTE.warmCream,
                      underline: true,
                      underlineColor: PALETTE.roseHairline,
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
                  gap: 12,
                }}
              >
                <EditorialWordLine
                  frame={frame}
                  gap={16}
                  words={[
                    {
                      text: "Kan ku",
                      startFrame: 2116,
                      fontSize: 56,
                      variant: "italic",
                      color: PALETTE.blushMist,
                    },
                    {
                      text: "BERI",
                      startFrame: 2142,
                      fontSize: 78,
                      variant: "bold",
                      color: PALETTE.warmCream,
                    },
                  ]}
                />
                <EditorialWordLine
                  frame={frame}
                  words={[
                    {
                      text: "SEGALANYA",
                      startFrame: 2168,
                      fontSize: 80,
                      variant: "bold",
                      color: PALETTE.warmCream,
                      underline: true,
                      underlineColor: PALETTE.roseHairline,
                    },
                  ]}
                />
                <EditorialWordLine
                  frame={frame}
                  gap={16}
                  words={[
                    {
                      text: "apa yang ku",
                      startFrame: 2265,
                      fontSize: 54,
                      variant: "italic",
                      color: PALETTE.blushMist,
                    },
                    {
                      text: "PUNYA",
                      startFrame: 2319,
                      fontSize: 82,
                      variant: "bold",
                      color: PALETTE.warmCream,
                    },
                  ]}
                />
              </div>
            )}
          </AbsoluteFill>
        )}
      </PostProcess>
    </AbsoluteFill>
  );
};
