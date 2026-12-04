# Aturan Anti-Template & Logika Keputusan Kreatif

Aturan ini dieksekusi secara deterministik oleh `scripts/plan_mv.py` berdasarkan sintesis 9 video referensi viral (`analysis/synthesis/synthesis_report.md`).

## 1. Pemetaan Otomatis Lagu -> Arketipe Visual
| Kondisi `song_profile.json` | Arketipe Terpilih | Palet Utama / Alt | Tipografi Inti | Kamera Verse -> Klimaks |
|---|---|---|---|---|
| BPM `< 118` + tema `melancholic_rnb` | `velvet_ethereal_cinema` | `velvet_crimson_noir` / `ethereal_polaroid` | `editorial_serif_italic`, `depth_echo_stack`, `framed_box_corner_scatter` | `slow_dolly_in` -> `orbit_drift` -> `beat_punch_zoom` |
| BPM `>= 126` & energi tinggi (`>= 0.56`) atau `hype_dark` | `hyper_kinetic_neon` | `obsidian_neon_violet` / `pitch_black_cyber_code` | `clustered_3d_extrude_neon`, `orbital_frame_path`, `neon_code_reflection` | `beat_punch_zoom` -> `whip_bank_hype` -> `drop_impact_shake` |
| BPM `>= 126` + `romantic_pop` + bright centroid | `editorial_poster_pop` | `warm_amber_poster` / `architectural_editorial` | `diagonal_split_poster_type`, `mixed_weight_dual_color`, `wall_projected_3d_condensed` | `handheld_organic` -> `beat_punch_zoom` -> `whip_bank_hype` |
| BPM `< 118` + `ethereal_indie` | `surreal_polaroid_editorial` | `ethereal_polaroid` / `architectural_editorial` | `depth_echo_stack`, `depth_occluded_hollow`, `wall_projected_3d_condensed` | `orbit_drift` -> `slow_dolly_in` -> `beat_punch_zoom` |
| `romantic_pop` mid/slow | `scrapbook_editorial` | `indie_scrapbook_sky` / `warm_amber_poster` | `scrapbook_sticker_pills`, `chalk_silhouette_sky`, `puddle_ripple_hand` | `handheld_organic` -> `beat_punch_zoom` |
| Energi rendah `< 0.42` | `sad_tech_rain` | `midnight_ide_slate` / `rain_sky_monochrome` | `ide_code_caret`, `puddle_ripple_hand`, `neon_code_reflection` | `ide_3d_tilt_pan` -> `orbit_drift` |
| Lainnya (modern alt) | `polarity_fisheye_modern` | `mono_polarity_flash` / `obsidian_neon_violet` | `fisheye_arc_glow`, `minimal_synced_lyric_card`, `clustered_3d_extrude_neon` | `orbit_drift` -> `beat_punch_zoom` -> `whip_bank_hype` |

## 2. 7 Aturan Keras Anti-Template
1. **Dilarang Transisi Berulang Berurutan**: `consecutive_duplicate_transitions == 0`, ditambah penalti kuat untuk pengulangan ID dalam 4 cut terakhir dan pengulangan keluarga transisi yang sama berturut-turut.
2. **Hierarki Transisi Besar vs Kecil**:
   - Perpindahan antar bagian lagu (`intro -> verse`, `pre_chorus -> chorus/drop`, `bridge -> chorus`) wajib memprioritaskan transisi `scale == "big"` (`whiteout_bloom_decay`, `volumetric_light_dive`, `camera_3d_whip_snap`, `diagonal_split_poster`, `page_turn_notebook_peel`, `circular_iris_portal`, `expanding_neon_frame`, `hit_stop_impact_cut`).
   - Perpindahan antar baris dalam bagian yang sama memakai transisi `small`/`medium` yang mengalir cepat tanpa melelahkan mata.
3. **Hook 1–3 Detik Pertama**: Jika ada intro instrumental (`>= 1.2s`), buat scene *Intro Hook* sinematik (tanpa lirik prematur!) dengan potongan ritmis tiap `~3.4s`. Jika vokal langsung masuk, terapkan *kinetic spring entrance* instan pada frame 0.
4. **Kejutan Visual di Klimaks / Drop**: Pada scene energi tertinggi, picu *visual contrast twist* (pergantian ke palet alternatif atau *polarity flip* gelap <-> terang + peningkatan volumetric bloom & camera rig).
5. **Kontras Tenang vs Ramai**: Verse & bridge diberi ruang bernapas (FX lebih ringan, kamera halus, negatif space luas); chorus & drop menaikkan intensitas partikel, bloom, dan beat punch.
6. **Sinkronisasi Beat + Anticipation**: Transisi disnap ke beat terdekat dalam toleransi `±80ms`; transisi tipe `pre_beat` dimulai `50ms` sebelum beat agar puncaknya mendarat tepat di ketukan.
7. **Nol Layar Mati**: Celah instrumental `> 3.2s` di tengah lagu otomatis diisi *atmospheric interlude* yang terus bergerak; setiap elemen idle bernapas dengan gerak sinus halus.
