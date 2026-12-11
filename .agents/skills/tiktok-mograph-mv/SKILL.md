---
name: tiktok-mograph-mv
description: >-
  Panduan teknis dan arsitektur produksi video musik (MV) bergaya mograph TikTok,
  Reels, dan Shorts (ala Alight Motion, After Effects, dan Remotion). Gunakan saat
  pengguna ingin merancang, menganalisis, membuat storyboard, membangun preset,
  atau mengodekan video lirik kinetic typography, transisi kamera 2.5D/3D,
  integrasi slot foto preset (Polaroid, kolase kertas, velocity/jedag-jedug),
  maupun UI storytelling berbasis beat musik.
---

# TikTok Mograph MV Production

Skill ini mengkodifikasi anatomi teknis video musik pendek bergaya mograph (motion graphics + kinetic typography + preset foto) yang lazim di TikTok, Instagram Reels, dan YouTube Shorts. Gunakan panduan ini untuk mengubah audio, lirik bertimestamp, dan aset foto menjadi komposisi gerak yang presisi, kohesif secara spasial, dan sinkron terhadap ketukan musik, baik untuk pengerjaan di Remotion, After Effects, maupun Alight Motion.

## Kapan Menggunakan Skill Ini

- Saat merancang atau mengodekan MV lirik (*lyric video*) berformat `9:16`, `4:5`, `1:1`, atau `16:9` dengan gaya mograph modern.
- Saat membuat sistem preset video musik yang memisahkan rig animasi dari slot konten (lirik, foto, palet warna, watermark).
- Saat menerjemahkan referensi video Alight Motion atau After Effects ke dalam spesifikasi kamera, kurva easing, tipografi kinetik, dan efek pascaproses yang deterministik.
- Saat memperbaiki video lirik yang masih terasa kaku, datar (seperti slide Canva/PowerPoint), atau terputus-putus antar adegan.

## 0. Aturan Larangan Keras (Anti-Slide-Deck)

Aturan berikut bersifat wajib sebelum menulis satu baris kode scene pun. Jika salah satu dilanggar, hasil akhir akan terasa seperti slide presentasi, bukan mograph TikTok:

- **Nol HUD Permanen:** Dilarang menempelkan header, footer, bingkai tepi layar, lingkaran tengah statis, atau pill countdown (`DROP IN 2.9S`) yang diam di layar melintasi banyak adegan. Semua tanda registrasi (`+`), metadata editorial, dan garis grafis wajib hidup di koordinat dunia (*World Space*) agar ikut melesat keluar frame saat kamera bergerak.
- **Jarak Tempuh Kamera Nyata:** Setiap perpindahan antar stasiun lirik wajib memiliki perjalanan kamera yang agresif: geser minimal `700px` pada sumbu X/Y, ATAU *zoom-through* scale minimal `1.0 -> 2.4x`, ATAU ayunan rotasi `12 deg` hingga `25 deg`. Getaran skala tipis `1%-3%` di tengah layar BUKAN pergerakan kamera.
- **Dilarang Menumpuk Teks Karaoke di Tengah:** Pecah lirik menjadi 1 sampai 3 kata per ketukan, bukan 4-6 baris kalimat yang ditumpuk rapi di dalam kotak tengah. Kata punchline harus berani membesar hingga `75%-200%` lebar layar (boleh meluber keluar tepi pada marquee atau kata klimaks).
- **Dilarang Mengulang `justifyContent: 'center'` di Koordinat `(0,0)`:** Jangan membuat tiap `<Sequence>` menumpuk di titik tengah yang sama lalu berganti lewat fade/pop. Sebar stasiun lirik pada koordinat dunia yang berbeda dan gerakkan kamera mengejar tiap stasiun.

## 1. Pilih Archetype Gaya Visual

Tentukan satu archetype utama sejak awal agar arah kamera, palet, tekstur, dan tipografi tetap konsisten. Jangan mencampur lebih dari dua archetype tanpa alasan naratif yang jelas.

