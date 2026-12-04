# Katalog Aset Teruji (`catalog/`)

Seluruh aset di bawah ini telah diimplementasikan secara deterministik di Remotion (`catalog/`) dan lulus uji render visual (`catalog/showcase/out/transitions_44_grid.png`, `typography_16_grid.png`, `catalog_sample.mp4`).

## 1. Katalog Transisi — 44 Transisi Unik (`catalog/transitions/`)
| Keluarga | Jumlah | ID Tersedia | Konteks & Skala Terbaik |
|---|---|---|---|
| `kinetic_camera` | 8 | `whip_pan_left`, `whip_pan_right`, `whip_pan_up`, `whip_pan_down`, `camera_3d_whip_snap`, `match_cut_zoom_pull`, `macro_scale_punch`, `dolly_zoom_out` | Transisi berbasis energi & gerakan kamera (`Dim`, `Arijiq`, `Dqkoo`, `tiktok`). `pre_beat` anticipation `-50ms`. |
| `luminance_flash` | 6 | `whiteout_bloom_decay`, `polarity_flash_invert`, `dip_to_black_snap`, `strobe_micro_flash`, `volumetric_light_dive`, `light_leak_amber_sweep` | Klimaks emosional (`Rioo`), polarity beat hit (`home_xansyntax`), warm bridge. |
| `optical_warp` | 6 | `vertical_edge_stretch`, `fisheye_barrel_pop`, `turbulent_wave_displace`, `pixelize_mosaic_morph`, `chromatic_rgb_tear`, `radial_shockwave_ripple` | Modern indie-pop, hype cyber/AMV (`jericho`, `home_xansyntax`). |
| `geometric_3d` | 6 | `cube_flip_horizontal`, `cube_flip_vertical`, `card_3d_spin_y`, `page_turn_notebook_peel`, `doorway_3d_split`, `tilt_swing_drop` | Scrapbook indie (`raphihi`), pop editorial, 3D hype spin. |
| `mask_portal` | 8 | `diagonal_split_poster`, `circular_iris_portal`, `diamond_iris_expand`, `expanding_neon_frame`, `split_mirror_tear`, `curtain_split_horizontal`, `curtain_split_vertical`, `venetian_blinds_sweep` | Perubahan dunia visual/bagian besar (`M_E_A_R_S`, `Rioo`, `jericho`). |
| `glitch_rhythm` | 5 | `glitch_scanline_bands`, `digital_slice_shift`, `hit_stop_impact_cut`, `vhs_tracking_jump`, `speed_bar_burst` | Drop elektronik, rap, transisi dampak agresif. |
| `film_organic` | 5 | `luma_cloud_dissolve`, `ink_bleed_reveal`, `burn_exposure_film`, `soft_blur_crossfade`, `spotlight_vignette_reveal` | Intro, verse tenang, ballad, emotional R&B, outro. |

## 2. Katalog Tipografi — 16 Preset Teruji (`catalog/typography/`)
1. `ide_code_caret` — Editor kode 3D + kursor bercahaya (`Arijiq`)
2. `neon_code_reflection` — Kode neon makro + refleksi cermin lantai (`Dim`)
3. `puddle_ripple_hand` — Huruf bulat + pantulan riak air 3D (`Dqkoo`)
4. `fisheye_arc_glow` — Teks melengkung lensa cembung `CC Lens` (`home_xansyntax`)
5. `depth_echo_stack` — Teks utama tajam di atas 4 lapis gema blur 3D (`Rioo`)
6. `clustered_3d_extrude_neon` — Kontras kata mikro vs kata kunci raksasa 3D neon (`jericho`)
7. `orbital_frame_path` — Bingkai neon mengembang + aksen geometris (`jericho`)
8. `diagonal_split_poster_type` — Poster diagonal 2 warna: outline vs solid (`M_E_A_R_S`)
9. `mixed_weight_dual_color` — Condensed tebal + thin warna aksen + subbaris wide tracking (`M_E_A_R_S`)
10. `scrapbook_sticker_pills` — Stiker pil miring di atas pop-art starburst (`raphihi`)
11. `chalk_silhouette_sky` — Tulisan tangan kapur + bulan purnama (`raphihi`)
12. `framed_box_corner_scatter` — Kotak bingkai tipis + gema kata kecil di 4 sudut (`Rioo`)
13. `editorial_serif_italic` — Serif sinematik + kata kunci miring warna aksen (`tiktok`)
14. `wall_projected_3d_condensed` — Teks condensed raksasa menempel di bidang dinding 3D (`tiktok`)
15. `depth_occluded_hollow` — Teks outline hollow di belakang kisi jendela foreground (`tiktok`)
16. `minimal_synced_lyric_card` — Kartu lirik bergulir (baris sebelum/aktif/sesudah, tanpa logo merek)

## 3. Katalog Efek Visual (18 Layer) & Palet Warna (10 Palet)
- **Stack 5-Layer Wajib**: (1) `bg_mesh_gradient` / `starfield_void` -> (2) `volumetric_rays` / `polaroid_floating_bg` / `rain_streaks` / `audio_pulse_ring` / `halftone_dots` -> (3) `KineticTypography` + `floating_particles` -> (4) `color_grade_lut` / `highlight_bloom` / `light_leak_overlay` / `crt_scanlines` -> (5) `dynamic_vignette` / `torn_paper_border` / `fisheye_lens_vignette` + `film_grain`.
- **10 Palet Terkurasi (`catalog/color/palettes.json`)**: `ethereal_polaroid`, `obsidian_neon_violet`, `midnight_ide_slate`, `pitch_black_cyber_code`, `rain_sky_monochrome`, `mono_polarity_flash`, `warm_amber_poster`, `indie_scrapbook_sky`, `architectural_editorial`, `velvet_crimson_noir`.
- **8 Camera Rigs (`catalog/motion/easings.ts`)**: `static_breathe`, `slow_dolly_in`, `orbit_drift`, `handheld_organic`, `beat_punch_zoom`, `ide_3d_tilt_pan`, `whip_bank_hype`, `drop_impact_shake`.
