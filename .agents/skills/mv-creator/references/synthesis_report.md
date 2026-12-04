# Sintesis Lintas Video Referensi (Fase 4)

Sintesis ini merangkum analisis kuantitatif dan inspeksi visual frame-by-frame dari **9 video referensi** (`107` transisi diekstrak frame-per-frame) di `reverensi/`. Grafik distribusi tersedia di `analysis/synthesis/cross_video_charts.png` dan data mentah di `analysis/synthesis/synthesis_data.json`.

## 1. Ringkasan 9 Video Referensi
| Video | Rasio | BPM | Cuts | Median Shot | Cuts/dtk | Richness | Arketipe Visual Teridentifikasi |
|---|---|---|---|---|---|---|---|
| `Arijiq_video_no_watermark` | 9:16 | 136.0 | 10 | 3.6s | 0.233 | N/A | IDE / Live-Coding Kinetic Typography (3D-Tilted Editor) |
| `Dim_video_no_watermark` | 9:16 | 143.55 | 38 | 0.6s | 1.176 | N/A | High-Energy 3D Macro Code Lyrics + Mirror Floor Reflection |
| `Dqkoo_video_no_watermark` | 1:1 | 86.13 | 8 | 3.9s | 0.261 | N/A | 2D Animated Vector Storytelling + Integrated Hand-Lettered Display Type |
| `home_xansyntax_video_no_watermark` | 1:1 | 107.67 | 10 | 1.466s | 0.44 | N/A | Hybrid UI-Hop + Fisheye (`CC Lens`) Kinetic Typography |
| `jericho_video_no_watermark` | 1:1 | 107.67 | 18 | 0.459s | 1.478 | N/A | Hyper-Kinetic 3D Extruded Neon Typography + AMV Glitch/Morph |
| `M_E_A_R_S_video_watermark` | 9:16 | 143.55 | 9 | 1.333s | 0.334 | N/A | UI-Hop Phone Sequence + Diagonal Split-Color Editorial Poster |
| `raphihi_video_no_watermark` | 1:1 | 143.55 | 5 | 2.354s | 0.373 | N/A | Tactile Scrapbook / Paper-Cutout Collage & Hand-Drawn Sketchbook |
| `Rioo_video_no_watermark` | 768:576 (1.33) | 103.36 | 13 | 1.4s | 0.336 | N/A | PRIMARY VISUAL REFERENCE — Surreal 3D Polaroid Void / Ethereal White-Out / Volumetric Bloom |
| `tiktok_video_watermark` | 1:1 | 95.7 | 10 | 2.133s | 0.441 | N/A | Architectural 3D-Projected Graphic Novel / Mid-Century Editorial (*No One Noticed*) |

## 2. Taksonomi Transisi Lintas Video (Temuan Nyata + Bukti)

### Distribusi Kelas Otomatis (107 Transisi)
| Kelas | Jumlah | Proporsi | Resep Inti Implementasi |
|---|---|---|---|
| `blur/dissolve-wipe` | 32 | 29.9% | Apply 3-phase timing (anticipation 15% -> fast whip/blur ramp 45% -> elastic settle 40%): ramp directional/Gaussian blur (`0 -> 18px -> 0`) + mask/clip-path wipe (`polygon`/`inset`) driven by `cubic-bezier(0.85, 0, 0.15, 1)`. |
| `flash/white-out` | 25 | 23.4% | Ramp brightness/exposure (`1.0 -> 3.2`) + white additive overlay (`opacity 0 -> 0.95` in 2-4 frames), swap scene at peak luminance, then decay exposure + radial bloom + subtle RGB chroma split (`±6px`) over 6-12 frames with `easeOutExpo`. |
| `motion-cut/composite` | 24 | 22.4% | Lead cut with 3-5 frames of anticipation velocity (`translate`/`scale` acceleration + directional motion blur), hard-swap or portal-mask on beat (or `-30ms` pre-beat), land with spring overshoot (`scale 1.06 -> 1.0`) + 1-2px micro-shake. |
| `dip-to-black/strobe` | 13 | 12.1% | Drop scene luminance/opacity to `#000` over 2-4 frames (or 1-frame rhythmic strobe toggle on 1/8th beat), cut content at zero-luma frame, snap incoming scene with high-contrast scale-in (`0.94 -> 1.0`). |
| `zoom-out/pull` | 6 | 5.6% | Rapid Z-axis dolly/scale pull (`1.65 -> 1.0` with `easeOutExpo`), paired with radial zoom blur (`12px -> 0`) and subtle camera banking (`rotateZ -2.5deg -> 0`) for elastic landing. |
| `zoom-in/punch` | 4 | 3.7% | Pre-beat anticipation pullback (`1.0 -> 0.95` over 3f), explosive `expoIn` zoom punch (`0.95 -> 2.4` + radial blur), swap scene at peak velocity, land incoming scene from `0.78 -> 1.0` with `backOut` overshoot. |
| `spin/rotate` | 3 | 2.8% | Accelerate Z-rotation (`0 -> ±90deg` or `180deg`) + subtle scale dip (`1.0 -> 0.88`) with rotational motion blur; swap at peak angular speed and decelerate incoming scene (`∓45deg -> 0`) with spring damping. |

