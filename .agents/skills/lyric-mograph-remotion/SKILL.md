---
name: lyric-mograph-remotion
description: Build kinetic-typography / motion-graphics lyric videos in a Remotion (React + TypeScript) project, in the style of viral TikTok/Reels "lyric mograph" edits - highlighter-yellow word emphasis, phone-UI mockups (iMessage, X/Twitter post, now-playing card), torn-paper zine collages with red marker lines, anime-photo pop edits with sticker pills, cursor clicks, speed lines and glitch cuts, and flat hand-lettered illustration scenes (rain, umbrella, ripples). Use this skill whenever the user asks for a lyric video, video lirik, mograph lirik, kinetic typography, text-animation video synced to a song, "video lirik gaya TikTok", or any Remotion composition where words must be timed to audio - even if they do not name a style. Contains four complete style archetypes, a motion/transition/camera/effects library with Remotion code, timing rules, a lyric-to-visual mapping method and a QA checklist.
---

# Lyric Mograph in Remotion

Goal: given a song (audio + lyrics, optionally photos) and a short prompt such as "video lirik galau, gaya kertas koran, vertikal", produce a polished Remotion composition that looks like hand-crafted After Effects mograph, not like a karaoke slideshow.

Everything below was derived from frame-by-frame study of six reference videos. Numbers marked `~` are estimates from sampled frames; treat them as starting values and tune by eye in Remotion Studio.

## Table of contents
1. Input contract (what to collect first)
2. Non-negotiable Remotion rules
3. Project structure and data model
4. Shared design principles (what makes these videos feel "mograph")
5. Style archetypes A-D (palette, fonts, layout, scene templates, signature moves)
6. Motion library: springs, easings, text reveals
7. Transitions catalogue
8. Camera system
9. Effects library (code)
10. Lyric to visual-metaphor mapping
11. Timing and rhythm cheat sheet
12. Workflow for the agent
13. QA checklist and anti-patterns

---

## 1. Input contract

Collect or infer these before writing code. If something is missing, make a sensible default, state it in one line, and continue (do not stall).

| Input | Default if missing |
|---|---|
| Audio file (`public/audio/song.mp3`) | required; if absent, build with a silent placeholder and tell the user |
| Lyrics with timestamps (LRC or word-level JSON) | generate with whisper.cpp (see section 12), then hand-correct |
| Language of lyrics | detect; Indonesian, English and Makassar/regional slang all occur |
| Style archetype | choose from the prompt's mood (section 5 table) |
| Aspect ratio | A: 1080x1080, B: 1080x1920, C: 1080x1080, D: 1080x1080 |
| FPS | 30 (use 60 for archetype B if smooth camera is wanted) |
| Photos / illustrations | if none, use gray paper-cutout silhouettes, CSS shapes or SVG; never use broken image links |
| Song title and artist | used for the opening "now playing" / title card |

Do not copy creator watermarks that appear in the references (for example "Kyuzz", "preset on sociabuzz", the small logo at the bottom of the rain video). Do not reuse the reference lyrics or photos; they are only style references.

---

## 2. Non-negotiable Remotion rules

1. All animation is a pure function of `useCurrentFrame()`. No CSS `transition`, CSS `@keyframes`, `setTimeout`, `requestAnimationFrame`, or `Math.random()`.
2. Randomness: `import {random} from 'remotion'` with a string seed, e.g. `random('drop-'+i)`. Flicker/jitter: seed with `Math.floor(frame/2)`.
3. Use `spring()` and `interpolate()` with `extrapolateLeft/Right: 'clamp'` always.
4. Local time inside a scene: wrap scenes in `<Sequence from={..} durationInFrames={..}>` so `useCurrentFrame()` restarts at 0. Wrap long-lived worlds in `<Sequence layout="none">` when absolute positioning must be preserved.
5. Fonts: `@remotion/google-fonts/<Family>` `loadFont()`; do not rely on system fonts. Use `fontFamily` returned by `loadFont()`.
6. Images/video/audio: `staticFile('images/x.jpg')` with `<Img>`, `<OffthreadVideo>`, `<Audio>`. Never `<img>`, never remote URLs that may 404.
7. Convert seconds to frames only through one helper: `const f = (s:number) => Math.round(s*fps)`.
8. Heavy effects (`@remotion/motion-blur`, big SVG filters, many `filter: blur`) only where visible (transitions, whip pans). Keep Studio preview responsive.
9. Dependencies to install if absent: `@remotion/transitions @remotion/motion-blur @remotion/paths @remotion/shapes @remotion/noise @remotion/layout-utils @remotion/google-fonts @remotion/media-utils @remotion/captions`. Check the installed Remotion version first (`npx remotion versions`) and install matching versions of every `@remotion/*` package.
10. Text must never overflow the safe area (see archetype layouts). Measure with `fitText` / `measureText` from `@remotion/layout-utils` instead of guessing font sizes.

---

## 3. Project structure and data model

```
src/
  Root.tsx                    // <Composition id="Lyric" .../>
  LyricVideo.tsx              // reads song.ts, builds the timeline
  data/song.ts                // lyrics + timing + scene assignment
  lib/
    timing.ts                 // sec->frame, beat helpers
    springs.ts                // spring presets
    easing.ts                 // bezier presets
    random.ts                 // seeded helpers
  components/
    text/  Highlight.tsx  KaraokeLine.tsx  Typewriter.tsx  KineticStack.tsx  StickerTag.tsx  PhotoText.tsx
    ui/    NowPlayingCard.tsx  TweetCard.tsx  IMessage.tsx  SearchBar.tsx  Pill.tsx  Cursor.tsx
    paper/ PaperBackground.tsx  TornPhoto.tsx  Tape.tsx  MarkerLine.tsx  Crosshair.tsx  Halftone.tsx
    fx/    Rain.tsx  Ripple.tsx  SpeedLines.tsx  Glitch.tsx  Grain.tsx  Vignette.tsx  Flash.tsx
    camera/ CameraRig.tsx
    transitions/ whipPan.tsx  zoomPunch.tsx  foldSweep.tsx
  scenes/                     // one file per scene template per archetype
public/
  audio/song.mp3
  images/...                  // user photos
  data/lyrics.json            // raw whisper output (optional)
```

### Data model (`src/data/song.ts`)

```ts
export type Emphasis = 0 | 1 | 2;           // 0 normal, 1 strong (highlight), 2 hero (huge)
export type Word = { text: string; start: number; end: number; emphasis?: Emphasis }; // seconds
export type SceneKind =
  | 'card' | 'highlight' | 'stack' | 'tweet' | 'imessage' | 'polaroid' | 'silhouette' | 'photoText'
  | 'pill' | 'sign' | 'avatarSwing' | 'burst' | 'search' | 'closeup'
  | 'umbrella' | 'eye' | 'ripple' | 'hands' | 'zine';
export type Line = {
  id: string;
  start: number;            // seconds, first word start (minus 0.15s lead-in)
  end: number;              // seconds, scene may end after last word + hold
  words: Word[];
  scene: SceneKind;
  bg?: string;              // override background token
  image?: string;           // staticFile path
  note?: string;            // art direction for this line
};
export const song = {
  title: 'Title', artist: 'Artist', fps: 30, width: 1080, height: 1080,
  audio: 'audio/song.mp3', archetype: 'A' as 'A'|'B'|'C'|'D',
  lines: [] as Line[],
};
```

`Root.tsx` computes `durationInFrames` from the last line end + 1.5 s outro.

---

## 4. Shared design principles

These hold across all six references; violating them is what makes output look amateur.

1. **One idea per beat.** Each lyric line (or half line) gets its own composition. Never show more than ~3 lines at once, except stacked kinetic blocks that build up and then exit together.
2. **Hierarchy by scale and weight.** The emotional keyword is 1.6x-3x larger and/or heavier than the rest, often highlighted (yellow box, red underline, photo-filled letters, outline+shadow). Filler words are small and gray.
3. **Words appear on the sung beat, not before.** The word's entrance starts 2-4 frames before its vocal onset so the peak of the motion lands on the syllable.
4. **Nothing is static.** Even while holding, the layer drifts: slow scale 1.00 -> 1.06-1.12 over the scene, 0.5-2 degree rotation drift, or a gentle float of +-6 px. Holds longer than ~0.4 s with zero motion look dead.
5. **Rotation off-axis.** Text blocks, cards and stickers sit at -6 to +6 degrees, rarely 0. Alternate the sign between consecutive elements.
6. **Hard shadow, not soft glow.** Stickers and highlight tags use an offset hard shadow (for example `6px 6px 0 rgba(0,0,0,.35)`) in A/C; soft vignette and grain only in B.
7. **Continuity through motion direction.** The exit direction of scene N is the entrance direction of scene N+1 (whip left -> arrives from right). A red line, arrow or camera move often *carries* the eye into the next scene.
8. **Literal visual metaphor.** The prop on screen illustrates the lyric (umbrella for rain, eye for tears, hands for praying, torn photo for heartbreak, phone chat for a message). See section 10.
9. **Rhythm of density.** Alternate dense scenes (stack of 3-4 lines) with sparse scenes (one tiny word centered on empty background). The sparse beat is where the viewer breathes and is crucial to the style.
10. **Background color is a mood switch.** Switch background (light gray -> black -> olive -> mid-gray blur) at emotional turns, not randomly. Dark screens carry whispered or sad lines.
11. **Pacing.** A new visual state every ~1.5-3 s on average; hard cuts are rare in A/B (motion does the cutting), frequent in C (beat-synced jump cuts every ~0.4-1.2 s).
12. **Ending.** Fade/blur to dark or end on a tiny credit line (for example `song - artist` in a small orange or gray font on empty background) for 1-2 s.

