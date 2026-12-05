# Katalog Gerakan Kamera

Semua dipanggil lewat `KMP.camera.<nama>(opsi)` dan dimasukkan ke `KMP.rig([{t0,t1,moves:[...]}])`.
`p` = progres 0..1 di dalam shot. Gerakan boleh ditumpuk dalam satu shot (mis. `pushIn` + `drift` + `beatPunch`).

| Nama | Fungsi | Opsi utama (default) | Pakai untuk | Jebakan |
|---|---|---|---|---|
| `pushIn` | zoom pelan mendekat | `amount .08`, `ease outCubic` | dasar semua adegan, verse, emosi | >12% terasa seperti zoom murahan |
| `pullOut` | mundur, membuka ruang | `amount .1` | akhir adegan, outro, "melepas" | pasangkan dengan fade/dissolve |
| `drift` | melayang acak halus | `ax 18, ay 26, freq .35` | lapisan hidup yang konstan | freq >0.8 terlihat gemetar |
| `handheld` | goyang kamera pegang | `amp 6, freq 2.2` | adegan raw/emosional | jangan tumpuk dengan `hit` |
| `roll` | memutar sumbu Z | `deg 2` | build-up, rasa gelisah | >4° membuat teks sulit dibaca |
| `orbit` | memutari subjek (rotY + geser x) | `deg 14` | bridge, kartu 3D | butuh `preserve-3d`, sudah diatur |
| `tilt` | mendongak/menunduk (rotX) | `deg 10` | reveal vertikal | tepi layar terlihat jika `deg` besar; beri bleed |
| `whipPan` | geser cepat + blur | `dist 1080, blur 40` | jembatan antar adegan | selalu pasangkan dengan transisi `whipPan` |
| `snapZoom` | zoom tiba-tiba lalu mendarat | `amount .18, dir 'out'/'in'` | drop, kata kunci | maksimal 1 per 4 beat |
| `beatPunch` | denyut skala tiap beat | `bpm, offset, amount .035` | chorus, lagu energik | amount >.06 membuat mual |
| `hit` | guncangan singkat tiap beat | `bpm, offset, amp 14` | drop, bass berat | pakai hanya 8–16 bar |
| `sway` | ayunan pelan seperti kapal | `deg .8, period 6` | balada, lofi, akustik | hanya untuk tempo lambat |
| `dutch` | miring sengaja | `deg 7` | tegang, gelap, rock/hip-hop | jangan di adegan teks kecil |
| `spiral` | rotasi + zoom bersamaan | `deg 8, amount .12` | puncak EDM/K-pop | sekali per chorus |
| `dollyZoom` | efek Vertigo | `from 1800, to 450` | satu momen emosional | lihat catatan di bawah |
| `shakeBeat` | guncangan keras tiap beat (arah acak meluruh) | `bpm, offset, amp 28, decay 10, rot 3.2, div 1` | AM edit, drop, chorus agresif | otomatis zoom +4% agar tepi aman; jangan tumpuk dengan `shakeText` |
| `zoomPunch` | zoom masuk cepat di beat lalu kembali | `bpm, offset, amount .14, decay 9, div 1` | AM edit, EDM, hip-hop (`div .5` tiap 1/2 beat) | jangan tumpuk dengan `beatPunch` sekaligus |
| `velocityZoom` | zoom kurva velocity (lambat–cepat–lambat) | `from 1, to 1.28, blur 8` | AM edit, transisi energi | blur kembali 0 di ujung; pakai `fitWidth(el, 820)` agar teks tidak menyentuh tepi saat zoom puncak |
| `spinSnap` | putaran 90°/180° singkat di beat | `bpm, offset, deg 90, dur .26, every 4` | AM edit, drop, aksen chorus | pakai `every: 4` atau `8` agar tidak membuat pusing |

## Dolly zoom (Vertigo) di DOM
Efek asli menahan ukuran subjek sambil mengubah perspektif latar. Di DOM:
1. Beri `stage` `transform-style: preserve-3d` (sudah oleh `applyCamera`).
2. Taruh subjek di `translateZ(0)`, latar di `translateZ(-400px)` dan elemen depan di `translateZ(200px)`.
3. Animasikan `persp` dari 1800 → 450. Subjek (z=0) tetap, latar dan depan berubah ukuran relatif.

## Komposisi yang disarankan
- **Dasar tiap adegan:** `pushIn(.05)` + `drift`.
- **Chorus:** dasar + `beatPunch` + `snapZoom` di awal chorus.
- **Penutup adegan:** `whipPan` atau `pullOut` sesuai transisi keluar.
- **Jangan** memakai kamera di layer UI/teks yang harus terbaca sempurna lebih dari ±3° atau ±8% skala.

## Menyelaraskan dengan beat
Mulai dan akhiri shot di `B.at(n)` (waktu beat ke-n), bukan angka bulat. Contoh: `{t0: B.at(16), t1: B.at(24), moves:[...]}`.
