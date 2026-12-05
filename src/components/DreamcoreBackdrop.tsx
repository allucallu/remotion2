import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ParallaxLayer } from "../engine/CameraRig";
import { useAudioReactive } from "../engine/AudioReactiveContext";
import { theme } from "../theme";

interface DustParticle {
  id: number;
  xPct: number;
  yPct: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  isCrimson: boolean;
  blurPx: number;
  baseOpacity: number;
}

// Deterministic seeded pseudo-random generator (zero Math.random!)
const seeded = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

const createParticles = (
  count: number,
  seedOffset: number,
  foreground: boolean,
): DustParticle[] =>
  Array.from({ length: count }, (_, i) => {
    const s = seedOffset + i * 13;
    return {
      id: i,
      xPct: 6 + seeded(s + 1) * 88,
      yPct: seeded(s + 2) * 100,
      size: foreground ? 7 + seeded(s + 3) * 14 : 3 + seeded(s + 3) * 5,
      speedY: foreground ? 14 + seeded(s + 4) * 16 : 5 + seeded(s + 4) * 8,
      swayAmp: foreground ? 18 + seeded(s + 5) * 24 : 8 + seeded(s + 5) * 14,
      swayFreq: 0.4 + seeded(s + 6) * 0.6,
      phase: seeded(s + 7) * Math.PI * 2,
      isCrimson: seeded(s + 8) > 0.58,
      blurPx: foreground ? 3 + seeded(s + 9) * 5 : 1 + seeded(s + 9) * 2,
      baseOpacity: foreground
        ? 0.22 + seeded(s + 10) * 0.28
        : 0.14 + seeded(s + 10) * 0.24,
    };
  });

const BG_PARTICLES = createParticles(18, 100, false);
const FG_PARTICLES = createParticles(10, 500, true);

/**
 * Layer 1 Background (translateZ(-300px)):
 * Deep obsidian void + slowly drifting deep wine/crimson radial ambient clouds
 * reacting softly to bass/mids, plus distant soft dust motes.
 */