| Archetype | Karakteristik Visual & Palet | Tipografi Utama | Integrasi Foto & Dekorasi |
| :--- | :--- | :--- | :--- |
| **A. Pastel Pop Collage** | Latar bokeh/gradien pastel lembut, cahaya lembut, ritme ceria (30fps) | Display bold + sub-teks tracked kecil + teks stroke raksasa di belakang | Potongan foto geometris/zigzag, stiker 2D, pita Bezier bergelombang, bintang 4/5 sudut |
| **B. Minimalist Kinetic Punch** | Dasar putih bersih (`#FFFFFF`) dengan flip warna blok tajam saat beat drop (mis. ungu/lavender) | Sans geometris bold + kapsul pill berpendar + gema teks perspektif 3D | Minim foto; mengandalkan burst garis komik, bar wipe vertikal, dan rotasi mikro ritmis |
| **C. 3D UI-to-Polaroid Preset** | Kontras tinggi 2 warna utama (mis. biru kobalt + putih/hitam), transisi topeng lingkaran (*iris mask*) | Uppercase ultra-condensed ditusuk pita teks script kontras | Mockup UI pemutar musik 3D dengan DOF, frame Polaroid 3D mengorbit, marquee geser cepat |
| **D. Tactile Paper-Zine Canvas** | Satu kanvas poster raksasa bertekstur kertas krem, lipatan kertas, tanda registrasi (`+`), 60fps | Grotesque condensed berat + tulisan tangan/script + label mikro editorial | Foto B&W halftone/dither sobekan kertas + selotip, garis spidol merah (*trim paths*), teks kliping foto |
| **E. Glossy 3D UI + Velocity (JJ)** | Intro letterbox, aksen neon/glassmorphic, speed-line anime, masuk ke showcase foto cepat saat drop | Bold display dengan glow/outline + kapsul badge + watermark neon | Mockup chat 3D (ala WhatsApp) + partikel emoji/salju, tile kaca 3D, showcase foto 1:1 dengan motion tile |

## 2. Arsitektur Kamera 2.5D dan 3D (World-Space Waypoint Engine)

Jangan menganimasikan tiap elemen secara terpisah untuk meniru gerak kamera. Gunakan **World-Space Waypoint Camera** sehingga seluruh lirik, garis penghubung, dan foto berada di satu kanvas ruang 3D yang sama.

### Hirarki Layer Wajib

```text
Stage (Viewport + Perspective 900px + SVG Directional Motion Blur Filter)
 └── WorldCamera (inverse translateX/Y, scale, rotateZ, rotateX, rotateY)
      ├── Layer BG (faktor paralaks 0.35x, Z: -450) -> Teks stroke raksasa, bentuk geometris
      ├── Layer Mid (faktor paralaks 1.0x, Z: 0)    -> Stasiun lirik, jalur SVG trim-path, foto/UI
      └── Layer FG (faktor paralaks 1.8x, Z: +200)  -> Partikel/bintang/stiker dengan DOF blur
```

### Blueprint Kode Wajib WorldCamera (Remotion/TypeScript)

Gunakan pola waypoint berikut agar kamera benar-benar meluncur lintas koordinat dunia dan menghasilkan *directional motion blur* otomatis dari kecepatan gerak aktual:

```ts
import { Easing, interpolate } from 'remotion';

export type CamWaypoint = {
  frame: number;
  x: number;      // koordinat stasiun di dunia (mis. 0, 1200, 2300)
  y: number;      // mis. 0, -600, 450
  scale: number;  // mis. 1.0, 1.8, 0.85, 3.2 (zoom-through)
  rotZ: number;   // mis. -12 sampai +18 deg
  rotX?: number;  // tilt 3D untuk UI/Polaroid (-20 sampai +20)
  rotY?: number;  // orbit 3D (-25 sampai +25)
};

const WHIP = Easing.bezier(0.85, 0, 0.15, 1);

export function sampleCamera(frame: number, wps: CamWaypoint[]) {
  if (frame <= wps[0].frame) return wps[0];
  const last = wps[wps.length - 1];
  if (frame >= last.frame) return last;

  let i = 0;
  while (i < wps.length - 2 && frame > wps[i + 1].frame) i++;
  const a = wps[i];
  const b = wps[i + 1];
  const t = interpolate(frame, [a.frame, b.frame], [0, 1], {
    easing: WHIP,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lerp = (u: number, v: number) => u + (v - u) * t;
  return {
    frame,
    x: lerp(a.x, b.x),
    y: lerp(a.y, b.y),
    scale: lerp(a.scale, b.scale),
    rotZ: lerp(a.rotZ, b.rotZ),
    rotX: lerp(a.rotX ?? 0, b.rotX ?? 0),
    rotY: lerp(a.rotY ?? 0, b.rotY ?? 0),
  };
}

// Hitung velocity untuk SVG <feGaussianBlur stdDeviation={`${blurX} ${blurY}`} />
export function cameraVelocityBlur(frame: number, wps: CamWaypoint[]) {
  const curr = sampleCamera(frame, wps);
  const prev = sampleCamera(Math.max(0, frame - 1), wps);
  const blurX = Math.min(28, Math.abs(curr.x - prev.x) * 0.28);
  const blurY = Math.min(28, Math.abs(curr.y - prev.y) * 0.28);
  return { curr, blurX, blurY };
}
```