---

## 5. Style archetypes

Pick one archetype per video (you may borrow a scene template from another). Choose by prompt:

| Prompt mood / keywords | Archetype |
|---|---|
| galau, sad, minimal, clean, aesthetic, "now playing", chat, tweet, kuning, highlight | **A - Minimal Gray + Highlighter** |
| grunge, koran, kertas, zine, scrapbook, vertikal, story, dark, raw, polaroid, spidol merah | **B - Paper Zine Collage** |
| anime, waifu, imut, lucu, gemes, pop, stiker, cute, kawaii, ceria, meme-ish | **C - Anime Pop Sticker UI** |
| hujan, rain, doa, galau puitis, ilustrasi flat, tulisan tangan, tenang, biru | **D - Flat Hand-lettered Illustration** |

### Archetype A - Minimal Gray + Highlighter (refs: "with ease" and "It's You")

Canvas 1080x1080 (refs 720-1080), 30 fps.

Palette
- `--bg-light: #E6E6E4` (neutral light gray, main)
- `--bg-dark: #0E0E10` (near black, for whispered/sad lines, iMessage)
- `--bg-olive: #D3D2B5` (sage/khaki, for torn-photo scene)
- `--bg-mid: #7A7A7A` (mid gray with blurred ghost text, for introspective lines)
- `--ink: #111111`, `--ink-soft: #8A8A85` (spoken-past words, secondary), `--ink-ghost: #BEBEBA`
- `--hl: #FFD500` (highlighter yellow; also yellow sticker tags)
- `--ios-blue: #0A84FF` (iMessage bubble), `--x-blue: #1D9BF0` (verified badge)
- Photos are desaturated gray; the only saturated color is yellow (and a rare orange `#F28C28` for the end credit).

Typography
- Main: heavy geometric grotesk, weight 800-900, tight tracking (-0.02em): Inter Black / Archivo Black / Poppins ExtraBold / Plus Jakarta Sans ExtraBold. Ref "with ease" uses a rounded heavy face (Baloo 2 / Fredoka 700 style) in a few scenes; both work.
- Secondary / quiet lines: same family weight 500-600, 28-40 px, gray.
- UI mockups use system-like faces: Inter/SF-like for iMessage; Open Sans/Inter for X post.
- Hero word size: 150-220 px. Normal lines: 64-96 px. Whispers: 22-36 px.

Layout
- Text block is left-anchored or center-anchored, optical center slightly above geometric center (y ~ 45%).
- Safe area: 90 px margin. Multi-line blocks use cascade indentation (line 2 indented 0.6em from line 1, line 3 indented 1.2em), see `KineticStack`.
- A ghost "?" photo-placeholder (rotated gray gradient rectangle with a faint white question mark, about 40% of frame height) sits behind/left of the text at 8-15% opacity change between lines; a gray paper-cutout silhouette (walking person, couple) may replace it.

Scene templates
1. `card` - Now-playing card: rounded rect (radius 28, fill `#838383`, ~ 440x150 px), album thumb left, title (white 600) and artist (white 60%) right, 3-4 animated equalizer bars on the thumb, optional tiny caption under it (`00:05 - now playing`). Entrance: scale 0.2 -> 1 with spring (`pop`), rotate -3 deg; subsequent lines of lyrics appear underneath, and the card keeps floating up/slides to top as lines stack, scaling up ~15% while the camera pushes in.
2. `highlight` - Lines of text where *current word* is ink, past words gray, keyword has yellow box behind it that wipes in left->right (see `Highlight`). Box is slightly rotated (-2..-4 deg) with a hard drop shadow. Lines enter by sliding up 24 px + fading + de-blurring (blur 8 -> 0).
3. `stack` - Kinetic stack: 2-3 lines with cascading indent where earlier lines dim to gray as new ones arrive, last line gets the yellow highlight and is larger ("it's you / it's always / you.").
4. `tweet` - X/Twitter post card (avatar, name + blue check, handle, `2m`, body text typed word-by-word, image under it, action icons), the whole card slowly zooms in 1.0 -> 1.35 while words type so text fills the screen; later words appear in bold or with yellow mark. Enters with 3D tilt (rotateX 12 deg -> 0).
5. `imessage` - Dark `--bg-dark` screen: contact name at top, blue right-aligned bubble with white text that scales in from 0.6 with bounce, gray "typing..." three-dot bubble on the left, then input field at bottom typewriting the reply, then screen pans up. Cursor blink in blue.
6. `polaroid` - On olive background: white-bordered polaroid with gray silhouettes of two people holding hands; on the lyric "broken" a zigzag crack grows from the bottom edge to the top (SVG path via `evolvePath`), the two halves separate by translating +-30 px and rotating +-6 deg with spring; title text above in small black bold.
7. `silhouette` - Flat gray people cut-outs walking (2-frame bob loop: translateY +-6 px every 6 frames, slight scaleY squash), bottom-aligned, large (60% frame height), faded by a gradient overlay at the feet.
8. Sticker tag (`StickerTag`) - Yellow speech-bubble-like tag with a small tail at bottom-left and hard shadow; words ("don't / break me / again.") are separate tags at different rotations, popping in with spring `pop` and overshoot, staggered 6-8 frames, scattered diagonally (down-right stair-step).
9. Whisper scene - tiny centered text (24-32 px) on `--bg-light`/black, appears letter by letter, then the *next* line blooms out of it.
10. Blur ghost - On `--bg-mid`: previous line stays as large blurred ghost text (blur 6-10 px, opacity .35, parenthesized) at top while the new line types in sharp white below.

Signature moves
- Yellow wipe highlight under a keyword, with letters turning from gray to ink as they are sung.
- Hand-drawn thin curved arrow (stroke 3 px, black) that draws itself next to a phrase and "points" to the next element ("we're leaving -> it to go"). Use `evolvePath`.
- Equalizer bars on the card; progress bar line (yellow, thin) under the thumb.
- Characters' silhouettes slide in from the bottom while text finishes.
- Transition between scenes: text blocks fly off with motion blur (translate -200 px + blur 12) while the next background color is already behind; or a camera push-through (scale 1 -> 1.6, opacity 1 -> 0) from the tweet into a plain screen.

### Archetype B - Paper Zine Collage (ref: vertical "SA CUKUP / I WILL BE FINE")

Canvas 1080x1920, 60 fps recommended (30 acceptable).

Palette
- Paper: `#E4E0D1` base with warm gradient to `#CFC9BC` at the edges (vignette `rgba(40,34,20,.28)`), plus film grain.
- Ink: `#141414`; photo blacks are crushed `#0B0B0B`.
- Marker red: `#E0505A` (strokes) and darker `#C8343F` for handwritten words.
- Tape: `#D9D2B4` at 85% opacity with slight shadow. Label black strips: `#111` with white or red text.

Typography
- Headline: condensed bold grotesk (Anton, Oswald 700, Bebas Neue, League Gothic), uppercase, 140-300 px, line-height 0.9; letter spacing 0 to +0.01em. Letters sometimes slightly rotated -4..+4 deg and sometimes individually jittered by +-3 px to feel cut out.
- Hand writing: marker script (Caveat Bold, Nanum Pen Script, Reenie Beanie), 70-110 px, black; secondary handwritten notes in gray `#6A665C` 44-60 px; red handwriting for emphasis ("calling...").
- Micro type: monospaced 14-18 px (`Space Mono`, `IBM Plex Mono`), letter-spaced 0.1em, 40% opacity: `ISSUE 04 // FINAL CUT`, `P. 04 // DO NOT REPRINT`, `FOLD LINE`, `FIG. 3`.

Layout
- Everything lives on a **single large paper plane** that the camera travels over (see section 8: world + camera). Elements are placed at world coordinates, the camera pans/rotates/zooms between them. The camera always has a slight roll (-3..-8 deg) so the horizon is diagonal.
- Corner registration crosshair `+` marks and a thin top rule with micro type frame the final poster scene.

