# PRD — "Lyric Diary": Video Lirik Gaya Buku Harian / Catatan Tangan

> **Untuk siapa dokumen ini:** AI coding agent (Antigravity) dan pemilik proyek.
> **Cara pakai:** Letakkan file ini di root proyek sebagai `PRD.md`. Agent wajib membacanya sebelum menulis kode, dan membaca ulang bagian terkait sebelum mengerjakan setiap fase (lihat Bagian 17).
> **Bahasa:** Narasi dalam Bahasa Indonesia, istilah teknis dan nama identifier dalam bahasa Inggris.
> **Aturan emas:** Jika ada bagian yang ambigu, agent **memilih opsi paling sederhana yang konsisten dengan Bagian 6 (Design System)**, mencatat asumsinya di akhir laporan, lalu lanjut. Jangan berhenti untuk bertanya kecuali file input (audio / lirik) tidak ada.

---

## 1. Ringkasan Produk

### 1.1 Satu kalimat
Video vertikal 9:16 untuk Reels/TikTok di mana **lirik lagu ditulis tangan secara real-time di atas halaman buku harian** yang berada di meja belajar yang hangat, difilmkan oleh "kamera virtual" yang bergerak halus, dengan transisi antar halaman (balik halaman, sobek, tempel sticky note, dll.) yang jatuh tepat di beat.

### 1.2 Perasaan yang dituju (mood)
Intim, hangat, nostalgia, seperti menonton seseorang menulis curhatan jam 11 malam dengan lampu meja menyala. Bukan flat vector; terasa seperti **footage top-down yang difilmkan sungguhan** (tekstur kertas, bayangan, cahaya lampu, sedikit grain, sedikit goyang kamera).

### 1.3 Tujuan
1. Lirik **terbaca jelas** dan **sinkron** dengan vokal (toleransi ±3 frame pada 30 fps).
2. Terasa **handmade dan hidup**: tidak ada yang sempurna lurus, ada tinta basah, coretan, stiker, highlight.
3. **Hook di detik pertama**: frame 0 tidak boleh kosong atau diam.
4. Seluruh video **dihasilkan dari data** (`lyrics.json` + `beats.json` + audio). Ganti lagu = ganti data, bukan ganti kode.
5. Render deterministik, tanpa flicker, siap upload.

### 1.4 Non-goals (jangan dikerjakan)
- Bukan editor visual / GUI / web app. Cukup proyek Remotion + CLI.
- Tidak membuat tangan manusia (hand model). Yang terlihat hanya ujung pena.
- Tidak mengunduh audio, lirik, atau sfx berhak cipta dari internet. Semua aset audio disediakan pemilik di `public/`.
- Tidak memakai AI image generation. Semua visual dibuat dengan CSS, SVG, dan kode.
- Tidak membuat lebih dari satu komposisi utama (satu lagu per render).

### 1.5 Catatan hak cipta
Pemilik proyek bertanggung jawab atas izin penggunaan audio dan lirik (misalnya memakai audio dari library resmi platform atau karya sendiri). PRD ini sengaja **tidak memuat lirik asli**; contoh di Bagian 5 memakai lirik placeholder.

---

## 2. Spesifikasi Output

| Item | Nilai |
|---|---|
| Resolusi | **1080 × 1920** (9:16) |
| Frame rate | **30 fps** |
| Durasi | Mengikuti durasi audio (maks. disarankan 60 dtk), dihitung lewat `calculateMetadata` |
| Codec | H.264, `yuv420p`, CRF 18, audio AAC |
| Ukuran target | < 50 MB |
| Draft | Render `--scale=0.5` (540×960) untuk iterasi cepat |

### 2.1 Safe zone (WAJIB dipatuhi)
Antarmuka TikTok/Reels menutupi sebagian layar. Semua **teks lirik dan elemen penting** harus berada di dalam **Content Box**:

```
Frame 1080 × 1920
┌─────────────────────────────┐ y=0
│  ░░░ UI atas (status/tab) ░░ │
│                              │ y=240  ← batas atas Content Box
│   ┌──────────────────────┐   │
│   │                      │   │
│   │     CONTENT BOX      │   │
│   │   x: 80 → 960        │   │
│   │   y: 240 → 1400      │   │
│   │                      │   │
│   └──────────────────────┘   │ y=1400 ← batas bawah Content Box
│  ░░ caption, username, ░░░░░ │
│  ░░ tombol kanan (x>960) ░░░ │
└─────────────────────────────┘ y=1920
```

- `CONTENT_BOX = { x: 80, y: 240, w: 880, h: 1160 }`
- Halaman kertas (visual) **boleh** melebar sampai tepi layar. Hanya teks dan elemen penting yang dibatasi.
- Stiker dekoratif boleh keluar Content Box, tapi tidak boleh menutupi teks.

---

## 3. Tech Stack dan Aturan Keras

### 3.1 Stack
- **Remotion** (React + TypeScript), versi stabil terbaru. Cek dokumentasi resmi untuk nama API pada versi terpasang.
- Paket pendukung: `@remotion/google-fonts`, `@remotion/paths`, `@remotion/noise`, `@remotion/layout-utils`, `@remotion/media-utils`.
- Node 18+ (atau sesuai syarat Remotion terpasang). Tanpa Tailwind. Gunakan inline style / CSS-in-TS agar mudah di-frame-kan.
- Python 3 + `librosa` (opsional) hanya untuk skrip analisis beat.

### 3.2 Aturan determinisme (pelanggaran = bug)
Remotion merender setiap frame secara terpisah dan tanpa state. Maka:

1. **Dilarang**: CSS `transition`, CSS `animation`, `@keyframes`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `Date.now()`, `Math.random()`.
2. **Semua gerakan** adalah fungsi murni dari `useCurrentFrame()`.
3. **Random** hanya lewat `random(seed)` dari `remotion` dengan seed string yang stabil, misalnya `random(\`${line.id}-jitter-${i}\`)`.
4. **Tidak ada state akumulatif** (`useState`/`useRef` yang berubah antar frame). Jika butuh smoothing (mis. kamera mengikuti pena), **hitung ulang seluruh track di `useMemo`** dari frame 0..N.
5. **Gambar/font** harus siap sebelum frame dirender: gunakan `loadFont()` dan `delayRender`/`continueRender` bila perlu. Gambar pakai `<Img>` dari Remotion.
6. **Tekstur SVG `feTurbulence` harus statis** (tidak ada atribut yang berubah per frame) dan dibungkus `React.memo`. Hindari blur besar di banyak elemen sekaligus.
7. **Pengukuran teks** memakai `measureText` / `fillTextBox` dari `@remotion/layout-utils` setelah font dimuat. Jangan mengandalkan `getBoundingClientRect` untuk menentukan posisi pena.

### 3.3 Konvensi kode
- TypeScript `strict: true`. Tidak ada `any` tanpa komentar alasan.
- Satu komponen = satu file. Maks. ~200 baris per file; pecah jika lebih.
- Semua angka "ajaib" (durasi, amplitudo, warna) ditaruh di `core/constants.ts` atau `core/theme.ts`, bukan tersebar.
- Setiap komponen menerima `frame`-relatif (`localFrame`) lewat `<Sequence>` atau props, bukan membaca waktu global sembarangan.

---

## 4. Struktur Proyek

