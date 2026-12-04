# PRD-REV2 — Addendum Revisi v2 untuk "UI Hop Lyrics"

Dokumen ini menimpa bagian yang bertentangan pada `PRD.md` untuk proyek `lyric-ui-hop/`.

---

## BAGIAN A — HIERARKI TEKS (aturan wajib)

Peran teks:
- `lyric`: kata yang sedang dinyanyikan (baris/chunk aktif).
- `accent`: kata kunci yang ditonjolkan, **bagian dari lyric** (bukan pengganti).
- `meta`: artis, judul lagu, label, chip, tab, status bar, caption, waktu.

Aturan (lebar 1080; skala `u = W/1080` untuk format lain):
- **H1** `lyric` ≥ 76 px (`0.07·W`) di semua scene, kecuali dinding teks latar `WordWall` (dekor, opacity ≤ 8%).
- **H2** `meta` ≤ 0.45 × ukuran `lyric` dan ≥ 26 px. Pengecualian: kartu hasil dekoratif (`SearchPage`) ≤ 0.65×.
- **H3** `accent` ≤ 1.6 × `lyric`, dan **seluruh baris lirik tetap tampil** dengan ukuran ≥ 0.6 × `accent`. Kalimat lirik penuh tidak boleh dirender sebagai subteks.
- **H4** Tidak ada elemen UI non-lirik (chip, label, tombol, ikon bertulisan) yang tulisannya lebih besar dari `lyric`.
- **H5** Kata lirik yang berperan sebagai label (label folder, CTA tombol, query) ≥ 0.9 × ukuran `lyric` standar scene itu.
- **H6** Hierarki ditentukan di `src/core/hierarchy.ts` (satu tabel terpusat). Semua scene membaca ukuran dari sana.

Target per scene (px pada lebar 1080):

| Scene | lyric | accent | meta |
|---|---|---|---|
| PlayerNowPlaying | judul diketik 120 | – | artis/waktu 34 |
| PlayerLyrics | aktif 88, tak aktif 72 | – | header 34 |
| Messages | bubble 92 | – | input 40, stempel 30, status 30 |
| FileManager | label 96 (pill) | – | judul jendela 32 |
| AIPrompt | ketikan 84, label CTA 84 | – | chip 30 |
| SearchPage | query 84 | – | tab 30, judul hasil 54 (dekor) |
| PosterCard | headline seluruh lirik 124–160 | kata kunci 1.2× inline + blok highlight | meta 30–34 |
| ExtrudeStack (ganti Extrude3D) | seluruh lirik, tiap baris muat ≤ 0.9·W, min 120 | kata kunci 1.25× | meta ≤ 30 |
| CleanType | 100 | – | – |
| WordWall | depan 130 (semua baris **ukuran dan warna sama**) | – | dinding 150 @ 7% |
| KineticType (baru) | 110–300 (variasi) | – | – |

---

## BAGIAN B — KOMPOSISI: ISI LAYAR 9:16

Aturan okupansi (diukur `scripts/check-frames.py` pada frame tengah scene):
- **O1** Bounding box konten latar depan: tinggi ≥ 55% tinggi `safe` (≥ 640 px di 9:16), lebar ≥ 80% lebar `safe` untuk scene bertipografi.
- **O2** Pusat vertikal bbox berada dalam ±10% tinggi `safe` dari pusat `safe`.
- **O3** Tidak ada "jendela mengambang": jendela/halaman UI **full-bleed** (menempel tepi layar) atau menutup ≥ 90% lebar. Kemiringan 3D maksimal 2°.
- **O4** UI diskalakan naik untuk 9:16 (faktor 1.35–1.6 terhadap desain 1:1).

Perbaikan per scene:
1. **PlayerNowPlaying**: sampul 78%·W di tengah-atas, judul diketik 120 px, tambahkan *teaser* baris lirik pertama (72 px, abu) di bawah progres, 32 bar waveform di bawah sampul digerakkan `energy`, sampul berdenyut `scale = 1 + 0.03·bass`. Durasi maks. 3.0 dtk.
2. **Messages**: skala 1.35, bubble 92 px, padding 34/52, jarak 20; dasar tumpukan di 78% tinggi `safe`; tampilkan hingga 4 bubble; miring `rotateX 8°, rotateZ −3°`; bar input 40 px.
3. **FileManager**: jendela full-bleed; ikon folder 340 px; label = **pill 96 px Inter 800** (latar `#e6f0ff`, radius 28); folder tetangga `scale 0.8` dengan label 72 px.
4. **AIPrompt**: kartu input lebar 92%·W, tinggi ≈ 36%·tinggi `safe`, di tengah vertikal (≈ 46%); ketikan 84 px; chip 2×2 berukuran 30 px di atas kartu; CTA pill berlabel 84 px.
5. **SearchPage**: halaman penuh (bukan jendela); wordmark ±120 px di 18% atas; pill pencarian setinggi ±150 px dengan query 84 px; kartu hasil di bawah (judul 54, thumbnail 280).
6. **PosterCard**: kartu ≈ 90%·W × 62%·tinggi `safe`; headline = seluruh lirik (Anton 124–160 px, maks. 4 baris, `fit-to-width`); kata kunci diberi blok `posterBlue` di belakangnya + 1.2× + teks putih; blok bawah hanya meta (artis • judul • "NO. 03", 34 px). Gunakan *colorway*.
7. **Extrude3D → ExtrudeStack**: seluruh lirik jadi tumpukan baris bertipografi ekstrusi 3D (1–2 kata/baris, huruf besar Anton, tiap baris ≤ 0.9·W, min 120 px), kata kunci 1.25×, jarak baris −0.08 em, di tengah vertikal. Hapus paragraf kecil 20 px. Tambah orbit kamera halus, 14 partikel kilau, sapuan cahaya tiap 24 frame, bayangan lantai. Untuk lirik > 6 kata, fallback ke `PosterCard`.
8. **WordWall**: semua baris depan sama ukuran (130) dan sama warna `accentTeal`; pop per kata; dinding 150 px @ 7%.
9. **PlayerLyrics**: baris aktif 88 / tak aktif 72, pusat di 45% `safe`; header 34 px.
10. **KineticType (baru)**: kata masuk dari arah berbeda ukuran 110–300 px, rotasi ±6°, overshoot, keluar dengan whip.