Scene templates
1. `zine` word - One headline word or phrase at 200 px, handwritten secondary word placed under/over, a red marker underline that draws under it (stroke 6-9 px, wobbly polyline, round caps, 10-14 frames to draw).
2. `polaroid` photo - Halftone black/white photo with torn white border (irregular `clip-path: polygon()` edge) and a piece of masking tape at a corner, rotation -12..+12 deg, drop shadow `0 14px 30px rgba(0,0,0,.35)`. Enters by sliding from a screen edge with a rotate-settle (spring `snappy`) and exits by being pushed off by the camera pan.
3. Red connector - A hand-drawn red polyline/arrow that appears at the end of one text and *leads the camera* to the next element; the line draws while the camera accelerates along it.
4. `photoText` - Giant letters (`FINE`) filled with the halftone photos via `background-clip: text` (each letter shows a different crop), a small label above (`I WILL BE`) on a white rounded tag, a hand-drawn red underline below, a caption line below, and a black strip label with struck-through red text (`OMONG KOSONG` with red line through it).
5. Paper fold / curl transition - A diagonal fold shadow (linear-gradient band, dark -> light -> dark, ~12% screen width) sweeps across at 45 deg; content on one side of the fold is skewed/darkened to fake the paper curling away; next page is plain paper.
6. Dark photo scene - Full-bleed crushed B/W halftone photo of a corridor/fence; camera zooms through it, then cut to paper.
7. Intro - Photo + big cream triangle (paper shard) wipes across, tiny handwriting `hi hu` with red underline.
8. Outro - Camera pulls back into the final poster layout, then fade to near black.

Signature moves
- Camera never cuts; it flies over the paper with eased pan + roll + zoom (ease-in-out quint) and motion blur during fast moves.
- Elements overshoot the frame edge and are only partly visible when the camera arrives (cropped words "SA", "ENT" at the edge hint at the neighbour element).
- Grain flickers at 12 fps (change `baseFrequency` seed every 5 frames at 60 fps).
- Tiny slide-in of micro type at scene change reinforces the editorial feel.

### Archetype C - Anime Pop Sticker UI (refs: two 1080 square edits with anime photos)

Canvas 1080x1080, 30 fps (source ~ 60 fps with irregular frame rate; 30 is fine).

Palette (switches per beat, each beat has one dominant color + white)
- Cyan: bg `#BEEFFA -> #2FC4EE` radial, grid lines `#27B7E0`, text `#18A0DC`/white with black outline.
- Purple: bg `#C896FC`, light lavender `#EFE2FB`, text `#7C5CFF` on white, or white with soft shadow on purple.
- Peach: bg `#F7B8A0`, pill fill `#FFF4C2` with 4 px `#1B1B1B` stroke, pill text `#6A4CFF`.
- Pink: `#F7A1B4`, cream `#FDEBDD`.
- Pure white `#FFFFFF` for clean sticker scenes; black `#000` for impact flashes and speed lines.
- Photos are full-color anime stills with soft pastel skin tones; they are always cropped with rounded corners (radius 36-48 px) and a colored border (8-14 px).

Typography
- Chunky rounded/ultra-bold display: Lilita One, Baloo 2 ExtraBold, Fredoka 700, Luckiest Guy, "Bangers" for impact; set uppercase.
- Style recipes: (a) *outlined*: fill `#18A0DC`, stroke 6 px black via `-webkit-text-stroke` + `paint-order: stroke fill`, hard shadow 0 8px 0 #000; (b) *flat purple*: `#7C5CFF` no stroke, on white; (c) *white 3D*: white fill with soft purple shadow `0 10px 0 #A878F0`; (d) *pill label*: text inside capsule.
- Sizes: 110-220 px for the main word; pill text 70-90 px.
- Highlight inside a line: swap a word into an inverted box (white text on purple rectangle) as in "BEGITU".

Scene templates
1. `avatarSwing` (intro) - A circular avatar (anime face, border 8 px lavender) hangs on a thick lavender string from the top edge and swings like a pendulum (amplitude 18 deg, damping), then gets yanked right with a streak, cutting to the next beat.
2. `burst` - Lavender radial gradient background + black manga speed-line spikes pointing at the center, halftone dot corner, a small black-outlined pill (`DAN`) in the center; avatar circle zooms in with motion blur.
3. `sign` - A signpost: round white sign on a pole with outlined text (`PELAN`), swings/rotates to reveal the next word on a new rectangular sign (`DULU`), on cyan grid background; scene may letterbox (black bars top & bottom) to look cinematic.
4. `pill` - Stack of 3-4 cream pills (`MESKIPUN / KITA TERPISAH / JARAK DAN / WAKTU`) in a column on a peach grid; a white hand-cursor flies in and "clicks" the pill when sung; the clicked pill flips color (cream -> purple) with a small squash.
5. `search` - Fake search bar (`My bini`) with mic and camera icons on white; below, a 2-column masonry of anime photo cards with rounded corners that scroll up, and the search icon taps.
6. `closeup` - Extreme push-in on eyes; photo scale 1 -> 2.6 in ~12 frames (ease-in), heavy radial blur, then hard cut to another face; end on blurred gray vignette.
7. Photo frame - Rounded-corner photo with a thick colored frame, two small "+" circle handles at corners, and a caption word above (`PELUKAN`) that drops in; the photo then flies off the top as the next scene's photo slides in below (vertical stacked panels shifting).
8. Emoji pop - Big emoji (😍 ☺️) popping in over a blurred crop with spring overshoot and a wiggle, used as a reaction beat.
9. Underline-letter pop - Word letters appear on a baseline of dashes `_ _ _`; each dash becomes the letter with a bounce; an icon circle (`I`) rolls along the line.
10. Slide-puzzle intro - Black screen, a bright dot expands into a glowing circle that opens into a 3x3 sliding-tile puzzle of the anime picture; a hand cursor drags tiles; zoom into one tile = first photo.

Signature moves
- Beat-synced jump cuts (every 8-20 frames in fast parts), each cut accompanied by a 2-4 frame zoom punch (scale 1.0 -> 1.12 -> 1.0) or a whip streak.
- Whip transitions: next layer enters with directional blur, previous exits blurred; an intermediate gray "datamosh" frame (stretched horizontal pixel smear + RGB split) lasts 2-4 frames.
- Everything is a *sticker*: has stroke, hard shadow and small bounce; backgrounds are flat or grid with subtle perspective curve.
- Camera: slow Ken-Burns on photos (scale 1.0 -> 1.12) plus sudden zoom hits.
- Word emphasis by color flip, never by italic.

### Archetype D - Flat Hand-lettered Illustration (ref: "Tampar - Juicy Luicy", rain/umbrella)

Canvas 1080x1080 (ref 576), 30 fps.

Palette (monochrome blue, one hue family)
- Sky gradient top-left to bottom-right: `#B8E8F7 -> #6EC2E2 -> #3B9CC0`; deep water `#29718C` and `#1F5F7A`.
- Text white `#F2FBFF` on mid blue; deep teal `#1F5F7A` on light blue for high contrast; umbrella silhouette `#1F6C8A`.
- Rain streaks: white at 35-70% opacity; secondary accent: soft yellow `#F4E27A` only in thin line art (eye lashes) if needed.

Typography
- Hand-lettered rounded display with uneven baseline and slightly different letter heights (Patrick Hand SC, Londrina Solid, Chewy, Gaegu Bold, Sniglet). Add per-letter vertical jitter `sin(i*1.7)*3px` and per-letter rotation +-3 deg to fake hand lettering.
- Sizes: title credit 70/36 px; key word 200-260 px (fills screen); normal lines 90-130 px.

Layout
- Center-weighted; key word may be cropped by the frame on purpose (letters partly cut by the edge) and slides in as the umbrella/hands move.
- Credit line in the first 3 s: `SONG TITLE` + `- ARTIST -` below it, appears letter-by-letter.

Scene templates
1. Title - Rain falling (two parallax layers), title appears per letter with pop, holds 2 s, fades.
2. `umbrella` - Giant umbrella silhouette drops/zooms from top and *becomes* the frame; word `HUJAN` is revealed under its canopy; camera pulls back so the umbrella shrinks and sits above the word; later the umbrella opens, spins and flies off with white fill (inverted colors) on lyric "minta kau berteduh".
3. `eye` - Close-up line-art eye (black lashes, blue iris, white sclera) drawn with `evolvePath`; a teardrop forms on the lower lid, runs down as a cyan ribbon shape; words `TUTUP / AIR / MATA` stack on the right and the last word drops with the tear.
4. `ripple` - A horizontal water surface (darker band) rises from the bottom; words fall in and "land" on the surface with elliptical ripples (3 concentric ellipses expanding 0 -> 1, fading) around the text; the text sits half-submerged (clip at water line, waving 2 px).
5. `hands` - White line-art praying hands rise from the bottom; small line (`berdosa kah ku`) appears between the hands, then the key word `BERDOA` grows huge in deep teal while hands spread apart outward.
6. Tilt/bg change - Background darkens to `#29718C` while the camera rotates 8 deg and the next lines slide in from the right; the "world" tilts like a camera dutch angle.
7. `outro` - Word drops into water with ripples; the last letters rotate and shrink into a logo-like mark; end card on empty rain with small text, fade out.

Signature moves
- Rain is always on, with a tiny parallax between a thin far layer and a thick near layer.
- Every scene has a *literal illustration* made of 2-3 flat vector shapes only (no gradients on objects except water).
- Letters animate with a "write-on" stagger (3 frames per letter) with scale-overshoot to 1.1.
- Water and umbrella shapes use gentle idle motion: umbrella sways +-2 deg, hands float +-8 px.

