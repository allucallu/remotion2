import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  FullBleedVelocityDropStage,
  KineticFrontLyricLine,
  VelocityDropCue,
} from "./components/Iridescent3DEngines";
import {
  CAMERA_WAYPOINTS,
  PALETTE,
  PHOTOS,
  VIDEO_CONFIG,
} from "./presets/mvConfig";
import {
  getFlashBloomIntensity,
  getMicroRgbBurst,
} from "./rig/beatHelpers";
import { PostProcess } from "./rig/PostProcess";
import { cameraVelocityBlur, WorldCamera } from "./rig/WorldCamera";
import { IridescentActs } from "./scenes/IridescentActs";
import {
  IridescentBgLayer,
  IridescentFgLayer,
  IridescentLivingBackdrop,
} from "./scenes/IridescentWorldLayers";

/**
 * Babak 3 (31.85s - 40.05s) Kick-Synced 1:1 Soft Velocity / JJ Drop Cue List
 * Cycles through all 8 calibrated photos right on exact 132.51 BPM kicks!
 */
const VELOCITY_DROP_CUES: VelocityDropCue[] = [
  { startFrame: 1916, photo: PHOTOS.p8, swingDir: 1 },
  { startFrame: 1962, photo: PHOTOS.p1, swingDir: -1 },
  { startFrame: 1995, photo: PHOTOS.p6, swingDir: 1 },
  { startFrame: 2033, photo: PHOTOS.p3, swingDir: -1 },
  { startFrame: 2078, photo: PHOTOS.p2, swingDir: 1 },
  { startFrame: 2114, photo: PHOTOS.p4, swingDir: -1 },
  { startFrame: 2142, photo: PHOTOS.p7, swingDir: 1 },
  { startFrame: 2188, photo: PHOTOS.p5, swingDir: -1 },
  { startFrame: 2231, photo: PHOTOS.p8, swingDir: 1 },
  { startFrame: 2265, photo: PHOTOS.p6, swingDir: -1 },
  { startFrame: 2319, photo: PHOTOS.p3, swingDir: 1 },
  { startFrame: 2365, photo: PHOTOS.p1, swingDir: -1 },
];

export const Iridescent3DMV: React.FC = () => {
  const frame = useCurrentFrame();
  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );

  const isVelocityDrop = frame >= 1916;
  const rgbBurst = getMicroRgbBurst(frame, velocitySpeed);
  const flashBloom = getFlashBloomIntensity(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.pearlWhite }}>
      {/* Audio mounted strictly once outside PostProcess */}
      <Audio src={staticFile(VIDEO_CONFIG.audioPath)} />

      <PostProcess
        frame={frame}
        blurX={blurX}
        blurY={blurY}
        rgbBurst={rgbBurst}
        flashBloom={flashBloom}
        isVelocityDrop={isVelocityDrop}
      >
        {/* BABAK 1 & 2: Living Iridescent Backdrop + Full 3-Layer 3D Depth Sandwich WorldCamera */}
        {!isVelocityDrop ? (
          <>
            <IridescentLivingBackdrop frame={frame} />
            <WorldCamera
              cam={cam}
              bgLayer={<IridescentBgLayer frame={frame} />}
              midLayer={<IridescentActs frame={frame} cam={cam} />}
              fgLayer={<IridescentFgLayer frame={frame} />}
            />
          </>
        ) : (
          /* BABAK 3 (31.85s - 40.05s): Full-Bleed 1:1 Soft Velocity / JJ Drop + Glossy Climax Lyrics + FG Bokeh */
          <AbsoluteFill>
            <FullBleedVelocityDropStage cues={VELOCITY_DROP_CUES} frame={frame} />

            {/* Glossy Climax Lyrics strictly inside 9:16 TikTok/Reels Safe Zone (below face center) */}
            {frame < 2112 ? (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 88,
                  top: 1208,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <KineticFrontLyricLine
                  frame={frame}
                  z={0}
                  gap={18}
                  words={[
                    {
                      text: "Karena",
                      startFrame: 1918,
                      fontSize: 64,
                      fontRole: "fraunces",
                      tone: "glossWhite",
                    },
                    {
                      text: "kamu",
                      startFrame: 1962,
                      fontSize: 64,
                      fontRole: "fraunces",
                      tone: "glossWhite",
                    },
                  ]}
                />
                <KineticFrontLyricLine
                  frame={frame}
                  z={0}
                  words={[
                    {
                      text: "CANTIK",
                      startFrame: 2005,
                      fontSize: 102,
                      fontRole: "syne",
                      tone: "glossWhite",
                      floorEcho: true,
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
                  top: 1196,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <KineticFrontLyricLine
                  frame={frame}
                  z={0}
                  gap={16}
                  words={[
                    {
                      text: "Kan ku",
                      startFrame: 2116,
                      fontSize: 52,
                      fontRole: "fraunces",
                      tone: "glossWhite",
                    },
                    {
                      text: "BERI",
                      startFrame: 2142,
                      fontSize: 76,
                      fontRole: "jakarta",
                      tone: "glossWhite",
                    },
                  ]}
                />
                <KineticFrontLyricLine
                  frame={frame}
                  z={0}
                  words={[
                    {
                      text: "SEGALANYA",
                      startFrame: 2168,
                      fontSize: 70,
                      fontRole: "syne",
                      tone: "glossWhite",
                      floorEcho: true,
                    },
                  ]}
                />
                <KineticFrontLyricLine
                  frame={frame}
                  z={0}
                  gap={14}
                  words={[
                    {
                      text: "apa yang ku",
                      startFrame: 2265,
                      fontSize: 50,
                      fontRole: "fraunces",
                      tone: "glossWhite",
                    },
                    {
                      text: "PUNYA",
                      startFrame: 2319,
                      fontSize: 80,
                      fontRole: "jakarta",
                      tone: "glossWhite",
                    },
                  ]}
                />
              </div>
            )}

            {/* Layer 3 FG DOF Optical Bokeh & Specular Prisms gliding over Velocity Drop too! */}
            <WorldCamera
              cam={cam}
              bgLayer={null}
              midLayer={null}
              fgLayer={<IridescentFgLayer frame={frame} />}
            />
          </AbsoluteFill>
        )}
      </PostProcess>
    </AbsoluteFill>
  );
};