*Colorway* (seeded per momen, tidak boleh sama 2× berturut-turut):
- **A**: latar `#6f7f9e`, ekstrusi kuning `#ffe36a → #b87a00`, kartu putih.
- **B**: latar krem `#e9e4d8`, ekstrusi merah `#e0302a → #7a1410`, kartu hitam teks krem.
- **C**: latar navy `#0f1a2b`, ekstrusi cyan `#4fd8ff → #1a6f8c`, kartu putih.

---

## BAGIAN C — RITME DAN DURASI

- **P1** Tidak ada segmen ≥ 2.0 dtk yang lolos `check-static.py` sebagai "mati" (< 0.8% diff). Peristiwa visual minimal tiap 1.2 dtk.
- **P2** Durasi scene maksimum **4.0 dtk** (keras). `PlayerNowPlaying` maks. **3.0 dtk**. `ExtrudeStack` maks. **3.0 dtk**. Momen lebih panjang dipecah menjadi dua scene berbeda.
- **P3** **Interlude**: jeda instrumental ≥ 2.5 dtk → scene `Interlude` (gelap): visualizer 48 bar digerakkan `energy` + `bass`, judul kecil, dan *teaser* baris lirik berikutnya. Maks. 6 dtk.
- **P4** Intro: ketik judul dalam ≤ 0.8 dtk lalu langsung tampilkan teaser lirik; keluar sebelum 3.0 dtk. Bila vokal baru masuk > 4 dtk, sisipkan `Interlude`.
- **P5** Variasi: jenis scene sama maks. 2× per 20 dtk; `PosterCard`/`ExtrudeStack` wajib berganti *colorway*; maks. 1 `ExtrudeStack` per 8 dtk.
- **P6** Akhir video: `ExtrudeStack` penutup tidak boleh > 3.0 dtk; ganti dengan `KineticType` lalu `LogoSting`.

---

## BAGIAN D — SISTEM TRANSISI "EPIC"

Hapus pemakaian `slideShove` linear dan wipe diagonal sebagai transisi utama. Tidak ada potongan langsung kecuali `hitStopImpact`.

### D1. Arsitektur tiga fase
- **Antisipasi (3–4 frame)**: scene lama `scale 1 → 0.97`, `brightness 1 → 0.85`, chroma `0 → 2 px`.
- **Aksi (8–12 frame)**: gerak cepat dengan `E.expoIn = Easing.bezier(0.95, 0.05, 0.795, 0.035)`.
- **Impact (6–10 frame)**: scene baru tiba dengan pegas overshoot (`damping 10, stiffness 220, mass 0.7`), flash 2 frame, guncangan teredam, partikel/cahaya meledak, lalu mengendap.
- **Hit-stop**: 2 frame beku pada impact.
- **Sinkron beat**: `impactFrame = snapToBeat(...)`, `start = impactFrame − (anticipation + action)`. Total 16–26 frame.
- **Kontinuitas arah (`dir`)**: setiap scene punya `introFrames` (8–14) dan `outroFrames` (6–10).

### D2. Bahan FX (`src/fx/`)
Shake teredam (`A0 * Math.exp(-dt/4)`), Chroma RGB, Radial trails (7 salinan), Speed lines (48 garis), Light leak + flare anamorfik + bokeh, Partikel (40 percik), Ring shockwave, Shards (16 segitiga), Goo mask (7 lingkaran), Bands glitch (24 pita).

### D3. Katalog 12 transisi
1. `zoomThroughRadial` (20f, sedang)
2. `whipPan` (16f, rendah)
3. `lightLeakSweep` (16f, rendah)
4. `shockwaveFlash` (18f, rendah)
5. `vortexSpin` (18f, sedang)
6. `cubeFlip3D` (16f, sedang)
7. `matchCutMorph` (18f, sedang)
8. `textMaskReveal` (20f, **berat**)
9. `glassShatter` (22f, **berat**)
10. `liquidWipe` (20f, **berat**)
11. `bandsGlitch` (14f, sedang)
12. `hitStopImpact` (8f, rendah)

### D4. Aturan pemilihan
- Tidak ada jenis sama dalam 3 transisi terakhir; minimal ≥ 7 jenis berbeda per video; `zoomThroughRadial` maks. 3×; transisi berat maks. 1× per jenis.
- Intensitas dari `beats.energy` saat impact: `≥ 0.7` → {1, 5, 9, 12}; `0.4–0.7` → {2, 4, 6, 8, 11}; `< 0.4` → {3, 7, 10}.
- Chorus pertama: transisi masuk wajib `intensity` tertinggi (`hitStopImpact` atau `zoomThroughRadial`) tepat di downbeat.

---

## BAGIAN E — LAPISAN AMBIEN
- `KickPulse`: `scale = 1 + 0.02 · bass` pada seluruh stage (hanya chorus/prechorus).
- `BeatVignette`: vignette opacity `0.25 → 0.4` mengikuti beat.
- `Dust`: 24 partikel debu halus.
- `GlowText`: `text-shadow` berlapis pada teks aksen (teal / kuning).
- `Grain` tetap.
