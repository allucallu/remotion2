# PRD — "UI Hop Lyrics": Video Lirik yang Berpindah-pindah Antar Antarmuka Aplikasi

> **Untuk siapa:** AI coding agent (Antigravity) dan pemilik proyek.
> **Cara pakai:** taruh sebagai `PRD.md` di root proyek. Agent wajib membacanya sampai habis sebelum menulis kode, lalu membaca ulang bagian terkait tiap fase (Bagian 18).
> **Bahasa:** narasi Indonesia, istilah teknis dan identifier Inggris.
> **Aturan emas:** bila ambigu, pilih opsi paling sederhana yang konsisten dengan Bagian 2 (Style DNA) dan 7 (Design System), catat sebagai asumsi, lanjut. Berhenti hanya jika file input (audio, lirik, timestamp) tidak ada.
> **Dokumen ini menggantikan PRD gaya "buku harian".** Arsitektur dasar (Remotion, berbasis data, deterministik, render di GitHub Actions) sama; konsep visualnya baru.

---

## 1. Ringkasan Produk

### 1.1 Satu kalimat
Video lirik cepat di mana **setiap frasa lirik hidup di dalam antarmuka aplikasi yang berbeda** (pemutar musik, chat, file manager, kolom prompt AI, mesin pencari, poster tipografi), dengan **mikro-interaksi nyata** (mengetik, tap, klik, scroll) dan **transisi "menyelam" antar aplikasi** yang jatuh tepat di beat.

### 1.2 Ide inti
Lirik **bukan caption yang ditempel di atas video**. Lirik adalah **isi dari UI**: kata menjadi gelembung pesan, nama folder, teks yang diketik di kolom pencarian, label tombol, atau judul poster. Penonton merasa "scroll HP seseorang" sambil mendengar lagu; ini yang membuatnya memikat dan mudah dibagikan.

### 1.3 Tujuan
1. Lirik terbaca jelas dan **sinkron ±3 frame (30 fps)** dengan vokal.
2. Tiap scene terasa seperti UI sungguhan: ada status bar, jendela, kursor, caret, tombol, bayangan, kedalaman.
3. Ritme cepat tapi terbaca: pergantian scene setiap **1.5–3.5 detik**, terang/gelap berselang-seling.
4. Seluruh video dihasilkan dari data (`lyrics.json`, `beats.json`, `song.json`, audio). Ganti lagu = ganti data.
5. Render deterministik, dijalankan di **GitHub Actions**.

### 1.4 Non-goals
- Bukan editor/GUI. Hanya proyek Remotion + CLI.
- Tidak memakai screenshot, logo, atau aset resmi aplikasi pihak ketiga (lihat Bagian 3).
- Tidak mengunduh audio, lirik, font berlisensi, atau SFX dari internet.
- Tidak memakai AI image generation. Visual dibuat dengan CSS, SVG, dan kode.
- Satu komposisi utama (satu lagu per render).

---

## 2. Style DNA (hasil bedah video referensi)

Referensi: video 20 dtk, 30 fps, rasio 1:1, berisi ±11 scene. Pola yang harus ditiru:

| # | Ciri khas | Penjelasan | Implementasi |
|---|---|---|---|
| 1 | **Bookend logo** | Mulai dan akhir dengan layar putih + tanda kecil bergaya coretan hitam/merah yang "bergetar" | Scene `LogoSting` (Bagian 8.1) |
| 2 | **Aplikasi sebagai panggung** | Tiap scene meniru aplikasi dikenal: pemutar musik gelap, chat bubble biru, jendela folder terang, prompt AI, halaman pencarian | Scene Library (Bagian 8) |
| 3 | **Lirik = konten UI** | Kata jadi bubble, nama folder, teks ketikan, label tombol CTA | Chunker (Bagian 10) |
| 4 | **Transisi menyelam** | Kamera "masuk" ke ikon/elemen lalu muncul di aplikasi berikutnya; kilatan putih + glitch saat ganti suasana | Transisi (Bagian 9) |
| 5 | **Kontras terang↔gelap** | Gelap (player, chat, word wall) berselang dengan terang (folder, prompt, search) | Aturan `tone` (Bagian 11.4) |
| 6 | **Tipografi klimaks** | Kata kunci dipajang besar: poster condensed hitam di kartu putih, huruf kuning **3D extrude**, teks grunge terdistorsi | `PosterCard`, `Extrude3D` |
| 7 | **Mikro-interaksi** | Mengetik dengan caret, kursor mengklik, tombol ditekan lalu berubah label, indikator "sedang mengetik…", scroll berinersia | Bagian 6 |
| 8 | **Kedalaman palsu** | Tumpukan bubble miring 3D dengan blur makin kuat untuk yang lama; folder lain mengabur saat kamera menggeser | Kamera & DoF (Bagian 12) |
| 9 | **Glitch halus** | Pecahan horizontal, pemisahan RGB, distorsi pada awal/akhir scene | FX (Bagian 13) |
| 10 | **Kata mendarat tepat di vokal** | Animasi masuk selesai tepat saat kata dinyanyikan | Aturan timing (Bagian 11.3) |

**Kecepatan:** hampir tidak ada scene yang diam lebih dari 0.5 detik tanpa gerakan (caret, kursor, drift kamera, bobbing kecil).

---

## 3. Keputusan Hak Cipta dan Merek: Look-alike, Bukan Salinan

Video referensi memakai logo dan UI asli beberapa produk. Untuk proyek ini:

- **Dilarang** memakai logo resmi, ikon resmi, atau screenshot UI produk nyata (pemutar musik populer, iMessage, Finder, Google, produk AI tertentu, dll.).
- **Wajib** membuat **UI look-alike generik** dari CSS/SVG: ikon aplikasi buatan sendiri (bentuk dan warna terinspirasi, glyph berbeda), wordmark pencarian buatan sendiri (mis. "Cari"), nama aplikasi generik ("Musik", "Pesan", "Berkas", "Asisten", "Cari").
- Font UI memakai **Inter** (tampilan mirip system font), bukan font milik pihak lain.
- Gambar sampul lagu: file milik pemilik di `public/images/cover.jpg`. Jika tidak ada, buat sampul placeholder dari gradien + inisial judul.
- Jika pemilik ingin logo/tanda merek sendiri (mis. tanda coretan akunnya), ia menaruh `public/brand/mark.svg`. Agent **tidak mengunduh** aset merek apa pun.
- Catatan: ini keputusan desain untuk mengurangi risiko takedown; bukan nasihat hukum. Hak atas audio dan lirik tetap tanggung jawab pemilik.

