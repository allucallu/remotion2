export type Emphasis = 0 | 1 | 2; // 0 normal, 1 strong (highlight), 2 hero (huge)

export type Word = {
  text: string;
  start: number; // global seconds
  end: number; // global seconds
  emphasis?: Emphasis;
  backing?: boolean; // parenthetical backing vocal e.g. (di bibirmu)
};

export type SceneKind =
  | "avatarSwing"
  | "sign"
  | "pill"
  | "photoFrame"
  | "search"
  | "burst"
  | "laughingSky"
  | "heartSteal"
  | "pendulumBurst"
  | "closeup"
  | "panelStack"
  | "outro";

export type TransitionKind =
  | "whip-right"
  | "whip-left"
  | "whip-bottom"
  | "whip-top"
  | "orbit3d-left"
  | "orbit3d-right"
  | "zoomPunch"
  | "glitch"
  | "slidePanel"
  | "fade";

export type PhotoPlacement = {
  src: string; // path under public/, resolved via staticFile()
  objectPosition: string; // face-safe crop focal point
  zoom?: number;
};

export type Line = {
  id: string;
  start: number; // global seconds (snapped to beat grid ±3f)
  end: number; // global seconds
  words: Word[];
  scene: SceneKind;
  transitionIn?: TransitionKind;
  transitionFrames?: number; // overlap frames at 30fps
  bgTheme: "pink" | "peach" | "lavender" | "cream" | "white";
  photo?: PhotoPlacement;
  extraPhotos?: PhotoPlacement[];
  note?: string;
};

/**
 * Face-safe photo catalogue (all 8 portrait photos from calon/ -> public/images/)
 * Individually calibrated objectPosition so faces are never accidentally cropped.
 */
export const PHOTO_ASSETS: Record<string, PhotoPlacement> = {
  f1: { src: "images/foto1.jpg", objectPosition: "50% 22%", zoom: 1.05 },
  f2: { src: "images/foto2.jpg", objectPosition: "58% 20%", zoom: 1.18 },
  f3: { src: "images/foto3.jpg", objectPosition: "50% 18%", zoom: 1.04 },
  f4: { src: "images/foto4.jpg", objectPosition: "48% 22%", zoom: 1.06 },
  f5: { src: "images/foto5.jpg", objectPosition: "54% 12%", zoom: 1.08 },
  f6: { src: "images/foto6.jpg", objectPosition: "50% 30%", zoom: 1.1 },
  f7: { src: "images/foto7.jpg", objectPosition: "52% 14%", zoom: 1.08 },
  f8: { src: "images/foto8.jpg", objectPosition: "48% 12%", zoom: 1.08 },
};

/**
 * Editable Song & Timeline Data (`src/data/song.ts`):
 * - Detected clip segment: Verse 2 -> Pre-Chorus -> Chorus (lines 13-22 of lirik.txt)
 * - Exact duration: 40.00s @ 30fps = 1200 frames (1080x1920 Portrait — all 8 photos are portrait)
 * - Typo fixed: "mimipiku" -> "mimpiku"
 * - Backing vocal "(di bibirmu)" marked `backing: true` (rendered smaller & subtle gray)
 * - Assumed title from chorus lyric ("Karena Kamu Cantik"); artist left blank (not invented)
 */