export const DreamcoreBackground: React.FC<{
  crimsonBoost?: number;
  lightInvert?: boolean;
}> = ({ crimsonBoost = 1, lightInvert = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bass, mids, globalFrame } = useAudioReactive();
  const t = globalFrame / fps;

  const orb1X = Math.sin(t * 0.34) * 75;
  const orb1Y = Math.cos(t * 0.27) * 65;
  const orb2X = Math.cos(t * 0.29 + 1.2) * 85;
  const orb2Y = Math.sin(t * 0.31 + 0.6) * 70;
  const pulseScale = 1 + bass * 0.14 + mids * 0.06;

  if (lightInvert) {
    return (
      <ParallaxLayer depth="background">
        <div
          style={{
            position: "absolute",
            inset: -420,
            backgroundColor: theme.colors.invertBg,
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 1200,
              height: 1200,
              borderRadius: "50%",
              left: "50%",
              top: "46%",
              transform: `translate(-50%, -50%) scale(${pulseScale.toFixed(3)})`,
              background:
                "radial-gradient(circle, rgba(184, 29, 41, 0.16) 0%, transparent 66%)",
            }}
          />
        </div>
      </ParallaxLayer>
    );
  }

  return (
    <ParallaxLayer depth="background">
      <div
        style={{
          position: "absolute",
          inset: -420,
          backgroundColor: theme.colors.obsidian,
          overflow: "hidden",
        }}
      >
        {/* Primary deep wine ambient cloud */}
        <div
          style={{
            position: "absolute",
            width: 1450,
            height: 1450,
            borderRadius: "50%",
            left: 240 + orb1X,
            top: 560 + orb1Y,
            transform: `scale(${pulseScale.toFixed(3)})`,
            background: `radial-gradient(circle, rgba(42, 13, 20, ${Math.min(0.95, 0.76 * crimsonBoost).toFixed(2)}) 0%, rgba(26, 7, 12, 0.44) 45%, transparent 72%)`,
          }}
        />
        {/* Secondary crimson atmospheric core */}
        <div
          style={{
            position: "absolute",
            width: 1080,
            height: 1080,
            borderRadius: "50%",
            right: 180 + orb2X,
            bottom: 480 + orb2Y,
            transform: `scale(${(1 + mids * 0.16).toFixed(3)})`,
            background: `radial-gradient(circle, rgba(230, 57, 70, ${Math.min(0.38, (0.15 + bass * 0.12) * crimsonBoost).toFixed(3)}) 0%, rgba(42, 13, 20, 0.25) 42%, transparent 70%)`,
          }}
        />
        {/* Subtle top-left nocturnal cold-obsidian highlight for sculptural contrast */}
        <div
          style={{
            position: "absolute",
            width: 960,
            height: 960,
            borderRadius: "50%",
            left: 120 - orb2X * 0.5,
            top: 120,
            background:
              "radial-gradient(circle, rgba(244, 239, 234, 0.04) 0%, transparent 65%)",
          }}
        />

        {/* Distant dust motes */}
        {BG_PARTICLES.map((p) => {
          const yPos =
            420 +
            (((p.yPct * 19.2 - (frame + 300) * (p.speedY / 30)) % 2100 + 2100) %
              2100 -
              90);
          const xOffset = Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
          const twinkle =
            p.baseOpacity *
            (0.65 + 0.35 * Math.sin(t * 1.4 + p.phase) + bass * 0.35);

          return (
            <div
              key={p.id}
              style={{
                position: "absolute",
                left: `calc(${(p.xPct * 0.58 + 21).toFixed(2)}% + ${xOffset.toFixed(1)}px)`,
                top: yPos,
                width: p.size,
                height: p.size,
                borderRadius: "50%",
                backgroundColor: p.isCrimson
                  ? theme.colors.crimson
                  : theme.colors.ivory,
                opacity: Math.min(0.85, twinkle),
                filter: `blur(${p.blurPx.toFixed(1)}px)`,
              }}
            />
          );
        })}
      </div>
    </ParallaxLayer>
  );
};

/**
 * Layer 3 Foreground (translateZ(+140px)):
 * Shallow-depth-of-field bokeh light dust floating near the lens.
 * Blur is applied to each leaf particle, NEVER to the preserve-3d container.
 */
export const DreamcoreForegroundDust: React.FC<{
  intensity?: number;
  lightInvert?: boolean;
}> = ({ intensity = 1, lightInvert = false }) => {
  const { fps } = useVideoConfig();
  const { bass, globalFrame } = useAudioReactive();
  const t = globalFrame / fps;

  return (
    <ParallaxLayer depth="foreground" compensateScale>
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        {FG_PARTICLES.map((p) => {
          const yPos =
            ((p.yPct * 19.2 - globalFrame * (p.speedY / 30)) % 2200 + 2200) %
              2200 -
            140;
          const xOffset = Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
          const alpha =
            p.baseOpacity *
            intensity *
            (0.7 + 0.3 * Math.cos(t * 1.2 + p.phase) + bass * 0.35);

          const color = lightInvert
            ? p.isCrimson
              ? theme.colors.invertAccent
              : "rgba(10, 10, 10, 0.25)"
            : p.isCrimson
              ? theme.colors.crimson
              : theme.colors.ivory;

          return (
            <div
              key={p.id}
              style={{
                position: "absolute",
                left: `calc(${p.xPct}% + ${xOffset.toFixed(1)}px)`,
                top: yPos,
                width: p.size,
                height: p.size,
                borderRadius: "50%",
                backgroundColor: color,
                opacity: Math.min(0.65, alpha),
                filter: `blur(${p.blurPx.toFixed(1)}px)`,
                boxShadow:
                  p.isCrimson && !lightInvert
                    ? `0 0 ${p.size * 2.4}px ${theme.colors.crimsonGlow}`
                    : undefined,
              }}
            />
          );
        })}
      </AbsoluteFill>
    </ParallaxLayer>
  );
};