---

## 6. Motion library: springs, easings, text reveals

### 6.1 Presets (`lib/springs.ts`, `lib/easing.ts`)

```ts
import {Easing} from 'remotion';

export const SPR = {
  soft:    {damping: 200},                                 // no overshoot, UI cards, camera
  snappy:  {damping: 18, stiffness: 220, mass: 0.8},       // quick settle, slight overshoot
  pop:     {damping: 10, stiffness: 180, mass: 0.7},       // stickers, pills, emoji (clear overshoot)
  heavy:   {damping: 14, stiffness: 120, mass: 1.2},       // photos, polaroids
  wobble:  {damping: 6,  stiffness: 140, mass: 0.9},       // pendulum / bouncy signs
} as const;

export const EZ = {
  outExpo:   Easing.bezier(0.16, 1, 0.3, 1),     // arrivals, text slide-in
  outQuint:  Easing.bezier(0.22, 1, 0.36, 1),
  inOutQuint:Easing.bezier(0.83, 0, 0.17, 1),    // camera moves between targets
  inExpo:    Easing.bezier(0.7, 0, 0.84, 0),     // exits, whip-outs
  inBack:    Easing.bezier(0.36, 0, 0.66, -0.56) // anticipation before launch
};
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
```

Rules of thumb
- Arrivals: ease-out (expo/quint) or spring. Exits: ease-in, shorter than arrivals (about 60%).
- Anticipation: before a fast launch, move 3-6% backwards for 3-4 frames (`inBack`).
- Overshoot only on stickers, pills, emoji, signs. Never on camera, text blocks in B, or UI cards in A (use `soft`).
- Stagger per word 3-5 frames (A, D), per letter 2-3 frames (C, D), per line 8-12 frames.

### 6.2 Word-level helpers

```ts
// lib/timing.ts
export const toFrame = (s: number, fps: number) => Math.round(s * fps);
// lead-in so the motion peak lands on the syllable
export const onset = (s: number, fps: number, lead = 3) => toFrame(s, fps) - lead;
```

### 6.3 `Highlight` - yellow highlighter wipe (A, C variants)

```tsx
import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const Highlight: React.FC<{
  children: React.ReactNode; start: number; color?: string; rot?: number; dur?: number; shadow?: boolean;
}> = ({children, start, color = '#FFD500', rot = -2.5, dur = 10, shadow = true}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  const p = spring({frame: frame - start, fps, durationInFrames: dur, config: {damping: 200}});
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 .16em', margin: '0 -.04em'}}>
      <span style={{
        position: 'absolute', left: 0, right: 0, top: '.06em', bottom: '-.02em', background: color,
        transformOrigin: 'left center', transform: `scaleX(${p}) rotate(${rot}deg)`,
        boxShadow: shadow ? '.07em .07em 0 rgba(0,0,0,.28)' : 'none', zIndex: 0,
      }} />
      <span style={{position: 'relative', zIndex: 1}}>{children}</span>
    </span>
  );
};
```

### 6.4 `KaraokeLine` - past words gray, current word ink, upcoming hidden

```tsx
export const KaraokeLine: React.FC<{words: Word[]; fontSize: number; stagger?: number}> = ({words, fontSize}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: '0 .28em', fontSize, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.05}}>
      {words.map((w, i) => {
        const s = toFrame(w.start, fps) - 3;
        const e = toFrame(w.end, fps);
        const t = frame - s;
        const inP = spring({frame: t, fps, config: SPR.snappy});
        const isCurrent = frame >= s && frame < e + 6;
        const color = isCurrent ? '#111' : '#8A8A85';
        const hero = w.emphasis === 2;
        const node = (
          <span style={{
            display: 'inline-block', color,
            opacity: interpolate(t, [0, 5], [0, 1], clamp),
            transform: `translateY(${(1 - inP) * 26}px) scale(${hero ? 1 + (1 - inP) * 0.2 : 1})`,
            filter: `blur(${interpolate(t, [0, 8], [8, 0], clamp)}px)`,
            fontSize: hero ? fontSize * 1.9 : fontSize,
          }}>{w.text}</span>
        );
        return w.emphasis ? <Highlight key={i} start={s} rot={i % 2 ? 2 : -2.5}>{node}</Highlight> : <React.Fragment key={i}>{node}</React.Fragment>;
      })}
    </div>
  );
};
```

### 6.5 `Typewriter` with caret (tweet, iMessage, whisper lines)

```tsx
export const Typewriter: React.FC<{text: string; start: number; cps?: number; caret?: boolean}> = ({text, start, cps = 16, caret = true}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  const n = Math.max(0, Math.min(text.length, Math.floor(((frame - start) / fps) * cps)));
  const blink = Math.floor(frame / (fps / 2)) % 2 === 0;
  return <span>{text.slice(0, n)}{caret && (n < text.length || blink) && <span style={{color: '#0A84FF'}}>|</span>}</span>;
};
```
Lyric-synced typing: instead of `cps`, compute `n` from word timestamps: number of characters of all words whose `start <= currentTime`, plus partial progress of the current word.

### 6.6 `KineticStack` - cascade lines that dim as new ones arrive

Design: line k at `left = k*0.6em`, `top = k*lineHeight`. When line k+1 starts, line k fades to `--ink-soft` over 6 frames and shrinks to 0.92 scale. The last line is bigger (1.5x) and highlighted. Whole stack drifts with scale 1 -> 1.08 and rotates -1.5 deg over the scene.

### 6.7 `StickerTag` - yellow tag with tail (A)

```tsx
export const StickerTag: React.FC<{children: React.ReactNode; start: number; rot?: number; size?: number}> = ({children, start, rot = -4, size = 120}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: frame - start, fps, config: SPR.pop});
  return (
    <div style={{
      display: 'inline-block', padding: '.1em .3em', background: '#FFD500', color: '#111', fontWeight: 900, fontSize: size,
      letterSpacing: '-0.02em', transform: `scale(${s}) rotate(${rot + (1 - s) * 8}deg)`, transformOrigin: 'bottom left',
      boxShadow: '8px 10px 0 rgba(0,0,0,.35)', clipPath: 'polygon(0 0,100% 0,100% 100%,22% 100%,6% 122%,6% 100%,0 100%)',
    }}>{children}</div>
  );
};
```
(If clip-path cuts the shadow, draw the tail with an absolutely-positioned rotated square instead.)

### 6.8 Outline sticker text (C)

```css
.sticker { font-family: 'Lilita One'; color:#18A0DC; -webkit-text-stroke: 8px #000; paint-order: stroke fill;
  text-shadow: 0 10px 0 #000; text-transform: uppercase; }
```

### 6.9 `PhotoText` - photos clipped inside giant letters (B)

```tsx
<div style={{
  fontFamily: anton, fontSize: 420, lineHeight: .85, letterSpacing: '-0.01em',
  backgroundImage: `url(${staticFile('images/halftone1.jpg')})`, backgroundSize: 'cover', backgroundPosition: 'center',
  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
  filter: 'contrast(1.1) drop-shadow(0 10px 18px rgba(0,0,0,.35))',
}}>FINE</div>
```
For a different crop per letter, render each letter as its own span with its own `backgroundImage`/`backgroundPosition`, and add a tiny piece of tape (rotated translucent rectangle) on 2 of the letters.

### 6.10 Letter-by-letter hand-lettered pop (C, D)

```tsx
export const PopLetters: React.FC<{text: string; start: number; size: number; color: string; stagger?: number}> = ({text, start, size, color, stagger = 3}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  return <div style={{display: 'flex', justifyContent: 'center', fontSize: size, color, fontWeight: 800}}>
    {[...text].map((ch, i) => {
      const s = spring({frame: frame - start - i * stagger, fps, config: SPR.pop});
      const jitterY = Math.sin(i * 1.7) * size * 0.03;
      const jitterR = Math.sin(i * 2.3) * 3;
      return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - s) * -size * 0.5 + jitterY}px) rotate(${jitterR + (1 - s) * 12}deg) scale(${s})`, opacity: Math.min(1, s * 2)}}>{ch}</span>;
    })}
  </div>;
};
```

---

## 7. Transitions catalogue

Use `@remotion/transitions` `TransitionSeries` for scene-to-scene changes, or build a continuous "world" with a camera (section 8). Transitions overlap scenes, so total duration = sum(scenes) - sum(transitions).

| ID | Look | Duration (30 fps) | Where |
|---|---|---|---|
| `whipPan` | Outgoing slides 100% off with directional blur (0 -> 24 px), incoming arrives from the opposite side with the same blur decaying | 6-9 f | A, C |
| `zoomPunch` | Outgoing scales 1 -> 1.35 and blurs; incoming starts at 0.85 -> 1.0 with overshoot | 6-8 f | A, C |
| `pushThrough` | Camera pushes into a UI element (tweet image, phone screen) until it fills the frame, cut to next scene | 14-20 f | A |
| `fadeToBlack` | Opacity to black then next scene fades from black | 10-16 f | A (mood change), D (outro) |
| `colorSwitch` | Background hard-switches color on the beat with 1 white flash frame at 40% opacity | 2-3 f | A, C |
| `glitchStretch` | 2-4 frames: horizontal smear of last frame + RGB split + gray tint, then next | 3-4 f | C |
| `foldSweep` | Diagonal paper fold shadow sweeps across; content skews, reveals blank paper | 18-24 f at 30 fps | B |
| `lineLead` | A red marker line draws across the screen and the camera follows its tip to the next element | 14-24 f | B |
| `shardWipe` | Big cream triangle sweeps over the photo | 8-12 f | B |
| `slidePanelStack` | Vertical panels (photo cards) shift up by one card height, next photo slides in under | 10 f | C |
| `waterRise` | Water-colored rectangle rises over the frame, next scene appears above water line | 16-24 f | D |
| `umbrellaWipe` | Umbrella silhouette scales from 0 to 3x covering screen, next scene revealed when it moves away | 14-18 f | D |
| `blurDissolve` | Cross-fade with blur 0 -> 14 px on both layers | 12-18 f | A (quiet lines) |

### Custom presentation example: `whipPan`

```tsx
import React from 'react';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {interpolate} from 'remotion';