export const song = {
  title: "Karena Kamu Cantik",
  artist: "",
  fps: 30,
  width: 1080,
  height: 1920,
  durationSec: 40.0,
  audio: "audio/musik.mp3",
  archetype: "C" as const,
  lines: [
    {
      id: "s01_intro",
      start: 0.0,
      end: 2.27, // Bar 1-2
      scene: "avatarSwing" as SceneKind,
      bgTheme: "lavender" as const,
      photo: PHOTO_ASSETS.f8,
      words: [],
      note: "Intro 0-2.27s: pendulum avatar berayun + kartu judul asumsi",
    },
    {
      id: "s02_makeup",
      start: 2.27,
      end: 5.83, // Bar 2-4
      scene: "sign" as SceneKind,
      transitionIn: "whip-right" as TransitionKind,
      transitionFrames: 7,
      bgTheme: "pink" as const,
      photo: PHOTO_ASSETS.f1,
      words: [
        { text: "Bukan", start: 2.35, end: 2.75, emphasis: 0 },
        { text: "karena", start: 2.78, end: 3.35, emphasis: 0 },
        { text: "make up", start: 3.42, end: 4.18, emphasis: 1 },
        { text: "di", start: 4.22, end: 4.55, emphasis: 0 },
        { text: "wajahmu", start: 4.58, end: 5.75, emphasis: 1 },
      ],
      note: "Signpost swinging + sticker vektor bibir + foto1 (tangan di pipi)",
    },
    {
      id: "s03_lipstik",
      start: 5.83,
      end: 9.53, // Bar 4-6
      scene: "pill" as SceneKind,
      transitionIn: "orbit3d-right" as TransitionKind,
      transitionFrames: 9,
      bgTheme: "peach" as const,
      words: [
        { text: "Atau", start: 5.95, end: 6.38, emphasis: 0 },
        { text: "lipstik", start: 6.4, end: 7.08, emphasis: 1 },
        { text: "merah", start: 7.12, end: 7.72, emphasis: 1 },
        { text: "itu", start: 7.75, end: 8.65, emphasis: 0 },
      ],
      note: "Tumpukan 4 pill + kursor klik + stiker vektor lipstik merah (tanpa teks kurung)",
    },
    {
      id: "s04_lembut",
      start: 9.53,
      end: 13.17, // Bar 6-8
      scene: "photoFrame" as SceneKind,
      transitionIn: "whip-bottom" as TransitionKind,
      transitionFrames: 7,
      bgTheme: "cream" as const,
      photo: PHOTO_ASSETS.f2,
      words: [
        { text: "Lembut", start: 9.65, end: 10.48, emphasis: 0 },
        { text: "hati", start: 10.52, end: 11.38, emphasis: 1 },
        { text: "tutur", start: 11.42, end: 11.98, emphasis: 0 },
        { text: "kata", start: 12.03, end: 13.1, emphasis: 1 },
      ],
      note: "Rounded photo frame + corner handles + ikon hati pill + foto2",
    },
    {
      id: "s05_cinta",
      start: 13.17,
      end: 17.07, // Bar 8-10
      scene: "search" as SceneKind,
      transitionIn: "whip-left" as TransitionKind,
      transitionFrames: 7,
      bgTheme: "white" as const,
      photo: PHOTO_ASSETS.f4,
      extraPhotos: [PHOTO_ASSETS.f7, PHOTO_ASSETS.f3, PHOTO_ASSETS.f1],
      words: [
        { text: "Terciptalah", start: 13.65, end: 14.76, emphasis: 0 },
        { text: "cinta", start: 14.81, end: 15.38, emphasis: 1 },
        { text: "yang", start: 15.42, end: 15.7, emphasis: 0 },
        { text: "ku", start: 15.72, end: 16.32, emphasis: 0 },
        { text: "puja", start: 16.37, end: 17.0, emphasis: 1 },
      ],
      note: "Search bar mengetik penuh 'Terciptalah cinta yang ku puja' + galeri masonry 4 foto (tanpa lirik berulang)",
    },
    {
      id: "s06_peduli",
      start: 17.07,
      end: 20.6, // Bar 10-12
      scene: "burst" as SceneKind,
      transitionIn: "orbit3d-left" as TransitionKind,
      transitionFrames: 9,
      bgTheme: "lavender" as const,
      photo: PHOTO_ASSETS.f5,
      words: [
        { text: "Tak", start: 17.2, end: 17.5, emphasis: 0 },
        { text: "peduli", start: 17.53, end: 20.45, emphasis: 1 },
      ],
      note: "Vokal panjang elastis TAK PEDUUUULIII~ + 3D orbit foto5",
    },
    {
      id: "s07_langit",
      start: 20.6,
      end: 24.1, // Bar 12-14
      scene: "laughingSky" as SceneKind,
      transitionIn: "whip-top" as TransitionKind,
      transitionFrames: 8,
      bgTheme: "peach" as const,
      photo: PHOTO_ASSETS.f8,
      words: [
        { text: "Langit", start: 20.72, end: 21.44, emphasis: 1 },
        { text: "menertawakanku", start: 21.48, end: 24.0, emphasis: 1 },
      ],
      note: "Panggung 3D pop editorial foto8 + sparkle + tipografi kinetik (tanpa awan & tanpa emot ketawa)",
    },
    {
      id: "s08_mencuri",
      start: 24.1,
      end: 27.7, // Bar 14-16
      scene: "heartSteal" as SceneKind,
      transitionIn: "orbit3d-right" as TransitionKind,
      transitionFrames: 9,
      bgTheme: "pink" as const,
      photo: PHOTO_ASSETS.f6,
      words: [
        { text: "Kau", start: 24.2, end: 24.64, emphasis: 0 },
        { text: "mencuri", start: 24.68, end: 27.55, emphasis: 1 },
      ],
      note: "Vokal panjang elastis KAU MENCUUUURIII~ + kursor tarik hati + 3D camera foto6",
    },
    {
      id: "s09_rinduku",
      start: 27.7,
      end: 31.9, // Bar 16-18 (timestamp.json exact: 30.00-31.96)
      scene: "pendulumBurst" as SceneKind,
      transitionIn: "whip-right" as TransitionKind,
      transitionFrames: 8,
      bgTheme: "lavender" as const,
      photo: PHOTO_ASSETS.f2,
      extraPhotos: [PHOTO_ASSETS.f7, PHOTO_ASSETS.f4],
      words: [
        { text: "Hatiku", start: 27.78, end: 28.84, emphasis: 1 },
        { text: "mimpiku", start: 28.9, end: 29.95, emphasis: 1 },
        { text: "semua", start: 30.0, end: 30.82, emphasis: 0 },
        { text: "rinduku", start: 30.82, end: 31.88, emphasis: 2 },
      ],
      note: "3 kartu foto 3D masuk satu-per-satu sesuai HATIKU (f2), MIMPIKU (f7), RINDUKU (f4) membentuk kipas 3D + hero RINDUKU",
    },
    {
      id: "s10_cantik",
      start: 31.9,
      end: 35.07, // Bar 18-20 (timestamp.json exact: 31.96-34.18)
      scene: "closeup" as SceneKind,
      transitionIn: "orbit3d-left" as TransitionKind,
      transitionFrames: 8,
      bgTheme: "pink" as const,
      photo: PHOTO_ASSETS.f3,
      words: [
        { text: "Karena", start: 31.96, end: 32.86, emphasis: 0 },
        { text: "kamu", start: 32.86, end: 33.62, emphasis: 1 },
        { text: "CANTIK", start: 33.64, end: 34.95, emphasis: 2 },
      ],
      note: "CHORUS: close-up 3D camera sweep foto3 + sparkle + sticker outline raksasa CANTIK (nol JJ)",
    },
    {
      id: "s11_segalanya",
      start: 35.07,
      end: 39.27, // Bar 20-22 (timestamp.json exact: 35.20-39.26)
      scene: "panelStack" as SceneKind,
      transitionIn: "slidePanel" as TransitionKind,
      transitionFrames: 7,
      bgTheme: "cream" as const,
      photo: PHOTO_ASSETS.f1,
      extraPhotos: [PHOTO_ASSETS.f6, PHOTO_ASSETS.f8],
      words: [
        { text: "Kan", start: 35.2, end: 35.72, emphasis: 0 },
        { text: "ku", start: 35.74, end: 36.08, emphasis: 0 },
        { text: "beri", start: 36.1, end: 36.6, emphasis: 1 },
        { text: "SEGALANYA", start: 36.62, end: 37.54, emphasis: 2 },
        { text: "apa", start: 37.54, end: 38.06, emphasis: 0 },
        { text: "yang", start: 38.08, end: 38.42, emphasis: 0 },
        { text: "ku", start: 38.44, end: 38.76, emphasis: 0 },
        { text: "punya", start: 38.78, end: 39.26, emphasis: 1 },
      ],
      note: "CHORUS: vertical stacked panels (foto1->foto6->foto8) + speed lines lembut + emoji 😍 + hero SEGALANYA",
    },
    {
      id: "s12_outro",
      start: 39.27,
      end: 40.0, // Fade-out visual mengikuti fade audio (total = 40.00s = 1200f)
      scene: "outro" as SceneKind,
      transitionIn: "fade" as TransitionKind,
      transitionFrames: 6,
      bgTheme: "lavender" as const,
      photo: PHOTO_ASSETS.f8,
      words: [],
      note: "Outro fade-out ke gelap lembut + kredit kecil judul asumsi",
    },
  ] as Line[],
};