---

## 4. Spesifikasi Output

| Item | Nilai |
|---|---|
| Format default | **9:16, 1080×1920** (Reels/TikTok) |
| Format alternatif | `1:1` 1080×1080 (seperti referensi), `4:5` 1080×1350. Dipilih lewat `song.json → format` |
| FPS | 30 |
| Durasi | mengikuti audio (`calculateMetadata`), disarankan ≤ 60 dtk |
| Codec | H.264, `yuv420p`, CRF 18, AAC |
| Ukuran target | < 50 MB |

### 4.1 Sistem stage (agar satu kode melayani 3 format)
```ts
// core/stage.ts
export const STAGES = {
  '9:16': { W: 1080, H: 1920, safe: { x: 80,  y: 240, w: 880, h: 1160 } },
  '1:1' : { W: 1080, H: 1080, safe: { x: 70,  y: 70,  w: 940, h: 940  } },
  '4:5' : { W: 1080, H: 1350, safe: { x: 80,  y: 150, w: 920, h: 900  } },
} as const;
```
- Semua scene mendapat `stage` lewat context dan menata layout **relatif** terhadap `W`, `H`, `safe`; tidak ada angka piksel yang diasumsikan hanya untuk satu format.
- **Teks lirik dan elemen penting wajib berada di `safe`.** Latar, ikon, dan dekor boleh melebar sampai tepi.

---

## 5. Tech Stack dan Aturan Keras

### 5.1 Stack
- **Remotion** (React + TypeScript), versi stabil terbaru; cek dokumentasi untuk nama API pada versi terpasang.
- Paket: `@remotion/google-fonts`, `@remotion/paths`, `@remotion/noise`, `@remotion/layout-utils`, `@remotion/media-utils`. Opsional untuk render final: `@remotion/motion-blur` (mahal; lihat 13.5).
- Python 3 + `librosa` hanya untuk `scripts/analyze-audio.py`.
- Tanpa Tailwind. Inline style / objek style TS.

### 5.2 Determinisme (pelanggaran = bug)
1. **Dilarang:** CSS `transition`, `animation`, `@keyframes`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `Date.now()`, `Math.random()`.
2. Semua gerak = fungsi murni dari `useCurrentFrame()`.
3. Random hanya `random(seed)` dari `remotion` dengan seed string stabil.
4. **Tidak ada state akumulatif antar frame.** Kursor, kamera, scroll berinersia, dsb. dihitung dari fungsi frame atau track yang diprekomputasi di `useMemo`.
5. Font dimuat dan ditunggu sebelum layout (`loadFont` + `waitUntilDone`/`delayRender`). Ukur teks dengan `@remotion/layout-utils`.
6. Filter SVG (`feTurbulence`, `feDisplacementMap`, `feColorMatrix`) **didefinisikan sekali**; atribut yang beranimasi (mis. `scale` displacement) hanya boleh berubah **di dalam transisi/efek ≤ 14 frame**.
7. Hindari `backdrop-filter` dan blur besar di banyak layer sekaligus. Unmount scene di luar `[start − 12, end + 12]`.

### 5.3 Konvensi kode
- TypeScript `strict`; tanpa `any` tanpa komentar alasan.
- Satu komponen per file, maks. ± 200 baris.
- Angka ajaib ke `core/constants.ts` dan `core/theme.ts`.

---

## 6. Mikro-interaksi (kosakata gerak bersama)

Dipakai ulang oleh semua scene. Implementasikan sebagai primitif di `src/ui-kit/`.

### 6.1 Mengetik (`useTyped`)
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
  return out; // karakter terlihat jika frame >= item.frame
}
```
- Caret: bar 3 px × 1.1 em; terlihat terus saat mengetik, setelah itu berkedip tiap 15 frame (`Math.floor(frame/15)%2===0`).
- Jika kata tidak punya timestamp per kata: bagi proporsional jumlah huruf di rentang baris.

### 6.2 Kursor dan klik
- Panah kursor SVG buatan sendiri (bukan kursor sistem), bayangan halus.
- Bergerak lewat kurva bezier kuadratik (titik kontrol 60–120 px menyimpang), durasi 10–18 frame, easing `soft`.
- Klik: kursor `scale 0.88` selama 3 frame; elemen target `scale 0.96`; ripple lingkaran (radius 0→56 px, opacity 0.35→0) selama 12 frame.
- **Aturan sinkron:** klik terjadi **tepat pada `start` kata yang diungkapnya (±2 frame)**.

### 6.3 Pop pegas
`spring(SPRING.pop)` untuk bubble, chip, tombol: scale 0.6→1 dengan overshoot kecil, `translateY +40→0`.

### 6.4 Scroll berinersia
Posisi scroll = `spring` menuju target baris aktif (`SPRING.settle`); blur 1.5 px pada elemen yang tidak aktif.

### 6.5 Indikator "sedang mengetik"
Bubble abu dengan 3 titik; titik ke-i naik-turun `sin((frame - i*4) * 0.35) * 6 px`. Muncul bila jeda antar baris ≥ 0.5 dtk, hilang tepat saat bubble kata berikutnya muncul.

### 6.6 Idle motion
Setiap elemen yang bertahan > 0.5 dtk mendapat gerak halus: drift 0.5–1.5 px, `scale 1 → 1.015`, atau caret berkedip. Layar tidak boleh terasa membeku.

---

## 7. Design System

### 7.1 Palet (token di `core/theme.ts`)
| Token | Hex | Pemakaian |
|---|---|---|
| `darkBg` | `#222326` | pemutar, chat, word wall |
| `darkBg2` | `#2c2d31` | panel gelap |
| `lightBg` | `#f6f6f4` | folder, prompt, pencarian |
| `slateBg` | `#6f7f9e` | poster, extrude, clean type |
| `uiBlue` | `#1f8bff` → `#0a6cff` (gradien) | bubble, folder, tombol info |
| `folderBlue` | `#5bb0ff` → `#1f74e8` (gradien) | ikon folder |
| `coral` | `#d9694f` | tombol kirim/CTA |
| `posterBlue` | `#5b86f0` | blok judul poster |
| `extrudeFront` | `#ffe36a` | muka huruf 3D |
| `extrudeSide` | `#f0b400` → `#b87a00` | sisi ekstrusi |
| `accentTeal` | `#3fb7c6` | kata aktif di word wall |
| `textOnDark` | `#ffffff` (aktif), `rgba(255,255,255,0.45)` (tak aktif) | |
| `textOnLight` | `#16171a` | |
| `flash` | `#ffffff` | kilatan transisi |
| `markBlack` / `markRed` | `#0e0e0e` / `#e0302a` | tanda logo sting |

