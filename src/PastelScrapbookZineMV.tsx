import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CAMERA_WAYPOINTS,
  PALETTE,
  VIDEO_CONFIG,
} from "./presets/mvConfig";
import { WorldCamera, cameraVelocityBlur } from "./rig/WorldCamera";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import { getDropRecoilShake, getMicroRgbBurst } from "./rig/beatHelpers";
import {
  ZineBgLayer,
  ZineFgLayer,
  ZinePaperAndMarkerLayer,
} from "./scenes/PaperWorldCanvas";
import { ScrapbookAct1 } from "./scenes/ScrapbookAct1";
import { ScrapbookAct2 } from "./scenes/ScrapbookAct2";

/**
 * PastelScrapbookZineMV — "Soft Pastel Scrapbook / Paper-Zine" (Archetype D 60fps Continuous World Canvas)
 * - 1080x1920 Portrait 9:16, 60fps, 2188 frames (36.467s @ 109.96 BPM)
 * - One continuous tactile 6000x8000 px Warm Ivory paper canvas (#F6EFE4) with SVG feTurbulence fibers,
 *   physical fold crease shadows, World-Space IBM Plex Mono print details, and a continuous Soft Terracotta
 *   Coral marker guide line (@remotion/paths evolvePath) that the camera chases across all 8 stations
 * - 3 Scrapbook Fonts: Fraunces (ExtraBold/Black), Dancing Script, IBM Plex Mono
 * - Torn-paper 1:1 face-calibrated photos with translucent Pastel Washi Tape & MotionTile 3x3 mirrored
 * - Act 2 Track Matte Clipped-Photo Display Headlines ("NGOMONG", "SUARA!", "LAGI!")
 */
export const PastelScrapbookZineMV: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const { curr: cam, blurX, blurY, velocitySpeed } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS
  );
  const rgbBurst = getMicroRgbBurst(frame, velocitySpeed);
  const shake = getDropRecoilShake(frame);

  const bgTileTransform = `translate3d(${(shake.x * 0.45).toFixed(1)}px, ${(shake.y * 0.45).toFixed(1)}px, 0px) rotate(${(shake.rotZ * 0.35).toFixed(2)}deg)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.warmIvory,
        overflow: "hidden",
      }}
    >
      {/* Audio mounted OUTSIDE PostProcess so audio never doubles on RGB bursts */}
      <Audio src={staticFile(VIDEO_CONFIG.audioSrc)} />

      <PostProcess
        frame={frame}
        blurX={blurX}
        blurY={blurY}
        rgbBurst={rgbBurst}
      >
        {/* Warm Ivory Paper Base inside 3x3 Mirrored MotionTile (zero edge leaks!) */}
        <AbsoluteFill>
          <MotionTile
            width={width}
            height={height}
            transform={bgTileTransform}
            clipViewport
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: PALETTE.warmIvory,
                backgroundImage:
                  "radial-gradient(circle at 32% 24%, #FBF6ED 0%, #F6EFE4 64%, #EDE3D4 100%)",
              }}
            />
          </MotionTile>
        </AbsoluteFill>

        {/* Continuous 6000x8000 px Paper-Zine WorldCamera */}
        <WorldCamera
          cam={cam}
          bgLayer={<ZineBgLayer frame={frame} cam={cam} />}
          midLayer={
            <>
              <ZinePaperAndMarkerLayer frame={frame} cam={cam} />
              <ScrapbookAct1 frame={frame} cam={cam} />
              <ScrapbookAct2 frame={frame} cam={cam} />
            </>
          }
          fgLayer={<ZineFgLayer frame={frame} cam={cam} />}
        />
      </PostProcess>
    </AbsoluteFill>
  );
};