```
lyric-diary/
├─ PRD.md
├─ .agent/skills/lyric-diary-remotion/SKILL.md
├─ public/
│  ├─ audio/song.mp3                 # disediakan pemilik
│  ├─ sfx/                           # opsional: pen-scratch.mp3, flip.mp3, tear.mp3, slap.mp3, pop.mp3, crumple.mp3, tape.mp3
│  └─ images/                        # opsional: foto untuk polaroid
├─ data/
│  ├─ song.json                      # metadata + pilihan tema
│  ├─ lyrics.json                    # baris lirik + timestamp
│  └─ beats.json                     # hasil analisis beat (atau diisi dari BPM)
├─ scripts/
│  ├─ analyze-audio.py               # librosa → beats.json
│  └─ validate-data.ts               # validasi lyrics.json & beats.json
└─ src/
   ├─ index.ts
   ├─ Root.tsx                       # <Composition> + calculateMetadata
   ├─ compositions/LyricDiary.tsx    # perakit utama
   ├─ core/
   │  ├─ types.ts                    # semua tipe (Bagian 5)
   │  ├─ constants.ts                # FPS, ukuran, safe zone, LEAD_FRAMES
   │  ├─ theme.ts                    # 4 tema (Bagian 6)
   │  ├─ easing.ts                   # preset easing
   │  ├─ timing.ts                   # detik → frame, snap ke beat
   │  ├─ rng.ts                      # helper seed
   │  ├─ planner.ts                  # lyrics → pages (Bagian 12)
   │  ├─ layout.ts                   # wrap teks + posisi per kata
   │  ├─ cameraTrack.ts              # bangun track kamera (Bagian 10)
   │  └─ penTrack.ts                 # posisi pena per frame (dipakai kamera)
   ├─ components/
   │  ├─ DeskBackground.tsx
   │  ├─ Paper.tsx                   # semua template halaman
   │  ├─ HandwrittenLine.tsx         # mesin tulis (Bagian 9)
   │  ├─ Pen.tsx
   │  ├─ Highlighter.tsx
   │  ├─ ScribbleOut.tsx
   │  ├─ Doodle.tsx                  # garis, lingkaran, panah, bintang, hati
   │  ├─ Sticker.tsx
   │  ├─ Washi.tsx
   │  ├─ StickyNote.tsx
   │  ├─ Polaroid.tsx
   │  ├─ DeskProps.tsx               # cangkir, pensil, penghapus, klip
   │  ├─ LightFx.tsx                 # lampu, debu, vignette
   │  ├─ FilmGrain.tsx
   │  ├─ DebugOverlay.tsx            # hanya saat debug=true
   │  └─ Sfx.tsx
   └─ transitions/
      ├─ index.ts                    # registry + pemilih
      ├─ pageFlip.tsx
      ├─ tearOff.tsx
      ├─ stickyNoteSlap.tsx
      ├─ crumpleToss.tsx
      ├─ washiSwipe.tsx
      ├─ deskPan.tsx
      ├─ polaroidDrop.tsx
      ├─ inkBloom.tsx
      └─ scribbleWipe.tsx
```

---

## 5. Kontrak Data

### 5.1 Tipe (`core/types.ts`)

```ts
export type SectionType =
  | 'intro' | 'verse' | 'prechorus' | 'chorus' | 'bridge' | 'interlude' | 'outro';

export type LineStyle = 'normal' | 'emphasis' | 'whisper' | 'shout' | 'echo';

export type DoodleKind =
  | 'heart' | 'star' | 'note' | 'arrow' | 'spiral' | 'sparkle' | 'lightning' | 'flower';

export interface LyricWord {
  text: string;
  start: number;          // detik
  end: number;            // detik
  emphasis?: boolean;     // beri highlight / macro zoom
}

export interface LyricLine {
  id: string;             // unik & stabil, dipakai sebagai seed random
  text: string;
  start: number;          // detik: saat vokal mulai
  end: number;            // detik: saat vokal selesai
  section: SectionType;
  words?: LyricWord[];    // opsional; jika kosong → dibagi rata berdasarkan jumlah huruf
  style?: LineStyle;      // opsional; jika kosong → aturan otomatis (Bagian 12.4)
  correction?: { wrong: string; right: string }; // efek coret lalu tulis ulang
  doodle?: DoodleKind;    // paksa doodle di dekat baris ini
}

export interface SongMeta {
  title: string;
  artist: string;
  handle?: string;                 // mis. "@username", ditulis kecil di penutup
  audioFile: string;               // "audio/song.mp3"
  offsetSec: number;               // geser global lirik (+ = lebih lambat), default 0
  theme: 'cream-journal' | 'midnight-study' | 'pastel-scrapbook' | 'kraft-craft';
  bpm?: number;                    // dipakai jika beats.json tidak ada
  showPen: boolean;                // default true
  enableSfx: boolean;              // default false sampai file sfx tersedia
  debug: boolean;                  // tampilkan safe zone, beat tick, label
}

export interface BeatsData {
  bpm: number;
  beats: number[];                 // detik, semua ketukan
  downbeats: number[];             // detik, ketukan pertama tiap bar
  energy?: { t: number; v: number }[]; // opsional, 0..1
}
```

### 5.2 Contoh `data/lyrics.json` (PLACEHOLDER, ganti dengan lirik milik/berizin)

```json
[
  { "id": "v1-1", "section": "verse", "start": 1.2, "end": 3.4, "text": "malam ini aku menulis lagi" },
  { "id": "v1-2", "section": "verse", "start": 3.6, "end": 5.8, "text": "tentang hal yang tak pernah selesai" },
  { "id": "v1-3", "section": "verse", "start": 6.0, "end": 8.2, "text": "kopi dingin, lampu setengah mati" },
  { "id": "v1-4", "section": "verse", "start": 8.4, "end": 10.6, "text": "dan namamu masih di halaman ini" },

  { "id": "c1-1", "section": "chorus", "start": 12.0, "end": 14.0, "text": "pulanglah sebelum tintanya kering",
    "words": [
      { "text": "pulanglah", "start": 12.0, "end": 12.7, "emphasis": true },
      { "text": "sebelum",   "start": 12.8, "end": 13.2 },
      { "text": "tintanya",  "start": 13.3, "end": 13.7 },
      { "text": "kering",    "start": 13.7, "end": 14.0 }
    ] },
  { "id": "c1-2", "section": "chorus", "start": 14.2, "end": 16.4, "text": "sebelum semua kata jadi bayang",
    "correction": { "wrong": "bayang", "right": "kenangan" } },
  { "id": "c1-3", "section": "chorus", "start": 16.6, "end": 18.6, "text": "pulanglah, pulanglah", "style": "shout" }
]
```

Aturan data:
- Waktu dalam **detik**, `start < end`, baris tidak saling tumpang tindih (toleransi 0).
- `id` unik. `words[]` harus berurutan dan berada di dalam rentang baris.
- `scripts/validate-data.ts` wajib menolak data yang melanggar dan menampilkan baris yang salah.

### 5.3 Menyiapkan timestamp (jika belum punya)
Urutan yang disarankan: (a) tempel lirik ke tool pembuat `.lrc` / transkripsi word-level favoritmu, atau (b) tandai manual saat memutar audio. Hasilnya dikonversi ke `lyrics.json`. Agent **tidak** diminta menebak timestamp dari audio; jika `lyrics.json` tidak ada, agent berhenti dan meminta file tersebut.

### 5.4 `beats.json`
Dihasilkan `scripts/analyze-audio.py` (librosa `beat_track` + estimasi downbeat tiap 4 ketukan). Jika tidak ada, buat ketukan sintetis dari `bpm` pada `song.json` (`beats[i] = offset + i * 60/bpm`, `downbeats` tiap 4).

---

## 6. Design System

### 6.1 Prinsip imperfeksi (ini yang membuat terasa "tulisan tangan")
- Tidak ada elemen yang **persis lurus**: rotasi acak kecil per baris (±0.6°) dan per elemen dekor (±8°), semuanya dari `random(seed)`.
- Cahaya datang dari **kiri-atas** (lampu meja). Semua bayangan jatuh ke **kanan-bawah** dengan offset konsisten.
- Tinta **basah lalu mengering** (Bagian 9.6).
- Tekstur kertas dan grain halus selalu ada, tetapi tidak boleh mengurangi keterbacaan.

