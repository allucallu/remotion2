---
name: lyric-ui-hop-remotion
description: Builds fast-paced lyric videos where each lyric phrase lives inside a different fake app interface (music player, messages, file manager, AI prompt box, search page, typographic poster, 3D extruded word) with realistic micro-interactions and dive-zoom / flash / glitch transitions, using Remotion (React + TypeScript), rendered on GitHub Actions. Use when the user wants to create, extend, debug, preview, or render the "UI Hop" lyric video project, including typing animations, chat bubbles, cursor clicks, scene planning from lyrics, beat-synced transitions, or TikTok/Reels export. Do not use for handwritten-diary style videos, live-action editing, or non-Remotion tools.
---

# Lyric UI Hop (Remotion) — Agent Skill

## 1. Goal

Turn `audio + lyrics + timestamps` into a video where lyrics are **content inside app UIs** (a chat bubble, a folder name, a typed search query, a button label, a poster headline), hopping between apps with **dive-zoom / white-flash / glitch** transitions on the beat. Everything is data-driven; changing the song must not require changing component code.

## 2. Source of truth

- `PRD.md` in the project root is the full spec. **Read it completely before writing code**, and re-read the relevant section before each phase.
- If this file and `PRD.md` conflict, `PRD.md` wins. Report the conflict.
- Reply to the user in Indonesian. Code, identifiers, and comments in English.

## 3. Use / do not use

Use for anything in this project: scenes, transitions, planner, chunker, timing, rendering, debugging.
Do not use for the handwritten-diary concept, other frameworks, or editing existing video files.

## 4. Hard rules (violations are bugs)

### 4.1 Determinism
1. **Forbidden:** CSS `transition`, CSS `animation`, `@keyframes`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `Date.now()`, `Math.random()`.
2. All motion is a pure function of `useCurrentFrame()`.
3. Randomness only via `random(seed)` from `remotion` with stable string seeds (e.g. `random(`slice-${momentId}-${i}`)`).
4. **No cross-frame state.** Cursor paths, scrolling inertia, and camera moves are computed analytically from the frame or precomputed in `useMemo` for frames `0..N`.
5. Load fonts and wait for them (`loadFont` + `waitUntilDone` / `delayRender`) before measuring or laying out text. Use `@remotion/layout-utils`, never DOM measurement.
6. SVG filters are defined **once**. Animated filter attributes (e.g. displacement `scale`) may only change inside transitions/effects of ≤ 14 frames.
7. Avoid `backdrop-filter` and large blurs on many layers. Unmount scenes outside `[start − 12, end + 12]`.
8. Check the installed Remotion version's docs for exact API names; do not guess.

### 4.2 Content and legal rules
1. **No third-party logos, icons, screenshots, or wordmarks** (no real music-app, messaging-app, OS file-manager, search-engine, or AI-product branding). Build **generic look-alike UIs** with CSS/SVG: own app icons, own search wordmark ("Cari"), generic app names, Inter as UI font. Brand marks come only from the user's `public/brand/mark.svg`.
2. **Never write lyrics from memory or the web.** Use only the user's `lyrics.json`. Placeholder demos use clearly fake text.
3. **Never download audio, SFX, fonts with restrictive licenses, or brand assets.** If `public/audio/song.mp3` or `data/lyrics.json` is missing, stop and ask.
4. No AI image generation. Visuals come from CSS, SVG, code, and the user's own `cover.jpg` (or a generated gradient placeholder).
5. Lyric text and essential elements must stay inside `stage.safe` for the active format (`9:16`, `1:1`, `4:5`).
6. Frame 0 must show motion (LogoSting jitter or an already-animating first scene). Never an empty or static frame.

### 4.3 Code rules
- TypeScript `strict`; no `any` without a one-line reason.
- One component per file, ≤ ~200 lines. Constants in `core/constants.ts` / `core/theme.ts`.
- Layouts are relative to `useStage()` (`W`, `H`, `safe`); never hardcode pixel positions that only work in one format.
- Dependencies allowed: `remotion`, `@remotion/google-fonts`, `@remotion/paths`, `@remotion/noise`, `@remotion/layout-utils`, `@remotion/media-utils`, optionally `@remotion/motion-blur` (final render only). Ask before adding anything else.

