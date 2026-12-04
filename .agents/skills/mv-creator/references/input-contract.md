# Input Contract — `lagu.mp3`, `lirik.txt`, `timestamp.json`

Pengguna hanya perlu menyiapkan 3 file (atau minimal audio + timestamp). Parser `scripts/parse_lyrics_input.py` dirancang toleran dan melakukan validasi otomatis.

## 1. File Audio (`lagu.mp3` / `.wav` / `.m4a`)
- Format audio standar apa pun yang didukung `ffmpeg`.
- Dianalisis oleh `scripts/analyze_song.py` pada sample rate `22050 Hz` mono untuk mengekstrak BPM, beat grid, downbeat, onset, kurva 30Hz (`energy`, `bass`, `flux`), dan segmentasi struktural.

## 2. File Lirik Bersih (`lirik.txt`) — Opsional namun Direkomendasikan
- Teks polos UTF-8, satu baris per frase lirik.
- Mendukung Bahasa Indonesia, Bahasa Inggris, dan campuran (ID/EN).
- Jika diberikan bersama Whisper JSON mentah, parser melakukan *monotonic token alignment* untuk memotong segmen Whisper panjang menjadi baris lirik yang bersih dan natural.

## 3. File Timing (`timestamp.json` / `.lrc` / `.srt`)
Parser menerima **4 format secara otomatis**:

### Format A — Whisper JSON (direkomendasikan untuk sinkronisasi per-kata)
```json
{
  "segments": [
    {
      "start": 10.44,
      "end": 19.50,
      "text": "It's you, it's always you",
      "words": [
        { "word": "It's", "start": 10.44, "end": 11.28 },
        { "word": "you,", "start": 11.28, "end": 12.06 }
      ]
    }
  ]
}
```

### Format B — Array Baris Sederhana (JSON)
```json
[
  { "start": 0.0, "end": 2.5, "text": "Malam ini kita nyala" },
  { "start": 2.5, "end": 5.2, "text": "Bassline shaking every wall" }
]
```
*(Juga menerima objek `{ "lines": [...] }` atau `{ "lyrics": [...] }` dengan kunci `start`/`startSec`/`time` dan `end`/`endSec`.)*

### Format C — LRC (`[mm:ss.xx] teks`)
```text
[00:10.44] It's you, it's always you
[00:15.14] If I'm ever gonna fall in love
```

### Format D — SRT (`00:00:10,440 --> 00:00:15,140`)

## 4. Aturan Pembagian Baris & Validasi Otomatis
- **Intro Instrumental**: Bila lirik pertama baru masuk di `>= 1.2s`, **dilarang** menampilkan lirik lebih awal. Planner otomatis menyisipkan scene *Intro Hook* (judul/artis + visual atmosferik).
- **Pembagian Scene Maksimal**: Baris berdurasi `> 3.8s` dan `> 5 kata` otomatis dipecah menjadi 2 sub-scene agar layar selalu kinetik.
- **Line-Wrapping Cerdas**:
  - `9:16` (Reels/TikTok): maks `20` karakter/baris, maks `3` baris.
  - `1:1`: maks `24` karakter/baris.
  - `16:9`: maks `34` karakter/baris.
  - Mencegah *orphan word* (1 kata yatim di baris terakhir).
- **Deteksi Kata Kunci Emosional (`hero_word`)**: Memilih kata dengan bobot emosional tertinggi (kamus ID/EN) atau kata isi terpanjang untuk diberi aksen ukuran/warna/italic.
- **Monotonik Tanpa Tumpang Tindih**: Bila `line[i].end > line[i+1].start`, otomatis dipotong rapi di `line[i+1].start`.