type P = {direction?: 'from-left' | 'from-right' | 'from-top' | 'from-bottom'};

const Whip: React.FC<TransitionPresentationComponentProps<P>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const d = passedProps.direction ?? 'from-right';
  const horiz = d === 'from-left' || d === 'from-right';
  const sign = d === 'from-right' || d === 'from-bottom' ? 1 : -1;
  const entering = presentationDirection === 'entering';
  const p = presentationProgress; // 0 -> 1
  const pos = entering ? (1 - p) * 100 * sign : -p * 100 * sign;      // percent
  const blur = (entering ? 1 - p : p) * 24;
  const t = horiz ? `translateX(${pos}%)` : `translateY(${pos}%)`;
  return (
    <div style={{position: 'absolute', inset: 0, transform: t, filter: `blur(${blur}px)`}}>{children}</div>
  );
};
export const whipPan = (props: P = {}): TransitionPresentation<P> => ({component: Whip, props});
```
Usage: `<TransitionSeries.Transition presentation={whipPan({direction:'from-right'})} timing={springTiming({config:{damping:200}, durationInFrames:8})} />`. Alternate directions across consecutive transitions or follow the motion direction of the exiting content.

### Built-ins worth using
`fade()`, `slide({direction})`, `wipe()`, `flip()`, `clockWipe({width,height})` from `@remotion/transitions/*`. Combine `slide` with `linearTiming({durationInFrames: 8})` for a quick cut feel.

---

## 8. Camera system

Treat the composition as a **world** (a big div, larger than the canvas) and the camera as a wrapper transform. This gives parallax, roll, and match-moves for free.

```tsx
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EZ} from '../lib/easing';

export type CamKey = {f: number; x?: number; y?: number; z?: number; r?: number; rx?: number; ry?: number};

const chan = (frame: number, keys: CamKey[], k: 'x'|'y'|'z'|'r'|'rx'|'ry', def: number) => {
  const ks = keys.filter(a => a[k] !== undefined);
  if (ks.length === 0) return def;
  return interpolate(frame, ks.map(a => a.f), ks.map(a => a[k] as number), {...clamp, easing: EZ.inOutQuint});
};

export const CameraRig: React.FC<{keys: CamKey[]; children: React.ReactNode; origin?: string; blurFromVelocity?: number}> = ({keys, children, origin = '50% 50%', blurFromVelocity = 0}) => {
  const frame = useCurrentFrame();
  const at = (fr: number) => ({x: chan(fr, keys, 'x', 0), y: chan(fr, keys, 'y', 0), z: chan(fr, keys, 'z', 1), r: chan(fr, keys, 'r', 0), rx: chan(fr, keys, 'rx', 0), ry: chan(fr, keys, 'ry', 0)});
  const c = at(frame), p = at(frame - 1);
  const speed = Math.hypot(c.x - p.x, c.y - p.y) + Math.abs(c.z - p.z) * 800 + Math.abs(c.r - p.r) * 30;
  const blur = Math.min(18, speed * blurFromVelocity);
  return (
    <AbsoluteFill style={{perspective: 1400, overflow: 'hidden'}}>
      <AbsoluteFill style={{
        transformOrigin: origin, filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        transform: `translate3d(${-c.x}px, ${-c.y}px, 0) scale(${c.z}) rotate(${c.r}deg) rotateX(${c.rx}deg) rotateY(${c.ry}deg)`,
      }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
```

Camera behaviours seen in the references
- **Drift** (all): scale 1.00 -> 1.06~1.12 and rotate +-1.5 deg across each scene; use `ease-out` not linear.
- **Push-in on UI** (A tweet): scale 1.0 -> 1.35 over 3-4 s with slight pan up so the text fills the screen.
- **Pan along a line** (B): keys at each element's world position; move duration 14-24 frames at 30 fps (24-40 at 60 fps), `inOutQuint`, roll changes -3 -> -8 deg during the move, motion blur proportional to speed.
- **Dutch tilt** (D): camera roll 0 -> 8 deg while background darkens.
- **Zoom punch** (C): z = 1 -> 1.12 in 2 f, back to 1 over 6 f (`outExpo`), on each beat.
- **Extreme push-in** (C closeup): z 1 -> 2.6 over 12 f (`inExpo`) with radial blur (duplicate layer scaled 1.05, opacity .5, blur 12).
- **Parallax**: background layer moves at 0.5x of foreground translation; blurred foreground bits (tape, photo corners) at 1.4x passing the lens.
- **3D tilt reveal** (A tweet): `rotateX 12 -> 0` and `rotateY -8 -> 0` with `soft` spring.
- **Handheld**: add `noise2D('camx', frame*0.02)*4` px and `noise2D('camr', frame*0.015)*0.4` deg for subtle life in B.

---

## 9. Effects library

### 9.1 Paper background with grain, vignette, fold marks (B)

```tsx
export const PaperBackground: React.FC<{width: number; height: number}> = ({width, height}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 5); // flicker ~12 fps at 60 fps video
  return (
    <AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 40%, #E8E4D6 0%, #E1DCCB 55%, #CFC9BC 100%)'}}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: .28}}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .9 0" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(40,34,20,.32) 100%)'}} />
      {/* faint horizontal fold line + micro type */}
      <div style={{position: 'absolute', left: 0, right: 0, top: '51%', height: 1, background: 'rgba(0,0,0,.08)'}} />
    </AbsoluteFill>
  );
};
```

### 9.2 Hand-drawn marker line (B, A arrows)

```tsx
import {evolvePath} from '@remotion/paths';
import {random} from 'remotion';

export const wobblyPath = (pts: [number, number][], seed: string, amp = 6) =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x + (random(seed + 'x' + i) - .5) * amp},${y + (random(seed + 'y' + i) - .5) * amp}`).join(' ');

export const MarkerLine: React.FC<{d: string; start: number; dur?: number; color?: string; w?: number}> = ({d, start, dur = 12, color = '#E0505A', w = 7}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: EZ.outQuint});
  const {strokeDasharray, strokeDashoffset} = evolvePath(p, d);
  return <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
  </svg>;
};
```
Underlines: 3-5 points, nearly horizontal, with 1-2 px dip, slightly longer than the word (+8%). Circle-around-word: elliptical path with overshoot (start and end overlap by 15%). Strike-through: single straight line, 2 strokes.

### 9.3 Halftone B/W photo (B)

```tsx
export const Halftone: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => (
  <div style={{position: 'relative', ...style}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.7) brightness(.85)'}} />
    <div style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: .55,
      backgroundImage: 'radial-gradient(circle, #000 0.9px, transparent 1.6px)', backgroundSize: '4px 4px', transform: 'rotate(15deg) scale(1.3)'}} />
  </div>
);
```
Torn edge: `clip-path: polygon(...)` with 40-60 points along the border, each offset by `random()*6px`; white border 14-20 px under it; tape = 120x38 px rotated rectangle `rgba(217,210,180,.85)` with 2 px zig-zag ends.

### 9.4 Rain (D) and parallax

```tsx
export const Rain: React.FC<{count?: number; w: number; h: number; layer?: 'far' | 'near'}> = ({count = 90, w, h, layer = 'far'}) => {
  const frame = useCurrentFrame();
  const near = layer === 'near';
  const drops = React.useMemo(() => Array.from({length: count}, (_, i) => ({
    x: random('rx' + layer + i) * (w + 200) - 100, len: (near ? 50 : 22) + random('rl' + layer + i) * (near ? 60 : 30),
    sp: (near ? 34 : 20) + random('rs' + layer + i) * 14, ph: random('rp' + layer + i) * h * 2, op: (near ? .55 : .3) + random('ro' + layer + i) * .3,
  })), [count, w, h, layer]);
  return <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
    {drops.map((d, i) => { const y = ((frame * d.sp + d.ph) % (h + d.len * 2)) - d.len; const x = d.x - y * 0.1;
      return <line key={i} x1={x} y1={y} x2={x - d.len * .1} y2={y + d.len} stroke="#fff" strokeOpacity={d.op} strokeWidth={near ? 3 : 1.6} strokeLinecap="round" />; })}
  </svg>;
};
```

