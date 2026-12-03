---
name: lyric-diary-remotion
description: Builds vertical 9:16 lyric videos in a handwritten diary / notebook style with Remotion (React + TypeScript). Use when the user wants to create, extend, debug, preview, or render the "Lyric Diary" project, including handwriting-reveal animation of lyrics, pen movement, paper/desk scenes, virtual camera moves, page-flip or tear-off transitions, beat sync, or TikTok/Reels export. Do not use for landscape videos, live-action editing, or non-Remotion tools.
---

# Lyric Diary (Remotion) — Agent Skill

## 1. Goal

Produce a 1080×1920, 30 fps video where lyrics are **handwritten in real time** on notebook pages sitting on a warm desk, filmed by a **virtual camera**, with **transitions on the beat**. Everything is generated from data (`data/lyrics.json`, `data/beats.json`, `data/song.json`, audio file). Changing the song must never require changing component code.

## 2. Source of truth

- `PRD.md` in the project root is the full specification (design tokens, component specs, camera presets, transition catalog, planner rules, QA criteria, phased plan).
- **Read `PRD.md` fully before writing any code.** Re-read the section relevant to the phase you are about to work on.
- If this file and `PRD.md` conflict, `PRD.md` wins. Report the conflict.
- The user writes in Indonesian; reply to the user in Indonesian, keep code, identifiers, and comments in English.

## 3. Use this skill when / not when

Use when: building or modifying anything in this project, rendering a draft or final video, tuning timing, camera, transitions, decorations, or fixing visual bugs.

Do not use when: the user asks for a different video style, a different framework, or editing an existing video file.

## 4. Hard rules (violations are bugs)

### 4.1 Determinism (Remotion renders each frame in isolation)
1. **Forbidden:** CSS `transition`, CSS `animation`, `@keyframes`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `Date.now()`, `Math.random()`.
2. All motion is a **pure function of `useCurrentFrame()`**.
3. Randomness only via `random(seed)` from `remotion` with a **stable string seed**, e.g. `random(`${line.id}-tilt`)`.
4. **No cross-frame state.** No `useState`/`useRef` that changes per frame. If you need smoothing (camera following the pen), precompute the whole track for frames `0..N` inside `useMemo`.
5. Fonts must be loaded before layout. Use `loadFont()` and `delayRender`/`continueRender` (or `waitUntilDone`). Measure text with `measureText` / `fillTextBox` from `@remotion/layout-utils`, never with DOM measurement.
6. Static SVG textures (`feTurbulence`) only: no per-frame attribute changes, wrap in `React.memo`.
7. Check the installed Remotion version's docs for exact API names (e.g. audio component naming differs between versions). Do not guess.

### 4.2 Content rules
1. **Safe zone:** all lyric text and essential elements stay inside `CONTENT_BOX = { x: 80, y: 240, w: 880, h: 1160 }`. Pages may bleed to screen edges; text may not.
2. **Frame 0 must not be empty or static.** The first page is visible, the pen is in position, the camera is already in its settle move.
3. **Never reproduce real lyrics** from memory or the web. Use only the user's `lyrics.json`. For demos use clearly fake placeholder lines.
4. **Never download or invent copyrighted audio/SFX.** If `public/audio/song.mp3` or `data/lyrics.json` is missing, stop and ask the user for it. SFX files are optional; if absent, skip silently.
5. Do not use AI image generation. All visuals come from CSS, SVG, and code.

### 4.3 Code rules
- TypeScript `strict`. No `any` without a one-line justification comment.
- One component per file, ≤ ~200 lines. Constants live in `core/constants.ts` and `core/theme.ts`.
- Do not add dependencies beyond: `remotion`, `@remotion/google-fonts`, `@remotion/paths`, `@remotion/noise`, `@remotion/layout-utils`, `@remotion/media-utils` (+ their CLI/bundler packages). Ask before adding anything else.

## 5. Workflow

Work **phase by phase** as defined in `PRD.md` §17. Never start phase N+1 before phase N meets its Definition of Done.

For each phase:
1. **Plan** (use Planning mode for phases 0, 4, 6): list files to create/change and the approach, in ≤ 15 lines.
2. **Implement** only what the phase covers.
3. **Verify visually:** run `npx remotion still LyricDiary out/<name>.png --frame=<n>` and inspect the image. Do not claim visual success without looking at a rendered frame.
4. **Run static checks:** `npx tsc --noEmit`, `npx tsx scripts/validate-data.ts`, and the grep in §9.
5. **Report** using the format in §10.