## 5. Rendering rules (GitHub Actions only)

- **Never run `npx remotion render` locally.** Video renders happen via `.github/workflows/render.yml` (modes `still`, `draft`, `final`).
- Allowed locally: `remotion studio`, `tsc`, `validate-data`, and `remotion still` for **one frame per command**.
- Flow: commit + push → `gh workflow run render.yml -f mode=draft` → `gh run watch` → `gh run download <run-id> -D out/ci`. If `gh` is unavailable or unauthenticated, stop and ask the owner to run the workflow from the Actions tab.
- On failure: `gh run view <run-id> --log-failed`, fix, retry (max 3, then stop and explain).
- Keep `package-lock.json` committed; `out/` and `node_modules/` ignored; read data via static JSON import or `staticFile` so CI matches local.
- Do not commit rendered videos.

## 6. Workflow

Follow `PRD.md` §18 phase by phase (0 → 8). Do not start phase N+1 before phase N meets its Definition of Done.

Each phase:
1. **Plan** (≤ 15 lines; Planning mode for phases 0, 5, 6).
2. **Implement** only that phase.
3. **Verify visually** with `npx remotion still LyricUIHop out/x.png --frame=N` and *look at the image*. Never claim visual success without a rendered frame.
4. **Static checks:** `npx tsc --noEmit`, `npx tsx scripts/validate-data.ts`, forbidden-API grep (§10).
5. **Report** in the format of §11.

Mandatory owner review stops: after phase 0 (section map + alignment quality), phase 2 (scene look), phase 5 (transitions), phase 6 (scene plan).

When ambiguous: pick the simplest option consistent with PRD §2 and §7, record it as an assumption, continue.

## 7. Scene authoring rules

### 7.1 Words land on the vocal
Animation that *reveals* a word (bubble pop, typed character, click, folder rename) completes at `frame(word.start + offsetSec) − LEAD_FRAMES` with `LEAD_FRAMES = 2`. Each chunk is fully visible ≥ 10 frames before the scene leaves.

### 7.2 Typing helper
```ts
export function charFrames(words: LyricWord[], fps: number, offsetSec: number, lead = 2) {
  const out: { char: string; frame: number }[] = [];
  words.forEach((w, wi) => {
    const sf = Math.round((w.start + offsetSec) * fps) - lead;
    const ef = Math.max(sf + w.text.length, Math.round((w.end + offsetSec) * fps) - lead);
    [...w.text].forEach((c, i) =>
      out.push({ char: c, frame: sf + Math.round(((ef - sf) * i) / w.text.length) }));
    if (wi < words.length - 1) out.push({ char: ' ', frame: ef });
  });
  return out; // a char is visible when frame >= item.frame
}
```
Caret: always visible while typing; blinks every 15 frames afterwards. If a line has no word timestamps, split `[line.start, line.end − 0.1]` proportionally to character count.

### 7.3 Bubble pop and stack (Messages)
```ts
const pop = spring({ frame: frame - popFrame, fps, config: SPRING.pop });
// scale: 0.6 + 0.4 * pop ; translateY: 40 * (1 - pop)
// older bubbles: blur = Math.min(3, age * 0.9) px ; opacity = Math.max(0.5, 1 - age * 0.12)
// wrapper: perspective(1400px) rotateX(8deg) rotateZ(-4deg)
```
One chunk (1–3 words) = one bubble. Show a typing-dots bubble when the gap before the next line is ≥ 0.5 s.

### 7.4 Cursor and click
Quadratic bezier path (control point offset 60–120 px), 10–18 frames, `E.soft`. Click: cursor `scale 0.88` for 3 frames, target `scale 0.96`, ripple radius 0→56 px over 12 frames. The click lands on the revealed word's start frame (±2).