### 12 Pola Transisi Signature Hasil Inspeksi Frame-by-Frame
1. **3D Camera Whip-Snap + Elastic Settle** — Bukti: `Dim_video_no_watermark` (`tr_04_sheet.png` f146..158, 333ms, blur drop 0.966). Cocok untuk BPM tinggi (>130) & chorus hype.
2. **Sustained White-Out -> Exposure-Decay + Radial Bloom + RGB Chromatic Halation** — Bukti: `Rioo_video_no_watermark` (`tr_11_sheet.png` f727..754, 400ms decay). Cocok untuk klimaks emosional, ethereal drop, transisi pre-chorus ke chorus.
3. **Exposure-Ramp Dim-Down -> Vertical Volumetric Light-Streak Dive** — Bukti: `Rioo_video_no_watermark` (`tr_08_sheet.png` f494..521). Cocok untuk transisi besar antar bagian lagu (verse -> bridge/drop).
4. **Circular Iris Portal Wipe** — Bukti: `Rioo_video_no_watermark` (`typo_sheet.png` T15..17, 12.0s-13.5s). Cocok untuk perubahan dunia/palet gelap <-> terang.
5. **Diagonal Rotating Split-Poster Wipe (dengan Beat Gap Putih)** — Bukti: `M_E_A_R_S_video_watermark` (`tr_05_sheet.png` f392..408, 200ms white gap + 267ms diagonal sweep). Cocok untuk pop/upbeat chorus.
6. **Physical 3D Notebook Page-Turn Peel** — Bukti: `raphihi_video_no_watermark` (`tr_02_sheet.png` f76..95, ~500ms @ 24fps). Cocok untuk indie, acoustic, nostalgia, scrapbook storytelling.
7. **Vertical Edge-Stretch Warp (`scaleY` Smear + RGB Fringe)** — Bukti: `home_xansyntax_video_no_watermark` (`tr_03_sheet.png` f191..197). Cocok untuk indie-pop, moody modern, beat accent cepat.
8. **High-Contrast Polarity Flash Flip (Hitam <-> Putih)** — Bukti: `home_xansyntax_video_no_watermark` (`tr_01`, `tr_02`, luma spike +139/+237) & `Rioo` (`S05->S06`). Sangat efektif saat jatuh tepat di snare/kick.
9. **AMV Compound: Wave Displace -> Pixel Mosaic Morph -> Neon Frame Portal** — Bukti: `jericho_video_no_watermark` (`tr_06_sheet.png` f84..105, +10ms ke beat). Cocok untuk hyper-pop, hip-hop, EDM drop.
10. **3D Y-Spin -> Split-Mirror Tear -> Neon Speed-Bar Burst** — Bukti: `jericho_video_no_watermark` (`tr_12_sheet.png` f135..156). Cocok untuk puncak drop agresif.
11. **Architectural Match-Cut Camera Pull-Out (Interior -> Exterior Facade)** — Bukti: `tiktok_video_watermark` (`tr_03_sheet.png` f91..118, 100ms blur pull). Cocok untuk cinematic storytelling & mid-tempo pop.
12. **Macro Scale-Punch + Object-Led Vertical Dive** — Bukti: `Dqkoo_video_no_watermark` (`tr_04_sheet.png` f312..323, 300ms overshoot) & `Arijiq` (`S10->S11` macro dolly zoom-out). Cocok untuk transisi naratif halus.

