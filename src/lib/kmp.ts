import type React from "react";

export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const prog = (t: number, t0: number, dur: number): number =>
  dur <= 0 ? (t >= t0 ? 1 : 0) : clamp((t - t0) / dur);

export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-5) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 24; i++) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-5) break;
      if (e > 0) hi = t;
      else lo = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}

export const EASE = {
  linear: (t: number) => t,
  inCubic: (t: number) => t * t * t,
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inExpo: (t: number) => (t === 0 ? 0 : Math.pow(2, 10 * t - 10)),
  outExpo: (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOutExpo: (t: number) =>
    t === 0
      ? 0
      : t === 1
        ? 1
        : t < 0.5
          ? Math.pow(2, 20 * t - 10) / 2
          : (2 - Math.pow(2, -20 * t + 10)) / 2,
  outBack: (t: number) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
  snap: cubicBezier(0.16, 1, 0.3, 1),
  whip: cubicBezier(0.8, 0, 0.1, 1),
  punch: cubicBezier(0.05, 0.9, 0.1, 1),
} as const;

export type EaseName = keyof typeof EASE;

export const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function noise1(x: number, seed = 0): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const o = seed * 57.3;
  return lerp(hash(i + o), hash(i + 1 + o), u) * 2 - 1;
}

export function createBeats(bpm: number, offset = 0) {
  const spb = 60 / bpm;
  return {
    spb,
    at: (n: number) => offset + n * spb,
    index: (t: number) => Math.floor((t - offset) / spb),
    phase: (t: number) => {
      const m = ((t - offset) / spb) % 1;
      return m < 0 ? m + 1 : m;
    },
    pulse: (t: number, decay = 7) => {
      const ph = ((t - offset) / spb) % 1;
      const u = ph < 0 ? ph + 1 : ph;
      return Math.exp(-u * decay);
    },
  };
}

export interface CameraPose {
  x: number;
  y: number;
  z: number;
  s: number;
  rx: number;
  ry: number;
  rz: number;
  blur: number;
  persp: number;
}

export type CameraMoveId =
  | "pushIn"
  | "pullOut"
  | "drift"
  | "handheld"
  | "roll"
  | "orbit"
  | "beatPunch"
  | "snapZoom";

export function evalCameraMoves(
  moves: CameraMoveId[],
  t: number,
  t0: number,
  t1: number,
  bpm: number,
  beatOffset: number
): CameraPose {
  const p = prog(t, t0, t1 - t0);
  const B = createBeats(bpm, beatOffset);
  const out: CameraPose = { x: 0, y: 0, z: 0, s: 1, rx: 0, ry: 0, rz: 0, blur: 0, persp: 1200 };

  for (const m of moves) {
    switch (m) {
      case "pushIn":
        out.s += 0.075 * EASE.outCubic(p);
        break;
      case "pullOut":
        out.s += 0.085 * (1 - EASE.outCubic(p));
        break;
      case "drift":
        out.x += noise1(t * 0.35, 1) * 14;
        out.y += noise1(t * 0.35, 2) * 18;
        out.rz += noise1(t * 0.25, 3) * 0.65;
        break;
      case "handheld":
        out.x += noise1(t * 2.1, 4) * 5.5;
        out.y += noise1(t * 2.1, 5) * 5.5;
        out.rz += noise1(t * 1.9, 6) * 0.9;
        break;
      case "roll":
        out.rz += Math.sin(p * Math.PI) * 2.1;
        break;
      case "orbit":
        out.ry += (EASE.inOutCubic(p) - 0.5) * 9;
        out.x += (EASE.inOutCubic(p) - 0.5) * -42;
        break;
      case "beatPunch":
        // Catalog rule: beatPunch <= 0.06 scale to feel punchy without nausea
        out.s += 0.045 * B.pulse(t, 7.5);
        out.rz += (B.index(t) % 2 === 0 ? 1 : -1) * 0.65 * B.pulse(t, 8);
        break;
      case "snapZoom": {
        const zp = prog(t, t0, Math.min(0.45, (t1 - t0) * 0.35));
        out.s += 0.14 * (1 - EASE.snap(zp));
        break;
      }
    }
  }
  return out;
}

export function cameraPoseToTransform(cam: CameraPose): string {
  return `perspective(${cam.persp.toFixed(0)}px) translate3d(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px, ${cam.z.toFixed(1)}px) rotateX(${cam.rx.toFixed(2)}deg) rotateY(${cam.ry.toFixed(2)}deg) rotateZ(${cam.rz.toFixed(2)}deg) scale(${cam.s.toFixed(4)})`;
}

