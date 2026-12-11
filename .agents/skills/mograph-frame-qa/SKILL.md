---
name: mograph-frame-qa
description: Audit visual dan teknis otomatis untuk frame video MV mograph Remotion menggunakan Node.js murni dan FFmpeg sebelum atau sesudah render final. Gunakan setelah menyusun scene Remotion atau menghasilkan MP4 untuk mengambil sampel frame pada titik transisi dan beat puncak, lalu mendeteksi celah tepi hitam (motion tile bocor), tabrakan safe zone 9:16 TikTok/Reels, frame mati statis, serta menghasilkan lembar kontak QA beranotasi.
---

# Mograph Frame QA for Remotion (Node.js)

Skill ini mencegah cacat visual khas mograph yang sering lolos saat preview cepat di Remotion Studio, seperti tepi hitam mengintip saat kamera shake/whip-pan, lirik utama tertutup tombol UI TikTok/Reels, atau segmen yang membeku statis terlalu lama. Seluruh proses audit berjalan menggunakan Node.js murni dan FFmpeg tanpa perlu Python.

## Kapan Menggunakan Skill Ini

- Sebelum menjalankan render final penuh (`npx remotion render`), menggunakan sampel still frame di titik beat dan transisi.

- Segera setelah render MP4 selesai untuk memastikan tidak ada celah tepi hitam, frame beku, atau pelanggaran safe zone 9:16.

- Saat memperbaiki bug visual pada preset foto velocity/JJ atau kamera 2.5D/3D yang bergerak ekstrem.

## Prasyarat Lokal

- Node.js v18+ (sudah terpasang untuk Remotion; tidak perlu `npm install` tambahan).

- `ffmpeg` dan `ffprobe` terpasang di PATH sistem.

## Alur Kerja QA

### Opsi A: Audit Cepat Pra-Render (Still Frames)

1. Ambil 6 sampai 12 nomor frame kritis dari `beatmap.json`: puncak transisi whip-pan, frame tepat pada `kick`/`drop`, dan frame saat lirik utama tampil penuh.

2. Render still frame ke folder sementara:

```bash
mkdir -p qa_stills
npx remotion still MainMV qa_stills/f_0120.png --frame=120
npx remotion still MainMV qa_stills/f_0240.png --frame=240
npx remotion still MainMV qa_stills/f_0451.png --frame=451
```

3. Jalankan skrip audit Node.js pada folder still:

```bash
node .agents/skills/mograph-frame-qa/scripts/audit_frames.js \
  --stills-dir qa_stills \
  --out-dir qa_output
```

### Opsi B: Audit Menyeluruh Video MP4 Hasil Render

Jalankan skrip langsung pada file MP4 untuk memeriksa seluruh frame (celah tepi hitam + segmen statis > 0.35 detik) sekaligus membuat lembar kontak QA dengan garis panduan safe zone:

```bash
node .agents/skills/mograph-frame-qa/scripts/audit_frames.js \
  --video out/final.mp4 \
  --beatmap calon/beatmap.json \
  --out-dir qa_output
```

## Kriteria Lulus QA

Skrip menghasilkan `qa_output/qa_report.json` dan `qa_output/qa_contact_sheet.png`. Periksa empat kriteria berikut sebelum video dinyatakan siap unggah:

1. **Zero Edge Void (Motion Tile Integrity):** Tidak ada strip hitam pekat pada salah satu tepi kanvas (kiri, kanan, atas, bawah) saat adegan terang/foto sedang mengalami rotasi, shake, atau whip-pan. Jika terdeteksi, bungkus layer foto dengan `MotionTile` 3x3 mirrored sebelum transformasi kamera.

2. **Safe Zone 9:16 TikTok/Reels:** Pada `qa_contact_sheet.png`, kotak merah menandai batas aman UI platform (10% atas, 12% kanan untuk tombol like/share, dan 18% bawah untuk caption). Pastikan tidak ada kata kunci lirik yang keluar dari kotak tersebut.

3. **Anti-Dead-Frame:** Pada mode `--video`, tidak boleh ada rentang frame statis (delta piksel mendekati nol) berdurasi lebih dari 0.35 detik di luar intro/outro yang disengaja. Jika muncul peringatan `deadSegments`, tambahkan micro-drift kamera (`scale` 1-3% atau `rotateZ` 1-2 deg).

4. **Keterbacaan & Anti-Wrap:** Inspeksi visual `qa_contact_sheet.png` untuk memastikan tidak ada kata yang terpotong di tengah huruf, tumpang tindih antar elemen, atau motion blur yang menyala saat lirik seharusnya diam terbaca.

## Gotchas

- **Adegan Gelap atau Letterbox Disengaja:** Detektor tepi hitam dapat menandai bar letterbox 16:9 di dalam kanvas 1:1 atau adegan fade-to-black sebagai `edgeVoid`. Gunakan flag `--ignore-letterbox` jika video memang memakai bar hitam atas-bawah secara sengaja.

- **Format 1:1 dan 16:9:** Batas safe zone 9:16 TikTok/Reels otomatis hanya dipakai pada video vertikal (`height > width`). Untuk rasio 1:1 atau 16:9, skrip menggunakan margin aman standar 8% di semua sisi.