### 7.5 Extrude3D
Render `N = 28` copies (reduce to 18 if slow); copy `i` offset `(−1.3·i, +1.3·i)` px, color interpolated from side-light to side-dark; front copy yellow with a 2 px light stroke; wrapper `perspective(1400px) rotateY(sin(frame·0.06)·12deg) rotateX(−6deg)`.

### 7.6 Idle motion
Anything on screen > 0.5 s must move subtly (drift 0.5–1.5 px, scale 1→1.015, blinking caret, scroll drift). No frozen screens.

### 7.7 Depth
Non-active elements are blurred 1.5–6 px depending on the scene. **Active text is never blurred.**

## 8. Planner and transitions

### 8.1 Planner constraints (PRD §11)
- Moments last 1.5–3.5 s; merge lines < 1.2 s with the next, split lines > 4.0 s at the largest word gap.
- Scene priority: explicit `line.scene` → `keywords.json` match → section default rotation.
- Never the same scene twice in a row; never > 2 consecutive moments with the same `tone` (dark/light; `mid` neutralizes).
- Heavy scenes (`SearchPage`, `AIPrompt`, `FileManager`) need ≥ 1.8 s, otherwise fall back to `CleanType` / `Messages`.
- Max one `Extrude3D` per 8 s.
- Key word selection: explicit `keyWord`/`emphasis`, else longest non-stopword (≥ 4 letters).

### 8.2 Transition rules
- 8–18 frames; outgoing and incoming scenes both mounted during overlap.
- Start at the nearest beat before the next scene; finish ≥ 2 frames before its first word:
  ```
  start = min(snapToBeat(lastChunkEndFrame + 6), nextFirstWordFrame − duration − 2)
  ```
- Never the same transition twice in a row (registry enforces).
- Choose by tone: dark→light `whiteFlash`/`diveZoom`; light→dark `sliceGlitch`/`diveZoom`/`pixelStretch`; same-tone `slideShove`/`blurCross`/`windowPop`/`buttonFlood`.
- Each scene exposes `getAnchor()` for `diveZoom`.

### 8.3 diveZoom reference
```ts
const t = interpolate(frame, [s, s + 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E.snap });
// A: scale 1 + 6t², blur 18t px, opacity 1→0 over t∈[0.55,0.8], transformOrigin = anchor
// B: scale 1.5→1 and blur 12→0 over t∈[0.35,1], opacity 0→1 over t∈[0.4,0.7]
```

### 8.4 whiteFlash reference
Frames 0–4: A brightness 1→1.6 + slice glitch (3 frames) + white overlay 0→1; 4–6 full white (optional 3-frame mark flicker); 6–12 overlay 1→0 with B `scale 1.04→1`.

## 9. Camera

Per-scene rig `<SceneCamera>`: `perspective(1600px) rotateX rotateY rotateZ scale translate`, values per scene in PRD §12.1. Parallax layers: background 0.9, UI 1.0, cursor/foreground 1.1. Beat punch only in chorus/prechorus:
```ts
const since = frame - latestBeatFrameAtOrBefore(frame);
const k = spring({ frame: since, fps, config: SPRING.punch });
const zoomAdd = 0.018 * (1 - k);
```
Motion blur defaults to the cheap directional-blur approximation (`blur(v·0.25 px)`, max 24 px); `@remotion/motion-blur` only for the final render when `song.motionBlur` is true.

## 10. Verification commands

```bash
npx tsc --noEmit
npx tsx scripts/validate-data.ts
# must print nothing:
grep -rnE "Math\.random|Date\.now|setTimeout|setInterval|requestAnimationFrame|@keyframes|transition:|animation:" src/
# must print nothing (no third-party branding):
grep -rniE "spotify|imessage|finder|google|chatgpt|claude|openai|anthropic|apple" src/ public/
# one frame (local):
npx remotion still LyricUIHop out/f0000.png --frame=0
# video renders: GitHub Actions only (see §5)
```

Frames to inspect before closing a phase: frame 0; one mid-scene frame per scene type used; the 50% frame of each transition type used; one `PosterCard` and one `Extrude3D` peak frame; the last frame.