Kontras teks utama terhadap latar **≥ 7:1**.

### 7.2 Font (via `@remotion/google-fonts`)
| Peran | Font | Modul |
|---|---|---|
| UI dan teks umum | **Inter** (400/500/600/700/800) | `Inter` |
| Poster condensed, 3D extrude | **Anton** | `Anton` |
| Alternatif poster tebal | **Archivo Black** | `ArchivoBlack` |
| Label mikro (meta, caption poster) | **Space Mono** | `SpaceMono` |

Muat semua di `core/fonts.ts`.

### 7.3 Skala tipografi (basis lebar 1080)
| Konteks | Ukuran |
|---|---|
| Bubble chat | 64 px, Inter 600 |
| Judul pemutar | 96 px, Inter 800 |
| Lirik pemutar (aktif / tak aktif) | 60 px, Inter 700 |
| Label folder | 44 px, Inter 500 |
| Teks ketikan prompt/pencarian | 56 px, Inter 400 |
| Poster kata kunci | 300–420 px, Anton (uppercase, `letter-spacing: -0.02em`) |
| Extrude kata | 380 px, Anton |
| Clean type | 88 px, Inter 600 |
| Word wall latar / depan | 150 px / 120 px, Inter 800/700 |

Jika teks tidak muat di `safe`, kecilkan sampai min. 60% ukuran, lalu pecah ke chunk/scene tambahan.

### 7.4 Bentuk dan cahaya
- Radius: bubble 56, kartu 36, jendela 28, tombol 28.
- Bayangan UI terang: `0 24px 60px rgba(20,24,40,0.18)`. UI gelap: `0 20px 50px rgba(0,0,0,0.5)`.
- Sumber cahaya kiri-atas, konsisten.
- Grain halus statis opacity 0.04 di semua scene (digeser per frame via `random(frame)`).

### 7.5 Easing dan pegas (`core/easing.ts`)
```ts
import { Easing } from 'remotion';
export const E = {
  soft:   Easing.bezier(0.45, 0, 0.2, 1),
  snap:   Easing.bezier(0.7, 0, 0.2, 1),
  settle: Easing.bezier(0.16, 1, 0.3, 1),
  back:   Easing.bezier(0.34, 1.56, 0.64, 1),
};
export const SPRING = {
  pop:    { damping: 12, stiffness: 190, mass: 0.7 },
  punch:  { damping: 14, stiffness: 260, mass: 0.6 },
  settle: { damping: 20, stiffness: 120, mass: 1.0 },
  press:  { damping: 18, stiffness: 320, mass: 0.5 },
};
```

---

## 8. Scene Library

Semua scene: komponen `<SceneName moment={Moment} />`, memakai `useStage()`, `useCurrentFrame()` relatif terhadap `moment.startFrame`. Waktu kata = detik→frame dengan `LEAD_FRAMES = 2`.

Notasi: **`t=0`** = frame awal scene; "kata k" = kata/chunk ke-k yang dinyanyikan.

### 8.1 `LogoSting` (tone: light)
- Latar putih. Tanda: coretan acak 6–8 goresan zigzag hitam, lebar ≈ 13% `W`, dibuat prosedural (seed), atau `public/brand/mark.svg` jika ada.
- **"Boiling line":** path digambar ulang tiap 2 frame dengan seed `mark-${floor(frame/2)}` sehingga bergetar. Warna berganti hitam↔merah acak (peluang merah 25% per 2 frame).
- Awal: `t=0–6` scale 0.6→1 (`snap`), lalu bergetar. Akhir (opsional): 4 frame sliceGlitch keluar.
- Durasi: **intro 24–36 frame**, **outro 36–54 frame** lalu 12 frame hitam polos.
- Intro boleh dihilangkan (atau dipersingkat 12 frame) bila vokal langsung masuk; frame 0 tetap harus bergerak.

### 8.2 `PlayerNowPlaying` (tone: dark)
- Fase 1 `t=0–12`: ikon aplikasi musik (lingkaran hijau buatan sendiri dengan glyph not; **bukan** logo asli) di tengah, scale 0.6→1 (`pop`).
- Fase 2 `t=12–28`: **diveZoom** masuk ke ikon (lihat 9.2) menyingkap layar pemutar.
- Layar pemutar: sampul di atas (lebar penuh, diperbesar, `translateY` drift 1.0→1.08 scale), judul **diketik** (Inter 800, kiri, `useTyped` dari kata judul), artis (abu 55%), bar progres (isi putih, knob bergerak 0.4 px/frame), waktu kiri/kanan, tombol prev/play/next (play berupa cincin), ikon kecil bawah.
- Dipakai untuk: kartu judul / baris pembuka. Durasi 60–96 frame.
- Props tambahan: `trackTitle`, `trackArtist`, `coverImage`.

### 8.3 `PlayerLyrics` (tone: dark)
- Judul kecil "Lirik" di tengah-atas (Inter 700, 40 px).
- Daftar baris rata kiri di `x = safe.x`. Aktif: putih penuh; lainnya `rgba(255,255,255,0.45)` + blur 1.5 px.
- **Karaoke per kata:** tiap kata berubah abu→putih tepat di `start`-nya (transisi 4 frame).
- Auto-scroll (6.4) agar baris aktif berada di 38% tinggi. Tampilkan maks. 4 baris.
- Masuk: blur 16→0 + glitch slice 6 frame. Bar progres tipis di bawah.