If something is ambiguous, pick the simplest option consistent with `PRD.md` §6 (Design System), record the assumption in the report, and continue. Only stop for missing input files.

## 6. Handwriting engine (the most important part)

- Layout is computed **once** per line (`core/layout.ts`): wrap with `fillTextBox`, store per word `{x, baselineY, w, h, lineIndex}`; add seeded natural variation (indent ±24 px, line rotation ±0.6°, baseline jitter ±2 px).
- Timing:
  ```ts
  const LEAD_FRAMES = 3; // text starts slightly BEFORE the vocal
  const sf = secToFrame(word.start + song.offsetSec, fps) - LEAD_FRAMES;
  const ef = Math.max(sf + 4, secToFrame(word.end + song.offsetSec, fps) - LEAD_FRAMES);
  ```
- If `words[]` is missing, split `[line.start, line.end - 0.1]` across words proportionally to character count.
- Reveal per word with a clip, render per character for jitter:
  ```tsx
  const p = interpolate(frame, [sf, ef], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E.writing,
  });
  <span style={{ display: 'inline-block', clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)` }}>{chars}</span>
  ```
- Per-character seeded jitter: rotate ±1.2°, translateY ±3 px, scale 0.98–1.03.
- Pen tip position: `penX = word.x + p * word.w`, `penY = word.baselineY - 0.25 * fontSize`. Build the full per-frame pen path once in `core/penTrack.ts`; both `<Pen>` and the camera consume it.
- Ink dries: after `p === 1`, interpolate color `inkWet → inkDry` over 10 frames (wet is darker with a faint highlight `text-shadow`).
- Baseline must sit on the ruled line (calibrate ±2 px). If a line does not fit, shrink font down to 64 px minimum, then split the page.
- Do not erase old lines while a page is active (only `echo` and `whisper` styles may fade).

## 7. Camera rules

- One `<Camera>` wraps layers 0–7. Transform:
  ```ts
  transform: `translate(${W/2}px, ${H/2}px) scale(${zoom}) rotate(${rot}deg) translate(${-cx}px, ${-cy}px)`,
  transformOrigin: '0 0'
  ```
- `final = baseTrack + followPen + handheld + beatPunch`.
- Limits: `zoom ∈ [0.92, 1.40]`, `rot ∈ [-4°, 4°]`. The desk layer is 130% of the frame so edges are never visible.
- Handheld uses `noise2D` from `@remotion/noise`: low frequency (`frame * ~0.01`), amplitude ≈ 4 px / 3 px / 0.25°. Never shaky.
- Beat punch:
  ```ts
  const since = frame - latestBeatFrameAtOrBefore(frame);
  const k = spring({ frame: since, fps, config: SPRING.punch });
  const zoomAdd = 0.035 * (1 - k);
  ```
  Active only where allowed: chorus (downbeats), prechorus (beats, smaller). Off in verses.
- `followPen` is **stateless**: precompute with a smoothing loop in `useMemo`:
  ```ts
  let cx = t[0].x, cy = t[0].y;
  for (const p of t) { cx += (p.x - cx) * 0.08; cy += (p.y - cy) * 0.08; out.push({x: cx, y: cy}); }
  ```
- Presets per section (zoom / motion): intro settle 1.25→1.00 in 40 frames; verse slow push 1.00→1.06 + drift ±20 px; prechorus 1.05→1.12 with more handheld; chorus punchy with dutch tilt ±1.5° every 2 bars; bridge pull-back 1.00→0.94; outro pull-back + vignette close.
- Macro zoom on an `emphasis` word: zoom → 1.30 in 6 frames, hold 8, return 10. Max one per page, never during a transition.
- Parallax multipliers: desk 0.90, far props 0.85, page 1.00, stuck items 1.02, pen 1.04, near props 1.15. Light FX (lamp, vignette, grain) are **not** affected by the camera.

## 8. Transition rules

- Duration 12–24 frames. Old and new page are both mounted during the overlap.
- Start on the nearest beat before the next page's first line; finish **≥ 2 frames before** its first word is written:
  ```
  start = min(snapToBeat(lastLineEnd + 12), nextFirstLineStart - duration - 2)
  ```
- **Never use the same transition twice in a row.** The registry must enforce this.
- Hide the pen (opacity 0) for ~4 frames mid-transition; it reappears on the new page already at the first word position.
- Default map (details in `PRD.md` §11):

  | From → To | Preferred |
  |---|---|
  | intro → verse | `pageFlip` |
  | verse → verse | `deskPan`, `pageFlip` |
  | verse → prechorus | `washiSwipe`, `deskPan` |
  | prechorus → chorus | `tearOff`, `stickyNoteSlap` |
  | chorus → chorus | `washiSwipe`, `scribbleWipe` |
  | chorus → verse | `pageFlip`, `crumpleToss` |
  | any → bridge | `inkBloom`, `polaroidDrop` |
  | any → outro | `pageFlip` |

- `pageFlip` essentials: parent `perspective: 2400px`, old page `transform-origin: left center`, `rotateY 0 → -165deg` over 18 frames with `Easing.bezier(0.65, 0, 0.35, 1)`, `backface-visibility` showing a slightly darker paper back with 8% mirrored bleed-through text, moving shadow on the new page with opacity `sin(progress·π)·0.35`, slight `skewY(±1.5deg)` for a fake curl.
- `tearOff` essentials: jagged seeded `clip-path` on the torn edge, old page `translate(+220, -260) rotate(8deg)` then falls `+1400 px` in 14 frames, 6–8 paper scrap particles.
- `stickyNoteSlap` essentials: start `scale(1.25) rotate(8deg)` → `scale(1) rotate(-2deg)` with `spring(SPRING.pop)`; shadow tightens (blur 40→10, offset 24→6) as it "sticks".

## 9. Verification commands

```bash
npx tsc --noEmit
npx tsx scripts/validate-data.ts
# forbidden APIs must return nothing:
grep -rnE "Math\.random|Date\.now|setTimeout|setInterval|requestAnimationFrame|@keyframes|transition:|animation:" src/
# look at real frames locally (1 frame per command only):
npx remotion still LyricDiary out/f0000.png --frame=0
npx remotion still LyricDiary out/f0120.png --frame=120
# NEVER run npx remotion render locally; render via GitHub Actions after pushing to main:
gh workflow run render.yml -f mode=still -f frames=0,120,300
gh workflow run render.yml -f mode=draft
gh workflow run render.yml -f mode=final
gh run watch
gh run download <run-id> -D out/ci
```

Frames to inspect before declaring a phase done: frame 0; middle of the first verse; start of the first chorus; the **50% frame of each transition type in use**; one macro-zoom frame; the last frame.

## 10. Report format (after every phase)

1. **Done:** 3–6 bullets.
2. **Evidence:** screenshots / command output actually produced.
3. **Assumptions:** what you decided without asking.
4. **Open issues:** anything unresolved, with a proposed fix.
5. **Next:** the next phase and what it needs from the user, if anything.

Keep the report short. Do not paste large code blocks into the report.

## 11. Common pitfalls (check these first when something looks wrong)

- **Text flickers or jumps:** something depends on non-deterministic input or on un-awaited font loading.
- **Pen is offset from the text:** layout was measured before the font loaded, or the pen uses DOM measurement instead of `layout.ts` data.
- **Camera drifts or "forgets" position when scrubbing in Studio:** smoothing was done statefully. Move it into a precomputed `useMemo` track.
- **Transition shows a blank frame:** one page was unmounted too early. Mount outgoing and incoming pages for `[start - 1, end + 1]`.
- **Page flip looks flat:** missing `perspective` on the parent or `transform-style: preserve-3d`.
- **Render is slow:** too many blurred/filtered layers or particles. Reduce particles, restrict blur to props, cache textures as static data URIs, use `--scale=0.5` for drafts.
- **Lyrics feel late/early:** adjust `song.offsetSec` first, then `LEAD_FRAMES`. Do not hand-edit individual timestamps to compensate for a global offset.
- **Chorus is unreadable:** reduce decorations to the lower bound, disable macro zoom on that page, lower `followPen` weight.
- **Two renders differ:** a hidden `Math.random` or time-based value exists. Run the grep in §9.

## 12. Definition of Done (whole project)

- Lyrics appear within ±3 frames of timestamps (check 5 random lines).
- No text outside `CONTENT_BOX`; no text/decoration overlap; contrast ≥ 7:1.
- Frame 0 shows motion and content; the last 2 seconds contain the sign-off.
- No repeated consecutive transitions; every transition ends ≥ 2 frames before new text.
- Desk edges never visible; camera never exceeds limits.
- Render completes without errors, < 50 MB, duration = audio ± 0.1 s, and two renders are identical.