### 6.2 Tema (token warna)

**`cream-journal` (default)**
| Token | Hex |
|---|---|
| deskBase | `#5b3f2a` (kayu hangat) |
| deskLight | `#8a6446` |
| paper | `#f6efe0` |
| paperEdge | `#e6dcc4` |
| ruleLine | `#9fb8d6` @ 55% |
| marginLine | `#e07a7a` @ 70% |
| inkBlue (utama) | `#1f3a93` |
| inkBlack | `#1c1b1a` |
| inkRed (aksen/koreksi) | `#c8312b` |
| pencil | `#5b5b5b` @ 80% |
| hlYellow / hlPink / hlMint | `#ffe45e` / `#ff9fc6` / `#9ee8c8` |
| shadow | `rgba(30,18,8,0.35)` |
| washi | `#f4a6a6`, `#a6d8f4`, `#f4e3a6`, `#b8e0b0` |

**`midnight-study`**: deskBase `#14161f`, paper `#ece4d0`, inkBlue `#0f1c4d`, lampGlow `#ffcf8a` (lebih kuat, vignette gelap, kontras tinggi, cocok lagu malam/galau).
**`pastel-scrapbook`**: deskBase `#f3d9e4` (kain pink), paper `#fffaf2`, ink `#5a3e85` (ungu), hl lavender `#d9c6ff`, stiker lebih banyak, cocok lagu ceria/manis.
**`kraft-craft`**: deskBase `#cdb792`, paper `#f2e6cf`, ink `#2b2b2b`, aksen merah + pita putih, cocok lagu akustik/folk.

Kontras teks terhadap kertas harus **≥ 7:1** pada semua tema (cek inkBlue/inkBlack vs paper).

### 6.3 Font (via `@remotion/google-fonts`)
| Peran | Font | Modul impor |
|---|---|---|
| Lirik utama | **Caveat** (600) | `@remotion/google-fonts/Caveat` |
| Emphasis | Caveat (700) | sama |
| Whisper | **Reenie Beanie** | `.../ReenieBeanie` |
| Shout | **Permanent Marker** | `.../PermanentMarker` |
| Tanda tangan / penutup | **Homemade Apple** | `.../HomemadeApple` |
| Label kecil / tanggal | **Patrick Hand** | `.../PatrickHand` |

Muat semua di satu modul `core/fonts.ts` dan tunggu hingga siap sebelum render.

### 6.4 Skala tipografi (pada lebar 1080)
| Gaya | Ukuran | Catatan |
|---|---|---|
| normal (verse) | 84 px | jarak garis kertas 100 px |
| normal (chorus) | 100 px | jarak garis 116 px |
| emphasis | 1.15× ukuran normal | + highlight |
| whisper | 0.75× | warna pensil, opacity 0.8 |
| shout | 1.6× | spidol merah, miring −4°, boleh 2 baris |
| echo | = normal | salinan hantu opacity 0.25 di belakang, offset (−10, −8) |

Aturan: **baseline teks harus duduk tepat di atas garis kertas** (offset kalibrasi ±2 px). Jika baris tidak muat, kurangi ukuran sampai minimum 64 px; jika masih tidak muat, pecah halaman.

### 6.5 Bayangan, kedalaman, dan cahaya
- Bayangan kertas: `0 18px 40px rgba(30,18,8,0.35)` + bayangan kontak `0 2px 4px rgba(0,0,0,0.25)`.
- Tepi kertas: gradient halus 6 px lebih gelap di pinggir (`paperEdge`).
- Lampu: `radial-gradient` hangat dari kiri-atas, opacity 0.18–0.30, `mix-blend-mode: soft-light` atau `screen`.
- Vignette: pusat transparan → tepi `rgba(0,0,0,0.35)`.
- Film grain: noise statis halus, opacity 0.05–0.08, digeser per frame lewat `random(frame)` (bukan animasi CSS).
- Color grade: sedikit hangat (`sepia(0.08) saturate(1.05) contrast(1.03)`) pada wrapper akhir.

### 6.6 Easing preset (`core/easing.ts`)
```ts
import { Easing } from 'remotion';
export const E = {
  soft:    Easing.bezier(0.45, 0, 0.2, 1),   // gerak kamera, flip lembut
  snap:    Easing.bezier(0.7, 0, 0.2, 1),    // transisi energik
  settle:  Easing.bezier(0.16, 1, 0.3, 1),   // mendarat halus
  back:    Easing.bezier(0.34, 1.56, 0.64, 1), // overshoot kecil (stiker, pop)
  writing: Easing.bezier(0.3, 0, 0.4, 1),    // sapuan pena per kata
};
export const SPRING = {
  pop:    { damping: 12, stiffness: 180, mass: 0.7 },  // stiker/sticky note
  punch:  { damping: 14, stiffness: 260, mass: 0.6 },  // dentum kamera
  settle: { damping: 20, stiffness: 120, mass: 1.0 },  // kamera mendarat
};
```

---

## 7. Susunan Layer ("Dunia" Visual)

Dari bawah ke atas (z-order). Agent harus mengikuti urutan ini.

| z | Layer | Isi | Parallax* |
|---|---|---|---|
| 0 | Desk | tekstur kayu/kain, lebih besar 130% dari frame agar tepi tidak pernah terlihat | 0.90 |
| 1 | Props jauh | cangkir, tanaman, headphone di sudut, blur 1.5 px | 0.85 |
| 2 | Bayangan halaman | bayangan lembut di bawah kertas | 1.00 |
| 3 | Tumpukan halaman | 2–3 sisi halaman di bawah aktif (terlihat tepinya) | 1.00 |
| 4 | **Halaman aktif** | kertas, garis, margin, lubang binder, **teks**, highlight, coretan, doodle | 1.00 |
| 5 | Barang tempel | washi, polaroid, stiker, sticky note, klip kertas | 1.02 |
| 6 | **Pena** | ujung pena + bayangannya | 1.04 |
| 7 | Props dekat | pensil/penghapus di tepi, blur 3 px, kadang saja | 1.15 |
| 8 | Cahaya & FX | lampu, debu, vignette, grain, color grade | 1.00 (tidak ikut kamera) |
| 9 | Debug | safe zone, tick beat (hanya `debug: true`) | – |

\* Parallax = pengali pergeseran kamera. Layer 0–1 bergerak lebih sedikit, 5–7 lebih banyak, sehingga tercipta kedalaman 2.5D.

---

## 8. Spesifikasi Komponen

### 8.1 `DeskBackground`
- Tekstur kayu via kombinasi `linear-gradient` bergaris halus + overlay noise statis, atau data-URI SVG `feTurbulence` statis.
- Props: `theme`. Tidak bergerak sendiri; hanya ikut kamera.

### 8.2 `Paper` (template halaman)
Satu komponen, prop `template`. Ukuran halaman default: `{ x: 60, y: 170, w: 960, h: 1400 }`.

| Template | Tampilan | Dipakai untuk |
|---|---|---|
| `lined` | garis biru tiap `ruleSpacing`, garis margin merah di kiri (x≈170), 3 lubang binder di kiri | verse, default |
| `dotgrid` | titik 40 px (bullet journal) | prechorus, bridge |
| `torn-spiral` | kertas spiral, tepi atas bergerigi (clip-path seeded), spiral hitam di atas | chorus |
| `kraft` | kertas cokelat, tanpa garis, teks putih/hitam | lagu akustik / interlude |
| `index-card` | kartu 3×5 kecil, garis tipis, miring −3° | baris tunggal pendek |
| `sticky` | kotak 700×700 kuning/pink, bayangan menumpuk | satu baris pukulan (shout) |

