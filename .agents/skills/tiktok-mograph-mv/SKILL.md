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
- Saat memperbaiki video lirik yang masih terasa kaku, datar (seperti slide PowerPoint), atau terputus-putus antar adegan.

## 1. Pilih Archetype Gaya Visual

Tentukan satu archetype utama sejak awal agar arah kamera, palet, tekstur, dan tipografi tetap konsisten. Jangan mencampur lebih dari dua archetype tanpa alasan naratif yang jelas.

| Archetype | Karakteristik Visual & Palet | Tipografi Utama | Integrasi Foto & Dekorasi |
| :--- | :--- | :--- | :--- |
| **A. Pastel Pop Collage** | Latar bokeh/gradien pastel lembut, cahaya lembut, ritme ceria (30fps) | Display bold + sub-teks tracked kecil + teks stroke raksasa di belakang | Potongan foto geometris/zigzag, stiker 2D, pita Bezier bergelombang, bintang 4/5 sudut |
| **B. Minimalist Kinetic Punch** | Dasar putih bersih (`#FFFFFF`) dengan flip warna blok tajam saat beat drop (mis. ungu/lavender) | Sans geometris bold + kapsul pill berpendar + gema teks perspektif 3D | Minim foto; mengandalkan burst garis komik, bar wipe vertikal, dan rotasi mikro ritmis |
| **C. 3D UI-to-Polaroid Preset** | Kontras tinggi 2 warna utama (mis. biru kobalt + putih/hitam), transisi topeng lingkaran (*iris mask*) | Uppercase ultra-condensed ditusuk pita teks script kontras | Mockup UI pemutar musik 3D dengan DOF, frame Polaroid 3D mengorbit, marquee geser cepat |
| **D. Tactile Paper-Zine Canvas** | Satu kanvas poster raksasa bertekstur kertas krem, lipatan kertas, tanda registrasi (`+`), 60fps | Grotesque condensed berat + tulisan tangan/script + label mikro editorial | Foto B&W halftone/dither sobekan kertas + selotip, garis spidol merah (*trim paths*), teks kliping foto |
| **E. Glossy 3D UI + Velocity (JJ)** | Intro letterbox, aksen neon/glassmorphic, speed-line anime, masuk ke showcase foto cepat saat drop | Bold display dengan glow/outline + kapsul badge + watermark neon | Mockup chat 3D (ala WhatsApp) + partikel emoji/salju, tile kaca 3D, showcase foto 1:1 dengan motion tile |

## 2. Arsitektur Kamera 2.5D dan 3D

Kesalahan terbesar pemula adalah menganimasikan setiap elemen teks secara terpisah untuk meniru gerak kamera. Gunakan hirarki **Virtual Camera Rig** agar paralaks dan perspektif tetap konsisten secara fisik.

### Hirarki Layer Wajib

```text
Stage (Viewport + Perspective 800px-1200px)
 └── Camera Rig (translateX, translateY, translateZ, rotateX, rotateY, rotateZ)
      ├── Layer BG (Z: -350 sampai -600) -> Teks stroke raksasa, grid, bokeh, bentuk geometris
      ├── Layer Mid (Z: 0)               -> Lirik utama, frame foto, mockup UI
      └── Layer FG (Z: +150 sampai +280) -> Partikel bintang/emoji/salju, pita garis, elemen transisi
```

### Lima Pola Gerak Kamera Inti

