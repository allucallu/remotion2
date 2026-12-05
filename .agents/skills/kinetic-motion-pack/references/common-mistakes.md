# Daftar Kesalahan Umum dalam Membuat MV & Cara Menghindarinya

Panduan audit wajib sebelum merencanakan dan merender MV / lyric video. Setiap item dirangkum dari kesalahan nyata pada produksi video lirik, riset retensi penonton, dan jebakan renderer headless/Remotion.

---

## 1. Timing, Struktur & Sinkronisasi Audio

| # | Kesalahan | Dampak Negatif | Solusi / Aturan Wajib |
|---|---|---|---|
| 1 | **Lirik muncul saat intro instrumental** (*premature lyrics*) | Penonton bingung karena teks sudah tampil sebelum vokal mulai bernyanyi. | Cek timestamp lirik pertama. Jika `>= 1.2s`, tampilkan *Intro Hook* (judul/artis/UI lockscreen), jangan pernah tampilkan lirik sebelum vokal masuk. |
| 2 | **Potongan jatuh di batas kalimat, bukan di beat/kick** | Video terasa "terlambat" atau terlepas dari musik (*loss of neural entrainment*). | Kunci titik potong, snap kamera, dan hantaman teks ke grid beat (`KMP.beats(bpm, offset).at(n)`) atau onset vokal tepat, dengan *pre-beat anticipation* `-40..-80ms` untuk transisi whip/zoom. |
| 3 | **Memotong di setiap beat tanpa variasi ritme** | Mata cepat lelah dan klimaks chorus kehilangan kejutan karena dari awal sudah ramai. | Terapkan kontras pacing: verse tenang & mengalir (shot 2–3,5 dtk), pre-chorus membangun tensi, chorus/drop baru meledak cepat. |
| 4 | **Memecah baris lirik panjang di tengah klausa** | Frase terpotong janggal (mis. `"fall in"` / `"love I know"`), merusak emosi baca. | Selalu pecah baris panjang pada tanda baca (`,`, `;`) atau kata hubung (`and`, `but`, `tapi`, `dan`), dan cegah *orphan word* (1 kata yatim di baris akhir). |
| 5 | **Durasi komposisi tidak cocok dengan audio** | Layar kosong/beku di akhir video (*dead air*) atau lagu terpotong mendadak. | Hitung `durationInFrames` tepat dari durasi klip audio (`ffprobe`/librosa) dan tutup adegan terakhir tepat di frame akhir. |

---

## 2. Tipografi, Hierarki & Komposisi (9:16)

| # | Kesalahan | Dampak Negatif | Solusi / Aturan Wajib |
|---|---|---|---|
| 6 | **Hierarki teks terbalik & ukuran terlalu kecil** | Ikon/dekorasi atau 1 kata jauh lebih dominan sementara kalimat lirik utama kecil (`<36px`) dan sulit dibaca di HP. | Lirik utama harus selalu paling terbaca; teks pendukung minimal **`≥36px`** pada lebar `1080px`. |
| 7 | **Gonta-ganti font tiap adegan (`>2` keluarga font)** | Identitas visual hancur, video terlihat seperti tempelan template acak. | Kunci **1 gaya tipografi per lagu** (maks 2 keluarga font: 1 display + 1 support/mono). Buat variasi lewat ukuran, bobot, warna, dan animasi. |
| 8 | **Teks penting tertutup UI TikTok / Reels / Shorts** | Lirik terpotong tombol like/share di kanan atau caption/username di bawah. | Sisakan *safe area* pada `1080×1920`: **±150px atas**, **±360–380px bawah**, **±110–120px kanan**. |
| 9 | **Teks menyentuh/terpotong tepi saat puncak zoom** | Saat `velocityZoom` atau `zoomPunch` membesar `1.15–1.28×`, huruf kiri/kanan terpotong bingkai. | Sisakan margin horizontal ekstra (~12–15%, mis. `fitWidth(el, 820)` alih-alih `980`) pada adegan dengan zoom agresif. |
| 10 | **Semua adegan hanya `flex-center` statis di `[0, 0]`** | Terasa seperti slideshow PowerPoint; 40–60% layar kosong tanpa maksud desain. | Manfaatkan ruang vertikal 9:16 (tumpuk 2–3 hierarki besar–kecil–besar, elemen struktur Swiss, atau ruang kamera 2.5D dengan koordinat `(x, y, z)`). |
| 11 | **Teks belum dinyanyikan terpotong setengah di topeng (`overflow: hidden`)** | Bagian atas huruf terlihat menyembul aneh sebelum waktunya muncul. | Untuk teks preview sebelum aktif, tampilkan diam di posisi normal dengan opacity rendah (`0.16–0.22`), atau sembunyikan penuh (`opacity: 0`) hingga `t >= t0`. |