### 8.4 `Messages` (tone: dark)
- Status bar: jam "9:41", ikon sinyal/wifi/baterai (SVG sederhana) di atas.
- Bubble keluar (kanan) gradien `uiBlue`, teks putih; bubble masuk (kiri) abu `#3a3b3f`.
- Satu chunk (1–3 kata) = satu bubble, **pop tepat di `start` kata pertama chunk**. Bubble lama bergeser ke atas sebesar `tinggi + 16 px` dengan `SPRING.settle`.
- **Tumpukan 3D:** wrapper `perspective(1400px) rotateX(8deg) rotateZ(-4deg)`. Bubble lama: blur `min(3, usia*0.9) px`, opacity `1 - usia*0.12` (min 0.5).
- Bubble terakhir punya ekor (tail).
- **Indikator mengetik** (6.5) di sisi lawan bicara bila ada jeda ≥ 0.5 dtk.
- Bar input di bawah: pill "Pesan", ikon plus dan mikrofon; saat baris baru akan muncul, teks diketik di pill (≤ 12 karakter pertama) lalu "terkirim" menjadi bubble.
- Penanda stempel waktu kecil "Hari ini 06.07" di atas bubble pertama (opacity 0.4).
- Chunk `role: 'reply'` tampil sebagai bubble masuk.

### 8.5 `FileManager` (tone: light)
- Jendela dengan tiga titik jendela (merah/kuning/hijau) kiri-atas, bar judul kecil, latar `lightBg`.
- **Satu kata = satu folder** (maks. 5). Ikon folder gradien `folderBlue`, label di bawah.
- Label **diketik** (6.1) saat kata dinyanyikan (seolah folder diganti nama), dengan caret.
- Kamera menggeser horizontal antar folder (`SPRING.settle`), jarak antar folder 520 px. Folder aktif `scale 1`, lainnya `scale 0.8`, blur 6 px, opacity 0.6.
- Kursor opsional: mengklik folder aktif; folder terakhir "dibuka" (scale 1→6 di sekitar pusat folder) sebagai pintu masuk `diveZoom`.
- Di 9:16: tampilkan 1.5 folder per layar; di 1:1: 2.5.

### 8.6 `AIPrompt` (tone: light)
- Latar `lightBg`. Grid 2 kolom berisi **chip saran** (kartu radius 28, border `#e3ded6`, ikon kecil + label generik seperti "Buat berkas", "Olah data", "Susun folder"). Chip **bukan lirik**; mereka dekor yang bergerak (drift ±6 px).
- Kartu input besar (radius 36): teks lirik **diketik** (6.1). Di bawahnya tombol "+" dan ikon pengaturan di kiri; tombol kirim `coral` (persegi radius 20, panah atas putih) di kanan.
- Setelah baris selesai diketik: kursor klik tombol kirim (6.2) → tombol `scale 0.92` → **morph jadi pill CTA** (lebar 160→520 px dalam 10 frame, `SPRING.pop`) dengan label = **kata klimaks** + panah. Chip meluncur keluar kiri/kanan dengan blur.
- Dipakai untuk: prechorus (membangun tensi), baris yang terasa "pertanyaan" atau "memohon".

### 8.7 `SearchPage` (tone: light)
- **Tahap 1** `t=0–14`: jendela peramban mini (scale 0.18 di tengah) di atas latar `lightBg`, lalu **windowPop** (9.4) membesar jadi penuh.
- **Tahap 2:** wordmark buatan sendiri (mis. "Cari" dengan huruf berwarna pastel; **bukan** logo mesin pencari nyata) besar, pill pencarian di bawahnya; teks lirik **diketik** (6.1); setelah selesai, kursor menekan Enter / tombol cari.
- **Tahap 3** (jika ruang waktu ≥ 1.2 dtk): halaman hasil: tab generik (Semua, Video, Gambar), kartu hasil teratas: thumbnail sampul (radius 24) dengan tombol play dan chip durasi, judul tebal, subjudul abu. Kartu naik dengan stagger 3 frame; kursor mengklik play (ripple).
- Dipakai untuk: lirik berupa pertanyaan, pencarian, kehilangan, mengingat.

### 8.8 `PosterCard` (tone: mid)
- Latar `slateBg`. Kartu putih (radius 12) di bagian atas ~45% tinggi, berisi:
  - kata kunci raksasa (Anton, `textOnLight`), rata kiri;
  - teks kecil di atas kata ("Yang", 36 px Inter) dan blok meta mikro rata kanan (Space Mono 18 px);
- Di bawahnya **blok biru** `posterBlue` (radius 8) dengan teks putih condensed (judul atau sisa baris, caps) dan label kecil.
- Masuk: kartu `rotateY(-14deg)→0` dengan `perspective(1600px)` + **distorsi grunge** (displacement 28→0 dalam 10 frame) + RGB split 8→0 px.
- Keluar: sliceGlitch 6 frame.
- Kata kunci = kata `emphasis` atau kata konten terpanjang (lihat 10.3).

### 8.9 `Extrude3D` (tone: mid)
- Latar `slateBg`. Satu kata caps Anton 380 px.
- **Ekstrusi:** render `N = 28` salinan; salinan ke-`i` digeser `(-1.3·i, +1.3·i)` px, warna dari `extrudeSide` terang ke gelap sesuai `i/N`; salinan paling depan `extrudeFront` dengan stroke 2 px `#fff6c9`.
- Wrapper: `perspective(1400px)`, `rotateY(sin(frame*0.06)*12deg)`, `rotateX(-6deg)`.
- Masuk: geser dari kanan (+W) ke tengah dengan `E.back`; di bawah kata, paragraf kecil 6–10 kata (Inter 400 20 px, putih 80%) dan goresan putih pendek yang digambar `evolvePath` (10 frame).
- Dipakai untuk: kata klimaks tunggal berdampak (cinta, pergi, cari, dsb.). Durasi 36–72 frame.

### 8.10 `CleanType` (tone: mid)
- Latar `slateBg`, tanpa dekor. Kata muncul satu per satu di tengah (Inter 600 88 px putih).
- Tiap kata: `translateY +14→0`, blur 6→0, opacity 0→1 selama 6 frame, tepat di `start`. Kata terbaru warna `#cfe3ff`, lalu memutih 8 frame kemudian.
- Setelah baris lengkap, seluruh baris `scale 1→1.03` pelan. Cocok untuk baris lembut/jeda.