- **Continuous Virtual Canvas (Wajib untuk Archetype D):** Letakkan seluruh lirik dan foto pada satu bidang koordinat luas (misalnya `4000x6000 px`). Kamera meluncur, melakukan zoom, dan memiringkan `rotateZ` (`-12 deg` hingga `+12 deg`) dari satu titik ke titik berikutnya. Hubungkan antar titik dengan garis *trim paths* atau pita Bezier agar mata penonton selalu dituntun.
- **Whip-Pan & Snap Cut:** Geser kamera secara ekstrem dalam 6 sampai 12 frame dengan kurva akselerasi curam di tengah, disertai *directional motion blur* sejajar sumbu gerak. Potong adegan tepat di puncak kecepatan (frame terburam) sehingga transisi terasa menyatu.
- **Z-Axis Zoom-Through:** Dorong `translateZ` kamera menembus objek latar depan (lubang huruf, bingkai UI, atau lingkaran *iris mask*) hingga menutupi layar, lalu munculkan adegan berikutnya dari kedalaman yang sama.
- **3D Orbit-Tilt (Untuk UI & Polaroid):** Beri kemiringan `rotateX` (`-15 deg` hingga `+20 deg`) dan `rotateY` (`-25 deg` hingga `+25 deg`) pada mockup layar pemutar musik, gelembung chat, atau kartu Polaroid. Gerakkan kamera secara halus menyusuri baris lirik aktif dengan *depth of field* (DOF) dangkal.
- **Beat-Punch Recoil (Untuk Drop & Velocity):** Saat kick drum menghantam, dorong skala atau Z-kamera maju cepat dalam 2–4 frame (`1.00 -> 1.12`), lalu pantulkan kembali secara halus hingga beat berikutnya.

### Aturan Motion Tile (Mirrored Edge Tiling)

Saat menerapkan shake keras, whip-pan, atau rotasi besar pada segmen foto (terutama Archetype E), aktifkan pencerminan tepi (*mirror tile* 3x3 di sekitar frame) sebelum transformasi kamera. Tujuannya agar tepi kanvas tidak pernah menampakkan celah hitam kosong saat frame bergeser keluar batas.

## 3. Kurva Gerak (Graph Editor) dan Sinkronisasi Beat

Gerak linear (`linear`) membuat mograph terlihat amatir dan mati. Setiap transformasi wajib mengikuti kurva kecepatan yang mencerminkan energi audio.

### Kamus Kurva Easing Standar

- **Whip / Snap Transition (S-Curve Curam):** `cubic-bezier(0.85, 0, 0.15, 1)` atau `cubic-bezier(0.9, 0, 0.1, 1)`. Sekitar 80% perpindahan terjadi pada 20% durasi tengah sehingga menghasilkan efek tarikan tajam khas Alight Motion.
- **Impact Punch-In (Expo Out):** `cubic-bezier(0.16, 1, 0.3, 1)`. Elemen melesat masuk instan tepat pada beat, lalu mengerem perlahan (*drift*) sampai ketukan berikutnya agar frame tidak pernah benar-benar diam.
- **Bouncy Badge / Sticker (Spring):** Gunakan pegas teredam (`mass: 0.7-0.9`, `stiffness: 200-260`, `damping: 12-15`) untuk kapsul pill, emoji, stiker, dan frame Polaroid.
- **Anticipation (Pra-Gerak):** Berikan gerak berlawanan minor selama 2–3 frame (misalnya mengecil `0.94` atau mundur `15px`) tepat sebelum elemen melompat besar atau kamera melakukan whip-pan.

### Pemetaan Elemen Audio ke Visual

- **Downbeat / Kick:** Trigger perubahan blok warna latar, Z-punch kamera, pergantian foto utama, atau benturan skala teks kunci.
- **Snare / Clap / Hi-Hat:** Trigger rotasi mikro (`+/- 4 deg` sampai `+/- 9 deg`), munculnya gelembung chat UI, kilatan stroke, atau ledakan partikel kecil.
- **Suku Kata Vokal (Syllable Sync):** Gunakan stagger antar kata atau suku kata sebesar `30-90 ms` (1–3 frame pada 30fps, 2–5 frame pada 60fps). Sinkronkan `stroke-dashoffset` pada garis penuntun merah atau pita Bezier mengikuti alur nyanyian.
- **Pre-Drop / Riser:** Perkecil bukaan *iris mask*, sempitkan bar letterbox, atau tarik kamera mundur secara progresif untuk membangun tensi sebelum drop meledak.

### Aturan Anti-Dead-Frame

Tidak boleh ada frame yang sepenuhnya statis selama lebih dari `0.3` detik. Bahkan saat lirik sedang dibaca, pertahankan *micro-drift* konstan (kamera merayap 1–3% skala, rotasi 1–2 derajat, atau partikel latar mengambang lambat).

