import React from "react";
import { AbsoluteFill, random } from "remotion";
import { evolvePath } from "@remotion/paths";
import { useStage } from "../core/stage";

/**
 * PRD-REV2 D2 & D3 #11: 24 horizontal glitch bands with alternating seeded X offsets
 * switching stochastically from outgoing to incoming across impact.
 */
export const BandsGlitchLayer: React.FC<{
  intensity: number; // 0..1
  revealProgress: number; // 0..1 (0 = mostly outgoing, 1 = mostly incoming)
  seed: string;
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
}> = ({ intensity, revealProgress, seed, outgoing, incoming }) => {
  const bands = 24;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#0a0c12" }}>
      {Array.from({ length: bands }, (_, i) => {
        const topPct = (i / bands) * 100;
        const bottomPct = 100 - ((i + 1) / bands) * 100;
        const rOrder = random(`${seed}-bg-ord-${i}`);
        const showIncoming = revealProgress >= rOrder;
        const dir = i % 2 === 0 ? 1 : -1;
        const mag = (24 + random(`${seed}-bg-mag-${i}`) * 155) * intensity;
        const shiftX = dir * mag;
        const tint =
          intensity > 0.35 && random(`${seed}-bg-t-${i}`) > 0.76
            ? i % 2 === 0
              ? "hue-rotate(155deg) saturate(2.1)"
              : "hue-rotate(-45deg) saturate(2.1)"
            : "none";

        return (
          <AbsoluteFill
            key={i}
            style={{
              clipPath: `inset(${topPct.toFixed(2)}% 0% ${bottomPct.toFixed(2)}% 0%)`,
              transform: `translateX(${shiftX.toFixed(1)}px) scaleX(${(1 + intensity * 0.08).toFixed(3)})`,
              filter: tint,
            }}
          >
            {showIncoming ? incoming : outgoing}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

// 16 triangular glass shards cleanly tiling a 0..100% x 0..100% canvas around center (50%, 44%)
interface ShardPoly {
  points: [number, number][];
  cx: number;
  cy: number;
}

function build16Shards(): ShardPoly[] {
  const cx = 50;
  const cy = 44;
  // 16 perimeter points clockwise around the rectangle edges
  const ring: [number, number][] = [
    [0, 0],
    [25, 0],
    [50, 0],
    [75, 0],
    [100, 0],
    [100, 25],
    [100, 50],
    [100, 75],
    [100, 100],
    [75, 100],
    [50, 100],
    [25, 100],
    [0, 100],
    [0, 75],
    [0, 50],
    [0, 25],
  ];
  return ring.map((p1, i) => {
    const p2 = ring[(i + 1) % ring.length];
    const scx = (cx + p1[0] + p2[0]) / 3;
    const scy = (cy + p1[1] + p2[1]) / 3;
    return { points: [[cx, cy], p1, p2], cx: scx, cy: scy };
  });
}

const SHARDS_16 = build16Shards();

/**
 * PRD-REV2 D2 & D3 #9: GlassShatter — procedural crack web (evolvePath) + 16 3D flying triangular shards.
 */
export const GlassShatterLayer: React.FC<{
  crackProgress: number; // 0..1 during anticipation/early action
  shatterProgress: number; // 0..1 exploding shards outward
  seed: string;
  outgoing: React.ReactNode;
}> = ({ crackProgress, shatterProgress, seed, outgoing }) => {
  const stage = useStage();
  const cxPx = stage.W * 0.5;
  const cyPx = stage.H * 0.44;

  // Render procedural white glass fracture lines using @remotion/paths evolvePath
  const showCracks = crackProgress > 0.02 && shatterProgress < 0.45;
  const crackOpacity = Math.max(0, 1 - shatterProgress * 2.5);

  return (
    <AbsoluteFill style={{ perspective: 1400, overflow: "hidden", pointerEvents: "none" }}>
      {/* 16 triangular glass shards clipped from outgoing */}
      {SHARDS_16.map((shard, i) => {
        const dx = shard.cx - 50;
        const dy = shard.cy - 44;
        const len = Math.max(1, Math.hypot(dx, dy));
        const speed = 1.0 + random(`${seed}-sh-v-${i}`) * 0.95;
        const explodeX = (dx / len) * stage.W * 0.95 * shatterProgress * speed;
        const explodeY =
          (dy / len) * stage.H * 0.85 * shatterProgress * speed +
          shatterProgress * shatterProgress * 320;
        const rz = (random(`${seed}-sh-rz-${i}`) - 0.5) * 140 * shatterProgress;
        const rx = (random(`${seed}-sh-rx-${i}`) - 0.5) * 95 * shatterProgress;
        const ry = (random(`${seed}-sh-ry-${i}`) - 0.5) * 95 * shatterProgress;
        const sc = 1 + shatterProgress * (0.28 + random(`${seed}-sh-s-${i}`) * 0.35);
        const op = Math.max(0, 1 - Math.pow(shatterProgress, 1.8));
        const poly = shard.points.map(([px, py]) => `${px}% ${py}%`).join(", ");

        return (
          <AbsoluteFill
            key={i}
            style={{
              clipPath: `polygon(${poly})`,
              transformOrigin: `${shard.cx.toFixed(1)}% ${shard.cy.toFixed(1)}%`,
              transform: `translate3d(${explodeX.toFixed(1)}px, ${explodeY.toFixed(1)}px, 0) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${sc.toFixed(3)})`,
              opacity: op,
            }}
          >
            {outgoing}
            {/* Subtle white glass edge sheen on flying shards */}
            {shatterProgress > 0.02 && (
              <AbsoluteFill
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 48%, rgba(79,216,255,0.28) 100%)",
                  opacity: Math.min(0.8, shatterProgress * 1.4),
                  mixBlendMode: "screen",
                }}
              />
            )}
          </AbsoluteFill>
        );
      })}

      {/* Procedural evolvePath crack lines radiating from center */}
      {showCracks && (
        <svg
          width={stage.W}
          height={stage.H}
          viewBox={`0 0 ${stage.W} ${stage.H}`}
          style={{ position: "absolute", inset: 0, opacity: crackOpacity }}
        >
          {SHARDS_16.map((shard, i) => {
            const p1 = shard.points[1];
            const ex = (p1[0] / 100) * stage.W;
            const ey = (p1[1] / 100) * stage.H;
            const mx = (cxPx + ex) * 0.5 + (random(`${seed}-ck-mx-${i}`) - 0.5) * 65;
            const my = (cyPx + ey) * 0.5 + (random(`${seed}-ck-my-${i}`) - 0.5) * 65;
            const d = `M ${cxPx.toFixed(1)} ${cyPx.toFixed(1)} L ${mx.toFixed(1)} ${my.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;
            const ev = evolvePath(Math.min(1, crackProgress), d);
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="#ffffff"
                strokeWidth={i % 2 === 0 ? 4.5 : 2.5}
                strokeLinecap="round"
                strokeDasharray={ev.strokeDasharray}
                strokeDashoffset={ev.strokeDashoffset}
                opacity={0.92}
              />
            );
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

/**
 * PRD-REV2 D2 & D3 #10: LiquidWipe — 7 organic metaball/goo circles revealing incoming smoothly.
 */
export const LiquidWipeLayer: React.FC<{
  progress: number; // 0..1
  seed: string;
  incoming: React.ReactNode;
}> = ({ progress, seed, incoming }) => {
  const stage = useStage();
  const maskId = `liquid-mask-${seed.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const gooId = `liquid-goo-${seed.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  // 7 seeded goo circles sweeping upward/outward to cover 100% of 1080x1920
  const blobs = Array.from({ length: 7 }, (_, i) => {
    const bx = stage.W * (0.12 + (i / 6) * 0.76) + (random(`${seed}-lq-x-${i}`) - 0.5) * 90;
    const byStart = stage.H * (0.20 + random(`${seed}-lq-y-${i}`) * 0.65);
    const delay = random(`${seed}-lq-d-${i}`) * 0.22;
    const localP = Math.max(0, Math.min(1, (progress - delay) / Math.max(0.15, 1 - delay)));
    const eased = 1 - Math.pow(1 - localP, 2.4);
    const r = eased * (920 + random(`${seed}-lq-r-${i}`) * 460);
    const by = byStart - eased * 120;
    return { bx, by, r };
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* SVG defs providing gooey metaball alpha mask */}
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
      >
        <defs>
          <filter id={gooId} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="36" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -10"
              result="goo"
            />
          </filter>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={stage.W} height={stage.H}>
            <rect x="0" y="0" width={stage.W} height={stage.H} fill="black" />
            <g filter={`url(#${gooId})`}>
              {blobs.map((b, i) => (
                <circle key={i} cx={b.bx.toFixed(1)} cy={b.by.toFixed(1)} r={b.r.toFixed(1)} fill="white" />
              ))}
            </g>
          </mask>
        </defs>
      </svg>

      {/* Incoming scene revealed cleanly through the 7-blob gooey mask */}
      <AbsoluteFill
        style={{
          mask: `url(#${maskId})`,
          WebkitMask: `url(#${maskId})`,
        }}
      >
        {incoming}
      </AbsoluteFill>

      {/* Luminous liquid edge rings tracing the metaball wave front */}
      {progress > 0.04 && progress < 0.92 && (
        <svg
          width={stage.W}
          height={stage.H}
          viewBox={`0 0 ${stage.W} ${stage.H}`}
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            mixBlendMode: "screen",
            opacity: Math.sin(progress * Math.PI) * 0.65,
          }}
        >
          {blobs.map((b, i) => (
            <circle
              key={i}
              cx={b.bx.toFixed(1)}
              cy={b.by.toFixed(1)}
              r={Math.max(0, b.r - 12).toFixed(1)}
              fill="none"
              stroke={i % 2 === 0 ? "#8ce8ff" : "#ffffff"}
              strokeWidth={10}
              opacity={0.7}
            />
          ))}
        </svg>
      )}
    </AbsoluteFill>
  );
};