---

## 3. Kamera, Gerakan & Ritme

| # | Kesalahan | Dampak Negatif | Solusi / Aturan Wajib |
|---|---|---|---|
| 12 | **Easing linear polos & fade opacity sendirian** | Langsung terbaca kaku dan amatir ("generic AI video"). | Wajib kurva non-linear (`snap`, `whip`, `outCubic`, `outBack`, `velocity`, atau `spring`) dan animasikan minimal 2 properti sekaligus (`opacity` + `translate`/`scale`). |
| 13 | **Layar mati / statis `> 2.5–3.5 detik`** | Penonton langsung skip karena mengira video berhenti. | Selalu pasang minimal 1 gerak dasar kamera halus (`pushIn` + `drift`) atau napas sinus mikro pada elemen diam, dan pecah jeda instrumental panjang. |
| 14 | **Gerak kamera berlebihan di layar teks baca** | Teks menjadi pusing dibaca (`beatPunch > 0.06` atau rotasi `> ±3°` di teks kecil). | Batasi `beatPunch <= 0.05` dan rotasi kamera `<= ±3°` pada UI/teks pendukung; simpan gerakan ekstrem hanya untuk kata makro 1–2 kata. |
| 15 | **Menumpuk >2 efek agresif dalam 1 frame** | `shakeBeat` + `shakeText` + `glitch` + `invertFlash` bersamaan menghasilkan efek "jedag-jedug" berantakan dan tak terbaca. | Patuhi batas keras: **maksimal 2 efek agresif per frame**. Jangan tumpuk `shakeBeat` dengan `shakeText`, atau `beatPunch` dengan `zoomPunch`. |
| 16 | **Pemakaian berlebihan `dollyZoom` / `spinSnap` / `invertFlash`** | Membuat penonton mual atau silau dan menghilangkan nilai kejutan. | `dollyZoom` maksimal **1× per video**; `spinSnap` pakai `every: 4` atau `8`; `invertFlash` hemat hanya di puncak drop. |

---

## 4. Transisi, Efek & Identitas Warna

| # | Kesalahan | Dampak Negatif | Solusi / Aturan Wajib |
|---|---|---|---|
| 17 | **Mengulang transisi yang sama berturut-turut** | Ritme terasa mekanis dan mudah ditebak. | Larang transisi kembar 2× beruntun; pilih 3–5 transisi sebagai kosakata utama dan bedakan transisi besar (antar bagian) vs ringan (antar baris). |
| 18 | **Gagal kontras saat flip warna gelap ↔ terang** | Contoh nyata: warna aksen `#FFFFFF` dipakai di atas latar kertas terang sehingga kata kunci menghilang. | Selalu cek luminansi latar saat mode terang/gelap; jika latar terang (`luma > 170`), paksa warna aksen ke warna gelap/jenuh kontras tinggi (rasio kontras `>= 4.5:1`). |
| 19 | **Efek tidak cocok dengan mood/genre lagu** | Memakai `glitch`/`shakeBeat` di balada akustik sedih atau `dissolve` pelan di drop EDM menciptakan disonansi emosi. | Selalu jalankan `pick_effects.mjs` sesuai `genre`, `mood`, `bpm`, `energy`, dan hanya pakai `--vibe am-edit` saat mood/brief memang memintanya. |
| 20 | **Dekorasi pengisi tanpa fungsi & logo merek pihak ketiga** | Partikel debu acak, grid polos, kotak kosong, atau ikon Spotify/Instagram membuat video terlihat murahan & berisiko hak cipta. | Hapus semua dekorasi yang tidak melayani konsep; bangun ikon UI dengan SVG bersih bergaya tema tanpa merek pihak ketiga. |
| 21 | **Blur / filter / inversi tertinggal setelah transisi selesai** | Adegan baru tampak buram atau warna aneh berkepanjangan. | Pastikan semua efek berat otomatis kembali ke `blur: 0` dan `filter: 'none'` saat `p >= 1` atau setelah pulsa meluruh. |