Setiap template: tekstur serat (statis), tepi bergradien, `rotate(random ±0.5°)` kecil.

### 8.3 `HandwrittenLine`
Mesin tulis. Spesifikasi lengkap di **Bagian 9**.

### 8.4 `Pen`
- SVG pena ballpoint (badan 260×18 px), sudut 52° dari horizontal, **ujung pena = titik (x, y)** yang diberikan.
- Bayangan: offset `(14, 18)`, blur 6 px, opacity 0.3.
- Perilaku:
  - **Menulis**: ujung mengikuti tepi depan sapuan kata. Getar halus: `y += sin(frame*0.9)*1.5`, `x += noise*1.2`.
  - **Pindah baris**: pena terangkat (scale 1.04, bayangan lebih jauh), bergerak lewat kurva busur (titik kontrol 40 px di atas garis lurus) selama ≥ 6 frame dengan easing `soft`.
  - **Menganggur** (jeda > 1.2 dtk): pena diletakkan di tepi kanan halaman, miring, bergoyang pelan (`sin(frame*0.05)*2°`).
  - **Transisi halaman**: pena disembunyikan atau ikut terbawa sesuai transisi (lihat Bagian 11).

### 8.5 `Highlighter`
- Garis marker di belakang kata (`mix-blend-mode: multiply`), tinggi 0.55 em, bawah rata 0.15 em dari baseline.
- Warna dari tema (`hlYellow` default, `hlPink` untuk chorus).
- Tepi tidak rata: `clip-path: polygon(...)` seeded dengan variasi ±3 px, `skewX(-4deg)`.
- Animasi: terisi kiri→kanan selama 10 frame, **dimulai tepat saat kata dinyanyikan**.

### 8.6 `ScribbleOut` (coretan + koreksi)
- Pemicu: `line.correction`.
- Urutan: kata `wrong` selesai ditulis → 3 goresan zigzag di atasnya (`evolvePath`, masing-masing 6 frame, jeda 2 frame) dengan tinta yang sama → kata `right` ditulis di atas-kanan dengan **tinta merah**, ukuran 0.8×, rotasi −4°, durasi 12 frame.
- Batas: **maks. 1 koreksi per 4 baris** dan maks. 2 per video, agar tetap spesial.

### 8.6b `Doodle`
- Digambar dengan `evolvePath` dari `@remotion/paths`. Path dibuat dari titik dengan wobble seeded.
- Jenis: `heart`, `star`, `note` (not balok), `arrow`, `spiral`, `sparkle`, `lightning`, `flower`, plus helper `circleAround(wordRect)` (elips dengan overshoot 8%, selesai 12 frame) dan `squiggleUnderline(wordRect)` (gelombang amplitudo 4 px, panjang gelombang 28 px, 10 frame).
- Stroke width 5–7 px, `stroke-linecap: round`, tinta sama dengan teks atau `inkRed`.

### 8.7 `Sticker`
- SVG inline gaya tempel: tepi putih 10 px (tumpuk beberapa `drop-shadow(0 0 0 #fff)`), bayangan lembut.
- Animasi masuk: `spring(SPRING.pop)` untuk scale 0→1, rotasi acak ±12° mendarat ke nilai akhir, sedikit overshoot.
- Jangan lebih dari 3 stiker per halaman verse, 5 untuk chorus.

### 8.8 `Washi`
- Strip pita 220×56 px, rotasi −12°…12°, pola `repeating-linear-gradient` (garis, titik, kotak), opacity 0.9, tepi bergerigi di kedua ujung (clip-path).
- Animasi masuk: ditarik dari satu ujung (scaleX 0→1, transform-origin di ujung) selama 8 frame.

### 8.9 `StickyNote`
- Kotak pastel, bayangan hanya di sisi bawah (efek menempel), lipatan sudut kanan-bawah.
- Masuk lewat transisi `stickyNoteSlap` (Bagian 11).

### 8.10 `Polaroid`
- Bingkai putih 560×680, foto 500×500 (dari `public/images/` atau placeholder gradien + doodle bila tidak ada), keterangan tulisan tangan di bawah.
- Dipakai bersama transisi `polaroidDrop`.

### 8.11 `DeskProps`
- Cangkir kopi (uap SVG bergerak pelan: 3 kurva, offset `sin`), pensil, penghapus + remahan, klip kertas, headphone di sudut.
- Posisi tetap per tema, diatur di sisi **luar** Content Box.

### 8.12 `LightFx`
- Lampu hangat, **debu melayang** (30 partikel 2–5 px, gerak lambat dari `noise2D`, opacity 0.15–0.35), vignette, bloom ringan pada highlight.

### 8.13 `Sfx`
- Menyalakan `<Audio>` sfx pada frame tertentu bila `enableSfx` dan file ada. Volume maksimum 0.25 relatif ke musik. Jika file tidak ditemukan, **lewati tanpa error**.
- Pemetaan: `pen-scratch` (loop saat menulis), `flip`, `tear`, `slap`, `pop` (stiker), `crumple`, `tape`.
- Catatan: komponen audio berbeda antar versi Remotion; gunakan yang tercantum di dokumentasi versi terpasang.

---

## 9. Mesin Tulisan Tangan (`HandwrittenLine`)

Ini komponen paling penting. Kerjakan dengan teliti.

### 9.1 Layout (dihitung sekali di `core/layout.ts`, bukan per frame)
1. Muat font. Untuk tiap baris, hitung **pemecahan baris** dengan `fillTextBox({ maxBoxWidth, ... })` atau `measureText` per kata, `maxBoxWidth = 860 px` (lebar Content Box dikurangi margin).
2. Simpan untuk **setiap kata**: `{ x, y(baseline), w, h, lineIndex }` dalam koordinat halaman.
3. Tambahkan variasi alami (seeded): indentasi baris `±24 px`, rotasi baris `±0.6°`, naik-turun baseline antar kata `±2 px`.
4. Hasil layout menjadi sumber kebenaran untuk teks, highlight, doodle, dan **posisi pena**.

### 9.2 Pewaktuan
```ts
const LEAD_FRAMES = 3; // teks mulai sedikit SEBELUM vokal agar terasa sinkron
const sf = secToFrame(word.start + offsetSec, fps) - LEAD_FRAMES;
const ef = Math.max(sf + 4, secToFrame(word.end + offsetSec, fps) - LEAD_FRAMES);
```
- Jika `words[]` tidak ada: bagi rentang `[line.start, line.end - 0.1]` ke tiap kata **proporsional jumlah huruf**.
- Durasi tulis minimum per kata: **4 frame**. Jika vokal terlalu cepat, kata digabung visual (mulai berdekatan, tetap berurutan).
- Teks tidak boleh selesai **setelah** `line.end + 6 frame`.

### 9.3 Sapuan per kata
```tsx
const p = interpolate(frame, [sf, ef], [0, 1], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E.writing,
});
<span style={{ display: 'inline-block', clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)` }}>
  {chars}
