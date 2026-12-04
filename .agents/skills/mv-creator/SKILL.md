---
name: mv-creator
description: >
  End-to-end automated Music Video (MV) and viral kinetic lyric video production system built from
  frame-by-frame analysis of viral MVs + Remotion. Use EVERY time the user wants to generate a music
  video, lyric video, Reels/TikTok MV, beat-synced typography animation, or passes an audio track
  (`lagu.mp3`) with lyrics (`lirik.txt`) and timing (`timestamp.json`, Whisper JSON, LRC, or SRT).
  Handles audio/BPM/beat/mood analysis, anti-template creative planning (44 transitions, 16 typography
  presets, 18 visual FX, 10 color palettes), deterministic Remotion MP4 rendering, and visual self-review.
---

# MV Creator — Automated Viral Music Video Production Skill

Skill ini mengubah 3 file input sederhana (`lagu.mp3`, `lirik.txt`, `timestamp.json`) menjadi video MV yang kaya secara visual, sinkron dengan beat, adaptif terhadap mood lagu, dan **anti-template**.

> **Prinsip Inti**: Jangan pernah memaksakan satu gaya visual untuk semua lagu. Selalu analisis audio + sentimen lirik terlebih dahulu (`song_profile.json`), susun rencana kreatif adaptif (`creative_plan.json`), render deterministik via Remotion, lalu **inspeksi visual** hasil render sebelum diserahkan.

## Input Minimal dari Pengguna
1. `lagu.mp3` (atau `.wav`/`.m4a`)
2. `lirik.txt` (opsional jika teks di file timestamp sudah rapi; mendukung ID, EN, dan campuran)
3. `timestamp.json` (toleran: mendukung Whisper JSON dengan `segments[].words`, array baris JSON, `.lrc`, atau `.srt`)

Detail schema, aturan line-wrapping, dan fallback error ada di `references/input-contract.md`.

---

## Alur Kerja Otonom (5 Langkah Wajib)

### Langkah 1 — Jalankan Pipeline Analisis + Perencanaan + Render + Self-Review
Jalankan satu perintah orkestrasi dari root proyek Remotion:

```powershell
python -u .agents/skills/mv-creator/scripts/run_mv_pipeline.py `
  --audio "<path/lagu.mp3>" `
  --lirik "<path/lirik.txt>" `
  --timestamp "<path/timestamp.json>" `
  --title "<Judul Lagu>" `
  --artist "<Nama Artis>" `
  --aspect 9:16 `
  --scale 1.0 `
  --out-dir "<folder_output>"
```

*Tips kecepatan*: gunakan `--scale 0.5` (`540x960`) untuk pratinjau cepat / validasi kreatif, lalu `--scale 1.0` (`1080x1920`) untuk render final HD. Gunakan `--start <dtk> --duration <dtk>` untuk memotong klip pendek 30–60 detik (Reels/TikTok).

Atau jalankan tahap demi tahap bila ingin meninjau/mengubah rencana di tengah jalan:
1. **Parse & Wrap Lirik**: `python -u .agents/skills/mv-creator/scripts/parse_lyrics_input.py --timestamp ... --lirik ... --aspect 9:16 --out parsed_lyrics.json`
2. **Analisis Lagu (`song_profile.json`)**: `python -u .agents/skills/mv-creator/scripts/analyze_song.py --audio ... --lyrics-json parsed_lyrics.json --out song_profile.json`
3. **Rencana Kreatif Anti-Template (`creative_plan.json`)**: `python -u .agents/skills/mv-creator/scripts/plan_mv.py --profile song_profile.json --lyrics parsed_lyrics.json --catalog catalog --out creative_plan.json`
4. **Render MP4**: `npx remotion render src/mv/index.ts UniversalMV out/final_mv.mp4 --props=render_props.json --codec=h264 --crf=19 --overwrite`
5. **Self-Review Otomatis**: `python -u .agents/skills/mv-creator/scripts/self_review.py --video out/final_mv.mp4 --plan creative_plan.json --out-dir out/`