### 8.11 `WordWall` (tone: dark)
- Latar `darkBg`. **Dinding teks:** baris-baris teks lirik berulang (Inter 800 150 px, `rgba(255,255,255,0.07)`), memenuhi layar, baris ganjil bergerak ke kanan, genap ke kiri (2–5 px/frame).
- Depan: 2–3 kata bertumpuk di tengah (Inter 700 120 px), `accentTeal`; kata aktif lebih terang dan `scale 1.08`.
- Wrapper `perspective(1600px) rotateX(10deg)`. Masuk dengan blur 20→0.
- Dipakai untuk: gema, pengulangan, bagian lirih.

### 8.12 Scene opsional (kerjakan hanya jika fase inti selesai)
- `LockScreen`: tumpukan notifikasi yang masuk satu per satu.
- `Notes`: kertas kuning aplikasi catatan, teks diketik, daftar centang.
- `Terminal`: layar kode gelap (callback ke gaya awal).

---

## 9. Katalog Transisi

### 9.1 Aturan umum
- Durasi **8–18 frame**. Scene lama dan baru **tumpang tindih** selama transisi (keduanya mounted).
- Mulai di beat terdekat sebelum scene berikut; selesai **≥ 2 frame sebelum** kata pertama scene baru dibutuhkan.
- **Tidak boleh dua transisi sama berturut-turut.**
- Transisi dipilih berdasarkan `tone` kedua scene (11.4).
- Setiap scene menyediakan `getAnchor(): {x, y}` (titik fokus untuk `diveZoom`): ikon, pill pencarian, folder aktif, tombol kirim, dsb.

### 9.2 `diveZoom` (16 frame)
```ts
const t = interpolate(frame, [s, s + 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E.snap });
// Scene A
scaleA = 1 + 6 * t * t;                 // origin = anchor
blurA  = 18 * t;                        // px
opacityA = interpolate(t, [0.55, 0.8], [1, 0]);
// Scene B
scaleB = interpolate(t, [0.35, 1], [1.5, 1], { extrapolateLeft: 'clamp' });
blurB  = interpolate(t, [0.35, 1], [12, 0], { extrapolateLeft: 'clamp' });
opacityB = interpolate(t, [0.4, 0.7], [0, 1]);
```

### 9.3 `whiteFlash` (12 frame)
- `t=0–4`: A: brightness 1→1.6; **sliceGlitch** 3 frame; overlay putih opacity 0→1.
- `t=4–6`: putih penuh. Boleh menampilkan tanda logo kecil berkedip 3 frame (gema dari `LogoSting`).
- `t=6–12`: overlay putih 1→0, B `scale 1.04→1`.
- Wajib dipakai pada **gelap → terang** bila `diveZoom` tidak mungkin.

### 9.4 `windowPop` (16 frame)
- B dibingkai jendela mini (bayangan lembut) `scale 0.16→1` dari pusat (`snap`); A meredup ke warna latar B dan `scale 0.96`; bingkai jendela memudar 4 frame terakhir.

### 9.5 `slideShove` (14 frame)
- A `translateY → -0.35H` + blur 8; B dari `+H` ke 0 (`soft`); bayangan di tepi atas B.

### 9.6 `buttonFlood` (14 frame)
- Dari tombol (anchor): lingkaran berwarna tombol (mis. `coral`) membesar via `clip-path: circle()` sampai menutupi layar (10 frame), tahan 2, lalu B muncul dan overlay warna memudar 6 frame.

### 9.7 `sliceGlitch` (11 frame)
- 8–10 irisan horizontal (tinggi seeded 40–220 px) A bergeser horizontal ±(20–160) px dengan RGB split ±10 px selama 6 frame; cut ke B yang irisannya kembali ke posisi dalam 5 frame.

### 9.8 `blurCross` (10 frame)
- A blur 0→20 (frame 0–5) bersamaan B blur 20→0 (5–10), crossfade di tengah.

### 9.9 `pixelStretch` (8 frame)
- Satu kolom piksel A di `x = anchor.x` diregangkan melebar ke seluruh layar (scaleX 1→W) 6 frame, lalu wipe ke B.

### 9.10 Peta default
| Dari → ke | Pilihan (urut prioritas) |
|---|---|
| LogoSting → apa pun | `whiteFlash` (pendek, 8 frame) |
| PlayerNowPlaying → PlayerLyrics | `blurCross` |
| gelap → gelap | `slideShove`, `blurCross`, `sliceGlitch` |
| gelap → terang | `whiteFlash`, `diveZoom` |
| terang → gelap | `sliceGlitch`, `diveZoom`, `pixelStretch` |
| terang → terang | `windowPop`, `buttonFlood`, `slideShove` |
| apa pun → PosterCard/Extrude3D | `sliceGlitch`, `diveZoom` |
| AIPrompt → apa pun | `buttonFlood` (utama) |
| FileManager → apa pun | `diveZoom` (masuk folder) |
| apa pun → SearchPage | `windowPop` |
| apa pun → LogoSting (outro) | `whiteFlash` |

---

## 10. Data dan Pemecah Lirik (Chunker)

### 10.1 Tipe (`core/types.ts`)
```ts
export type SectionType = 'intro'|'verse'|'prechorus'|'chorus'|'bridge'|'interlude'|'outro';

export type SceneKind =
  | 'LogoSting' | 'PlayerNowPlaying' | 'PlayerLyrics' | 'Messages' | 'FileManager'
  | 'AIPrompt' | 'SearchPage' | 'PosterCard' | 'Extrude3D' | 'CleanType' | 'WordWall'
  | 'LockScreen' | 'Notes' | 'Terminal';

export type TransitionKind =
  | 'whiteFlash'|'diveZoom'|'slideShove'|'windowPop'|'buttonFlood'|'sliceGlitch'|'blurCross'|'pixelStretch';

export interface LyricWord { text: string; start: number; end: number; emphasis?: boolean; }

export interface LyricLine {
  id: string; text: string; start: number; end: number; section: SectionType;
  words?: LyricWord[];
  scene?: SceneKind;        // paksa scene untuk baris ini
  reply?: boolean;          // tampil sebagai bubble masuk / suara kedua
  keyWord?: string;         // paksa kata kunci poster/extrude
}

export interface SongMeta {
  title: string; artist: string; handle?: string;
  audioFile: string; offsetSec: number;
  format: '9:16' | '1:1' | '4:5';
  trackTitle?: string; trackArtist?: string; coverImage?: string; // "images/cover.jpg"
  bpm?: number; seed?: number;
  intro: boolean; outro: boolean;   // LogoSting awal/akhir
  enableSfx: boolean; debug: boolean;
}

export interface BeatsData { bpm: number; beats: number[]; downbeats: number[]; energy?: {t:number; v:number}[]; }

export interface Chunk { text: string; start: number; end: number; role: 'key'|'normal'|'reply'; words: LyricWord[]; }

export interface Moment {
  id: string; scene: SceneKind; tone: 'dark'|'light'|'mid';
  lines: LyricLine[]; chunks: Chunk[];
  startFrame: number; endFrame: number;
  transitionIn: { kind: TransitionKind; startFrame: number; durationFrames: number } | null;
}
```

