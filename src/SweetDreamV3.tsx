import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CAMERA_WAYPOINTS_V3,
  VIDEO_CONFIG_V3,
  getDreamyMood,
} from "./presets/v3Config";
import { WorldCamera, cameraVelocityBlur } from "./rig/WorldCamera";
import { MotionTile } from "./rig/MotionTile";
import { PostProcess } from "./rig/PostProcess";
import { getDreamyFloatSway } from "./rig/beatHelpers";
import {
  V3BgLayer,
  V3FgLayer,
  V3RibbonPath,
} from "./scenes/V3WorldLayers";
import { V3VerseStations } from "./scenes/V3VerseStations";
import { V3ChorusStations } from "./scenes/V3ChorusStations";

/**
 * SweetDreamV3 — "Cotton-Candy Dreamy Pop MV" (Soft, Manis, Hangat, Dreamy)
 * - 1080x1920 Portrait 9:16, 60fps, 1520 frames (25.339s)
 * - 4 soft fonts varied across stations: Fredoka, Fraunces Italic, Pacifico, Quicksand
 * - Living cotton-candy pastel bokeh atmosphere (Strawberry Milk, Warm Vanilla, Cotton Blush,
 *   Peach Sorbet, Baby Lavender, Butter Cream) with warm Berry-Cocoa ink (zero harsh #000000)
 * - Silky-bouncy WorldCamera Waypoint Engine + wavy pastel Bezier ribbons (evolvePath)
 * - 1:1 Soft Dreamy Rounded Photo Frames with MotionTile 3x3 mirrored + spring sparkles & hearts
 */
export const SweetDreamV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const { curr: cam, blurX, blurY } = cameraVelocityBlur(
    frame,
    CAMERA_WAYPOINTS_V3
  );
  const mood = getDreamyMood(frame);
  const sway = getDreamyFloatSway(frame);

  // Subtle living bokeh wash drifting smoothly across the warm cream floor
  const wash1X = 28 + Math.sin(frame * 0.015) * 16;
  const wash1Y = 24 + Math.cos(frame * 0.013) * 14;
  const wash2X = 76 + Math.cos(frame * 0.014) * 14;
  const wash2Y = 74 + Math.sin(frame * 0.016) * 14;

  const bgFloorStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    backgroundColor: mood.baseBg,
    backgroundImage: [
      `radial-gradient(circle at ${wash1X.toFixed(1)}% ${wash1Y.toFixed(1)}%, ${mood.orbA} 0%, transparent 56%)`,
      `radial-gradient(circle at ${wash2X.toFixed(1)}% ${wash2Y.toFixed(1)}%, ${mood.orbB} 0%, transparent 58%)`,
      `radial-gradient(circle at 50% 52%, ${mood.orbC} 0%, transparent 66%)`,
    ].join(", "),
  };

  const bgTileTransform = `translate3d(${(sway.x * 0.4).toFixed(1)}px, ${(sway.y * 0.4).toFixed(1)}px, 0px) rotate(${(sway.rotZ * 0.3).toFixed(2)}deg)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: mood.baseBg,
        overflow: "hidden",
      }}
    >
      {/* Audio Track mounted cleanly outside PostProcess */}
      <Audio src={staticFile(VIDEO_CONFIG_V3.audioSrc)} />

      <PostProcess frame={frame} blurX={blurX} blurY={blurY}>
        {/* Living Pastel Cotton-Candy Bokeh Floor wrapped in 3x3 Mirrored MotionTile */}
        <AbsoluteFill>
          <MotionTile
            width={width}
            height={height}
            transform={bgTileTransform}
            clipViewport
          >
            <div style={bgFloorStyle} />
          </MotionTile>
        </AbsoluteFill>

        {/* Silky-Bouncy WorldCamera (BG 0.35x / Mid 1.0x / FG 1.8x DOF) */}
        <WorldCamera
          cam={cam}
          bgLayer={<V3BgLayer frame={frame} cam={cam} mood={mood} />}
          midLayer={
            <>
              <V3RibbonPath frame={frame} mood={mood} />
              <V3VerseStations frame={frame} cam={cam} />
              <V3ChorusStations frame={frame} cam={cam} />
            </>
          }
          fgLayer={<V3FgLayer frame={frame} cam={cam} mood={mood} />}
        />
      </PostProcess>
    </AbsoluteFill>
  );
};