### Langkah 2 — Verifikasi `song_profile.json` & `creative_plan.json`
Pastikan keputusan kreatif benar-benar cocok dengan karakter lagu (baca `references/anti-template-rules.md`):
- Apakah `archetype` dan `primary_palette_id` sesuai mood & BPM lagu? (Gunakan `--archetype <nama>` jika pengguna meminta gaya spesifik seperti `hyper_kinetic_neon`, `velvet_ethereal_cinema`, `editorial_poster_pop`, `surreal_polaroid_editorial`, `scrapbook_editorial`, `sad_tech_rain`, atau `polarity_fisheye_modern`.)
- Cek `anti_template_audit`:
  - `consecutive_duplicate_transitions == 0`
  - `unique_transitions >= 5` (untuk klip ≥30 detik)
  - `unique_typography_presets >= 3`
  - Tidak ada lirik prematur saat intro instrumental (`has_intro_hook_no_premature_lyrics`).

### Langkah 3 — Inspeksi Visual Wajib (Jangan Pernah Dilewati!)
Buka dan lihat langsung `review_contact_sheet.png` hasil `self_review.py` menggunakan alat pembaca gambar (`read_file`):
- Periksa keterbacaan lirik (kontras teks vs latar, tidak terpotong tepi layar, tidak menumpuk huruf).
- Periksa variasi visual antar scene (apakah benar-benar berubah mood/komposisi antara verse tenang dan chorus/klimaks).
- Cek `self_review_report.json`: pastikan `passed == true`, `static_segments == []`, dan `near_blank_samples` minimal.

### Langkah 4 — Perbaiki Bila Ada Temuan
Jika ditemukan kekurangan (misal teks terlalu padat, mood kurang tepat, atau transisi terlalu ramai di bagian pelan):
- Edit `creative_plan.json` atau sesuaikan parameter (`--archetype`, pembagian baris, palet) -> render ulang -> inspeksi ulang `review_contact_sheet.png`.

### Langkah 5 — Checklist Kualitas Akhir Sebelum Diserahkan
- [ ] Audio tersinkron rapi (tidak ada lirik muncul sebelum vokal dimulai).
- [ ] Setiap transisi non-linear, bebas pengulangan berurutan, dan memiliki hierarki transisi besar di batas bagian lagu.
- [ ] Lapisan visual 5-layer aktif (background mesh/world, depth motif, kinetic typography, grade/bloom, dynamic vignette + film grain).
- [ ] Tidak ada logo/watermark merek pihak ketiga dan tidak ada konten salinan dari video referensi.
- [ ] `review_contact_sheet.png` sudah dilihat langsung dan lolos standar kualitas.

---

## Struktur File Pendukung (Progressive Disclosure)
- `references/input-contract.md` — Spesifikasi format input (`timestamp.json`, Whisper, LRC, SRT) & aturan line-wrapping ID/EN.
- `references/catalog-guide.md` — Indeks lengkap 44 transisi, 16 preset tipografi, 18 efek visual, 10 palet, dan 8 camera rig.
- `references/anti-template-rules.md` — Matriks keputusan mood/BPM/energi -> arketipe visual & 7 aturan keras anti-template.
- `scripts/parse_lyrics_input.py` — Parser multi-format toleran + alignment `lirik.txt`.
- `scripts/analyze_song.py` — Analisis `librosa` + sentimen lirik -> `song_profile.json`.
- `scripts/plan_mv.py` — Engine keputusan anti-template -> `creative_plan.json`.
- `scripts/run_mv_pipeline.py` — Orkestrator 1-perintah dari 3 file input -> MP4 + review.
- `scripts/self_review.py` — Pemeriksa segmen statis, kontras, dan pembuat `review_contact_sheet.png`.
- `templates/mv-project/` — Salinan komponen universal Remotion (`UniversalMV.tsx`, `Root.tsx`, `index.ts`).
- `examples/` — Contoh lengkap `song_profile.json` dan `creative_plan.json` dari 2 lagu beda mood.
