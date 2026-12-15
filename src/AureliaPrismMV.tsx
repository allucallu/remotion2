import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { EASINGS, PALETTE, VIDEO_CONFIG } from "./presets/mvConfig";
import { PostProcess } from "./rig/PostProcess";
import {
  World1LetterboxOrbit,
  World2SpeedLinesAndSticker,
  World3FrostedGlassStream,
} from "./scenes/AureliaWorlds123";
import {
  World4BadgesAndPearls,
  World5TwinHorizonJewel,
  World6PendulumFinale,
} from "./scenes/AureliaWorlds456";

/**
 * AureliaPrismMV — Original MV Inspired by the Technical DNA of calon/referensi.mp4:
 * 6 Distinct Visual Worlds joined by 5 Liquid Semi-3D & Optical Bridges (ZERO flat PPT slides):
 * - World 1 (f0..f218)    -> [Radial Iris Burst f200..f222]       -> World 2 (f200..f590)
 * - World 2 (f200..f590)  -> [3D Tilt-Dock Morph f570..f596]      -> World 3 (f570..f1030)
 * - World 3 (f570..f1030) -> [Mauve-Pearl Radial Pop f1008..f1032]-> World 4 (f1008..f1450)
 * - World 4 (f1008..f1450)-> [Horizon Convergence f1426..f1454]   -> World 5 (f1426..f1926)
 * - World 5 (f1426..f1926)-> [Jewel Z-Zoom-Through f1902..f1928]  -> World 6 (f1902..f2403)
 */
export const AureliaPrismMV: React.FC = () => {
  const frame = useCurrentFrame();

  // Bridge 1: Radial Iris Expansion (f200..f222)
  const b1 = interpolate(frame, [200, 222], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snap,
  });

  // Bridge 2: 3D Tilt-Dock Morph into Frosted Glass Sheet (f570..f596)
  const b2 = interpolate(frame, [570, 596], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snap,
  });

  // Bridge 3: Mauve-Pearl Radial Pop into Badges (f1008..f1032)
  const b3 = interpolate(frame, [1008, 1032], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snap,
  });

  // Bridge 4: Twin Horizon Convergence into Mulberry Rose-Gold Jewel Stage (f1426..f1454)
  const b4 = interpolate(frame, [1426, 1454], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snap,
  });

  // Bridge 5: Jewel Tile Z-Zoom-Through (scale 1.0 -> 3.6x) into Pendulum Finale (f1902..f1928)
  const b5Zoom = interpolate(frame, [1902, 1922], [1, 3.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.snap,
  });
  const b5Reveal = interpolate(frame, [1912, 1928], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASINGS.popOut,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.champagneIvory }}>
      {/* Audio strictly mounted once outside PostProcess */}
      <Audio src={staticFile(VIDEO_CONFIG.audioPath)} />

      <PostProcess frame={frame}>
        {/* WORLD 1: Opening Soft-Feathered Letterbox & Orbiting Ring */}
        {frame < 224 && <World1LetterboxOrbit frame={frame} />}

        {/* WORLD 2: Speed-Lines Z-Typography & Sticker-Bevel Photo 1 (Iris Reveal) */}
        {frame >= 200 && frame < 598 && (
          <AbsoluteFill
            style={{
              clipPath:
                b1 < 0.999
                  ? `circle(${(b1 * 135).toFixed(2)}% at 50% 50%)`
                  : undefined,
            }}
          >
            <World2SpeedLinesAndSticker frame={frame} />
          </AbsoluteFill>
        )}

        {/* WORLD 3: 3D Frosted Glass Lyric Stream + Photos 2 & 3 (3D Tilt-Dock Morph) */}
        {frame >= 570 && frame < 1034 && (
          <AbsoluteFill
            style={{
              perspective: 1100,
              opacity: b2 < 0.999 ? Number(b2.toFixed(3)) : 1,
              transform:
                b2 < 0.999
                  ? `scale(${(1.16 - b2 * 0.16).toFixed(4)}) rotateY(${(-22 * (1 - b2)).toFixed(2)}deg)`
                  : undefined,
            }}
          >
            <World3FrostedGlassStream frame={frame} />
          </AbsoluteFill>
        )}

        {/* WORLD 4: Hue-Flipping Sculpted Badges & Pearls + Photos 4 & 5 (Radial Pop Reveal) */}
        {frame >= 1008 && frame < 1456 && (
          <AbsoluteFill
            style={{
              clipPath:
                b3 < 0.999
                  ? `circle(${(b3 * 135).toFixed(2)}% at 50% 50%)`
                  : undefined,
            }}
          >
            <World4BadgesAndPearls frame={frame} />
          </AbsoluteFill>
        )}

        {/* WORLD 5: Twin Luminous Rose-Gold Horizon + 3D Glass Jewel Tile + Photos 6 & 7 */}
        {frame >= 1426 && frame < 1928 && (
          <AbsoluteFill
            style={{
              clipPath:
                b4 < 0.999
                  ? `circle(${(b4 * 135).toFixed(2)}% at 50% 50%)`
                  : undefined,
              transform:
                frame >= 1902 ? `scale(${b5Zoom.toFixed(4)})` : undefined,
              transformOrigin: "50% 51%",
            }}
          >
            <World5TwinHorizonJewel frame={frame} />
          </AbsoluteFill>
        )}

        {/* WORLD 6: Smooth Elastic Pendulum MotionTile 3x3 Portrait Finale */}
        {frame >= 1912 && (
          <AbsoluteFill
            style={{
              opacity: b5Reveal < 0.999 ? Number(b5Reveal.toFixed(3)) : 1,
              transform:
                b5Reveal < 0.999
                  ? `scale(${(1.14 - b5Reveal * 0.14).toFixed(4)})`
                  : undefined,
            }}
          >
            <World6PendulumFinale frame={frame} />
          </AbsoluteFill>
        )}
      </PostProcess>
    </AbsoluteFill>
  );
};