## 4. Sistem Tipografi Kinetik

Tipografi di video mograph bukan sekadar subtitle, melainkan aktor visual utama.

### Aturan Kontras Pasangan Font

Selalu pasangkan minimal dua karakter tipografi yang kontras dalam satu frasa:

- **Jangkar Struktural:** Condensed Heavy Grotesque (mis. Anton, Impact, Bebas Neue, Oswald Bold) atau Geometric Sans tebal (mis. Montserrat Black, Plus Jakarta Sans ExtraBold) untuk kata kunci utama.
- **Aksen Ekspresif:** Handwritten Script/Brush untuk kata emosional atau kata sambung, atau Monospace kecil (`10-14px`, tracking lebar `0.15em-0.25em`) untuk metadata editorial (`ISSUE 09 // SIDE B`, kode tanggal, atau romaji).

### Enam Teknik Komposisi Teks Khas Mograph

- **Fill vs. Stroke Echo:** Tempatkan versi huruf raksasa hanya dengan garis luar (outline/stroke transparan) pada layer BG yang bergerak lebih lambat (paralaks), sementara kata solid berukuran sedang berada di layer Mid.
- **Ribbon Piercing:** Letakkan teks uppercase condensed berukuran besar memenuhi lebar layar, lalu potong bagian tengahnya dengan pita warna kontras yang berisi kata sambung bergaya script.
- **Track Matte / Clipped-Photo Text:** Isi huruf display super tebal dengan tekstur foto atau video bergerak (`background-clip: text` atau alpha matte) seperti pada kata klimaks editorial, lalu tambahkan garis coret/garis bawah spidol animasi.
- **3D Perspective Floor Echo:** Duplikasi kata punchline (misalnya `ASIK`), miringkan pada sumbu X/skew dengan opasitas lebih rendah dan warna sekunder, lalu pantulkan secara sinkron saat kata utama muncul.
- **Kinetic Marquee Band:** Susun dua atau tiga baris teks berukuran besar dalam pita penuh yang meluncur cepat berlawanan arah (kiri vs kanan) dengan *directional motion blur* horizontal tinggi.
- **Glowing Pill & Comic Box:** Bungkus frasa pendek dalam kapsul `border-radius: 999px` dengan outer glow lembut (gaya pop/clean) atau kotak putih bergaris tepi hitam tebal dengan latar garis sinar komik (gaya punchline).

### Aturan Keterbacaan dan Anti-Wrap

- Kunci keutuhan kata (`white-space: nowrap`) pada setiap token animasi agar tidak pernah terjadi pemotongan kata di tengah huruf.
- Hitung ukuran font secara proporsional terhadap lebar kanvas dan sisakan *safe zone* minimal **12%** di sisi kanan dan **18%** di sisi bawah untuk format vertikal TikTok/Reels (area ikon like/komentar dan caption).

## 5. Efek Pascaproses Optik dan Tekstur

Efek optik berfungsi menyatukan elemen vektor tajam dengan foto agar tidak terlihat seperti grafis murah yang ditempel begitu saja.

- **Directional Motion Blur:** Ikat intensitas blur pada kecepatan perpindahan aktual (*velocity-driven*). Gunakan blur horizontal untuk whip-pan/marquee dan blur radial untuk Z-zoom. Hindari blur permanen pada teks diam.
- **Depth of Field (DOF):** Terapkan blur Gaussian halus (`2px-8px`) pada partikel foreground dan layer background saat kamera melakukan close-up pada UI ponsel atau kartu Polaroid.
- **Chromatic Aberration (RGB Split):** Geser kanal Merah dan Biru sebesar `2px-6px` secara singkat (hanya 3–6 frame) tepat pada puncak beat impact atau whip-pan.
- **Bloom / Halation:** Tambahkan pendar lembut pada highlight terang, kapsul pill neon, dan elemen kaca 3D agar terasa memiliki sumber cahaya.
- **Tactile Surface (Khusus Editorial/Zine):** Lapisi keseluruhan komposisi dengan tekstur kertas/film grain halus (`blend-mode: multiply` atau `overlay`, opasitas 15–30%) dan vignette tepi tipis agar kanvas terasa fisik.