### Lima Pola Gerak Kamera Inti

- **Continuous Virtual Canvas (Wajib untuk Archetype D):** Tempatkan seluruh stasiun lirik pada bidang koordinat luas (misalnya `5000x7000 px`). Kamera meluncur, melakukan zoom, dan memiringkan `rotateZ` (`-15 deg` hingga `+15 deg`) mengikuti garis merah `evolvePath` (`@remotion/paths`) yang menghubungkan stasiun A ke stasiun B.
- **Whip-Pan & Snap Cut:** Geser `x` atau `y` minimal `1200px` dalam 6-12 frame dengan kurva `WHIP` + `blurX`/`blurY` hingga `20-28px`. Potong atau balik warna latar tepat di frame puncak kecepatan.
- **Z-Axis Zoom-Through:** Dorong `scale` kamera hingga `3.5x-6.0x` menembus objek latar depan (huruf tebal, lingkaran *iris mask*, atau layar UI) sampai penuh, lalu muntahkan adegan berikutnya dari dalam bukaan tersebut.
- **3D Orbit-Tilt (Untuk UI & Polaroid):** Beri kemiringan `rotX` (`-15 deg` sampai `+20 deg`) dan `rotY` (`-25 deg` sampai `+25 deg`) pada mockup pemutar musik, chat UI, atau Polaroid 3D yang mengorbit.
- **Beat-Punch Recoil (Untuk Drop & Velocity):** Saat kick menghantam, dorong `scale` maju cepat dalam 2-4 frame (`1.00 -> 1.18`), lalu pantulkan kembali secara teredam hingga beat berikutnya.

### Aturan Motion Tile (Mirrored Edge Tiling)

Saat menerapkan shake keras, whip-pan, atau rotasi besar pada segmen foto (terutama Archetype E), bungkus layer dengan pencerminan tepi (*mirror tile* 3x3) sebelum transformasi kamera agar tepi kanvas tidak pernah membocorkan celah hitam.

## 3. Kurva Gerak (Graph Editor) dan Sinkronisasi Beat

Gerak linear (`linear`) membuat mograph terlihat amatir. Setiap transformasi wajib mengikuti kurva kecepatan yang mencerminkan energi audio.

### Kamus Kurva Easing Standar

- **Whip / Snap Transition (S-Curve Curam):** `Easing.bezier(0.85, 0, 0.15, 1)` atau `Easing.bezier(0.9, 0, 0.1, 1)`. Sekitar 80% perpindahan terjadi di 20% durasi tengah sehingga menghasilkan tarikan tajam khas Alight Motion.
- **Impact Punch-In (Expo Out):** `Easing.bezier(0.16, 1, 0.3, 1)`. Elemen melesat masuk instan tepat pada beat, lalu mengerem perlahan (*drift*) sampai ketukan berikutnya.
- **Bouncy Badge / Sticker (Spring):** Gunakan `spring({ fps, frame, config: { mass: 0.8, stiffness: 230, damping: 13 } })` untuk kapsul pill, emoji, stiker, dan kartu Polaroid.
- **Anticipation (Pra-Gerak):** Berikan gerak berlawanan minor selama 2-3 frame (mengecil `0.92` atau mundur `25px`) sebelum lompatan skala besar atau whip-pan.

### Pemetaan Elemen Audio ke Visual

- **Downbeat / Kick:** Trigger flip warna latar penuh (misalnya putih -> hitam atau krem -> merah), Z-punch kamera (`1.0 -> 1.18`), atau pergantian slot foto utama.
- **Snare / Clap / Hi-Hat:** Trigger rotasi cepat (`+/- 8 deg` sampai `+/- 15 deg`), munculnya gelembung UI, kilatan stroke, atau ledakan partikel kecil.
- **Suku Kata Vokal (Syllable Sync):** Gunakan stagger antar kata/suku kata sebesar `30-90 ms` (2-5 frame pada 60fps). Sinkronkan `evolvePath` pada garis spidol merah atau pita Bezier mengikuti alur vokal.
- **Pre-Drop / Riser:** Perkecil bukaan *iris mask*, sempitkan bar letterbox, atau tarik kamera mundur agresif sebelum drop meledak.

### Aturan Anti-Dead-Frame

Tidak boleh ada frame yang statis lebih dari `0.35` detik. Saat lirik dibaca, pertahankan *drift* kamera nyata (geser perlahan `30-80px` atau zoom `4-8%` sambil miring `2-4` derajat).

## 4. Sistem Tipografi Kinetik