</span>
```
- Kata dirender per **huruf** (`inline-block`) agar bisa diberi jitter, tetapi **clip** diterapkan pada pembungkus kata.
- Jitter per huruf (seeded): rotasi `±1.2°`, geser Y `±3 px`, skala `0.98–1.03`.
- Jika `p === 0` kata tidak dirender (hemat performa). Setelah `p === 1` dan transisi selesai, kata tetap ada sampai halaman keluar.

### 9.4 Posisi pena
Posisi ujung pena saat menulis kata `w`:
```
penX = word.x + p * word.w
penY = word.baselineY - 0.25 * fontSize   // sedikit di atas garis
```
Antar kata dalam satu baris: pena meluncur ke awal kata berikutnya selama jeda (min 2 frame). Antar baris: lihat perilaku pindah baris di 8.4. `core/penTrack.ts` membangun array `{x, y, state}` untuk **setiap frame** satu kali (dipakai komponen Pena dan kamera).

### 9.5 Gaya baris
| style | Perilaku |
|---|---|
| `normal` | tinta biru, Caveat 600 |
| `emphasis` | Caveat 700, 1.15×, highlight di kata `emphasis`, garis bawah squiggle |
| `whisper` | Reenie Beanie, pensil abu, 0.75×, opacity 0.8, tidak ada highlight |
| `shout` | Permanent Marker, merah, 1.6×, rotasi −4°, bayangan tebal; **tulis lebih cepat** (durasi dipangkas 30%) dan kamera dentum |
| `echo` | tulis normal + salinan hantu opacity 0.25 di offset (−10, −8) yang muncul 6 frame kemudian |

### 9.6 Tinta basah → kering
Setelah kata selesai (`p = 1`), warna berubah dari `inkWet` (lebih gelap + sedikit kilap: tambahkan `text-shadow: 0 0 2px rgba(255,255,255,0.35)`) menjadi `inkDry` selama 10 frame. Efeknya halus, tapi terasa nyata.

### 9.7 Aturan keterbacaan
- Tidak boleh ada teks di luar Content Box.
- Tidak ada dua kata yang saling menimpa. Jika ada tabrakan antara teks dan dekor, **dekor yang dipindah**, bukan teks.
- Teks lama tetap terlihat selama halaman aktif (tidak dihapus per baris) agar terasa seperti menulis di buku sungguhan; hanya `echo`/`whisper` yang boleh memudar.

---

## 10. Sistem Kamera

### 10.1 Konsep
Satu komponen `<Camera>` membungkus layer 0–7. Ia menerapkan:
```ts
transform: `translate(${W/2}px, ${H/2}px) scale(${zoom}) rotate(${rot}deg) translate(${-cx}px, ${-cy}px)`,
transformOrigin: '0 0'
```
dengan `zoom`, `rot`, `cx`, `cy` hasil **penjumlahan empat sumber** gerak:

```
final = baseTrack(frame)        // keyframe terencana per section
      + followPen(frame)        // mengikuti pena (bobot 0..0.6)
      + handheld(frame)         // goyang kamera halus
      + beatPunch(frame)        // dentum di beat