### 10.2 `data/keywords.json` (pemetaan makna → scene; **boleh disunting pemilik**)
```json
[
  { "scene": "SearchPage", "keywords": ["cari", "tanya", "temukan", "hilang", "ingat", "lupa", "?"] },
  { "scene": "Messages",   "keywords": ["pesan", "bilang", "kata", "bicara", "telepon", "balas", "sepi"] },
  { "scene": "FileManager","keywords": ["simpan", "kenangan", "folder", "arsip", "beda", "berbeda"] },
  { "scene": "AIPrompt",   "keywords": ["mohon", "harap", "tolong", "ingin", "mau", "andai"] },
  { "scene": "WordWall",   "keywords": ["terus", "selalu", "lagi", "berulang", "gema"] }
]
```
Prioritas: `line.scene` (eksplisit) > kecocokan kata kunci > aturan section (Bagian 11.2).

### 10.3 Memilih kata kunci (poster/extrude)
1. `keyWord` eksplisit, atau kata `emphasis: true`.
2. Jika tidak ada: kata konten terpanjang (≥ 4 huruf) yang **bukan stopword** (daftar dapat disunting di `core/stopwords.ts`: yang, dan, di, ke, dari, untuk, aku, kau, ku, mu, kamu, dia, ia, ini, itu, saat, pada, dengan, tak, tidak, ada, akan, juga, sudah, belum).
3. Jika seri: yang pertama; maksimal satu kata kunci per scene.

### 10.4 Chunker per scene
| Scene | Aturan |
|---|---|
| `Messages` | gabung kata menjadi chunk 1–3 kata; potong di jeda ≥ 0.18 dtk atau tanda baca; kata > 7 huruf berdiri sendiri bila chunk sudah 2 kata |
| `FileManager` | 1 kata = 1 folder (maks. 5); kata sisa digabung ke folder terakhir |
| `AIPrompt` | seluruh baris = 1 chunk yang diketik; **kata terakhir** menjadi label CTA |
| `SearchPage` | seluruh baris = query; judul kartu hasil = `trackTitle` |
| `PosterCard`/`Extrude3D` | chunk `key` = kata kunci; sisanya = caption / paragraf kecil |
| `CleanType` | 1 chunk per kata, muncul berurutan |
| `PlayerLyrics` | 1 chunk = 1 baris |
| `WordWall` | dinding = seluruh baris diulang; depan = 2–3 kata terakhir / kata emphasis |

---

## 11. Perencana Adegan (`core/planner.ts`)

### 11.1 Input → output
`planMoments(lyrics, beats, song, fps, keywords): Moment[]`

### 11.2 Langkah
1. **Segmentasi momen.** Kelompokkan baris berurutan menjadi momen berdurasi target **1.5–3.5 dtk**:
   - Baris < 1.2 dtk digabung dengan baris berikut (bila section sama).
   - Baris > 4.0 dtk dipecah di jeda kata terbesar menjadi dua momen.
   - Section berubah → momen baru.
2. **Pembuka.** Jika `song.intro`: tambah momen `LogoSting` 24–36 frame di awal. Momen kedua default `PlayerNowPlaying` (judul lagu) bila ada ≥ 1.5 dtk sebelum vokal; bila vokal langsung masuk, gunakan `PlayerLyrics` atau `Messages`.
3. **Pilih scene** per momen (urutan prioritas): `line.scene` → keywords → default section:

   | Section | Rotasi default (berurutan, tidak boleh sama dua kali berturut-turut) |
   |---|---|
   | intro | `PlayerNowPlaying` → `PlayerLyrics` |
   | verse | `PlayerLyrics`, `Messages`, `FileManager`, `CleanType`, `SearchPage` |
   | prechorus | `AIPrompt`, `CleanType` |
   | chorus | `PosterCard`, `Extrude3D`, `WordWall`, `Messages` |
   | bridge | `CleanType`, `WordWall`, `Notes` |
   | outro | `PlayerLyrics`, lalu `LogoSting` |

   Kata kunci kuat dan baris yang `emphasis` mengutamakan `PosterCard`/`Extrude3D`.
4. **Pembatas ritme:**
   - Tidak ada scene sama dua kali berturut-turut.
   - Tidak lebih dari 2 momen berturut-turut dengan `tone` sama (`dark`/`light`); `mid` dapat menetralkan.
   - Maks. 1 `Extrude3D` per 8 dtk; maks. 1 `SearchPage` per video kecuali lagu > 40 dtk.
   - Scene "berat" (`SearchPage`, `AIPrompt`, `FileManager`) butuh durasi ≥ 1.8 dtk; jika momen lebih pendek, ganti ke `CleanType`/`Messages`.
5. **Chunk** tiap momen lewat Chunker (10.4).
6. **Jadwal transisi:**
   ```
   gapStart = lastChunk.end(frame) + 6         // beri waktu baca ≥ 6 frame
   start    = snapToBeat(gapStart)             // beat terdekat ≥ gapStart − 3
   latest   = nextFirstWordFrame − durasi − 2
   start    = min(start, latest)
   ```
   Jika `latest < gapStart`, pakai transisi paling pendek (`whiteFlash` 8 frame atau `sliceGlitch`).
7. **Penutup.** Jika `song.outro`: transisi `whiteFlash` ke `LogoSting` 36–54 frame, lalu 12 frame hitam.