/**
 * Transitions allowed for this composition:
 * Dominant: whipPan, smear, zoomThrough (+ maskWipe, splitOpen, slide as verse variety).
 * Strictly excludes blacklisted `glitch` and `flash`.
 */
export type AllowedTransitionId =
  | "whipPan"
  | "smear"
  | "zoomThrough"
  | "maskWipe"
  | "splitOpen"
  | "slide"
  | "dissolve"
  | "circleIris";

export interface TransitionLayerStyles {
  /** Applied to wrapper around outgoing scene A (blur kept separate from clipPath!) */
  aBlurPx: number;
  aStyle: React.CSSProperties;
  /** Applied to wrapper around incoming scene B */
  bBlurPx: number;
  bClipPath?: string;
  bStyle: React.CSSProperties;
}

export function computeTransitionStyles(
  kind: AllowedTransitionId,
  pRaw: number,
  opts: { dir?: "left" | "right" | "up" | "down"; w?: number; h?: number } = {}
): TransitionLayerStyles {
  const p = clamp(pRaw);
  const w = opts.w ?? 1080;
  const h = opts.h ?? 1920;
  const dir = opts.dir ?? "left";

  if (kind === "whipPan") {
    const e = EASE.whip(p);
    const bell = Math.sin(Math.PI * p);
    const mb = 22 * bell;
    const isVert = dir === "up" || dir === "down";
    const sign = dir === "left" || dir === "up" ? -1 : 1;
    const shiftA = sign * e * (isVert ? h : w);
    const shiftB = shiftA - sign * (isVert ? h : w);
    const skew = sign * bell * 7;
    return {
      aBlurPx: mb,
      aStyle: {
        transform: isVert
          ? `translate3d(0, ${shiftA.toFixed(1)}px, 0) skewY(${(skew * 0.4).toFixed(2)}deg)`
          : `translate3d(${shiftA.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`,
        opacity: p < 0.92 ? 1 : 0,
      },
      bBlurPx: mb,
      bStyle: {
        transform: isVert
          ? `translate3d(0, ${shiftB.toFixed(1)}px, 0) skewY(${(skew * 0.4).toFixed(2)}deg)`
          : `translate3d(${shiftB.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`,
        opacity: p > 0.05 ? 1 : 0,
      },
    };
  }

  if (kind === "smear") {
    const e = EASE.inOutExpo(p);
    const bell = Math.sin(Math.PI * p);
    const mb = 18 * bell;
    return {
      aBlurPx: mb,
      aStyle: {
        transform: `scaleY(${(1 + e * 4.5).toFixed(3)}) scaleX(${(1 - e * 0.14).toFixed(3)})`,
        opacity: clamp(1 - e * 1.45),
      },
      bBlurPx: mb,
      bStyle: {
        transform: `scaleY(${(1 + (1 - e) * 4.5).toFixed(3)}) scaleX(${(1 - (1 - e) * 0.14).toFixed(3)})`,
        opacity: clamp(e * 1.45),
      },
    };
  }

  if (kind === "zoomThrough") {
    const e = EASE.inOutExpo(p);
    const bell = Math.sin(Math.PI * p);
    const mb = 16 * bell;
    return {
      aBlurPx: mb,
      aStyle: {
        transform: `scale(${(1 + e * 2.6).toFixed(4)})`,
        opacity: clamp(1 - e * 1.35),
      },
      bBlurPx: mb * 0.85,
      bStyle: {
        transform: `scale(${(0.42 + 0.58 * EASE.snap(p)).toFixed(4)})`,
        opacity: clamp((p - 0.12) * 1.8),
      },
    };
  }

  if (kind === "maskWipe") {
    const e = EASE.snap(p);
    const r = (1 - e) * 100;
    const clip =
      dir === "up"
        ? `inset(${r.toFixed(2)}% 0 0 0)`
        : dir === "down"
          ? `inset(0 0 ${r.toFixed(2)}% 0)`
          : dir === "right"
            ? `inset(0 ${r.toFixed(2)}% 0 0)`
            : `inset(0 0 0 ${r.toFixed(2)}%)`;
    return {
      aBlurPx: 0,
      aStyle: { transform: `scale(${(1 - e * 0.04).toFixed(4)})` },
      bBlurPx: 0,
      bClipPath: clip,
      bStyle: {},
    };
  }

  if (kind === "splitOpen") {
    const r = (1 - EASE.inOutExpo(p)) * 50;
    const isVert = dir === "left" || dir === "right";
    return {
      aBlurPx: 0,
      aStyle: { transform: `scale(${(1 - p * 0.04).toFixed(4)})` },
      bBlurPx: 0,
      bClipPath: isVert
        ? `inset(0 ${r.toFixed(2)}% 0 ${r.toFixed(2)}%)`
        : `inset(${r.toFixed(2)}% 0 ${r.toFixed(2)}% 0)`,
      bStyle: {},
    };
  }

  if (kind === "dissolve") {
    const e = EASE.inOutCubic(p);
    return {
      aBlurPx: 0,
      aStyle: { opacity: clamp(1 - e) },
      bBlurPx: 0,
      bStyle: { opacity: clamp(e) },
    };
  }

  if (kind === "circleIris") {
    const e = EASE.inOutExpo(p);
    const maxR = Math.hypot(w / 2, h / 2);
    return {
      aBlurPx: 0,
      aStyle: { transform: `scale(${(1 - e * 0.03).toFixed(4)})` },
      bBlurPx: 0,
      bClipPath: `circle(${(maxR * e).toFixed(1)}px at 50% 50%)`,
      bStyle: {},
    };
  }

  // slide with subtle parallax
  const e = EASE.snap(p);
  const isVert = dir === "up" || dir === "down";
  const sign = dir === "left" || dir === "up" ? -1 : 1;
  const dist = isVert ? h : w;
  return {
    aBlurPx: 0,
    aStyle: {
      transform: isVert
        ? `translate3d(0, ${(sign * e * dist * 0.35).toFixed(1)}px, 0)`
        : `translate3d(${(sign * e * dist * 0.35).toFixed(1)}px, 0, 0)`,
      opacity: clamp(1 - e * 0.6),
    },
    bBlurPx: 0,
    bStyle: {
      transform: isVert
        ? `translate3d(0, ${(-sign * (1 - e) * dist).toFixed(1)}px, 0)`
        : `translate3d(${(-sign * (1 - e) * dist).toFixed(1)}px, 0, 0)`,
    },
  };
}