```

### 10.2 Batas aman
- `zoom ∈ [0.92, 1.40]`, `rot ∈ [-4°, +4°]`.
- Tepi desk **tidak boleh pernah terlihat** (desk 130% dari frame).
- Pergerakan kamera tidak boleh membuat teks keluar Content Box lebih dari 20 px pada saat dibaca (kecuali macro zoom sesaat, lihat 10.6).

### 10.3 `baseTrack`: keyframe terencana
Format:
```ts
interface CamKey { frame: number; cx: number; cy: number; zoom: number; rot: number; ease: keyof typeof E; }
```
Dibuat oleh `cameraTrack.ts` dari rencana halaman (Bagian 12). Interpolasi antar key memakai `interpolate` + easing key tujuan.

### 10.4 Preset kamera per section
| Section | Gerak | Detail angka |
|---|---|---|
| **intro / hook** | *Settle shot* | mulai zoom 1.25 dekat pena, mendarat ke 1.00 dalam 40 frame (`SPRING.settle`) |
| **verse** | *Slow push + drift* | zoom 1.00→1.06 sepanjang section; `cy` melayang ±20 px; rot 0→−0.6° |
| **prechorus** | *Build tension* | zoom 1.05→1.12 lebih cepat; handheld ×1.5; rot menjauh 0→+1° |
| **chorus** | *Punchy* | dentum beat 1.035 tiap downbeat; **Dutch tilt** ±1.5° berayun tiap 2 bar; `followPen` bobot 0.45 |
| **bridge** | *Pull-back wide* | zoom 1.00→0.94 (lihat semua catatan), rotasi lambat 0→2°; blur halus 1 px pada props |
| **interlude** | *Desk tour* | pan perlahan ke props (cangkir/uap) lalu kembali |
| **outro** | *Slow pull-back + fade* | zoom 1.00→0.95, vignette menutup 30% terakhir |

### 10.5 `followPen` (stateless!)
```ts
// core/cameraTrack.ts — dihitung SEKALI di useMemo
export function buildFollowTrack(targets: {x:number;y:number}[], smooth = 0.08) {
  const out: {x:number;y:number}[] = [];
  let cx = targets[0].x, cy = targets[0].y;
  for (const t of targets) { cx += (t.x - cx) * smooth; cy += (t.y - cy) * smooth; out.push({ x: cx, y: cy }); }
  return out;
}
// lalu pada frame f: offset = (follow[f] - pageCenter) * weight
```

### 10.6 Macro zoom pada kata penting
Untuk kata `emphasis` di chorus: kamera menuju pusat kata, `zoom → 1.30` dalam 6 frame (`snap`), tahan 8 frame, kembali dalam 10 frame (`soft`). **Maks. 1 macro zoom per halaman**, dan tidak boleh bertepatan dengan transisi.

### 10.7 `handheld`
```ts
const amp = 1;                        // 1.5 di prechorus
hx = noise2D('hx', frame * 0.012, 0) * 4 * amp;   // px
hy = noise2D('hy', frame * 0.011, 9) * 3 * amp;   // px
hr = noise2D('hr', frame * 0.009, 3) * 0.25 * amp; // derajat
```
Frekuensi rendah dan amplitudo kecil; jangan terlihat seperti "gempa".

### 10.8 `beatPunch`
```ts
const lastBeat = latestBeatFrameAtOrBefore(frame); // dari beats.json (downbeats di chorus, beats di prechorus)
const since = frame - lastBeat;
const k = spring({ frame: since, fps, config: SPRING.punch }); // 0→1
const zoomAdd = 0.035 * (1 - k);                    // turun dari 0.035 ke 0
```
Hanya aktif di section dan intensitas yang diizinkan Bagian 10.4. Di verse **mati** (atau 0.01 pada downbeat).

### 10.9 Perspektif miring (opsional, default ON halus)
Bungkus Desk + Halaman dengan `perspective(1800px) rotateX(4deg)` agar ada kesan kamera sedikit miring dari atas. Pastikan teks tetap terbaca dan tidak buram.

### 10.10 Depth of field
Props jauh blur 1.5 px, props dekat blur 3 px. Saat macro zoom, blur latar naik ke 2.5 px lalu kembali. Jangan blur teks.

---

## 11. Katalog Transisi

### 11.1 Aturan umum
- Durasi **12–24 frame** (0.4–0.8 dtk). Dalam durasi itu, **halaman lama dan baru sama-sama ter-mount** (tumpang tindih).
- **Mulai** transisi pada ketukan (beat) terdekat **sebelum** baris berikutnya, dan **selesai paling lambat 2 frame sebelum** baris pertama halaman baru mulai ditulis.
- **Tidak boleh dua transisi yang sama berturut-turut.** Buat registry yang menolak pengulangan.
- Pena: disembunyikan di tengah transisi (opacity 0 selama 4 frame), muncul kembali di halaman baru **sudah di posisi awal kalimat pertama**.
- Setiap transisi punya sfx yang cocok (Bagian 8.13).

### 11.2 Daftar transisi
**① `pageFlip` — balik halaman (energi: rendah-sedang)**
- `perspective: 2400px` di parent; halaman lama `transform-origin: left center`, `rotateY` 0° → −165°, 18 frame, easing `[0.65, 0, 0.35, 1]`.
- Muka belakang halaman (`backface-visibility`): warna kertas sedikit lebih gelap, dengan bayangan **teks cermin** opacity 0.08 (bleed-through).
- Bayangan jatuh di halaman baru: gradient hitam→transparan, opacity `sin(progress·π)·0.35`.
- Efek lengkung palsu: `skewY(±1.5°)` bergerak dengan progress + highlight gradient meluncur.
- Dipakai: **verse → verse**, **intro → verse**, penutup.

**② `tearOff` — sobek halaman (energi: tinggi)**
- Tepi atas halaman lama dipotong `clip-path: polygon` bergerigi (zigzag seeded, amplitudo 10 px) saat tertarik.
- Halaman lama: `translate(+220, −260)`, `rotate(8°)`, lalu jatuh `translateY +1400` dalam 14 frame (`snap`).
- Potongan kecil kertas (6–8 partikel) berhamburan.
- Dipakai: **prechorus → chorus** (masuk chorus).

**③ `stickyNoteSlap` — tempel sticky note (energi: tinggi, untuk baris pukulan)**
- Sticky baru mulai `scale(1.25) rotate(8°)` opacity 0 → `scale(1) rotate(−2°)` dengan `spring(SPRING.pop)`; bayangan mengecil saat "menempel" (blur 40→10 px, offset 24→6 px).
- Halaman lama tetap terlihat di belakang, diredupkan 30%.
- Dipakai: baris `shout`, atau 1 baris sendirian sebelum chorus.

**④ `crumpleToss` — remas lalu lempar (energi: tinggi / emosional)**
- Halaman lama mengecil ke `scale(0.15)` sambil `rotate(−35°)`, tepi bergelombang (polygon seeded dengan noise), digeser ke kiri-bawah dan keluar layar; 16 frame.
- Halaman baru sudah ada di bawahnya dan terungkap.
- Dipakai: sebelum bagian marah/sedih, atau saat `correction` besar.

**⑤ `washiSwipe` — sapuan pita (energi: sedang-tinggi)**
- Strip pita lebar 220 px, rotasi −8°, menyapu dari kiri ke kanan dalam 12 frame; di belakang pita, konten baru terungkap (`clip-path` mengikuti tepi pita).
- Dipakai: **verse → prechorus**, chorus → chorus berikutnya.

**⑥ `deskPan` — kamera menggeser meja (energi: rendah, paling elegan)**
- Halaman diletakkan berdampingan di "dunia" (jarak 1500 px). Kamera bergeser ke halaman berikutnya selama 24 frame dengan easing `soft`, plus sedikit rotasi 1.2° dan zoom-out 1.00→0.96→1.00.
- Tidak ada elemen animasi lain; murni kamera.
- Dipakai: **verse → verse** (alternatif `pageFlip`), interlude.

**⑦ `polaroidDrop` — foto jatuh (energi: sedang)**
- Polaroid jatuh dari atas (`translateY −1600 → 0`) dengan bounce kecil (`spring` damping 11) dan rotasi mendarat −5°; menutupi sebagian halaman lama, lalu halaman baru muncul di balik/dalam foto.
- Dipakai: titik emosional / bridge; hanya jika ada gambar di `public/images/`.

**⑧ `inkBloom` — tinta merekah (energi: rendah, dramatis)**
- Lingkaran tinta (`clip-path: circle(r at x y)`) membesar dari titik ujung pena sampai menutupi layar dalam 20 frame, tepi diberi `filter: url(#roughen)` statis; di dalam lingkaran halaman baru berwarna sama.
- Dipakai: **bridge** dan transisi ke outro.

**⑨ `scribbleWipe` — coretan pensil menyapu (energi: sedang)**
- Zigzag tebal (`evolvePath`, stroke 90 px, pensil abu) mengisi layar kiri→kanan dalam 12 frame, halaman baru terungkap di belakang goresan.
- Dipakai: gaya "hapus semuanya, mulai lagi".

### 11.3 Peta default transisi
| Dari → ke | Pilihan (urut prioritas, hindari ulang) |
|---|---|
| intro → verse | `pageFlip` |
| verse → verse | `deskPan`, `pageFlip` |
| verse → prechorus | `washiSwipe`, `deskPan` |
| prechorus → chorus | `tearOff`, `stickyNoteSlap` |
| chorus → chorus | `washiSwipe`, `scribbleWipe` |
| chorus → verse | `pageFlip`, `crumpleToss` |
| apa pun → bridge | `inkBloom`, `polaroidDrop` |
| bridge → chorus | `tearOff`, `stickyNoteSlap` |
| apa pun → outro | `pageFlip` (halaman terakhir ditutup) |

---

## 12. Perencana Adegan (`core/planner.ts`)

### 12.1 Input → output
```ts
planScenes(lyrics: LyricLine[], beats: BeatsData, song: SongMeta, fps: number): Scene[]
```
Output `Scene[]` berisi untuk setiap halaman:
```ts
interface Scene {
  id: string;
  section: SectionType;
  template: PaperTemplate;
  lines: LyricLine[];
  startFrame: number;       // halaman mulai terlihat
  endFrame: number;         // halaman selesai (sebelum transisi keluar)
  layout: PageLayout;       // hasil core/layout.ts
  decorations: Decoration[];
  transitionIn: { type: TransitionType; startFrame: number; durationFrames: number } | null;
  camera: CamKey[];
}
```

### 12.2 Aturan pengelompokan halaman
1. Halaman baru jika **section berubah**.
2. Halaman baru jika jumlah baris melebihi batas: **verse ≤ 5**, **prechorus ≤ 4**, **chorus ≤ 4**, **bridge ≤ 5**.
3. Halaman baru jika ada **jeda > 2.0 dtk** antar baris. Jeda ≥ 2.5 dtk dianggap **interlude** (lihat 12.5).
4. Tinggi total baris tidak boleh melebihi Content Box. Jika melebihi, pecah.

### 12.3 Pemilihan template
- Pakai peta Bagian 8.2 sebagai default per section.
- **Jangan template sama dua kali berturut-turut** (kecuali dua chorus berurutan boleh `torn-spiral` lagi bila hanya itu pilihan).
- Baris tunggal pendek (≤ 22 huruf) dan `style: shout` → `sticky`.
- Gunakan tema di `song.json`; jangan campur tema.

### 12.4 Gaya baris otomatis (jika `style` kosong)
- `chorus`: baris terakhir tiap 2 baris → `emphasis`; baris yang berulang persis (teks sama) → `echo`.
- `verse`: semua `normal`.
- Baris yang mengandung seruan ("!") atau semua huruf kapital → `shout`.
- Baris dengan durasi vokal > 4 dtk dan energi rendah → `whisper`.
- Maks. 1 `emphasis` per halaman verse, 2 per halaman chorus.

### 12.5 Interlude (jeda instrumental ≥ 2.5 dtk)
Jangan biarkan layar diam. Buat adegan khusus:
- Pena menggambar 2–3 doodle (hati, not balok, bintang) dengan `evolvePath`, atau
- Kamera melakukan *desk tour* ke cangkir kopi (uap) lalu kembali.
Durasi mengikuti jeda; berakhir 10 frame sebelum baris berikutnya.

### 12.6 Dekorasi
- Jumlah: verse 2–3 item, prechorus 3–4, chorus 5–7, bridge 2–3.
- Jenis: washi (1–2), stiker (0–3), doodle (1–3), noda kopi (0–1), klip kertas (0–1), polaroid (hanya bridge/bila ada gambar).
- **Penempatan**: pakai ruang kosong di tepi halaman, uji tabrakan AABB terhadap kotak teks (dengan padding 24 px). Tidak boleh menutupi teks, tidak boleh keluar halaman lebih dari 40 px.
- Waktu muncul: dekorasi dipicu **di ketukan terdekat setelah kata terkait ditulis**, bukan serentak di awal halaman.

### 12.7 Penjadwalan transisi
```
gapStart = lastLine.endFrame + holdFrames(≈ 12)
start    = snapToBeat(gapStart)  // ketukan terdekat ≥ gapStart - 3
latest   = nextFirstLine.startFrame - durasi - 2
start    = min(start, latest)
```
Jika `latest < gapStart` (jeda sangat pendek), pakai transisi cepat (`washiSwipe`/`scribbleWipe`, 12 frame) atau potong langsung dengan dentum kamera.

### 12.8 Hook dan penutup
- **Frame 0**: halaman pertama sudah terlihat, pena sudah di posisi awal, kamera dalam *settle shot*. Jika audio punya intro instrumental > 1.5 dtk, mainkan **sampul buku** 0–1.0 dtk (buku tertutup membuka lewat `pageFlip` cepat 12 frame). Jangan layar kosong.
- Label kecil "judul — artis" (Patrick Hand, 40 px, di atas, label tempel) muncul 0.3–2.0 dtk, di luar area teks.
- **Penutup** (2 dtk terakhir): pena diletakkan, kamera pull-back, tanda tangan `— {artist}` (Homemade Apple) ditulis kecil di kanan-bawah halaman, `handle` (jika ada) kecil di bawahnya, vignette menutup, audio fade-out natural.

---

## 13. Sinkronisasi Audio dan Beat

### 13.1 Aturan
- Semua pemicu visual dihitung dari **detik → frame** dengan `Math.round(t * fps)`.
- Terapkan `song.offsetSec` secara global; ini satu-satunya tempat untuk menyetel sinkron.
- `LEAD_FRAMES = 3`: teks muncul sedikit sebelum vokal (persepsi lebih sinkron).
- Snap ke beat memakai `beats.json`; jika kosong pakai ketukan sintetis dari BPM.

### 13.2 Yang dipicu beat
| Elemen | Pemicu |
|---|---|
| Dentum kamera | downbeat (chorus), beat (prechorus) |
| Awal transisi | beat terdekat sebelum halaman berikut |
| Stiker/doodle muncul | beat terdekat setelah kata terkait |
| Highlight chorus | tepat pada kata, bukan beat |
| Dutch tilt | tiap 8 ketukan (2 bar) |

### 13.3 SFX (opsional)
`enableSfx: false` secara default. Bila diaktifkan, volume ≤ 0.25 dan tidak boleh menutupi vokal. Sfx pena (`pen-scratch`) hanya berbunyi **selama sapuan kata aktif** (gunakan `startFrom`/`volume` sebagai fungsi frame).

---

## 14. Playbook per Bagian Lagu (ringkasan satu halaman)

| Aspek | Intro / Hook | Verse | Prechorus | Chorus | Bridge | Outro |
|---|---|---|---|---|---|---|
| Template | cover → lined | `lined` | `dotgrid` | `torn-spiral` / `sticky` | `dotgrid`/`kraft` | halaman terakhir |
| Tinta | biru | biru | biru, sedikit lebih cepat | biru + highlight pink, merah untuk shout | pensil abu / biru tua | biru |
| Kamera | settle | slow push | build tension | punchy + dutch tilt | pull-back wide | pull-back + fade |
| Dekor | label judul | 2–3 | 3–4 | 5–7 | 2–3 + polaroid | tanda tangan |
| Transisi masuk | – | pageFlip / deskPan | washiSwipe | tearOff / stickySlap | inkBloom | pageFlip |
| Energi | 3 | 3 | 5 | 9 | 4 | 2 |

Arah umum: **tenang → menegang → meledak → lega**. Variasi harus terasa seperti naik-turun napas, bukan semuanya ramai.

---

## 15. Rendering dan Performa

> **Aturan Render CI:** DILARANG menjalankan `npx remotion render` di mesin lokal. Render video (draft dan final) hanya dijalankan lewat GitHub Actions (`.github/workflows/render.yml`). Di lokal hanya diperbolehkan `npx remotion still` (1 frame per perintah), `npx tsc --noEmit`, `validate-data`, dan `npx remotion studio`.

```bash
# Pratinjau interaktif (lokal)
npx remotion studio

# Cek satu frame untuk verifikasi visual cepat (lokal)
npx remotion still LyricDiary out/f0120.png --frame=120

# Render lewat GitHub Actions (setelah commit & push ke main)
gh workflow run render.yml -f mode=still -f frames=0,120,300
gh workflow run render.yml -f mode=draft
gh workflow run render.yml -f mode=final

# Pantau & unduh artifact dari GitHub Actions
gh run watch
gh run download <run-id> -D out/ci
```
- Props lewat `--props=./data/song.json` atau `defaultProps` + `calculateMetadata` yang membaca `lyrics.json`, `beats.json`, serta durasi audio (`getAudioDurationInSeconds`).
- Jika render lambat: kurangi jumlah partikel debu, turunkan blur, cache tekstur sebagai data-URI statis, batasi elemen dengan `filter`/`backdrop-filter`, dan pakai `--concurrency` sesuai CPU.
- Jangan merender halaman yang belum/ sudah tidak terlihat (unmount di luar `[startFrame - 24, endFrame + 24]`).

---

## 16. QA dan Kriteria Penerimaan

### 16.1 Checklist otomatis (di `validate-data.ts` dan tes sederhana)
- [ ] `lyrics.json` valid: waktu naik, tidak tumpang tindih, `id` unik, `words` di dalam rentang baris.
- [ ] Semua teks berada di dalam `CONTENT_BOX` pada setiap halaman (cek dari layout).
- [ ] Tidak ada tabrakan AABB antara teks dan dekorasi.
- [ ] Tidak ada dua transisi sama berturut-turut.
- [ ] Setiap transisi selesai ≥ 2 frame sebelum baris halaman baru ditulis.
- [ ] Tidak ada `Math.random`, `Date.now`, CSS `transition/animation` di `src/` (grep).

### 16.2 Checklist visual (agent mengambil `remotion still` pada frame berikut dan memeriksanya)
1. Frame 0 (hook tidak kosong, pena terlihat).
2. Tengah verse pertama (teks terbaca, tinta basah/kering terlihat).
3. Awal chorus (dentum kamera, dekorasi masuk).
4. **Tengah** setiap jenis transisi yang dipakai (frame ke-50% durasi).
5. Satu frame macro zoom.
6. Frame terakhir (tanda tangan, vignette).

### 16.3 Kriteria penerimaan akhir
- Lirik muncul **±3 frame** dari timestamp (diverifikasi di 5 baris acak).
- Tidak ada flicker, loncatan posisi, atau elemen "teleport" antar frame berurutan.
- Kamera tidak pernah menampakkan tepi desk.
- Kontras teks ≥ 7:1.
- Render selesai tanpa error; ukuran file < 50 MB; durasi video = durasi audio ±0.1 dtk.
- Dua kali render dari data sama menghasilkan video **identik** (deterministik).

---

## 17. Rencana Kerja Bertahap untuk Vibe Coding

> **Cara menjalankan di Antigravity:** gunakan **Planning mode** untuk fase 0, 4, dan 6. Minta agent menulis *implementation plan* dulu, setujui, lalu eksekusi. Setelah tiap fase, minta agent menjalankan `remotion still` dan **melampirkan screenshot** sebagai bukti. Jangan lanjut ke fase berikutnya sebelum *Definition of Done* terpenuhi.

### Fase 0 — Setup dan validasi data
**Tugas:** inisialisasi Remotion + TS, instal paket, buat struktur folder Bagian 4, `types.ts`, `constants.ts`, `theme.ts`, `easing.ts`, `validate-data.ts`, `Root.tsx` dengan `calculateMetadata`.
**DoD:** `npx remotion studio` terbuka; komposisi 1080×1920 @30fps berdurasi sesuai audio; `validate-data` lolos pada contoh `lyrics.json`.
**Prompt:**
> Baca `PRD.md` dan `.agent/skills/lyric-diary-remotion/SKILL.md` sampai habis. Kerjakan **Fase 0 saja**. Buat implementation plan dulu. Jangan membuat komponen visual apa pun. Setelah selesai, jalankan validasi data dan laporkan hasilnya.

### Fase 1 — Dunia statis (desk, kertas, cahaya)
**Tugas:** `DeskBackground`, `Paper` (semua template), `LightFx`, `FilmGrain`, `DeskProps`, layer stack Bagian 7, tema default.
**DoD:** satu frame statis terlihat seperti foto top-down meja belajar hangat; 6 template bisa dilihat lewat prop; tidak ada tepi desk terlihat.
**Prompt:**
> Kerjakan **Fase 1** sesuai Bagian 6, 7, dan 8.1–8.2, 8.11–8.12. Hasilkan 6 screenshot (satu per template) dengan `remotion still`. Fokus pada kualitas tekstur, bayangan, dan cahaya. Belum ada teks.

### Fase 2 — Mesin tulisan tangan
**Tugas:** `fonts.ts`, `layout.ts`, `HandwrittenLine`, tinta basah→kering, jitter per huruf, semua `LineStyle`.
**DoD:** satu halaman dengan 4 baris menulis kiri→kanan, tepat pada timestamp; baseline duduk di garis kertas; tidak ada teks di luar Content Box.
**Prompt:**
> Kerjakan **Fase 2** sesuai Bagian 9. Tampilkan screenshot frame awal, tengah, dan akhir untuk satu baris `normal` dan satu baris `shout`. Verifikasi sinkron ±3 frame pada 3 kata.

### Fase 3 — Pena, highlight, coretan, doodle
**Tugas:** `penTrack.ts`, `Pen`, `Highlighter`, `ScribbleOut`, `Doodle`.
**DoD:** pena mengikuti ujung tulisan, berpindah baris dengan busur, menganggur dengan goyangan; highlight/koreksi/doodle bekerja pada baris contoh.
**Prompt:**
> Kerjakan **Fase 3** sesuai Bagian 8.4–8.6b. Buat satu halaman demo yang menampilkan semuanya dan lampirkan 4 screenshot berurutan.

### Fase 4 — Perencana adegan
**Tugas:** `planner.ts` lengkap (pengelompokan, template, gaya otomatis, dekorasi, interlude, penjadwalan), `LyricDiary.tsx` merakit halaman berurutan **tanpa transisi** (potong langsung).
**DoD:** seluruh lagu dapat diputar di Studio; halaman berganti tepat; tidak ada teks menimpa dekorasi.
**Prompt:**
> Kerjakan **Fase 4** sesuai Bagian 12. Gunakan Planning mode. Tulis dulu rencana struktur `Scene[]`, lalu implementasikan. Cetak ringkasan rencana (tabel section → template → jumlah dekorasi) di konsol.

### Fase 5 — Kamera
**Tugas:** `cameraTrack.ts`, `<Camera>`, `baseTrack` per section, `followPen`, `handheld`, `beatPunch`, macro zoom, parallax layer, DoF.
**DoD:** gerak kamera halus, preset berbeda terasa antar section; tidak ada tepi desk; beat punch hanya di chorus.
**Prompt:**
> Kerjakan **Fase 5** sesuai Bagian 10. Ingat: **stateless**, hitung track di `useMemo`. Buat flag `debug` yang menggambar tick beat dan nilai zoom/rot di pojok. Lampirkan 3 screenshot (verse, prechorus, chorus).

### Fase 6 — Transisi
**Tugas:** semua transisi di Bagian 11, registry dengan aturan "tidak berulang", penjadwalan ke beat.
**DoD:** setiap transisi dapat dipratinjau terpisah; selesai ≥ 2 frame sebelum teks baru; pena menghilang/muncul sesuai aturan.
**Prompt:**
> Kerjakan **Fase 6** sesuai Bagian 11 dan 12.7. Gunakan Planning mode. Kerjakan berurutan: `pageFlip`, `deskPan`, `washiSwipe`, `tearOff`, `stickyNoteSlap`, lalu sisanya. Untuk tiap transisi lampirkan screenshot frame 0%, 50%, dan 100%.

### Fase 7 — Dekorasi hidup dan poles
**Tugas:** `Sticker`, `Washi`, `StickyNote`, `Polaroid`, animasi masuk bertempo beat, debu, grain, color grade, hook dan penutup (12.8).
**DoD:** halaman chorus terasa "ramai tapi rapi"; verse tetap tenang; hook dan penutup sesuai spesifikasi.
**Prompt:**
> Kerjakan **Fase 7** sesuai Bagian 8.7–8.10 dan 12.6, 12.8. Pastikan jumlah dekorasi mengikuti tabel dan tidak ada tabrakan dengan teks.

### Fase 8 — Audio, SFX, render
**Tugas:** `analyze-audio.py`, `Sfx`, `<Audio>` musik, render draft dan final.
**DoD:** semua poin Bagian 16 terpenuhi; file render < 50 MB; dua render identik.
**Prompt:**
> Kerjakan **Fase 8**. Jalankan seluruh checklist Bagian 16 dan laporkan satu per satu (lulus/gagal + bukti). Render draft `--scale=0.5` dulu, lalu final.

### Format laporan agent setelah tiap fase
1. Apa yang selesai (3–6 poin).
2. Bukti (daftar screenshot / output perintah).
3. Asumsi yang diambil.
4. Masalah terbuka + usulan.
5. Fase berikutnya yang siap dikerjakan.

---

## 18. Risiko dan Fallback

| Risiko | Dampak | Fallback |
|---|---|---|
| Render lambat karena banyak `filter`/blur | iterasi lama | draft `--scale=0.5`, kurangi partikel, blur hanya props, tekstur statis |
| Font belum termuat → layout salah | posisi pena meleset | `delayRender` sampai `waitUntilDone()`; layout dihitung setelah font siap |
| Timestamp kata tidak tersedia | sinkron kasar | bagi rata per jumlah huruf; tambahkan `offsetSec` |
| Tegangan antara kamera dan keterbacaan | teks keluar Content Box | kurangi `followPen`, batasi zoom, matikan macro zoom di halaman padat |
| Transisi 3D tampak patah | kesan murahan | durasi lebih panjang (24 frame), tambah bayangan dinamis, atau ganti `deskPan` |
| Terlalu ramai di chorus | lirik sulit dibaca | kurangi dekorasi ke batas bawah rentang, hentikan dentum kamera |
| Lagu sangat cepat | kata tak sempat ditulis | mode "ringkas": clip per baris (bukan per kata), tanpa jitter huruf |

---

## 19. Lampiran: Daftar Ide Variasi (untuk iterasi berikutnya, di luar MVP)
- Tema "surat cinta": amplop dibuka di awal, kertas ditarik keluar.
- Tema "catatan kuliah": coretan rumus + panah di margin, stabilo warna-warni.
- Mode kolase: foto polaroid bergantian di tiap chorus (butuh gambar dari pemilik).
- Efek "tetesan air mata" (noda bulat transparan di kertas) pada bagian sedih; pastikan halus, bukan berlebihan.
- Versi landscape 16:9 (layout berbeda: dua halaman terbuka seperti buku).