## 3. Aturan Sinkronisasi Audio-Visual (Berbasis Data)
- **Ketepatan Beat**: `34.6%` dari 107 transisi mendarat dalam ±80 ms dari beat terdekat (`median |offset| = 117.0 ms`). Video dengan ritme UI/pop paling ketat (`M_E_A_R_S`) mencapai **66.7% (6/9)** tepat di beat, sedangkan video naratif/puitis (`Dqkoo`, `tiktok`) lebih sering mengikuti **onset vokal/frase lirik** daripada ketukan drum murni.
- **Pre-Beat Anticipation**: `19.6%` transisi mulai bergerak **sebelum beat** (`-15ms` s/d `-160ms`) agar puncak perubahan visual (impact/settle) mendarat persis di beat.
- **Korelasi Energi vs Kepadatan Cut**: Pearson `r = 0.148` — *temuan penting!* Kepadatan cut TIDAK hanya ditentukan oleh volume/energi audio, melainkan oleh **gaya visual & genre**:
  - Gaya **Hyper-Kinetic / Macro Code** (`jericho` 1.48 cuts/s, `Dim` 1.18 cuts/s) memakai ritme cut sangat cepat.
  - Gaya **Continuous Camera / Storytelling** (`Arijiq` 0.23 cuts/s, `Dqkoo` 0.26 cuts/s) memakai shot lebih panjang (`3.6-3.9s`) tetapi menjaga keterlibatan visual lewat **animasi internal konstan** (mengetik + kamera tracking, hujan + riak air, objek bergerak).
  - **Pelajaran Anti-Template**: Jangan paksakan cut setiap 0.5s di lagu pelan, dan jangan biarkan frame diam >2.5s di lagu mana pun.

## 4. Katalog Pola Tipografi Viral (Diekstrak dari 9 Video -> 16 Arketipe Siap Produksi)
1. **IDE Live-Code Caret** (`Arijiq` S01-S11): monospace + syntax highlight + kursor bercahaya + 3D tilt.
2. **3D Macro Neon Code + Floor Reflection** (`Dim` S02-S17): kode bercahaya + refleksi cermin lantai.
3. **Rounded Hand-Lettered + Puddle Ripple 3D** (`Dqkoo` S02, S05): teks organik menyatu elemen air/objek.
4. **Fisheye Curved Arc (`CC Lens`)** (`home_xansyntax` S03-S04): teks melengkung cembung ala lensa wide.
5. **Blurred Depth-Echo Stack** (`home_xansyntax` S09-S10 & `Rioo` T07-T14): teks utama tajam di atas gema teks blur/transparan berlapis.
6. **Clustered Micro-vs-Macro 3D Extrude Neon** (`jericho` S01-S18): kata kecil kontras ekstrem dengan kata kunci 3D raksasa.
7. **Orbital / Square-Path Perimeter Type** (`jericho` S07-S08): teks berjalan mengelilingi bingkai geometris bercahaya.
8. **Diagonal Split-Color Editorial Poster** (`M_E_A_R_S` S06): setengah solid, setengah hollow outline sepanjang garis diagonal.
9. **Mixed-Weight Dual-Color + Ultra-Wide Subline** (`M_E_A_R_S` S07): kontras bold condensed vs thin aksen + tracking lebar.
10. **Scrapbook Sticker-Pill Stack + Starburst** (`raphihi` S01-S04): pil warna miring berstiker di atas latar langit/kertas.
11. **Chalk/Handwritten Silhouette Sky** (`raphihi` S05): tulisan tangan kapur putih di atas langit malam & siluet.
12. **Framed Box + Corner Scatter Echo** (`Rioo` S07-S08): kalimat dalam bingkai tipis + gema kata kecil di sudut kanvas.
13. **Editorial Serif + Crimson Italic Title Card** (`tiktok` S01-S02): serif elegan putih + kata kunci miring merah di latar hitam pekat.
14. **3D Architectural Wall-Projected Condensed** (`tiktok` S03-S04): huruf raksasa menempel di bidang perspektif 3D.
15. **Depth-Occluded Hollow Outline (Behind Foreground Bars)** (`tiktok` S07, T14-T18): teks hollow berada di belakang kisi/siluet depan.
16. **Clean Minimal Synced Music-Card Stack** (`M_E_A_R_S` S10 & `home_xansyntax` S05-S08): daftar lirik bergulir dengan baris aktif terang (tanpa logo merek pihak ketiga).

