---
name: kinetic-motion-pack
description: Katalog efek transisi, pergerakan kamera, animasi teks, dan gaya tipografi yang dipilih otomatis berdasarkan tipe lagu (genre, mood, BPM, energi, struktur bagian). Gunakan skill ini SETIAP KALI membuat atau merevisi video lirik, MV, kinetic typography, atau lyric video dari sebuah lagu, walaupun user tidak menyebut efek apa pun. Juga gunakan saat user bilang videonya kurang sinematik, terlalu statis, transisinya kurang, atau typografinya datar. Sebelum menentukan efek visual, analisis lagu lalu pilih dari katalog skill ini, jangan mengarang efek sendiri.
---

# Kinetic Motion Pack

Skill ini adalah **katalog efek yang bertag**. Tugasmu saat membuat video baru: **kenali tipe lagunya, lalu pilih
efek dari katalog yang cocok dengan tipe itu**. Efek baru bisa ditambahkan kapan saja ke katalog (lihat
`references/adding-effects.md`) tanpa mengubah alur ini.

## Isi paket
- `catalog/catalog.json` — sumber kebenaran: 15 gerakan kamera, 14 transisi, 12 animasi teks, 9 gaya tipografi,
  masing-masing bertag genre, mood, rentang energi (1–5), bagian lagu yang cocok, dan tingkat intensitas.
- `scripts/pick_effects.mjs` — pemilih otomatis: profil lagu → rencana efek per bagian lagu.
- `assets/motion.js` — library implementasi (`window.KMP`), deterministik terhadap waktu `t`.
- `assets/demo.html` — contoh pemakaian. `references/` — penjelasan tiap efek dan jebakannya.

## Alur wajib

### 1. Kenali tipe lagu
Kumpulkan lima hal. Ambil dari analisis audio dan lirik proyek bila ada; kalau tidak ada, simpulkan dari judul, lirik,
dan percakapan, lalu **tulis asumsimu dalam satu baris**.

| Atribut | Nilai | Sumber |
|---|---|---|
| genre | pop, kpop, hiphop, rnb, edm, synthwave, rock, metal, indie, acoustic, ballad, jazz, lofi, classical, dangdut | judul/artis/user/pendengaran |
| mood | sad, romantic, happy, energetic, dark, dreamy, nostalgic, angry, calm, playful, epic, tense | lirik + tempo |
| bpm (+ offset beat) | angka | `extract_audio_beats` / analisis audio proyek |
| energi | 1–5 (1 sangat tenang, 5 agresif) | amplitudo, kepadatan beat, BPM |
| struktur | intro, verse, prechorus, chorus, drop, bridge, outro + waktu mulai tiap bagian | transkripsi/lirik/penanda user |

Jika genre atau mood campuran, pilih yang dominan dan sebut yang kedua sebagai aksen (mis. "pop dengan mood sad").
Jika ragu antara dua genre, tanyakan ke user satu kali; jangan menebak untuk lagu yang sangat khas (dangdut, metal, klasik).

### 2. Pilih efek dari katalog
Jalankan pemilih (lokasi relatif terhadap folder skill):

```
node scripts/pick_effects.mjs --genre <genre> --mood <mood> --bpm <bpm> --energy <1-5> --sections intro,verse,prechorus,chorus,... --text
```

Tanpa `--text` hasilnya JSON yang berisi: gaya tipografi (font, huruf besar/kecil, layout, palet), dan per bagian lagu
kamera dasar + aksen, transisi masuk, animasi teks masuk, serta kode pemakaian (`cameraUse`, `transitionUse`, `typeRevealUse`).
Alias Indonesia dikenali (galau, santai, semangat, koplo, dll).

Jika `node` tidak tersedia, lakukan sendiri dengan aturan yang sama: filter `catalog.json` berdasarkan `genres`, `moods`,
`energy` (rentang), dan `roles` (bagian lagu), urutkan dengan memprioritaskan kecocokan genre dan bagian lagu, lalu ambil yang teratas.

Hasil pemilih adalah **usulan awal**. Tinjau dengan penilaian sendiri dan ubah bila ada alasan kuat (mis. lirik sangat gelap
di lagu bertempo ceria). Catat setiap perubahan beserta alasannya.

### 3. Terapkan
1. Salin `assets/motion.js` ke proyek video dan muat sebelum skrip render.
2. Buat `const B = KMP.beats(bpm, offset)`; mulai/akhiri shot dan transisi di `B.at(n)` agar jatuh di beat.
3. Di fungsi `render(t)`: hitung kamera (`KMP.rig`) → `applyCamera` → `applyTransition` → animasi teks. Contoh lengkap: `assets/demo.html`.
4. Muat font gaya tipografi terpilih secara lokal (jangan bergantung pada font sistem renderer). Bila font tidak tersedia,
   pakai pengganti terdekat dari `references/typography.md` dan sebutkan penggantinya.

### 4. QA sebelum render penuh
Render contact sheet 5–10 frame di sekitar tiap transisi (t−0.1 s sampai t+0.4 s) dan lihat hasilnya. Periksa: tidak ada frame
kosong >0.15 s, teks tidak terpotong tak sengaja, blur kembali 0 setelah transisi, teks pendukung terbaca di HP (≥36px pada 1080 lebar).

## Aturan
1. **Deterministik.** Animasi hanya fungsi dari `t`. Jangan pakai `Date.now()`, `Math.random()`, `setTimeout`, atau CSS animation/transition.
2. **Sinkron beat.** Hantaman teks, snap kamera, dan potongan jatuh di beat atau kick, bukan di batas kalimat.
3. **Kamera selalu hidup tapi hemat.** Tiap adegan punya satu gerakan dasar yang lambat; aksen agresif hanya di chorus/drop/kata kunci.
4. **Tanpa pengulangan beruntun.** Jangan memakai transisi yang sama dua kali berturut-turut (pemilih sudah menghindarinya).
   `dollyZoom` maksimal sekali per video.
5. **Satu gaya tipografi per lagu.** Variasi datang dari animasi per bagian, bukan dari mengganti font tiap adegan.
6. **Maksimal dua efek agresif per frame.** Whip + glitch + shake sekaligus membuat video "jedag-jedug".
7. **Jangan mengarang efek yang tidak ada di katalog** tanpa menambahkannya ke katalog (lihat `references/adding-effects.md`).

## Jebakan umum
- `clip-path` bersama `filter: blur()` pada layer yang sama bisa memotong blur di tepi; terapkan blur di wrapper terpisah.
- `perspective()` hanya memengaruhi anak elemen bila `transform-style: preserve-3d` aktif (sudah diatur oleh `applyCamera`).
- Setelah transisi selesai library mereset style layer lama; jangan menimpa dengan style manual.
- Animasi `weight` hanya halus pada font variabel.
- Renderer headless sering tidak punya font yang sama dengan komputer user; sematkan font di proyek.