### 11.3 Aturan timing kata
- `LEAD_FRAMES = 2`. Animasi yang **menampilkan** sebuah kata (pop bubble, ketikan, klik) **mendarat pada frame start kata − LEAD**.
- Setiap chunk harus terlihat utuh minimal **10 frame** sebelum scene meninggalkannya.
- Jika vokal terlalu cepat (< 4 frame per kata), kata digabung ke chunk yang sama.

### 11.4 `tone` per scene
`PlayerNowPlaying`, `PlayerLyrics`, `Messages`, `WordWall`, `Terminal`, `LockScreen` = dark. `FileManager`, `AIPrompt`, `SearchPage`, `LogoSting`, `Notes` = light. `PosterCard`, `Extrude3D`, `CleanType` = mid.

---

## 12. Kamera dan Kedalaman

UI pada dasarnya datar, kedalaman dibuat lewat kamera virtual per scene.

### 12.1 Rig kamera scene
Setiap scene dibungkus `<SceneCamera>` yang menerapkan:
```ts
transform: `perspective(1600px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${zoom}) translate(${tx}px, ${ty}px)`
```
| Scene | rx / ry / rz | Gerak |
|---|---|---|
| Messages | 8 / 0 / −4 | drift `ty` ±16 px, zoom 1.00→1.05 |
| FileManager | 0 / sin(f·0.04)·3 / 0 | pan `tx` mengikuti folder aktif |
| PlayerLyrics / NowPlaying | 0 / 0 / 0 | zoom 1.00→1.04, sampul parallax |
| AIPrompt / SearchPage | 2 / −2 / 0 | zoom 1.00→1.03 |
| PosterCard | 0 / −14→0 / 0 | masuk 3D, lalu zoom 1.00→1.05 |
| Extrude3D | −6 / sin(f·0.06)·12 / 0 | berputar halus |
| WordWall | 10 / 0 / 0 | baris latar bergerak, kamera diam |
| CleanType | 0 / 0 / 0 | zoom 1.00→1.03 |

### 12.2 Parallax tiga lapis
Latar 0.9, UI utama 1.0, kursor/elemen depan 1.1 terhadap gerak kamera.

### 12.3 Beat punch (level stage)
```ts
const since = frame - latestBeatFrameAtOrBefore(frame); // downbeat di chorus, beat di prechorus
const k = spring({ frame: since, fps, config: SPRING.punch });
const zoomAdd = 0.018 * (1 - k);
```
Aktif hanya di chorus/prechorus; mati di verse.

### 12.4 Depth of field
Elemen non-aktif blur 1.5–6 px sesuai scene (folder lain, bubble lama, baris lirik tak aktif). Teks aktif tidak boleh pernah di-blur.

---

## 13. Efek (`src/fx/`)

### 13.1 `RGBSplit`
Tiga salinan konten (kanal R/G/B via `feColorMatrix` yang didefinisikan sekali) dengan `mix-blend-mode: screen`, offset `±d px` (d dari parameter transisi/efek). Hanya untuk transisi dan masuknya PosterCard.

### 13.2 `SliceGlitch`
`n` irisan horizontal (`clip-path: inset(top 0 bottom 0)`), tiap irisan `translateX` seeded; jumlah 8–10, tinggi 40–220 px.

### 13.3 `GrungeDistort`
`feTurbulence` statis + `feDisplacementMap` dengan `scale` beranimasi 28→0 dalam ≤ 10 frame. Dipakai pada kata poster saat masuk.

### 13.4 `FlashFrame`
Overlay putih dengan opacity sebagai fungsi frame; dapat menyertakan `markFlicker`.

### 13.5 Motion blur
- Default: **blur palsu terarah**: `filter: blur(${v * k}px)` dengan `v` = kecepatan elemen (px/frame), `k ≈ 0.25`, batas 24 px.
- Opsional hanya untuk render final: `@remotion/motion-blur` (`CameraMotionBlur` / `Trail`); aktifkan lewat `song.json → motionBlur: true`. Waspada waktu render naik beberapa kali lipat.

### 13.6 `Grain`
Noise statis halus, opacity 0.04, digeser per frame.

---

## 14. Audio dan Beat

- Semua pemicu: detik → frame dengan `Math.round(t * fps)`; `song.offsetSec` global; `LEAD_FRAMES = 2`.
- `beats.json` dari `scripts/analyze-audio.py` (librosa). Jika kosong, ketukan sintetis dari BPM.
- Yang dipicu beat: awal transisi, beat punch, pop elemen dekor (chip, ikon), perpindahan scroll.
- SFX opsional (`enableSfx: false` default): klik, ketik, pop, whoosh, flash; volume ≤ 0.25; file dari pemilik di `public/sfx/`; jika tidak ada, lewati tanpa error.

---

## 15. Struktur Proyek

```
lyric-ui-hop/
├─ PRD.md
├─ .agent/skills/lyric-ui-hop-remotion/SKILL.md
├─ .github/workflows/render.yml
├─ public/{audio/song.mp3, images/cover.jpg, brand/mark.svg?, sfx/?}
├─ data/{song.json, lyrics.json, beats.json, keywords.json}
├─ scripts/{analyze-audio.py, validate-data.ts}
└─ src/
   ├─ index.ts, Root.tsx
   ├─ compositions/LyricUIHop.tsx       # perakit: urutan Moment + transisi
   ├─ core/{types,constants,theme,fonts,easing,stage,timing,rng,planner,chunker,stopwords,cameraTrack}.ts
   ├─ ui-kit/{StatusBar,WindowChrome,AppIcon,Bubble,Chip,Cursor,Caret,TypedText,Button,Tabs,ProgressBar,FolderIcon}.tsx
   ├─ scenes/{LogoSting,PlayerNowPlaying,PlayerLyrics,Messages,FileManager,AIPrompt,SearchPage,PosterCard,Extrude3D,CleanType,WordWall}.tsx
   ├─ transitions/{index,diveZoom,whiteFlash,windowPop,slideShove,buttonFlood,sliceGlitch,blurCross,pixelStretch}.tsx
   ├─ fx/{RGBSplit,SliceGlitch,GrungeDistort,FlashFrame,Grain}.tsx
   └─ components/{SceneCamera,DebugOverlay,Sfx}.tsx
```

---

## 16. Render (GitHub Actions)