## 5. Model Pemetaan Mood / Energi / BPM -> Gaya Visual (Otak Decision Engine)
| Profil Lagu (Mood + BPM + Energi) | Arketipe Visual & Referensi Utama | Palet Warna | Tipografi Utama | Keluarga Transisi | Pacing Target |
|---|---|---|---|---|---|
| **Emotional / Melancholic / Dreamy** (70-108 BPM, Energi Rendah-Sedang) | Surreal Ethereal (`Rioo`) + Rain Storytelling (`Dqkoo`) | Monokrom kertas/void (`#fdfdfe`/`#04040b`) atau Rain Sky (`#84cfe9`/`#25738e`) atau Midnight Teal | Depth-Echo Stack, Framed Box Scatter, Editorial Serif + Italic, Chalk Sky | White-Out Bloom Decay, Iris Portal, Exposure Dive, Smooth Zoom Pull, Luma Dissolve | 2.2-3.8s/shot + gerak internal lembut (drift, partikel, riak) |
| **Sad-Tech / Late-Night Coding / Lo-Fi** (85-138 BPM, Energi Sedang) | IDE Live-Coding (`Arijiq`) + Minimal UI-Hop (`home_xansyntax`) | Deep Slate IDE (`#08131c` + cyan/peach) atau Mono Black/White | IDE Caret Type, Fisheye Arc, Clean Synced Card Stack | 3D Camera Pan, Polarity Flash, Vertical Edge-Stretch, Soft Slide Push | 1.6-3.2s/shot + typing caret & beat pulse |
| **Upbeat Pop / Romantic / Playful** (105-145 BPM, Energi Sedang-Tinggi) | Editorial Poster (`M_E_A_R_S`) + Indie Scrapbook (`raphihi`) | Warm Amber/White (`#f3b147`/`#fafbf7`/`#010009`) atau Sky Pastel + Coral | Diagonal Split Poster, Mixed-Weight Dual-Color, Sticker-Pill Stack | Diagonal Split Wipe, Paper Page-Turn, Whip Pan, Crisp Beat White-Gap | 1.1-2.2s/shot, >60% on-beat snap |
| **High-Energy / Hype / Dark Electronic / Rap** (110-160 BPM, Energi Tinggi) | Hyper-Kinetic Neon 3D (`jericho`) + Macro Neon Code (`Dim`) | Obsidian `#0d0a0e` + Neon Violet `#a443f7`/`#ddbef9` atau Pitch Black + Cyber Cyan | Clustered 3D Extrude Neon, 3D Neon Code Reflection, Orbital Path Type | 3D Whip-Snap, Wave-Displace->Pixelize Morph, Split-Mirror Tear, Spin/Zoom Punch, Strobe Dip | 0.5-1.3s/shot, pre-beat anticipation (`-40..-100ms`) + hit-stop |
| **Cinematic / Narrative Indie / Alternative** (85-115 BPM, Dinamika Kontras) | Graphic Novel Architectural (`tiktok`) + Ethereal Contrast (`Rioo`) | Mid-Century Slate/Cream/Ochre + Climax Crimson `#d92525` | 3D Wall-Projected Condensed, Depth-Occluded Hollow, Saul-Bass Poster | Match-Cut Zoom Pull, Color-Block Cut, Directional Blur Whip, Volumetric Light Dive | 1.8-3.0s verse, 1.0-1.6s chorus climax |

## 6. Prinsip Emas Desain yang Terbukti di Semua Video Viral
- **Palet Ketat (2-3 Warna Inti)**: Video terkuat (`Rioo`, `Dqkoo`, `M_E_A_R_S`, `Dim`) sangat disiplin membatasi palet, lalu menggunakan *satu* kejutan warna (misal crimson di `tiktok` S10) hanya pada klimaks.
- **Kurva Gerak 3-Fase Non-Linear**: Hampir tidak ada transisi linear polos. Selalu ada antisipasi -> puncak kecepatan + motion blur/bloom -> pendaratan elastis/overshoot.
- **Kontras Hierarki & Ruang Negatif**: Lirik utama selalu dominan, kontras tinggi terhadap latar, dengan 20% detail mikro (grain, bloom, refleksi, partikel, echo kata kecil) yang memberi kesan mahal tanpa mengganggu keterbacaan.