## 6. Arsitektur Preset dan Slot Foto

Agar video dapat dipakai ulang sebagai preset (seperti template XML Alight Motion atau komponen Remotion), pisahkan data konten dari logika gerak:

```json
{
  "meta": { "aspectRatio": "9:16", "fps": 60, "bpm": 128, "archetype": "D" },
  "palette": { "bg": "#ECE7DC", "primary": "#141414", "accent": "#D93829" },
  "watermark": { "text": "CreatorName", "style": "neon-glow" },
  "photoSlots": [
    { "id": "slot_1", "src": "photo_01.jpg", "treatment": "halftone-torn", "beatIn": 4.2 }
  ],
  "lyrics": [
    { "text": "STOP", "startSec": 6.1, "endSec": 7.4, "emphasis": "circle-red-ink" }
  ]
}
```

**Perlakuan Otomatis Slot Foto:** Terapkan `object-fit: cover` berbasis fokus wajah/tengah agar foto rasio apa pun tidak pernah gepeng. Sediakan treatment preset sesuai archetype: Polaroid 3D, sobekan kertas B&W halftone + selotip, potongan geometris, atau tile foto 1:1 dengan motion tile.

## 7. Alur Kerja Eksekusi

1. **Audit Audio & Beat Map:** Ekstrak BPM, daftar timestamp downbeat/drop, dan timestamp lirik per kata/frasa sebelum membuat visual apa pun.
2. **Kunci Archetype & Palet:** Pilih satu archetype (A sampai E), maksimal 3 warna inti (latar, teks utama, aksen), dan 2 pasangan font kontras.
3. **Rancang Peta Kamera (Camera Sheet):** Tentukan koordinat setiap stasiun lirik/foto dan jenis transisi kamera antar stasiun (whip-pan, zoom-through, orbit-tilt, atau continuous glide) sehingga tidak ada potongan mati tanpa momentum.
4. **Bangun Rig Deterministik:** Jika mengodekan di Remotion atau skrip animasi, gerakkan seluruh properti kamera, teks, dan trim paths secara deterministik berdasarkan nomor frame (`useCurrentFrame()`, `interpolate()`, `spring()`), bukan CSS `@keyframes` atau `transition` yang tidak sinkron dengan render video.
5. **Pasang Pascaproses & Validasi Frame:** Tambahkan motion blur berbasis kecepatan, RGB split pada impact, serta tekstur/vignette. Periksa frame kunci pada titik transisi dan puncak beat untuk memastikan nol celah tepi hitam, nol teks terpotong, dan keterbacaan penuh di dalam safe zone.

## Gotchas (Kesalahan Umum yang Harus Dihindari)

- **Slide-Deck Syndrome:** Menukar adegan dengan fade-in/fade-out atau geser kartu datar tanpa kontinuitas kamera. Selalu sambungkan energi keluar adegan A dengan energi masuk adegan B.
- **Over-Blur & Permanent RGB Split:** Membiarkan chromatic aberration atau motion blur menyala terus-menerus membuat lirik sulit dibaca dan mata lelah. Batasi hanya pada 3–8 frame puncak transisi/beat.
- **Dekorasi Tanpa Fungsi:** Menambahkan bintang, grid, atau Polaroid kosong acak tanpa relasi Z-depth atau ritme musik. Setiap elemen sekunder harus memperkuat kedalaman paralaks atau menuntun arah pandang.
- **Tepi Hitam Saat Shake/Rotate:** Melupakan *mirrored motion tile* pada adegan foto velocity/JJ sehingga sudut latar hitam mengintip saat kamera bergetar.
- **Lirik Tertutup UI Platform:** Meletakkan lirik utama terlalu bawah atau terlalu kanan pada format 9:16 sehingga tertimpa tombol like/share dan deskripsi TikTok/Reels.