- **Dilarang** menjalankan `npx remotion render` di mesin lokal. Render video hanya lewat workflow `.github/workflows/render.yml` (mode `still`, `draft`, `final`).
- Boleh lokal: `remotion studio`, `tsc`, `validate-data`, dan `remotion still` untuk **satu frame** per perintah.
- Alur: commit + push → `gh workflow run render.yml -f mode=draft` → `gh run watch` → `gh run download <id> -D out/ci`. Jika `gh` tidak tersedia, minta pemilik menjalankan workflow lewat tab Actions.
- Pastikan `package-lock.json` ada, `out/` dan `node_modules/` di-ignore, data dibaca lewat import JSON statis atau `staticFile`.
- Repo **private** (berisi audio dan lirik).
- Bila lambat: kurangi blur/filter, matikan `motionBlur`, kurangi salinan ekstrusi (28→18), unmount scene di luar rentang.

---

## 17. QA dan Kriteria Penerimaan

### 17.1 Otomatis
- [ ] `validate-data` lulus (waktu naik, tanpa tumpang tindih, `id` unik, `words` dalam rentang baris).
- [ ] Teks lirik berada di `stage.safe` pada semua scene.
- [ ] Tidak ada dua scene sama / dua transisi sama berturut-turut.
- [ ] Tidak ada > 2 momen berturut-turut dengan `tone` sama (kecuali `mid`).
- [ ] Setiap transisi selesai ≥ 2 frame sebelum kata pertama scene baru.
- [ ] grep `src/` bersih dari: `Math.random`, `Date.now`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `@keyframes`, `transition:`, `animation:`.
- [ ] Tidak ada logo/ikon merek pihak ketiga di `src/` dan `public/` (selain aset milik pemilik di `public/brand/`).

### 17.2 Visual (agent memeriksa `remotion still` pada frame berikut)
1. Frame 0 (LogoSting bergerak / momen pertama bukan layar kosong).
2. Satu frame tiap **jenis scene yang dipakai**, di tengah scene.
3. Frame tengah (50%) tiap **jenis transisi yang dipakai**.
4. Satu frame `Extrude3D` dan `PosterCard` pada momen puncak.
5. Frame terakhir.

### 17.3 Kriteria akhir
- Lirik muncul **±3 frame** dari timestamp (5 baris acak).
- Setiap kata terbaca penuh ≥ 10 frame.
- Terang/gelap berselang; ritme 1.5–3.5 dtk/scene.
- Tidak ada flicker atau lompatan tak disengaja; dua render dari data sama identik.
- Render sukses di GitHub Actions; < 50 MB; durasi = audio ± 0.1 dtk.

---

## 18. Rencana Kerja Bertahap

> Pakai **Planning mode** untuk fase 0, 5, dan 6. Setiap fase: rencana ≤ 15 baris → implementasi → verifikasi `remotion still` (LIHAT gambarnya) → `tsc` + `validate-data` + grep larangan → laporan (Bagian 19).

| Fase | Isi | Definition of Done |
|---|---|---|
| **0** Setup dan data | Proyek Remotion, struktur Bagian 15, `types`, `stage`, `theme`, `fonts`, `easing`, `validate-data`, `Root.tsx` + `calculateMetadata`; `lyrics.json`/`beats.json`/`song.json` dari audio + lirik + Whisper | Studio terbuka, format sesuai `song.json`, data valid |
| **1** UI kit dan primitif | `ui-kit/*`, `useTyped`, `Cursor`, `Caret`, `SceneCamera`, FX dasar (`SliceGlitch`, `RGBSplit`, `FlashFrame`, `Grain`) | halaman demo menampilkan semua primitif; ketikan tepat pada timestamp contoh |
| **2** Scene gelap | `Messages`, `PlayerLyrics`, `PlayerNowPlaying`, `WordWall` | 4 screenshot (satu per scene) bergaya sesuai Bagian 8; kata mendarat di vokal |
| **3** Scene terang | `FileManager`, `AIPrompt`, `SearchPage`, `LogoSting` | 4 screenshot; interaksi kursor/ketik bekerja; tanpa logo merek |
| **4** Scene tipografi | `PosterCard`, `Extrude3D`, `CleanType` | 3 screenshot; ekstrusi 3D tampak solid, tidak pecah |
| **5** Transisi | semua transisi Bagian 9 + registry anti-ulang | tiap transisi: screenshot 0%, 50%, 100% |
| **6** Perencana | `planner`, `chunker`, `keywords.json`, perakit `LyricUIHop` | seluruh lagu terputar di Studio; aturan Bagian 11 terpenuhi; cetak tabel rencana (momen → scene → tone → transisi) |
| **7** Kamera dan poles | rig kamera, beat punch, DoF, motion blur palsu, idle motion | verse tenang, chorus bertenaga; tidak ada elemen membeku > 0.5 dtk |
| **8** Render | workflow GitHub, draft lalu final | seluruh checklist Bagian 17 lulus dengan bukti |

**Titik berhenti untuk review pemilik:** setelah fase 0 (peta section dan kualitas alignment), fase 2 (tampilan scene), fase 5 (transisi), dan fase 6 (rencana scene).

---

## 19. Format Laporan Agent (tiap fase)

1. **Selesai:** 3–6 poin.
2. **Bukti:** daftar screenshot / output perintah yang benar-benar dihasilkan.
3. **Asumsi.**
4. **Masalah terbuka + usulan.**
5. **Berikutnya.**

Laporan singkat; jangan menempel blok kode besar.

---

## 20. Risiko dan Fallback

| Risiko | Fallback |
|---|---|
| Render lambat (banyak blur/filter) | draft `--scale=0.5`; kurangi blur; ekstrusi 18 salinan; matikan `motionBlur` |
| Timestamp per kata tidak tersedia | bagi proporsional huruf; perbesar `LEAD_FRAMES` ke 3 |
| Lagu terlalu cepat | mode ringkas: chunk per baris, tanpa mengetik per huruf |
| Baris terlalu panjang untuk scene | pecah momen; atau ganti ke `CleanType`/`PlayerLyrics` |
| UI terlihat generik/murah | tambah bayangan berlapis, blur kedalaman, mikro-gerak idle, grain |
| Terlalu banyak scene berat berurutan | rotasi dengan `CleanType`/`Messages`; patuhi pembatas ritme 11.2 |
| Distorsi grunge flicker | batasi ≤ 10 frame, seed per frame stabil, atau ganti ke `SliceGlitch` |
