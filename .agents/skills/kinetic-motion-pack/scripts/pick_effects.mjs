#!/usr/bin/env node
/**
 * pick_effects.mjs — pilih kamera / transisi / tipografi dari catalog/catalog.json berdasarkan profil lagu.
 *
 * Contoh:
 *   node pick_effects.mjs --genre "pop indonesia" --mood galau --bpm 72 --energy 2
 *   node pick_effects.mjs --genre edm --mood energetic --bpm 128 --energy 5 --sections intro,verse,prechorus,drop,verse,drop,outro --text
 *   node pick_effects.mjs --genre hiphop --mood dark --bpm 140 --vibe am-edit --text
 *
 * Opsi:
 *   --genre   genre utama (alias Indonesia/Inggris dikenali; boleh beberapa dipisah koma/spasi, yang pertama dianggap utama)
 *   --mood    suasana utama (sad, romantic, happy, energetic, dark, dreamy, nostalgic, angry, calm, playful, epic, tense)
 *   --bpm     tempo (opsional; dipakai untuk menaikkan/menurunkan energi bila --energy tidak diberikan)
 *   --energy  1..5 (opsional; 1 sangat tenang, 5 sangat agresif)
 *   --vibe    paket gaya opsional (mis. am-edit; memberi bonus kuat pada efek & gaya tipografi bertag vibes cocok)
 *   --sections daftar bagian lagu dipisah koma (default: struktur pop standar). Role valid: intro, verse, prechorus, chorus, drop, bridge, outro
 *   --seed    angka untuk variasi hasil yang tetap (default: dari genre+mood+bpm)
 *   --catalog path ke catalog.json (default: ../catalog/catalog.json)
 *   --text    cetak ringkasan yang mudah dibaca, bukan JSON
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => {
  if (a.startsWith('--')) { const k = a.slice(2); const v = arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true; acc.push([k, v]); }
  return acc;
}, []));

const catPath = args.catalog || path.join(here, '..', 'catalog', 'catalog.json');
const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
const { genres: GENRES, moods: MOODS, aliases } = cat.profiles;

const norm = (raw, list, alias) => {
  if (!raw || raw === true) return null;
  const s = String(raw).toLowerCase().trim();
  if (alias[s]) return alias[s];
  for (const tok of s.split(/[,/]+|\s+/)) {            // coba tiap kata; yang pertama cocok menang
    if (list.includes(tok)) return tok;
    if (alias[tok]) return alias[tok];
  }
  for (const k of Object.keys(alias)) if (s.includes(k)) return alias[k];
  return list.includes(s) ? s : null;
};

const VIBE_ALIASES = {
  am: 'am-edit',
  'am edit': 'am-edit',
  'alight motion': 'am-edit',
  alightmotion: 'am-edit',
  velocity: 'am-edit',
  'velocity edit': 'am-edit',
  'jedag-jedug': 'am-edit',
  jj: 'am-edit',
};
const rawVibe = args.vibe && args.vibe !== true ? String(args.vibe).toLowerCase().trim() : null;
const vibe = rawVibe ? (VIBE_ALIASES[rawVibe] || rawVibe) : null;

const genre = norm(args.genre, GENRES, aliases.genres) || 'pop';
const mood = norm(args.mood, MOODS, aliases.moods) || 'happy';
const bpm = Number(args.bpm) || null;
let energy = Number(args.energy);
if (!energy) {                                          // tebak dari BPM + mood bila tidak diberikan
  energy = bpm ? (bpm < 70 ? 1.5 : bpm < 95 ? 2.5 : bpm < 120 ? 3.2 : bpm < 140 ? 4 : 4.6) : 3;
  if (['energetic', 'angry', 'epic'].includes(mood)) energy += 0.7;
  if (['calm', 'sad', 'nostalgic'].includes(mood)) energy -= 0.5;
}
energy = Math.min(5, Math.max(1, energy));

// PRNG deterministik untuk tie-break (tanpa --vibe seed tetap identik agar perilaku lama tidak berubah)
const seedStr = String(args.seed ?? (vibe ? `${genre}|${mood}|${bpm}|${vibe}` : `${genre}|${mood}|${bpm}`));
let h = 2166136261; for (const c of seedStr) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
const rnd = () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const DEFAULT = 'intro,verse,prechorus,chorus,verse,prechorus,chorus,bridge,chorus,outro';
const sections = String(args.sections && args.sections !== true ? args.sections : DEFAULT).split(',').map(s => s.trim()).filter(Boolean);
const OFFSET = { intro: -1, verse: 0, prechorus: 0.8, chorus: 1.2, drop: 1.6, bridge: -0.6, outro: -1 };

function score(e, ctx, used) {
  let s = 0;
  s += e.genres.includes('*') ? 1 : e.genres.includes(ctx.genre) ? 3 : -2.5;
  s += e.moods.includes('*') ? 0.5 : e.moods.includes(ctx.mood) ? 2.5 : -1.5;
  const [lo, hi] = e.energy; const d = ctx.energy < lo ? lo - ctx.energy : ctx.energy > hi ? ctx.energy - hi : 0;
  s += d === 0 ? 2 : -2 * d;
  s += e.roles.includes(ctx.role) ? 2 : -6;
  s -= Math.abs(e.intensity - ctx.energy) * 0.7;
  if (vibe && Array.isArray(e.vibes) && e.vibes.includes(vibe)) s += 4.5;
  s -= Math.min(used.count[e.id] || 0, 3) * 1.0;
  if (used.last === e.id) s -= 8;
  if (e.once && (used.count[e.id] || 0) > 0) s -= 99;
  return s + rnd() * 0.6;
}
function pick(kind, layerFilter, ctx, used) {
  const pool = cat.effects.filter(e => e.kind === kind && (!layerFilter || layerFilter.includes(e.layer)));
  const ranked = pool.map(e => ({ e, s: score(e, ctx, used) })).sort((a, b) => b.s - a.s);
  return ranked[0];
}
const mkUsed = () => ({ count: {}, last: null });
const mark = (u, id) => { u.count[id] = (u.count[id] || 0) + 1; u.last = id; };

// gaya tipografi untuk seluruh lagu
const styleRank = cat.typographyStyles.map(st => ({
  st,
  s: (st.genres.includes(genre) ? 3 : 0)
    + (st.moods.includes(mood) ? 2.5 : 0)
    + (vibe && (st.id === vibe || (Array.isArray(st.vibes) && st.vibes.includes(vibe))) ? 6 : 0)
    + rnd() * 0.4,
})).sort((a, b) => b.s - a.s);
const style = styleRank[0].st, alt = styleRank[1]?.st;

const uBase = mkUsed(), uAcc = mkUsed(), uTr = mkUsed(), uTa = mkUsed(), uCont = mkUsed();
const plan = sections.map((role, i) => {
  const en = Math.min(5, Math.max(1, energy + (OFFSET[role] ?? 0)));
  const ctx = { genre, mood, energy: en, role };
  const base = pick('camera', ['base'], ctx, uBase); mark(uBase, base.e.id);
  const camera = [base.e];
  if (en >= 3 && ['prechorus', 'chorus', 'drop'].includes(role)) {
    const acc = pick('camera', ['accent'], ctx, uAcc);
    if (acc.s > 3) { camera.push(acc.e); mark(uAcc, acc.e.id); }
  }
  let transitionIn = null;
  if (i > 0) { const t = pick('transition', null, ctx, uTr); transitionIn = t.e; mark(uTr, t.e.id); }
  // tipografi: animasi masuk utama (hanya yang di gaya terpilih mendapat bonus)
  const taPool = cat.effects.filter(e => e.kind === 'type-anim' && ['reveal', 'text', 'style'].includes(e.layer));
  const ta = taPool.map(e => ({ e, s: score(e, ctx, uTa) + (style.anims.includes(e.id) ? 2 : 0) })).sort((a, b) => b.s - a.s)[0];
  mark(uTa, ta.e.id);
  let cont = null;
  if (en >= 3) { const c = pick('type-anim', ['continuous'], ctx, uCont); if (c.s > 4) { cont = c.e; mark(uCont, c.e.id); } }
  return { index: i, role, energy: +en.toFixed(1), camera: camera.map(c => c.id), cameraUse: camera.map(c => c.use),
    transitionIn: transitionIn?.id ?? null, transitionUse: transitionIn?.use ?? null,
    typeReveal: ta.e.id, typeRevealUse: ta.e.use, typeContinuous: cont?.id ?? null };
});

// Pilih satu grading dan satu overlay untuk keseluruhan lagu (dijalankan setelah loop section agar PRNG lama tidak bergeser)
const songCtx = { genre, mood, energy, role: energy >= 3.5 ? 'chorus' : 'verse' };
const gradePick = pick('grade', null, songCtx, mkUsed())?.e ?? null;
const overlayPick = pick('overlay', null, songCtx, mkUsed())?.e ?? null;

const out = { profile: { genre, mood, bpm, energy: +energy.toFixed(1), ...(vibe ? { vibe } : {}) },
  typographyStyle: { id: style.id, name: style.name, fonts: style.fonts, case: style.case, tracking: style.tracking, layout: style.layout, palette: style.palette, alternative: alt?.id },
  grade: gradePick ? { id: gradePick.id, use: gradePick.use, note: gradePick.note } : null,
  overlay: overlayPick ? { id: overlayPick.id, use: overlayPick.use, note: overlayPick.note } : null,
  sections: plan,
  notes: ['Tidak ada transisi yang sama dua kali berturut-turut (sudah dihindari).', 'dollyZoom maksimal sekali per video.', 'Sinkronkan titik potong dengan beat: KMP.beats(bpm, offset).at(n).'] };

if (args.text) {
  console.log(`Profil: genre=${genre}, mood=${mood}, bpm=${bpm ?? '?'}, energi=${out.profile.energy}${vibe ? `, vibe=${vibe}` : ''}`);
  console.log(`Gaya tipografi: ${style.name} — font ${style.fonts.display} + ${style.fonts.support}; ${style.layout}`);
  if (gradePick || overlayPick) {
    console.log(`Grading & overlay: grade=${gradePick?.id ?? '-'} (${gradePick?.use ?? '-'}) | overlay=${overlayPick?.id ?? '-'} (${overlayPick?.use ?? '-'})`);
  }
  for (const s of plan) console.log(`${String(s.index + 1).padStart(2)}. ${s.role.padEnd(9)} e=${s.energy}  kamera: ${s.camera.join('+')}  | transisi masuk: ${s.transitionIn ?? '-'}  | teks: ${s.typeReveal}${s.typeContinuous ? '+' + s.typeContinuous : ''}`);
} else console.log(JSON.stringify(out, null, 2));