Tipografi di video mograph bukan subtitle, melainkan aktor visual utama.

### Aturan Kontras Pasangan Font

Selalu pasangkan minimal dua karakter tipografi kontras dalam satu frasa:

- **Jangkar Struktural:** Condensed Heavy Grotesque (`Anton`, `Bebas Neue`, `Oswald`) atau Geometric Sans tebal (`Montserrat`, `Plus Jakarta Sans`) untuk kata kunci utama.
- **Aksen Ekspresif:** Handwritten Script/Brush (`Caveat`, `Permanent Marker`, `Pacifico`) untuk kata sambung/emosional, atau Monospace kecil (`Space Mono`, `JetBrains Mono`) untuk detail editorial yang menempel di *World Space*.

### Enam Teknik Komposisi Teks Khas Mograph

- **Fill vs. Stroke Echo:** Versi huruf raksasa hanya garis luar (outline transparan) di Layer BG (`0.35x` paralaks), sementara kata solid berada di Layer Mid.
- **Ribbon Piercing:** Teks uppercase condensed raksasa selebar layar dipotong pita warna kontras di tengahnya yang berisi kata sambung bergaya script.
- **Track Matte / Clipped-Photo Text:** Huruf display super tebal (`FINE`, `STOP`) diisi tekstur foto atau pola halftone (`background-clip: text`), lalu diberi garis bawah/coret spidol merah animasi.
- **3D Perspective Floor Echo:** Duplikasi kata punchline (`ASIK`), miringkan dengan `perspective` + `rotateX(55deg)` di bawah kata utama dengan opasitas menurun.
- **Kinetic Marquee Band:** Dua atau tiga pita teks raksasa (`150%-220%` lebar layar) meluncur cepat berlawanan arah (kiri vs kanan) dengan *directional blur* horizontal.
- **Glowing Pill & Comic Box:** Bungkus frasa pendek dalam kapsul `border-radius: 999px` berpendar lembut atau kotak bergaris tepi tebal dengan burst sinar komik.

### Aturan Keterbacaan dan Anti-Wrap

- Kunci keutuhan kata (`white-space: nowrap`) pada setiap token animasi agar tidak pernah terpotong di tengah huruf.
- Untuk format vertikal `9:16`, pastikan posisi berhenti kamera menempatkan kata kunci utama di dalam *safe zone* (hindari 10% atas, 12% kanan, dan 18% bawah).

## 5. Efek Pascaproses Optik dan Tekstur

- **Velocity-Driven Directional Motion Blur:** Ikat `<feGaussianBlur stdDeviation="${blurX} ${blurY}" />` pada kecepatan perpindahan kamera per frame. Nol blur saat kamera berhenti.
- **Depth of Field (DOF):** Terapkan `filter: blur(3px-7px)` pada partikel FG dan elemen BG saat kamera melakukan close-up pada UI atau Polaroid.
- **Chromatic Aberration (RGB Split):** Geser kanal Merah dan Biru `3px-7px` secara singkat (hanya 3-6 frame) tepat pada puncak beat impact atau whip-pan.
- **Bloom / Halation:** Pendar lembut pada highlight terang, kapsul pill neon, dan elemen kaca 3D.
- **Tactile Surface (Archetype D):** Gunakan noise SVG `feTurbulence` berbutir halus (`mix-blend-mode: multiply`, opasitas `0.15-0.25`) plus bayangan lipatan kertas di dalam *World Space* agar tidak tampak seperti warna CSS datar.

## 6. Alur Kerja Eksekusi

1. **Audit Audio & Beat Map:** Jalankan `audio-beat-sync` untuk menghasilkan `beatmap.json` (BPM, kick, snare, drops, dan frame lirik).
2. **Kunci Archetype & Palet:** Pilih satu archetype (A-E), maksimal 3 warna inti, dan 2 pasangan font kontras.
3. **Susun Daftar Waypoint Kamera:** Rancang array `WAYPOINTS` berjarak ratusan hingga ribuan piksel dengan variasi `x`, `y`, `scale`, dan `rotZ` serta jembatan transisi fisik antar stasiun.
4. **Bangun Rig Deterministik:** Implementasikan `WorldCamera`, layer paralaks BG/Mid/FG, `MotionTile`, dan `evolvePath` menggunakan `useCurrentFrame()`, `interpolate()`, dan `spring()` tanpa CSS `@keyframes`.
5. **Validasi Frame (`mograph-frame-qa`):** Render still di titik transisi dan beat puncak, jalankan audit otomatis untuk memastikan nol `edgeVoid`, nol dead frame, dan keterbacaan penuh di *safe zone*.