export type TypeAnimPreset = "rise" | "slam" | "blur" | "skew" | "stretch" | "flip" | "typewriter" | "fillRise" | "velocityReveal";

export function evalCharAnimStyle(preset: TypeAnimPreset, qRaw: number): React.CSSProperties {
  const q = clamp(qRaw);
  if (q <= 0) {
    return { opacity: 0, transform: "translateY(40px)" };
  }
  const e = EASE.snap(q);
  switch (preset) {
    case "velocityReveal": {
      const v = EASE.snap(Math.pow(q, 0.72));
      const mb = q >= 0.92 ? 0 : (1 - v) * 12;
      return {
        transform: `translateY(${((1 - v) * 76).toFixed(1)}px) scale(${(1 + (1 - v) * 0.32).toFixed(4)})`,
        filter: mb > 0.2 ? `blur(${mb.toFixed(1)}px)` : undefined,
        opacity: clamp(q * 5),
      };
    }
    case "slam": {
      const eb = EASE.outBack(q);
      return {
        transform: `scale(${(1 + (1 - eb) * 1.45).toFixed(4)}) translateY(${((1 - eb) * 26).toFixed(1)}px)`,
        opacity: clamp(q * 5),
      };
    }
    case "flip":
      return {
        transform: `perspective(600px) rotateX(${((1 - e) * -88).toFixed(1)}deg)`,
        opacity: clamp(q * 3),
      };
    case "blur":
      return {
        transform: `translateY(${((1 - e) * 24).toFixed(1)}px)`,
        filter: q < 0.98 ? `blur(${((1 - e) * 14).toFixed(1)}px)` : undefined,
        opacity: clamp(q * 2.2),
      };
    case "stretch":
      return {
        transform: `scaleY(${(1 + (1 - e) * 2.4).toFixed(3)}) translateY(${(-(1 - e) * 32).toFixed(1)}%)`,
        opacity: clamp(q * 4),
      };
    case "skew":
      return {
        transform: `translateX(${((1 - e) * -55).toFixed(1)}%) skewX(${((1 - e) * -18).toFixed(1)}deg)`,
        opacity: clamp(q * 3),
      };
    case "rise":
    default:
      return {
        transform: `translateY(${((1 - e) * 108).toFixed(1)}%)`,
        opacity: clamp(q * 3),
      };
  }
}

export function typewriterText(text: string, t: number, t0: number, cps = 22, showCaret = true): string {
  const chars = Array.from(text);
  const n = Math.floor(clamp((t - t0) * cps, 0, chars.length));
  const blink = Math.floor(t * 2.4) % 2 === 0;
  const caret = showCaret && (n < chars.length || blink) ? "|" : "";
  return chars.slice(0, n).join("") + caret;
}