---

## 5. Teknis Renderer (DOM, Remotion & Headless Chrome)

| # | Kesalahan | Dampak Negatif | Solusi / Aturan Wajib |
|---|---|---|---|
| 22 | **Animasi non-deterministik (`Math.random`, `Date.now`, CSS `@keyframes`/`transition`)** | Frame berkedip acak saat render paralel atau tidak sinkron saat seek ke frame tertentu. | Semua animasi wajib fungsi murni dari `t` / `frame` (`KMP.hash`, `KMP.noise1`, `useCurrentFrame`, `interpolate`, `spring`). |
| 23 | **Konflik stacking CSS `filter` dengan `clip-path` atau `preserve-3d`** | `clip-path` + `filter: blur()` pada elemen sama memotong tepi blur; `filter` pada elemen `perspective`/`preserve-3d` meratakan ruang 3D di Chromium. | Selalu pisahkan `filter` (blur/SVG filter) ke **wrapper terpisah di luar** elemen `clip-path` dan di luar container `perspective` / `preserve-3d`. |
| 24 | **Bergantung pada font sistem lokal** | Di headless Chromium / GitHub Actions font jatuh kembali ke Arial/DejaVu sehingga layout meleset. | Selalu muat font eksplisit via `@remotion/google-fonts/*` atau `@font-face` lokal, dan siapkan fallback terdekat. |
| 25 | **Filter SVG `<feTurbulence>` full-screen berat di CPU rendah** | Bisa memperlambat render 5× lipat di runner CPU biasa. | Gunakan pola grain CSS deterministik yang digeser per frame untuk render cepat, atau simpan `<feTurbulence>` hanya bila target render memang di runner kuat. |
| 26 | **Tidak melakukan QA contact sheet sebelum render penuh** | Bug terpotong, frame kosong, atau kontras mati baru ketahuan setelah render berpuluh menit. | Wajib render contact sheet di sekitar transisi (`t0−0.1s` s/d `t1+0.2s`) + frame kunci setiap bagian lagu, **lihat langsung gambarnya**, perbaiki, lalu render penuh. |

---

## Checklist Audit Cepat Sebelum Render Penuh
- [ ] Tidak ada lirik muncul sebelum vokal dimulai.
- [ ] Potongan & aksen jatuh di beat/onset, bukan asal batas teks.
- [ ] Maksimal 1 gaya tipografi (≤2 keluarga font) & semua teks pendukung `≥36px` di dalam safe area 9:16.
- [ ] Tidak ada kata terpotong tepi saat puncak `velocityZoom` / `zoomPunch`.
- [ ] Tidak ada transisi kembar beruntun & maksimal 2 efek agresif per frame.
- [ ] Kontras warna aman di seluruh adegan (termasuk saat polarity flip / mode terang).
- [ ] Blur/inversi/chroma kembali bersih (`none`) setelah transisi selesai, dan `filter` dipisah dari `clip-path` / `preserve-3d`.
- [ ] Contact sheet QA sudah dirender dan diperiksa secara visual.
