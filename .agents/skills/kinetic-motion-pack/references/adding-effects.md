# Menambah Efek Baru ke Katalog

Katalog dirancang untuk terus diperluas. Setiap efek baru butuh **dua hal**: implementasi dan entri katalog.
Tanpa entri katalog, pemilih tidak akan pernah memilihnya.

## 1. Implementasi di `assets/motion.js`
- **Kamera:** tambahkan di objek `camera`. Bentuk: `nama: (opsi) => (p, t) => ({x, y, s, rot, rx, ry, blur, persp})`
  (hanya properti yang berubah). `p` = progres 0..1 di dalam shot, `t` = waktu absolut detik.
- **Transisi:** tambahkan di objek `trans`. Bentuk: `nama: (p, o) => ({a:{...style}, b:{...style}, overlay?:{opacity,background}})`.
  `a` = layer keluar, `b` = layer masuk, `o.w` dan `o.h` = ukuran kanvas. Hanya properti CSS (opacity, transform, filter, clipPath).
- **Animasi teks per huruf:** tambahkan di `presets`: `nama: (q, e) => ({transform, opacity, filter})`, `q` = progres huruf, `e` = progres yang sudah di-ease.
- **Animasi teks lain:** tambahkan di objek `typo` (fungsi biasa).
- Semuanya wajib murni terhadap `t` atau `p` (tanpa random/waktu sistem; pakai `hash`/`noise1` bila perlu keacakan).

## 2. Entri di `catalog/catalog.json` → `effects`
```json
{
  "id": "namaEfek",
  "kind": "camera | transition | type-anim",
  "layer": "base | accent (camera) · soft | mid | hard (transition) · reveal | text | continuous | style (type-anim)",
  "genres": ["pop", "edm"],          // atau ["*"] untuk semua genre
  "moods": ["energetic", "happy"],   // atau ["*"]
  "energy": [3, 5],                   // rentang energi 1..5 tempat efek ini cocok
  "roles": ["chorus", "drop"],        // intro, verse, prechorus, chorus, drop, bridge, outro
  "intensity": 4,                     // 1 lembut .. 5 agresif
  "use": "KMP.camera.namaEfek({...})",
  "note": "Kapan dipakai dan jebakannya.",
  "once": true                        // opsional: maksimal sekali per video
}
```
Panduan tag: isi `genres` dan `moods` seketat mungkin; efek yang cocok untuk semua hal tidak membantu pemilih.
`intensity` harus mendekati energi tempat efek itu tampil paling baik.

## 3. Gaya tipografi baru → `typographyStyles`
Tambahkan objek berisi `id, name, fonts{display,support,accent}, case, tracking, layout, palette, genres, moods, anims[]`.
`anims` adalah id animasi teks yang cocok dengan gaya itu (diberi bonus oleh pemilih).

## 4. Genre atau mood baru
Tambahkan ke `profiles.genres` / `profiles.moods`, dan alias-nya ke `profiles.aliases` agar kata Indonesia/Inggris dikenali.

## 5. Uji
```
node scripts/pick_effects.mjs --genre <genre-baru> --mood <mood> --bpm 100 --text
```
Pastikan efek baru muncul pada bagian lagu yang diharapkan, lalu render contact sheet untuk memeriksa tampilannya.
Dokumentasikan singkat di `references/camera.md`, `transitions.md`, atau `typography.md`.