## 11. Report format (after every phase)

1. **Done:** 3–6 bullets.
2. **Evidence:** screenshots / command output actually produced.
3. **Assumptions.**
4. **Open issues + proposal.**
5. **Next.**

Keep it short; no large code blocks in reports.

## 12. Common pitfalls

- **Typed text drifts from the vocal:** `LEAD_FRAMES` or `offsetSec` is wrong, or per-word timing was ignored. Fix `offsetSec` first; never hand-edit individual timestamps to compensate a global offset.
- **Cursor or camera "forgets" position when scrubbing:** state was accumulated across frames. Make it analytic or precompute in `useMemo`.
- **Dive zoom looks flat:** missing `transformOrigin` at the anchor, or blur ramp absent.
- **Blank frame during a transition:** a scene unmounted too early; mount outgoing/incoming for `[start − 1, end + 1]`.
- **Flicker in grunge text:** displacement scale changes over too many frames or seeds are not frame-stable.
- **Everything feels the same:** planner ignored the tone-alternation or no-repeat rules.
- **Slow render:** too many blurred layers, 28-copy extrusion on many frames, or motion blur enabled. Reduce, then use `draft` mode.
- **Text outside safe area in 9:16:** layout used pixel constants instead of `stage.safe`.
- **Two renders differ:** hidden non-determinism; run the grep in §10.

## 13. Definition of Done (project)

- Lyrics appear within ±3 frames of timestamps (5 random lines).
- All lyric text inside `stage.safe`; contrast ≥ 7:1; each word fully readable ≥ 10 frames.
- Scenes alternate dark/light; no repeated scene or transition back-to-back; pace 1.5–3.5 s per scene.
- No third-party branding in `src/` or `public/` (except the owner's `public/brand/`).
- Final render succeeded on GitHub Actions: < 50 MB, duration = audio ± 0.1 s, two renders identical.

## 14. Revisi v2 (Addendum `PRD-REV2.md`)

`PRD-REV2.md` di root proyek menimpa aturan lama untuk hierarki teks, okupansi 9:16, ritme, dan sistem transisi:
- **Hierarki teks (`core/hierarchy.ts`, cek `scripts/check-hierarchy.ts`)**: `lyric >= 76 px` (H1), `meta <= 0.45 * lyric` dan `>= 26 px` (H2, hasil `SearchPage` ≤ 0.65×), `accent <= 1.6 * lyric` dan seluruh kalimat lirik tetap tampil `>= 0.6 * accent` (H3), elemen non-lirik tidak boleh lebih besar dari `lyric` (H4), label lirik `>= 0.9 * lyric` (H5).
- **Okupansi 9:16 (`scripts/check-frames.py`)**: bbox tinggi `>= 55%` tinggi `safe`, lebar `>= 80%` untuk scene tipografi (O1), pusat vertikal dalam `±10%` tinggi `safe` (O2), jendela UI full-bleed atau `>= 90%` lebar dengan kemiringan maksimal 2° (O3).
- **Ritme (`scripts/check-static.py`)**: tanpa segmen mati `>= 2.0 dtk` (< 0.8% diff) (P1), durasi scene maks. `4.0 dtk` (`PlayerNowPlaying` & `ExtrudeStack` maks. `3.0 dtk`) (P2), sisipkan `Interlude` untuk jeda instrumental `>= 2.5 dtk` (P3), ganti *colorway* A/B/C tanpa ulang (P5), penutup pakai `KineticType` → `LogoSting` (P6).
- **Transisi Epic (Bagian D)**: wajib 3 fase (*anticipation* 3–4f → *action* 8–12f `E.expoIn` → *impact* 6–10f overshoot + 2f hit-stop + 2f flash + shake teredam), minimal 3 kategori bahan (`motion + optical + light/particles/shake`), `impactFrame = snapToBeat(...)`, ≥ 7 jenis dari katalog 12 transisi, tanpa jenis sama dalam 3 transisi terakhir, transisi berat (`textMaskReveal`, `glassShatter`, `liquidWipe`) maks. 1× per jenis.
