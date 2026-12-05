/*! kinetic-motion-pack — deterministic motion helpers (camera / transitions / typography)
 * Semua fungsi murni terhadap waktu t (detik) agar renderer frame-by-frame menghasilkan output identik.
 * Pakai: <script src="motion.js"></script> lalu window.KMP
 */
(function (root) {
  'use strict';

  /* ---------- util ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, t0, dur) => clamp((t - t0) / dur);

  function cubicBezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = t => ((ax * t + bx) * t + cx) * t;
    const sy = t => ((ay * t + by) * t + cy) * t;
    const dx = t => (3 * ax * t + 2 * bx) * t + cx;
    return x => {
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
      let lo = 0, hi = 1; t = x;
      for (let i = 0; i < 24; i++) {
        const e = sx(t) - x;
        if (Math.abs(e) < 1e-5) break;
        if (e > 0) hi = t; else lo = t;
        t = (lo + hi) / 2;
      }
      return sy(t);
    };
  }

  const bounceOut = t => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  };

  const E = {
    linear: t => t,
    inCubic: t => t * t * t,
    outCubic: t => 1 - Math.pow(1 - t, 3),
    inOutCubic: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    inExpo: t => (t === 0 ? 0 : Math.pow(2, 10 * t - 10)),
    outExpo: t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    inOutExpo: t => (t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
    outBack: t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
    outElastic: t => (t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1),
    outBounce: bounceOut,
    snap: cubicBezier(0.16, 1, 0.3, 1),    // masuk cepat, mendarat panjang
    whip: cubicBezier(0.8, 0, 0.1, 1),     // pelan-kencang-pelan (whip pan)
    punch: cubicBezier(0.05, 0.9, 0.1, 1), // hantaman singkat
  };
  const ez = e => (typeof e === 'function' ? e : E[e] || E.outCubic);

  // noise 1D deterministik, hasil -1..1
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function noise1(x, seed = 0) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), o = seed * 57.3;
    return lerp(hash(i + o), hash(i + 1 + o), u) * 2 - 1;
  }

  /* ---------- beat grid ---------- */
  function beats(bpm, offset = 0) {
    const spb = 60 / bpm;
    const phase = t => { const x = (t - offset) / spb; return x - Math.floor(x); };
    return {
      spb,
      phase,                                           // 0..1 di dalam beat
      index: t => Math.floor((t - offset) / spb),      // nomor beat
      pulse: (t, k = 7) => Math.exp(-k * phase(t)),    // 1 tepat di beat lalu meluruh
      snap: t => offset + Math.round((t - offset) / spb) * spb, // beat terdekat
      at: n => offset + n * spb,                       // waktu beat ke-n
    };
  }

  // time remap: melambat ke `slow` di tengah jendela [t0,t1], kembali normal. Hasil dipakai sebagai waktu animasi.
  function ramp(t, t0, t1, slow = 0.25) {
    const L = t1 - t0;
    if (t <= t0) return t;
    const k = 1 - slow;
    if (t >= t1) return t - k * (2 * L / Math.PI);
    const u = (t - t0) / L;
    return t - k * (L / Math.PI) * (1 - Math.cos(Math.PI * u));
  }

  /* ---------- CAMERA ---------- */
  const DEF = { x: 0, y: 0, s: 1, rot: 0, rx: 0, ry: 0, blur: 0, persp: 1400 };
  function combine(a, b) {
    if (!b) return a;
    a.x += b.x || 0; a.y += b.y || 0; a.rot += b.rot || 0;
    a.rx += b.rx || 0; a.ry += b.ry || 0; a.blur += b.blur || 0;
    if (b.s != null) a.s *= b.s;
    if (b.persp != null) a.persp = b.persp;
    return a;
  }

  // setiap move: (opsi) => (p 0..1, t detik) => state parsial
  const camera = {
    pushIn: (o = {}) => { const e = ez(o.ease || 'outCubic'), a = o.amount ?? 0.08; return p => ({ s: 1 + a * e(p) }); },
    pullOut: (o = {}) => { const e = ez(o.ease || 'outCubic'), a = o.amount ?? 0.1; return p => ({ s: 1 + a * (1 - e(p)) }); },
    drift: (o = {}) => {
      const ax = o.ax ?? 18, ay = o.ay ?? 26, f = o.freq ?? 0.35, sd = o.seed ?? 1;
      return (p, t) => ({ x: ax * noise1(t * f, sd), y: ay * noise1(t * f, sd + 9) });
    },
    handheld: (o = {}) => {
      const a = o.amp ?? 6, f = o.freq ?? 2.2, sd = o.seed ?? 3;
      return (p, t) => ({ x: a * noise1(t * f, sd), y: a * noise1(t * f, sd + 4), rot: a * 0.08 * noise1(t * f * 0.7, sd + 8) });
    },
    roll: (o = {}) => { const e = ez(o.ease || 'inOutCubic'), d = o.deg ?? 2; return p => ({ rot: d * e(p) }); },
    orbit: (o = {}) => { const e = ez(o.ease || 'inOutCubic'), d = o.deg ?? 14; return p => ({ ry: d * e(p), x: -d * 6 * e(p) }); },
    tilt: (o = {}) => { const e = ez(o.ease || 'inOutCubic'), d = o.deg ?? 10; return p => ({ rx: d * e(p) }); },
    whipPan: (o = {}) => {
      const dist = o.dist ?? 1080, mb = o.blur ?? 40, e = ez(o.ease || 'whip');
      return p => ({ x: -dist * e(p), blur: mb * Math.sin(Math.PI * p) });
    },
    snapZoom: (o = {}) => {
      const a = o.amount ?? 0.18, inward = o.dir === 'in';
      return p => ({ s: 1 + a * (inward ? E.inExpo(p) : 1 - E.outExpo(p)) });
    },
    beatPunch: (o = {}) => {
      const b = beats(o.bpm, o.offset || 0), a = o.amount ?? 0.035, k = o.decay ?? 7;
      return (p, t) => ({ s: 1 + a * b.pulse(t, k) });
    },
    hit: (o = {}) => { // guncangan singkat di tiap beat
      const b = beats(o.bpm, o.offset || 0), a = o.amp ?? 14, k = o.decay ?? 12;
      return (p, t) => { const m = a * b.pulse(t, k); return { x: m * noise1(t * 45, 2), y: m * noise1(t * 45, 6), rot: m * 0.02 * noise1(t * 40, 9) }; };
    },
    sway: (o = {}) => { // ayunan pelan seperti kapal
      const d = o.deg ?? 0.8, per = o.period ?? 6;
      return (p, t) => ({ rot: d * Math.sin(2 * Math.PI * t / per), x: 14 * Math.sin(2 * Math.PI * t / (per * 1.3)) });
    },
    dutch: (o = {}) => { const e = ez(o.ease || 'snap'), d = o.deg ?? 7; return p => ({ rot: d * e(p) }); },
    spiral: (o = {}) => { const e = ez(o.ease || 'inOutCubic'), d = o.deg ?? 8, a = o.amount ?? 0.12; return p => ({ rot: d * e(p), s: 1 + a * e(p) }); },
    dollyZoom: (o = {}) => { // butuh anak elemen dengan translateZ berbeda (lihat references/camera.md)
      const e = ez(o.ease || 'inOutCubic'), from = o.from ?? 1800, to = o.to ?? 450;
      return p => ({ persp: lerp(from, to, e(p)) });
    },
  };

  // shots: [{t0, t1, moves:[fn...], hold:true?}] — boleh tumpang tindih; hold = tahan state akhir setelah t1
  function rig(shots) {
    return t => {
      const st = Object.assign({}, DEF);
      for (const sh of shots) {
        if (t < sh.t0) continue;
        let p;
        if (t > sh.t1) { if (!sh.hold) continue; p = 1; } else p = (t - sh.t0) / (sh.t1 - sh.t0);
        for (const m of sh.moves) combine(st, m(p, t));
      }
      return st;
    };
  }
  function applyCamera(el, st) {
    el.style.transformStyle = 'preserve-3d';
    el.style.transformOrigin = '50% 50%';
    el.style.transform = `perspective(${st.persp}px) translate3d(${st.x}px,${st.y}px,0) rotateX(${st.rx}deg) rotateY(${st.ry}deg) rotateZ(${st.rot}deg) scale(${st.s})`;
    el.style.filter = st.blur > 0.05 ? `blur(${st.blur.toFixed(2)}px)` : 'none';
  }

  /* ---------- TRANSITIONS ---------- */
  // Layer A (keluar) di bawah, layer B (masuk) di atas, keduanya position:absolute; inset:0. overlay opsional untuk flash.
  const resetEl = el => { const s = el.style; s.opacity = 1; s.transform = 'none'; s.filter = 'none'; s.clipPath = 'none'; s.visibility = 'visible'; };
  const put = (el, o) => { resetEl(el); if (o) Object.assign(el.style, o); };
  const CHROMA = a => `drop-shadow(${a}px 0 0 rgba(255,0,70,.75)) drop-shadow(${-a}px 0 0 rgba(0,210,255,.75))`;
  const dirVec = (d, W, H) => ({ left: [W, 0], right: [-W, 0], up: [0, H], down: [0, -H] }[d] || [W, 0]);
  const cornersMax = (cx, cy, W, H, f) => Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => f(x - cx, y - cy)));

  const trans = {
    dissolve: p => { const e = E.inOutCubic(p); return { a: { opacity: 1 - e }, b: { opacity: e } }; },

    slide: (p, o) => {
      const e = ez(o.ease || 'snap')(p), [dx, dy] = dirVec(o.dir || 'left', o.w, o.h);
      return { a: { transform: `translate(${-dx * e * 0.3}px,${-dy * e * 0.3}px)`, opacity: 1 - e * 0.5 },
               b: { transform: `translate(${dx * (1 - e)}px,${dy * (1 - e)}px)` } };
    },

    maskWipe: (p, o) => {
      const e = ez(o.ease || 'snap')(p), r = (1 - e) * 100;
      const c = { up: `inset(${r}% 0 0 0)`, down: `inset(0 0 ${r}% 0)`, left: `inset(0 0 0 ${r}%)`, right: `inset(0 ${r}% 0 0)` }[o.dir || 'up'];
      return { a: {}, b: { clipPath: c } };
    },

    diamondIris: (p, o) => {
      const e = ez(o.ease || 'inOutExpo')(p), cx = o.cx ?? o.w / 2, cy = o.cy ?? o.h / 2;
      const R = cornersMax(cx, cy, o.w, o.h, (dx, dy) => Math.abs(dx) + Math.abs(dy)), r = R * e;
      return { a: {}, b: { clipPath: `polygon(${cx}px ${cy - r}px, ${cx + r}px ${cy}px, ${cx}px ${cy + r}px, ${cx - r}px ${cy}px)` } };
    },

    circleIris: (p, o) => {
      const e = ez(o.ease || 'inOutExpo')(p), cx = o.cx ?? o.w / 2, cy = o.cy ?? o.h / 2;
      const R = cornersMax(cx, cy, o.w, o.h, Math.hypot);
      return { a: {}, b: { clipPath: `circle(${R * e}px at ${cx}px ${cy}px)` } };
    },

    whipPan: (p, o) => {
      const e = E.whip(p), W = o.w, v = o.vertical, mb = (o.blur ?? 36) * Math.sin(Math.PI * p);
      const mv = k => (v ? `translateY(${k * o.h}px)` : `translateX(${k * W}px)`);
      return { a: { transform: `${mv(-e)} skewX(${-8 * Math.sin(Math.PI * p)}deg)`, filter: `blur(${mb}px)` },
               b: { transform: `${mv(1 - e)} skewX(${8 * Math.sin(Math.PI * p)}deg)`, filter: `blur(${mb}px)` } };
    },

    zoomThrough: (p, o) => {
      const e = E.inOutExpo(p), mb = (o.blur ?? 24) * Math.sin(Math.PI * p);
      return { a: { transform: `scale(${1 + 3 * e})`, opacity: clamp(1 - e * 1.4), filter: `blur(${mb}px)` },
               b: { transform: `scale(${0.55 + 0.45 * e})`, opacity: clamp(e * 1.6), filter: `blur(${mb}px)` } };
    },

    glitch: (p, o) => {
      const k = Math.floor(p * (o.steps ?? 18)), amp = Math.sin(Math.PI * p), swap = p > 0.5;
      const st = { transform: `translateX(${noise1(k * 3.1, 5) * 60 * amp}px) skewX(${noise1(k * 2.3, 8) * 14 * amp}deg)`, filter: CHROMA(14 * amp) };
      return { a: { ...st, opacity: swap ? 0 : 1 }, b: { ...st, opacity: swap ? 1 : 0 } };
    },

    flash: (p, o) => {
      const swap = p > 0.5;
      return { a: { opacity: swap ? 0 : 1 }, b: { opacity: swap ? 1 : 0 },
               overlay: { opacity: Math.pow(Math.sin(Math.PI * p), 2), background: o.color || '#fff' } };
    },

    bars: (p, o) => { // venetian: N bar horizontal membuka bergantian
      const n = o.n ?? 8, bh = o.h / n, stag = 0.5, rects = [];
      for (let i = 0; i < n; i++) {
        const q = ez(o.ease || 'snap')(clamp((p - (i / n) * stag) / (1 - stag)));
        if (q <= 0) continue;
        const w = o.w * q, x = i % 2 ? o.w - w : 0;
        rects.push(`M${x} ${i * bh}h${w}v${bh}h${-w}z`);
      }
      return { a: {}, b: { clipPath: rects.length ? `path("${rects.join('')}")` : 'inset(100% 0 0 0)' } };
    },

    splitOpen: (p, o) => { // pita terbuka dari tengah
      const r = (1 - ez(o.ease || 'inOutExpo')(p)) * 50;
      return { a: {}, b: { clipPath: o.vertical ? `inset(0 ${r}% 0 ${r}%)` : `inset(${r}% 0 ${r}% 0)` } };
    },

    diagWipe: (p, o) => { // sapuan diagonal
      const e = ez(o.ease || 'snap')(p), off = o.w * 0.4, xt = e * (o.w + off), xb = xt - off;
      const pts = o.flip ? [[o.w, 0], [o.w - xt, 0], [o.w - xb, o.h], [o.w, o.h]] : [[0, 0], [xt, 0], [xb, o.h], [0, o.h]];
      return { a: {}, b: { clipPath: `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(',')})` } };
    },

    spinZoom: (p, o) => {
      const e = E.inOutExpo(p), mb = (o.blur ?? 18) * Math.sin(Math.PI * p);
      return { a: { transform: `rotate(${e * 90}deg) scale(${1 + 2.2 * e})`, opacity: clamp(1 - e * 1.3), filter: `blur(${mb}px)` },
               b: { transform: `rotate(${-(1 - e) * 90}deg) scale(${0.5 + 0.5 * e})`, opacity: clamp(e * 1.5), filter: `blur(${mb}px)` } };
    },

    smear: (p, o) => { // regang vertikal + blur lalu mendarat
      const e = E.inOutExpo(p), mb = (o.blur ?? 22) * Math.sin(Math.PI * p);
      return { a: { transform: `scaleY(${1 + e * 6})`, opacity: clamp(1 - e * 1.5), filter: `blur(${mb}px)` },
               b: { transform: `scaleY(${1 + (1 - e) * 6})`, opacity: clamp(e * 1.5), filter: `blur(${mb}px)` } };
    },
  };

  function applyTransition(L, name, p, o = {}) {
    o = Object.assign({ w: 1080, h: 1920 }, o);
    const ov = L.overlay;
    if (p <= 0) { put(L.a); put(L.b, { visibility: 'hidden' }); if (ov) ov.style.opacity = 0; return; }
    if (p >= 1) { put(L.b); put(L.a, { visibility: 'hidden' }); if (ov) ov.style.opacity = 0; return; }
    const r = trans[name](p, o);
    put(L.a, r.a); put(L.b, r.b);
    if (ov) { ov.style.opacity = r.overlay ? r.overlay.opacity : 0; if (r.overlay && r.overlay.background) ov.style.background = r.overlay.background; }
  }

  /* ---------- TYPOGRAPHY ---------- */
  function splitChars(el, o = {}) {
    const text = el.textContent; el.textContent = '';
    const inner = [];
    for (const ch of Array.from(text)) {
      const wrap = document.createElement('span');
      wrap.style.display = 'inline-block';
      if (o.mask) { wrap.style.overflow = 'hidden'; wrap.style.padding = '0.12em 0'; wrap.style.margin = '-0.12em 0'; wrap.style.verticalAlign = 'top'; }
      const s = document.createElement('span');
      s.textContent = ch === ' ' ? '\u00A0' : ch;
      s.style.display = 'inline-block'; s.style.willChange = 'transform';
      wrap.appendChild(s); el.appendChild(wrap); inner.push(s);
    }
    return inner;
  }

  const presets = {
    rise: (q, e) => ({ transform: `translateY(${(1 - e) * 112}%)`, opacity: 1 }),
    slam: (q) => { const e = E.outBack(q); return { transform: `scale(${1 + (1 - e) * 1.6})`, opacity: clamp(q * 5) }; },
    flip: (q, e) => ({ transform: `perspective(600px) rotateX(${(1 - e) * -90}deg)`, opacity: clamp(q * 3) }),
    blur: (q, e) => ({ transform: `translateY(${(1 - e) * 24}px)`, filter: `blur(${(1 - e) * 16}px)`, opacity: clamp(q * 2) }),
    drop: (q) => ({ transform: `translateY(${-(1 - E.outBounce(q)) * 900}px)`, opacity: q > 0 ? 1 : 0 }),
    stretch: (q, e) => ({ transform: `scaleY(${1 + (1 - e) * 3}) translateY(${-(1 - e) * 40}%)`, filter: `blur(${(1 - e) * 10}px)`, opacity: clamp(q * 4) }),
    skew: (q, e) => ({ transform: `translateX(${(1 - e) * -60}%) skewX(${(1 - e) * -20}deg)`, opacity: clamp(q * 3) }),
  };

  // reveal(spans, t, t0, {preset, each, dur, out})
  function reveal(spans, t, t0, o = {}) {
    const each = o.each ?? 0.035, dur = o.dur ?? 0.5, f = presets[o.preset || 'rise'], e = ez(o.ease || 'snap');
    spans.forEach((s, i) => {
      let q = prog(t, t0 + i * each, dur);
      if (o.out) q = 1 - q;
      const st = f(q, e(q));
      s.style.opacity = q <= 0 ? 0 : (st.opacity ?? 1);
      s.style.transform = st.transform || 'none';
      s.style.filter = st.filter || 'none';
    });
  }

  const typo = {
    splitChars, reveal, presets,
    typewriter: (text, t, t0, cps = 18, caret = true) => {
      const a = Array.from(text), n = Math.floor(clamp((t - t0) * cps, 0, a.length));
      return a.slice(0, n).join('') + (caret && (n < a.length || Math.floor(t * 2) % 2 === 0) ? '|' : '');
    },
    wave: (spans, t, o = {}) => { // gelombang terus-menerus
      const amp = o.amp ?? 14, f = o.freq ?? 0.8, ph = o.phase ?? 0.12;
      spans.forEach((s, i) => { s.style.transform = `translateY(${amp * Math.sin(2 * Math.PI * (f * t - i * ph))}px)`; });
    },
    jitter: (spans, t, o = {}) => { // getar per huruf pada fps rendah (gaya stop-motion/glitch)
      const amp = o.amp ?? 4, fps = o.fps ?? 12, k = Math.floor(t * fps), sd = o.seed ?? 0;
      spans.forEach((s, i) => { s.style.transform = `translate(${(hash(k * 3.3 + i + sd) - .5) * 2 * amp}px,${(hash(k * 5.1 + i * 2 + sd) - .5) * 2 * amp}px)`; });
    },
    tracking: (el, t, t0, dur, from = 0.4, to = -0.02, ease = 'snap') => { el.style.letterSpacing = `${lerp(from, to, ez(ease)(prog(t, t0, dur)))}em`; },
    weight: (el, p, from = 100, to = 900) => { el.style.fontVariationSettings = `'wght' ${Math.round(lerp(from, to, p))}`; },
    fillRise: (el, p, color = '#111', stroke = 3) => { // outline lalu terisi dari bawah
      el.style.webkitTextStroke = `${stroke}px ${color}`;
      el.style.color = 'transparent';
      el.style.backgroundImage = `linear-gradient(to top, ${color} ${p * 100}%, transparent ${p * 100}%)`;
      el.style.webkitBackgroundClip = 'text'; el.style.backgroundClip = 'text';
    },
    scramble: (final, p, seed = 0, glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+/<>') => {
      const chars = Array.from(final), n = chars.length;
      return chars.map((c, i) => {
        if (c === ' ' || p >= (i + 1) / (n + 1) * 0.85 + 0.15) return c;
        return glyphs[Math.floor(hash(Math.floor(p * 30) * 7.7 + i * 13.1 + seed) * glyphs.length)];
      }).join('');
    },
    fitWidth: (el, targetW) => { // ukuran font agar kata memenuhi lebar target
      el.style.display = 'inline-block'; el.style.whiteSpace = 'nowrap'; el.style.fontSize = '100px';
      const w = el.getBoundingClientRect().width || el.scrollWidth;
      el.style.fontSize = `${(100 * targetW) / w}px`;
    },
    beatPulse: (el, t, bpm, offset = 0, amount = 0.04) => { el.style.transform = `scale(${1 + amount * beats(bpm, offset).pulse(t)})`; },
    marquee: (el, t, speed = 120, loopW = 1080) => { el.style.transform = `translateX(${-((t * speed) % loopW)}px)`; }, // isi elemen diduplikasi 2x
  };

  root.KMP = { clamp, lerp, prog, cubicBezier, ease: E, ez, noise1, hash, beats, ramp, camera, rig, applyCamera, transitions: trans, applyTransition, type: typo };
})(typeof window !== 'undefined' ? window : globalThis);