### 9.5 Ripple rings (D)

```tsx
export const Ripple: React.FC<{cx: number; cy: number; start: number; w?: number}> = ({cx, cy, start, w = 520}) => {
  const frame = useCurrentFrame();
  return <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {[0, 6, 12].map((o, i) => { const t = interpolate(frame - start - o, [0, 40], [0, 1], {...clamp, easing: EZ.outQuint});
      return <ellipse key={i} cx={cx} cy={cy} rx={t * w / 2} ry={t * w / 9} fill="none" stroke="#fff" strokeWidth={5 * (1 - t) + 1} opacity={(1 - t) * .9} />; })}
  </svg>;
};
```
Text that lands in water: clip it at the water line (`clip-path: inset(0 0 ${submerged}px 0)`), add `translateY(sin(frame*0.2)*2)` bob, and fire a `Ripple` at impact frame.

### 9.6 Manga speed lines (C)

```tsx
export const SpeedLines: React.FC<{w: number; h: number; n?: number; inner?: number}> = ({w, h, n = 36, inner = 0.22}) => {
  const frame = useCurrentFrame(); const seed = Math.floor(frame / 2); // 15 fps flicker
  const cx = w / 2, cy = h / 2, R = Math.hypot(w, h) / 2;
  return <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: n}, (_, i) => {
      const a = (i / n) * Math.PI * 2 + (random('a' + i + seed) - .5) * .08;
      const r0 = R * (inner + random('r0' + i + seed) * .25), half = .035 + random('hw' + i + seed) * .03;
      const p = (ang: number, r: number) => `${cx + Math.cos(ang) * r},${cy + Math.sin(ang) * r}`;
      return <polygon key={i} points={`${p(a - half, R)} ${p(a + half, R)} ${p(a, r0)}`} fill="#000" />; })}
  </svg>;
};
```
Behind it: radial gradient `#FFFFFF 0%, #E5CFFB 45%, #C896FC 100%` and small halftone dots at the top-left corner.

### 9.7 Cursor click (C)

A white hand-pointer SVG (black 4 px outline) travels from off-screen to the pill along a curved path (spring `soft`, ~16 f), pauses 4 f, scales 1 -> 0.82 -> 1 (3 f) on the click frame (lyric onset), emits a small ring (stroke, scale 0.6 -> 1.4, opacity 1 -> 0 in 8 f) and the pill changes fill + squashes `scaleY .92 -> 1.04 -> 1`.

### 9.8 Glitch / datamosh smear (C)

For 3-4 frames render the outgoing frame three times: base, a copy with `translateX(+14px)` and `mix-blend-mode: screen; filter: hue-rotate(90deg)`, a copy with `translateX(-14px)` and `hue-rotate(-90deg)`, and a horizontal smear (`scaleX(3)` of a 4 px tall band, `transform-origin: left`) on 5-8 random bands (`random('band'+i+frame)`). Overlay a flat `#808080` at 70% for the first frame. Add 2-3 thin white horizontal scratch lines.

### 9.9 Pendulum swing (C intro)

```ts
const swing = (t: number, amp = 20, freq = 2.2, decay = 0.9) => amp * Math.cos(t * freq * Math.PI) * Math.exp(-t * decay); // t in seconds; degrees
```
Wrap string + avatar in a div with `transform-origin: top center; transform: rotate(${swing(frame/fps)}deg)`.

### 9.10 Emoji pop, sign swing, cursors

- Emoji: `scale = spring(pop)`, `rotate = sin(frame*.5)*6*(1-scale decay)`, shadow `0 12px 0 rgba(0,0,0,.15)`.
- Sign swing: rotate +-14 deg with `SPR.wobble` and a motion-blurred "word flip" - when the lyric changes, the old sign scales X 1 -> 0 (edge-on, 4 f), swap text, scale X 0 -> 1 (4 f).

### 9.11 Equalizer bars (A card)

`height_i = 8 + (noise2D('eq'+i, frame*0.12) * .5 + .5) * 26` px, 4 bars of 6 px width, gap 4 px, white; or drive from `visualizeAudio` (`@remotion/media-utils`) for real sync.

### 9.12 Ghost placeholder "?" (A)

A rotated rect (-6 deg, 460x520 px) with linear-gradient `#C9C9C9 -> #E6E6E4` and a big `?` at 18% opacity; second rect overlapping behind it at +4 deg. Both slide in from the left edge with `heavy` spring, drift slowly (rotate +-1 deg). Replace with a real photo when provided: grayscale(1) + same gradient mask.

### 9.13 Whisper blur ghost and blur-in/out

- `blurIn = interpolate(t, [0, 8], [10, 0], clamp)`; use for every text entrance in A.
- Ghost text: previous line scaled 1.15, `filter: blur(7px)`, opacity .35, parentheses added.

### 9.14 Flash and color switch

`<Flash at={f} />` renders a white AbsoluteFill with opacity `interpolate(frame,[f,f+1,f+4],[0,.5,0])`. `colorSwitch` swaps `background` on the beat; combine with 3 frame zoom punch.

### 9.15 Audio-reactive bits (optional)

`getAudioData` + `visualizeAudio({fps, frame, audioData, numberOfSamples: 32})`; average low bins -> `kick` in [0,1]; apply `scale: 1 + kick*0.03` to the whole text layer in A/C for a subtle pulse (never on B).

---

## 10. Lyric to visual-metaphor mapping

For every line, ask: *what is the single physical object, UI or gesture that says this line?* Then choose the archetype's scene template that can host it. Table of proven pairings (extend with the same logic for new lyrics):

| Lyric idea (EN / ID) | Visual | Archetype |
|---|---|---|
| rain, hujan, deras | rain layers + umbrella silhouette | D |
| tears, air mata, nangis | line-art eye + teardrop ribbon, words fall with tear | D |
| pray, doa, berdoa | line-art praying hands rising | D |
| leave, pergi, tinggalkan | walking silhouettes, text sliding off, water rising | A, D |
| broken, hancur, patah | polaroid cracks in two, halves separate | A, B |
| message, chat, "kirim pesan" | iMessage dark screen with blue bubble + typing dots | A |
| post, caption, "tweet" | X post card with typed text and image | A |
| call, telepon, "calling..." | phone booth photo + red handwritten `calling...` | B |
| fine, baik-baik saja | giant photo-filled letters + red underline | B |
| empty, omong kosong, lie | black label strip with red strike-through | B |
| miss, rindu | pendulum avatar swinging, lavender burst | C |
| hug, pelukan | photo frame w/ corner handles, drop-in caption | C |
| distance, jarak, waktu | pill stack with cursor clicking each word | C |
| wait, slow, pelan, dulu | signposts swinging in turn | C |
| love, sayang, gemes | emoji pop, close-up eyes, search "My ..." | C |
| name / song title | now-playing card | A |
| scared, delicate, soft | tiny whisper text, blur ghost, dark screen | A |
| angry, shout | hero word 70% of frame, speed lines, camera shake 6 f | C, B |
| time, memory, old | halftone polaroid, sepia paper, tape | B |

Emphasis rule: mark as `emphasis:1` the words that are emotionally loaded or repeated in the chorus; `emphasis:2` only 1 word per section (the hero). Pronouns and prepositions are never emphasized, except contrast pairs ("it's YOU").

Repetition: when a line repeats in the chorus, *change the scene template and camera direction* but keep the same palette and highlight, so the chorus feels like a remix of the verse rather than a copy.

---

## 11. Timing and rhythm cheat sheet (at 30 fps; scale by fps/30)

| Element | Value |
|---|---|
| Word entrance (slide 24 px + de-blur + fade) | 8-10 f, start 3 f before onset |
| Highlight wipe | 8-12 f |
| Sticker pop (spring pop) | settles in ~14 f; stagger 6-8 f |
| Per-letter pop | 2-3 f stagger |
| Typewriter | 14-18 chars/s (tweet), 10-12 chars/s (whisper) |
| Scene minimum duration | 18 f (0.6 s) in C, 30 f elsewhere |
| Hold with idle drift | 0.4-2.0 s |
| Exit (fly off + blur) | 5-7 f |
| Scene overlap with transition | 6-10 f (A, C), 14-24 f (B), 14-24 f (D) |
| Camera move between B elements | 14-24 f (24-40 f at 60 fps) |
| Zoom punch | 2 f in, 6 f out |
| Closeup push-in | 10-14 f |
| Intro (card / title) | 1.5-2.5 s before first lyric |
| Outro | 1.5 s hold + 12 f fade |
| Average new visual state | every 1.5-3 s (A, B, D), 0.4-1.2 s in fast C sections |
| Idle drift | scale +6~12% over the scene, rotation +-1.5 deg |

Beat sync: if no beat map is provided, detect BPM roughly (`ffmpeg`/`aubio`/`librosa` or tap by eye) and snap *scene starts* to the nearest beat (or half beat) within +-3 frames of the vocal onset; the vocal onset has priority when they conflict.

