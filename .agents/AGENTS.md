# Adobe Stock Footage Production Guidelines (Workspace Rules)

Gunakan panduan ini untuk membuat footage stock bernilai jual tinggi (*high-selling stock assets*) di proyek ini menggunakan Remotion.

## 1. Filosofi Produk & Mindset Buyer
- **Utility × Beauty × Timeless = High Selling Stock**.
- Buyer membeli "alat bantu", bukan hanya karya seni yang indah. Aset harus praktis untuk digunakan oleh editor video, agensi, korporat, pembuat presentasi, dan konten kreator.
- Sediakan banyak **ruang kosong (negative space)** yang cukup agar buyer bisa menambahkan teks, logo, atau Call to Action (CTA) mereka sendiri.

## 2. Distribusi Niche Produksi
- **25% Corporate**: gradasi bergerak, gelombang abstrak, glassmorphism, partikel bersih, bentuk elegan.
- **20% Technology**: AI, siber, grid digital, cybersecurity, aliran data.
- **15% Social Media**: latar belakang vertikal, loop cerita, latar belakang podcast.
- **15% Finance**: pergerakan saham, grafik crypto, dashboard data, pertumbuhan bisnis.
- **10% Medical**: rantai DNA, molekul, detak jantung.
- **10% Nature Abstract**: riak air, asap, awan, tinta cair.
- **5% Holiday**: perayaan hari besar (Natal, Ramadan, dll).

## 3. Prinsip Desain Premium (Footage Mahal)
- **Sedikit Objek**: Batasi jumlah objek utama di layar (lebih baik 3 objek berkualitas tinggi daripada 100 objek kecil berantakan).
- **Motion Lambat**: Animasi lambat memberikan kesan eksklusif dan mahal.
- **Wajib Easing**: Hindari gerakan linear polos. Gunakan presets easing kustom (`premiumEase` atau spring dengan redaman tinggi) untuk memberikan kesan gerakan organik yang "hidup" (overshoot, kembalian elastis).
- **Palet Warna Terbatas**: Gunakan maksimal 2-3 warna utama yang harmonis.
- **Aturan 80-20**: 80% minimalis bersih, 20% detail mikro premium (seperti noise halus, grain lembut, atau partikel mengambang acak).
- **Kedalaman Visual (Depth)**: Susun animasi dalam beberapa layer:
  - Layer 1: Latar belakang / Blur jauh
  - Layer 2: Objek fokus utama
  - Layer 3: Partikel melayang
  - Layer 4: Grain / Noise tekstur halus
  - Layer 5: Glow / Efek cahaya

## 4. Alur Kerja Produksi Sistematis
- Gunakan komponen dan variabel yang terorganisasi agar satu konsep dasar dapat dikembangkan menjadi puluhan variasi warna, arah gerakan, dan penempatan kamera tanpa menulis ulang kode dari nol.

## 5. Proteksi Preset Lokal Saat Pembersihan Proyek (WAJIB)
- **DILARANG KERAS** menghapus atau memodifikasi isi `src/local-presets/`, `public/local-presets/`, maupun loader [src/loadLocalPresets.tsx](src/loadLocalPresets.tsx) setiap kali pengguna meminta membersihkan proyek untuk membuat video baru.
- Saat mereset `src/Root.tsx`, tetap pertahankan pemanggilan `<LocalPresetsFolder />` agar seluruh preset lokal tetap tampil di Remotion Studio lokal sambil tetap aman untuk build/render GitHub Actions.
