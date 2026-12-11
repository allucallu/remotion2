---
name: audio-beat-sync
description: Ekstrak BPM, daftar timestamp downbeat, kick, snare, dan beat drop serta konversi lirik bertimestamp ke nomor frame deterministik Remotion (30fps/60fps) menggunakan Node.js murni. Gunakan sebelum membangun scene MV mograph di Remotion untuk menghasilkan beatmap.json dan menyelaraskan timestamp.json agar kamera, tipografi kinetik, dan transisi tepat sasaran mengikuti ketukan audio.
---

# Audio Beat Sync for Remotion MV (Node.js)

Skill ini menjembatani file audio mentah (`musik.mp3`, `lirik.txt`, `timestamp.json`) dengan kode animasi deterministik Remotion tanpa dependensi Python. Alih-alih menebak timing ketukan secara manual, jalankan skrip Node.js bawaan untuk menghasilkan peta beat (`beatmap.json`) berbasis detik dan nomor frame yang siap diimpor langsung ke komponen React.

## Kapan Menggunakan Skill Ini

- Sebelum menulis kode scene atau `CameraRig` pada proyek MV mograph Remotion baru.

- Saat perlu mengetahui BPM, total `durationInFrames`, posisi kick/snare, dan titik beat drop dari sebuah file audio.

- Saat ingin memvalidasi dan mengonversi `timestamp.json` (detik) menjadi `startFrame` dan `endFrame` yang rapi tanpa tumpang tindih atau jeda mati.

## Prasyarat Lokal

- Node.js v18+ (sudah terpasang untuk Remotion; tidak perlu `npm install` tambahan).

- `ffmpeg` dan `ffprobe` terpasang di PATH sistem.

## Alur Kerja Eksekusi

### 1. Ekstrak Beat Map dari Audio

Jalankan skrip bawaan `scripts/extract_beatmap.js` terhadap file audio di folder proyek (misalnya `calon/musik.mp3` atau `public/assets/musik.mp3`):

```bash
node .agents/skills/audio-beat-sync/scripts/extract_beatmap.js \
  --audio calon/musik.mp3 \
  --fps 60 \
  --out calon/beatmap.json
```

Gunakan `--fps 60` untuk gaya kamera kontinu berkecepatan tinggi (seperti Archetype D Paper-Zine) atau `--fps 30` untuk gaya pop/minimalis standar.

### 2. Sinkronkan dengan `timestamp.json` Lirik (Opsional)

Jika file `calon/timestamp.json` sudah tersedia (berisi array objek dengan `text`, `startSec`/`start`, dan `endSec`/`end`), tambahkan flag `--lyrics` agar skrip otomatis menambahkan `startFrame`, `endFrame`, dan `nearestBeatFrame`:

```bash
node .agents/skills/audio-beat-sync/scripts/extract_beatmap.js \
  --audio calon/musik.mp3 \
  --fps 60 \
  --lyrics calon/timestamp.json \
  --out calon/beatmap.json
```

### 3. Struktur Output `beatmap.json`

Skrip menghasilkan file JSON deterministik yang langsung bisa diimpor di TypeScript:

```json
{
  "meta": {
    "audioFile": "musik.mp3",
    "durationSec": 17.883,
    "fps": 60,
    "durationInFrames": 1073,
    "bpm": 128.0,
    "beatIntervalSec": 0.469
  },
  "drops": [
    { "sec": 7.52, "frame": 451, "energyJump": 2.45 }
  ],
  "beats": [
    { "sec": 0.47, "frame": 28, "type": "kick", "strength": 0.91 },
    { "sec": 0.94, "frame": 56, "type": "snare", "strength": 0.78 }
  ],
  "lyrics": [
    {
      "text": "STOP",
      "startSec": 6.1,
      "endSec": 7.4,
      "startFrame": 366,
      "endFrame": 444,
      "nearestBeatFrame": 364
    }
  ]
}
```

### 4. Gunakan Beat Map di Remotion

1. Setel `durationInFrames` dan `fps` di `src/Root.tsx` langsung dari `beatmap.meta.durationInFrames` dan `beatmap.meta.fps` agar audio tidak pernah terpotong.

2. Petakan `type: "kick"` ke Z-punch kamera, flip warna latar, atau perpindahan slot foto utama.

3. Petakan `type: "snare"` ke rotasi mikro (`+/- 6 deg`), munculnya badge/UI chat, atau partikel aksen.

4. Petakan `drops[]` ke perubahan babak besar (misalnya transisi dari UI 3D ke segmen velocity/jedag-jedug).

5. Saat memicu animasi per beat di React, hitung jarak frame dari beat aktif terakhir (`frame - activeBeat.frame`) untuk menggerakkan `spring()` atau `interpolate()`.

## Gotchas

- **Half-Time / Double-Time BPM:** Pada lagu dengan ketukan trap atau funkot/JJ, estimasi BPM otomatis bisa terbaca setengah atau dua kali lipat (misalnya 70 BPM vs 140 BPM). Gunakan flag `--min-bpm` dan `--max-bpm` jika perlu mengunci rentang tempo.

- **Intro Senyap:** Jika audio diawali keheningan panjang, beat pertama tidak akan berada di frame 0. Gunakan jeda sebelum beat pertama untuk animasi intro (letterbox reveal atau iris mask).

- **Pembulatan Frame:** Selalu konversi detik ke frame memakai `Math.round(sec * fps)` secara konsisten di seluruh proyek agar tidak terjadi drift 1-2 frame antara lirik dan kick drum.