Hard rule for readability: each text state stays readable for at least `max(18 f, 3 f per word)` before the next change, except intentional C-style flashes.

---

## 12. Workflow for the agent

1. **Plan first, in a short written plan** (as an artifact/notes before coding): archetype, canvas, fps, palette tokens, fonts, list of scenes with `start-end`, scene template, transition, camera behaviour, hero words. One line per scene.
2. **Prepare timing data.**
   - If the user gives LRC/line timestamps: expand to words by distributing time proportional to character count, then mark that these are approximate.
   - If only audio: transcribe with whisper.cpp through Remotion: `npx remotion add @remotion/install-whisper-cpp` (or `npm i @remotion/install-whisper-cpp`), `installWhisperCpp`, `downloadWhisperModel('medium')`, convert audio to 16 kHz wav with ffmpeg, `transcribe({tokenLevelTimestamps: true, ...})`, then `toCaptions()` from `@remotion/captions`. Write result to `public/data/lyrics.json`. Always show the user the transcript and ask them to confirm/correct lyrics (singing is often mis-transcribed; Indonesian/regional slang especially).
   - Put the final data in `src/data/song.ts` with `scene` assigned per line.
3. **Scaffold** the folder structure in section 3 (reuse existing files in the repo; do not overwrite the user's other compositions; register a new `<Composition>` in `Root.tsx`).
4. **Build tokens first** (`theme.ts`: colors, fonts, sizes), then primitives (`Highlight`, `Typewriter`, `StickerTag`, `MarkerLine`, `CameraRig`, `Rain`, ...), then scene templates, then assemble the timeline.
5. **Assemble** in `LyricVideo.tsx`:

```tsx
export const LyricVideo: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      <Audio src={staticFile(song.audio)} />
      <TransitionSeries>
        {song.lines.map((l, i) => {
          const dur = Math.max(18, toFrame(l.end, fps) - toFrame(l.start, fps));
          const Scene = SCENES[l.scene];
          return (
            <React.Fragment key={l.id}>
              {i > 0 && <TransitionSeries.Transition presentation={pickTransition(song.lines[i - 1], l, i)} timing={linearTiming({durationInFrames: 8})} />}
              <TransitionSeries.Sequence durationInFrames={dur}><Scene line={l} /></TransitionSeries.Sequence>
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
```
   Because transitions overlap, add each transition's duration to the *previous* sequence (`dur + transitionFrames`) so scenes still start at their vocal times. For archetype B skip TransitionSeries and use one `CameraRig` with keyframes derived from line start times.
6. **Verify with stills** before full render: `npx remotion still src/index.ts Lyric out/f.png --frame=<n>` at: first frame, each scene mid-point, each transition mid-point, last frame. Open the images and check against the QA list. Fix, repeat. Then run Studio (`npx remotion studio`) for a motion check.
7. **Render**: `npx remotion render src/index.ts Lyric out/lyric.mp4 --codec=h264 --crf=18`. For long videos add `--concurrency=50%`. Warn the user if the render may take long (SVG filters + blur).
8. **Report** to the user: composition id, how to preview, how to edit timings/lyrics (`song.ts`), and which assumptions were made (fonts, placeholder images, approximated timestamps).

### Prompt interpretation examples

- "video lirik galau minimalis, kuning, vertikal 9:16" -> Archetype A re-targeted to 1080x1920: scale font sizes by 1.15, stack lines vertically, `tweet` and `imessage` fit natively; put now-playing card at top 14%.
- "gaya koran/zine, banyak foto hitam putih" -> Archetype B; ask for 6-10 photos; if none, generate halftone placeholders from gradients and mark them as placeholders in the report.
- "anime waifu lucu, cepat, ngebeat" -> Archetype C with 30 fps, fast cuts; user must supply anime/photo images (do not fetch from the web).
- "ilustrasi hujan tenang, biru" -> Archetype D.
- Mixed requests (for example A palette with C stickers) are fine; keep one palette, one type system, one transition family per video.

---

## 13. QA checklist and anti-patterns

Visual
- [ ] Every scene has a clear focal point; hero word is the largest element.
- [ ] No text clipped unintentionally; margins >= 8% except deliberate edge crops.
- [ ] Contrast OK (ink on `#E6E6E4`, white on `#29718C`, outline text on cyan).
- [ ] Highlight boxes are rotated, shadowed and sit *behind* text, not covering ascenders.
- [ ] Max two typefaces + (optional) one mono micro-type face.
- [ ] Consecutive scenes use different templates and alternate rotation/direction.
- [ ] Sparse/dense alternation exists; at least one quiet whisper moment per ~20 s.

Motion
- [ ] Every entrance has easing; no linear moves except rain and progress bars.
- [ ] Holds have idle drift.
- [ ] Transition direction follows the exit motion.
- [ ] Speed-based blur on whips, pans and closeups only.
- [ ] No jitter: spring values are not re-created with different `fps` per component.

Sync
- [ ] Peak of each word's motion within +-2 frames of vocal onset (spot-check 5 words).
- [ ] Scene starts do not drift after transitions (compensate overlaps).
- [ ] Audio starts at frame 0 and video length equals audio length + outro.

Technical
- [ ] No `Math.random`, no CSS transitions, no timers.
- [ ] All assets exist under `public/` and resolve with `staticFile`.
- [ ] Fonts loaded via `@remotion/google-fonts`.
- [ ] `npx tsc --noEmit` passes; Studio shows no console errors.
- [ ] Heavy filters limited; preview >= ~15 fps on a laptop.

Anti-patterns (do not do)
- Centered white text on a black screen with simple fade for every line.
- Same entrance animation for every line.
- Highlight yellow on every word (max 1-2 highlights per line, 1 hero per section).
- Emoji, stickers or cursors added with no lyric reason.
- Soft drop shadows and glows in A/C (use hard offset shadows); hard shadows in B (use soft paper shadows).
- Copying watermarks, usernames, original photos or exact lyrics from the reference clips.
- Using more than one archetype's background system in the same scene.
- Writing the whole video in one 1,500-line file; keep primitives and scenes modular so the user can tweak timings in `song.ts`.

### Minimum deliverable
A runnable composition (`Lyric`) registered in `Root.tsx`, a `song.ts` the user can edit, placeholders for missing media clearly marked, three verified still frames, and the exact commands to preview and render.

---

## 14. Scene World: camera, parallax and transition upgrade (fixes "only the photo moves")

Observed failure in a generated MV (archetype C, 1080x1920): only the photo frame had a slight 3D tilt; background, pills, captions, stickers were frozen; scene changes were a single blurred frame (effectively a jump cut); the opening had a caption that was not the song title. This section is mandatory for every archetype and replaces ad-hoc per-component motion.

### 14.1 Rules
1. **Every scene is a 3D "world" with a camera**, not a flat stack of divs. The camera (zoom, roll, tilt, pan) moves the *whole* scene: background, text, stickers, photo.
2. **Minimum 3 depth layers per scene**, each moving differently: `bg` (far), `photo/main object` (mid), `text` (mid-near), `stickers/doodles` (near). Parallax comes from `translateZ` + camera rotateY/rotateX, not from faking offsets.
3. **Everything has idle motion** while holding: text float +-5 px (sin, 40-60 f period), pills/stickers bob with per-item phase, photo slow Ken-Burns, background gradient center drifting. A static frame longer than 6 frames is a bug.
4. **Real transitions, not cuts.** Scenes overlap by 8-10 frames. During the overlap the outgoing layers exit and incoming layers enter with *different speeds per layer* (near layers faster than far), directional blur, and the shared background color-morphs. A one-frame blur swap is not a transition.
5. **Direction continuity.** Exit direction of scene N = entry direction of scene N+1. Alternate: left, up, right, down... Use zoom-punch (scale) on strong beats instead of translation to vary.
6. **Camera changes character per section**: verse = gentle drift + small tilt; pre-chorus = faster drift + roll; chorus = zoom punches on beats + larger tilt; outro = slow pull-back.
7. **Never add text that was not sung and is not the song title.** No placeholder title cards. If the real title is unknown, the opening has *no text*, only graphic elements (see 14.6).

### 14.2 Camera context + layers (Remotion)

```tsx
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {EZ, clamp} from '../lib/easing';

const PERSPECTIVE = 1400;
type Cam = {x: number; y: number; z: number; r: number; rx: number; ry: number};
const CamCtx = createContext<Cam>({x: 0, y: 0, z: 1, r: 0, rx: 0, ry: 0});

export const SceneShell: React.FC<{
  children: React.ReactNode;
  dir?: 1 | -1;               // alternate per scene
  intensity?: number;          // 1 verse, 1.5 chorus
  punchFrames?: number[];      // local frames of strong beats
  enter?: number; exit?: number; // frames
}> = ({children, dir = 1, intensity = 1, punchFrames = [], enter = 10, exit = 8}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = frame / durationInFrames;
  // slow drift
  let z = 1 + 0.07 * intensity * EZ.outQuint(Math.min(1, p * 1.2));
  const r = dir * (1.6 * intensity) * (p - 0.5);
  const ry = dir * 9 * intensity * Math.sin(p * Math.PI - Math.PI / 2 + 0.6);   // -9..+9 deg sweep
  const rx = -4 * intensity * Math.sin(p * Math.PI * 0.9);
  const x = dir * 30 * intensity * (p - 0.5), y = -20 * intensity * (p - 0.5);
  // beat punch: 2 f up, 6 f down
  for (const b of punchFrames) {
    const t = frame - b;
    if (t >= 0 && t < 8) z += 0.05 * intensity * (t < 2 ? t / 2 : 1 - (t - 2) / 6);
  }
  const cam: Cam = {x, y, z, r, rx, ry};
  return (
    <CamCtx.Provider value={cam}>
      <AbsoluteFill style={{perspective: PERSPECTIVE, overflow: 'hidden'}}>
        <AbsoluteFill style={{
          transformStyle: 'preserve-3d',
          transform: `translate3d(${x}px, ${y}px, 0) scale(${z}) rotateZ(${r}deg) rotateX(${rx}deg) rotateY(${ry}deg)`,
        }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </CamCtx.Provider>
  );
};

/** One depth layer. depth in px along Z: bg -300, photo 0, text +60, stickers +140. */
export const Layer: React.FC<{
  depth: number; children: React.ReactNode;
  from?: 'left' | 'right' | 'top' | 'bottom' | 'zoom'; // entry direction
  toward?: 'left' | 'right' | 'top' | 'bottom' | 'zoom'; // exit direction
  enter?: number; exit?: number; stagger?: number; idle?: number; phase?: number;
}> = ({depth, children, from = 'right', toward = 'left', enter = 10, exit = 8, stagger = 0, idle = 5, phase = 0}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width, height} = useVideoConfig();
  const speed = 1 + depth / 400;                         // near layers travel farther/faster
  const dist = (from === 'top' || from === 'bottom' ? height : width) * 0.9 * speed;
  const vec = (d: string) => (d === 'left' ? [-1, 0] : d === 'right' ? [1, 0] : d === 'top' ? [0, -1] : d === 'bottom' ? [0, 1] : [0, 0]);
  const tin = interpolate(frame - stagger, [0, enter], [0, 1], {...clamp, easing: EZ.outExpo});
  const tout = interpolate(frame, [durationInFrames - exit, durationInFrames], [0, 1], {...clamp, easing: EZ.inExpo});
  const [ix, iy] = vec(from), [ox, oy] = vec(toward);
  const tx = ix * dist * (1 - tin) + ox * dist * tout;
  const ty = iy * dist * (1 - tin) + oy * dist * tout;
  const zoomIn = from === 'zoom' ? (1 - tin) * 0.6 : 0, zoomOut = toward === 'zoom' ? tout * 0.8 : 0;
  const blur = ((1 - tin) + tout) * 16 * speed;
  const bob = Math.sin((frame / 45) * Math.PI * 2 + phase) * idle;
  const comp = (PERSPECTIVE - depth) / PERSPECTIVE;     // keep apparent size constant under perspective
  return (
    <AbsoluteFill style={{
      transform: `translate3d(${tx}px, ${ty + bob}px, ${depth}px) scale(${comp * (1 + zoomIn + zoomOut)})`,
      filter: blur > 0.5 ? `blur(${blur}px)` : undefined, opacity: 1 - tout * 0.35,
    }}>{children}</AbsoluteFill>
  );
};
```

Usage per scene (example, pill scene):
```tsx
<SceneShell dir={1} intensity={1} punchFrames={[10, 24]}>
  <Layer depth={-300} from="zoom" toward="zoom" idle={0}><GradientBg /></Layer>
  <Layer depth={140} from="left" toward="right" phase={1}><Doodles /></Layer>   {/* lips, lipstick, sparkles */}
  <Layer depth={60} from="bottom" toward="top">{pills.map((p,i)=> <Pill key={i} stagger={i*4} phase={i} .../>)}</Layer>
</SceneShell>
```
Rules for per-item motion inside a layer: stagger entry 3-6 f per item, each item has its own `phase` for bobbing, pills "breathe" scale 1.00 <-> 1.025 on every beat, cursors travel on a curved path.

### 14.3 Continuous background timeline (no hard background swaps)

Render ONE background component outside the scenes that morphs between scene palettes over the overlap, so color changes are *animated*:

```tsx
export const BackgroundTimeline: React.FC<{keys: {f: number; c1: string; c2: string; cx: number; cy: number}[]}> = ({keys}) => {
  const frame = useCurrentFrame();
  const fs = keys.map(k => k.f);
  const mix = (get: (k: any) => number) => interpolate(frame, fs, keys.map(get), {...clamp, easing: EZ.inOutQuint});
  const c = (name: 'c1' | 'c2') => lerpColor(frame, fs, keys.map(k => k[name]));   // use `interpolateColors` from remotion
  const cx = mix(k => k.cx) + Math.sin(frame / 90) * 4, cy = mix(k => k.cy) + Math.cos(frame / 110) * 4;
  return <AbsoluteFill style={{background: `radial-gradient(120% 80% at ${cx}% ${cy}%, ${c('c1')} 0%, ${c('c2')} 100%)`}} />;
};
```
(Use `interpolateColors(frame, fs, colors)` from `remotion` for the color channels.) Scene-specific background art (speed lines, grid, halftone) lives inside each scene on the far `Layer` and cross-fades during overlap.

### 14.4 Scene overlap and transition choreography

Timeline: scene i starts at `vocalStart_i - ENTER_LEAD` and ends at `vocalStart_{i+1} - ENTER_LEAD + OVERLAP`, with `OVERLAP = 8..10` frames, `ENTER_LEAD = 4`. Use plain `<Sequence>` (not TransitionSeries) so each layer controls its own exit/entry.

Choose the transition by the *relationship* of consecutive scenes:

| Pair | Transition (all use directional blur 0->16 px, 8-10 f) |
|---|---|
| photo scene -> photo scene | outgoing photo flies off with roll 12 deg toward `toward`; incoming photo arrives from the opposite side with roll -12 deg and `heavy` spring; text layers trade places with 3 f stagger |
| photo scene -> text/pill scene | zoom-through: photo scales 1 -> 1.8 + blur while pills enter from `zoom` (scale 0.6 -> 1) |
| text/pill scene -> photo scene | pills collapse toward center (scale 0.7, blur), photo pushes in from below with rotateX tilt 25 -> 0 deg |
| any -> chorus/hero scene | flash frame (white 35%, 3 f) + zoom punch 1.0 -> 1.12 -> 1.0 and speed lines pop |
| quiet -> quiet | slide 100% with the background morphing, text layers slower than photo (parallax) |
| last scene -> end | pull-back (z 1 -> 0.85) while blur and darkness grow, 18-24 f |

Always vary: never use the same `from/toward` pair in 2 consecutive scenes.

### 14.5 Making photo frames richer (keep what already works)
Keep the 3D tilt on photo frames, and add: a soft contact shadow that shifts opposite to tilt, a 6-10 px colored border that *rotates 1-2 deg out of phase* with the photo, small corner handles that pulse on beats, sparkles/hearts that orbit and parallax on a nearer layer, and a 3-5% Ken-Burns scale inside the frame (inner image scale vs frame).

### 14.6 Opening that fills the empty space without fake titles
Do NOT put a title or the first lyric words as a caption in the intro. Use only non-text or lyric-true elements:
- Pendulum avatar (keep) plus a *waveform ring* around the avatar: 32-48 bars arranged in a circle, heights from `visualizeAudio` (or `noise2D` if unavailable), lavender/white, scale pulse on beats.
- Horizontal sound-wave line or equalizer bars at the lower third (24-40 bars, rounded caps), reacting to the music.
- Floating doodle stickers that pop in on successive beats (hearts, lips, lipstick, stars, music notes) at different depths with bob + parallax; each pops with `pop` spring and a small rotation overshoot.
- Beat dots: 4 dots that fill one by one each beat (count-in feeling), then burst into sparkles when the first lyric starts.
- Background: radial gradient breathing + 2 rotating soft light blobs + faint halftone dots; speed-lines flicker softly behind the avatar.
- Camera: slow push-in with 6-9 deg tilt sweep; the avatar swings with decay; on the first vocal onset do a zoom punch + whip into the first lyric scene.
- If the first sung word is an ad-lib ("du-du-du" etc.) it MAY appear as pop letters because it is actually sung; do not invent words.
- Ending: replace the small title caption on the dark blurred frame with an empty fade (blur + darken + vignette) or with the verified song title/artist only if they are known. Never use a lyric phrase as a title.

### 14.7 Extra QA for this section
- [ ] Pick 6 random frames from different scenes: at least 3 different layers show different offsets/rotations compared to the frame 6 f earlier.
- [ ] At every scene boundary, the middle overlap frame shows two scenes simultaneously with blur on at least one layer.
- [ ] No more than 6 consecutive frames with identical pixels outside of intentional freeze-frames.
- [ ] `dir`, `from`, `toward` differ in consecutive scenes; chorus uses larger intensity than verse.
- [ ] No on-screen text that is not sung (except the real title/credit).
