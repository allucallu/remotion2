# Katalog Transisi

Dipakai lewat `KMP.applyTransition({a, b, overlay}, nama, p, opsi)`.
`a` = layer keluar (di bawah), `b` = layer masuk (di atas), `overlay` opsional untuk flash. `p` = 0..1.
Durasi umum: 0.25–0.6 s; selaras beat: 1/2 atau 1 beat.

| Nama | Tampilan | Opsi | Cocok untuk | Pasangan kamera |
|---|---|---|---|---|
| `dissolve` | lebur silang | – | bagian tenang, nostalgia | `pullOut` → `pushIn` |
| `slide` | geser dengan parallax | `dir left/right/up/down`, `ease` | pergantian kalimat rutin | `drift` |
| `maskWipe` | tirai terbuka dari satu sisi | `dir` | pergantian bait, reveal bersih | `pushIn` |
| `diamondIris` | berlian membesar dari titik | `cx, cy` | identitas visual Swiss/berlian | `snapZoom` di titik pusat |
| `circleIris` | lingkaran membesar | `cx, cy` | fokus ke objek/kata | `pullOut` |
| `whipPan` | geser cepat + blur + skew | `vertical`, `blur` | menuju chorus, energi naik | kamera `whipPan` |
| `zoomThrough` | masuk menembus ke adegan baru | `blur` | kata kunci → adegan baru | `snapZoom dir:'in'` |
| `glitch` | goyang + RGB split + swap | `steps 18` | elektronik, hip-hop, tegang | `hit` |
| `flash` | kilatan putih/warna | `color` | drop, hantaman keras | `snapZoom` |
| `splitOpen` | pita terbuka dari tengah | `vertical` | intro, chorus elegan | `pushIn` |
| `diagWipe` | sapuan diagonal | `flip` | hip-hop, rock, dangdut | `handheld` |
| `spinZoom` | berputar sambil zoom | `blur` | puncak EDM/K-pop | `spiral` |
| `smear` | regang vertikal + blur | `blur` | agresif, metal/hip-hop | `hit` |
| `bars` | bilah horizontal bergantian | `n 8` | pre-chorus, ritme staccato | `roll` kecil |
| `zoomBlurCut` | zoom + blur memuncak lalu hard cut di tengah | `blur 28, dir 'out'/'in'` | AM edit, drop, chorus cepat | `zoomPunch` / `velocityZoom` |
| `rgbSplitSlide` | geser cepat whip + pemisahan RGB merah/cyan | `dir, chroma 16, blur 18` | AM edit, hip-hop, EDM, K-pop | `whipPan` |
| `shakeCut` | hard cut di tengah puncak guncangan keras | `amp 56, rot 7, blur 12` | AM edit, kick drop agresif | `shakeBeat` |
| `sliceShift` | kanvas terpotong N irisan bergeser lalu menyatu | `n 6, shift 48` | AM edit, cyber, verse→chorus | `velocityZoom` |
| `invertFlash` | kilatan inversi warna sesaat saat potong adegan | `color '#fff'` | AM edit, puncak drop | `shakeBeat` / `spinSnap` |

## Cara menyusun urutan
1. Pilih 3–5 transisi sebagai "kosakata" video; sisanya dipakai sekali untuk momen puncak.
2. Larang pengulangan beruntun: kalau adegan N pakai `maskWipe up`, adegan N+1 pakai transisi lain atau arah berlawanan.
3. Energi naik → transisi makin cepat dan makin keras (dissolve → maskWipe → whipPan → glitch/flash).
4. Setelah klimaks, kembali ke transisi lembut untuk memberi napas.

## Teknik tambahan (bukan fungsi bawaan)
- **Match cut:** bentuk berlian di akhir adegan A diperbesar sampai memenuhi layar, lalu warna isinya menjadi latar adegan B.
- **J-cut / L-cut:** mulai animasi teks adegan B 0.2–0.4 s sebelum transisi selesai (J), atau pertahankan teks adegan A sedikit lebih lama (L).
- **Speed ramp:** bungkus waktu animasi dengan `KMP.ramp(t, t0, t1, 0.25)` di sekitar titik sambungan.
- **Jeda tanpa konten:** hindari frame kuning/kosong polos >0.15 s; selalu ada elemen yang masih bergerak.

## QA transisi
Ambil frame di `t0−0.1, t0, t0+0.1 … t1+0.2` dan periksa: tidak ada frame kosong, `clip-path` tidak menyisakan sudut,
blur kembali 0 setelah selesai, dan layer lama benar-benar `visibility:hidden` setelah `p>=1`.
