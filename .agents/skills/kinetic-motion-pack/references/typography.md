# Katalog Tipografi Kinetik

## Hierarki (kanvas 1080×1920)
| Peran | Ukuran | Gaya |
|---|---|---|
| Kata dominan | memenuhi 85–100% lebar (`fitWidth(el, 980)`) | grotesque ultra-tebal, huruf kapital, tracking −0.02em |
| Teks pendukung | ≥ 36px, kontras tinggi | bobot sedang, boleh mono/serif |
| Aksen | 18–28px hanya sebagai dekorasi | mono kecil, nomor, timestamp, garis |

Aturan: satu kata dominan per layar; maksimal dua keluarga huruf; jangan taruh teks penting di pojok yang tertutup UI TikTok/Reels
(sisakan ±150px atas, ±380px bawah, ±120px kanan).

## Preset animasi per huruf (`KMP.type.reveal`)
Panggil `const sp = KMP.type.splitChars(el, {mask:true})` sekali saat setup, lalu per frame
`KMP.type.reveal(sp, t, t0, {preset, each, dur, out})`. `out:true` memutar mundur untuk keluar.

| Preset | Efek | `each` (s) | Cocok untuk |
|---|---|---|---|
| `rise` | naik dari balik topeng (butuh `mask:true`) | .03 | verse, kalimat elegan |
| `slam` | skala besar menghantam dengan overshoot | .05 | drop, kata kunci |
| `flip` | berputar sumbu X | .04 | bridge, gaya 3D |
| `blur` | muncul dari blur | .03 | build-up, emosional |
| `drop` | jatuh dan memantul | .06 | kata playful |
| `stretch` | regang vertikal lalu mendarat | .04 | hip-hop, rock, drop |
| `skew` | meluncur miring dari kiri | .03 | energik, sporty |
| `velocityReveal` | muncul sangat cepat lalu melambat panjang ala velocity graph | .03 | AM edit, EDM, hip-hop, chorus |
| `flickerIn` | kedip cepat deterministik sebelum stabil | .025 | AM edit, gelap, cyber, intro/chorus |

## Efek lain
| Fungsi | Efek | Catatan |
|---|---|---|
| `tracking(el,t,t0,dur,from,to)` | jarak huruf melebar → rapat | kombinasikan dengan `rise` untuk judul |
| `fillRise(el,p,color)` | outline lalu terisi dari bawah | bagus untuk kata emosional |
| `scramble(final,p,seed)` | huruf acak yang menyusun jadi kata | tulis ke `el.textContent`; cocok untuk tema digital |
| `weight(el,p,from,to)` | bobot font berubah | wajib font variabel |
| `fitWidth(el,targetW)` | font otomatis memenuhi lebar | panggil sekali setelah font dimuat |
| `beatPulse(el,t,bpm,offset)` | denyut skala per beat | amount ≤ .05 |
| `typewriter(text,t,t0,cps)` | teks diketik + kursor | kembalikan string; tulis ke `textContent` |
| `wave(spans,t,{amp,freq,phase})` | gelombang terus-menerus | panggil setiap frame setelah teks muncul |
| `jitter(spans,t,{amp,fps})` | getar stop-motion/glitch | untuk lagu gelap/agresif |
| `marquee(el,t,speed,loopW)` | teks berjalan | isi elemen diduplikasi dua kali |
| `shakeText(spansOrEl,t,{bpm,amp,rot})` | teks bergetar sinkron beat | kembali `transform:none` saat meluruh; jangan tumpuk dengan `shakeBeat` |
| `rgbSplitText(el,t,{bpm,amp})` | bayangan merah/cyan melebar di beat | otomatis kembali `textShadow:none` saat meluruh |
| `strobeWord(el,t,{bpm,div,colors})` | kata berkedip warna per beat | pakai pada 1 kata kunci dominan saja |

## Layout yang memanfaatkan ruang vertikal
- Tumpuk 2–3 ukuran kata dalam satu kolom (besar–kecil–besar) alih-alih satu kata di tengah.
- Kata dominan boleh sengaja melewati tepi kartu (overflow terkontrol 4–8%), tapi harus konsisten di semua adegan.
- Gunakan elemen struktur Swiss: garis tipis, nomor adegan, penanda timeline, kolom kecil di tepi.

## Pasangan font yang aman
- Grotesque tebal (Inter Tight / Archivo Black / Anton) + mono (JetBrains Mono / IBM Plex Mono)
- AM edit condensed tebal (Anton / Bebas Neue / Montserrat Black; fallback lokal: Impact / Arial Black) + Montserrat ExtraBold + Space Mono / Courier New
- Serif tinggi-kontras (Playfair / DM Serif) + grotesque ringan untuk nuansa elegan
Muat font lokal (`@font-face` dengan `data:` atau file proyek); renderer headless sering tidak punya font sistem yang sama.

## Gaya tipografi (paket gaya)
Gaya lengkap (font, huruf besar/kecil, layout, palet, animasi favorit) ada di `catalog/catalog.json` → `typographyStyles`:
swiss-grotesque, brutalist-mono, elegant-serif, condensed-poster, retro-synthwave, handwritten-diary, y2k-chrome, cinematic-subtitle, festive-outline, am-edit.
Pilih satu gaya untuk seluruh lagu (konsistensi), variasikan lewat animasi per bagian.
