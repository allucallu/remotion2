# Laporan Audit Penyimpanan & Resource Laptop (Read-Only)

- **Tanggal & Waktu Audit:** 7 Desember 2026, 08:35 WITA
- **Mode Audit:** Read-Only penuh (tidak ada file yang dihapus, dipindahkan, diubah, dikompres, atau di-uninstall; tidak ada isi file pribadi yang dibaca; tanpa hak akses Administrator).
- **Profil Pengguna:** `C:\Users\TC 4DM1N`

---

## 1. Ringkasan Eksekutif

### Status Penyimpanan Saat Ini

| Drive | Label | File System | Total | Terpakai | Persentase | Sisa Kosong | Status |
|---|---|---|---:|---:|---:|---:|---|
| **C:** | *(System)* | NTFS | 103,92 GB | 94,56 GB | **91,0%** | **9,36 GB** | KRITIS (Hampir Penuh) |
| **D:** | `data` | NTFS | 133,22 GB | 112,39 GB | **84,4%** | **20,83 GB** | TINGGI |
| **Total** | — | — | **237,14 GB** | **206,95 GB** | **87,3%** | **30,19 GB** | Perlu Pembersihan |

### Perkiraan Ruang yang Bisa Dibebaskan (Tanpa Double-Counting)

| Tingkat Risiko | Drive C: | Drive D: | Total Estimasi | Keterangan Utama |
|---|---:|---:|---:|---|
| **AMAN** | **~11,58 GB** | **~4,56 GB** | **~16,14 GB** | Cache browser, Temp, sisa Windows Update (`$WINDOWS.~BT`, `$WINDOWS.~TMP`, `SoftwareDistribution`), Crashpad, `CachedExtensionVSIXs`, `npm-cache`, `pip`/`Composer` cache, sisa installer WPS. |
| **HATI-HATI** | **~6,57 GB** | **~12,50 – 18,50 GB** | **~19,07 – 25,07 GB** | Ekstraksi installer (`C:\Autodesk`, `MASTER ACAD 2021`, `ArcGis_installer`, `stardew valley`), log sesi `.codex`, sisa folder `AppData\Roaming\Code`, `node_modules`/`.venv` proyek lama, blob 1,32 GB di `.git`. |
| **PERLU KONFIRMASI** | **~6,00 – 9,00 GB** | **~26,09+ GB** | **~32,09 – 35,09+ GB** | Duplikat file kerja 1,48 GB (SHA256 identik), arsip anime/film lama >6 bulan (20,13 GB di `D:\modder` & `D:\film`), arsip ZIP `DATA MAGANG`, serta aplikasi besar yang mungkin jarang dipakai (WSL tanpa distro, Tracktion BioTek, Odoo, dll.). |
| **Total Potensi** | **~24 – 27 GB** | **~43 – 49+ GB** | **~67 – 76+ GB** | Jika hanya menjalankan kategori **AMAN**, ruang kosong Drive C: langsung meningkat lebih dari 2× (dari 9,36 GB menjadi ~20,9 GB). |

> **Temuan Kritis Tambahan (RAM):** Laptop memiliki RAM fisik **3,65 GB** dengan sisa kosong hanya **0,28 GB** (terpakai 92,3%), sehingga Windows mengalokasikan `C:\pagefile.sys` sebesar **5,00 GB** di Drive C:. Menonaktifkan program startup yang tidak perlu (seperti `msedge` auto-launch, `OneDrive`, `Adobe CCXProcess`, `Autodesk Desktop App`, `Powder`) akan sangat membantu performa sekaligus menekan ukuran `pagefile.sys`.

---

## 2. Deteksi Sistem

| Komponen | Spesifikasi |
|---|---|
| **Sistem Operasi** | Microsoft Windows 11 Home Single Language (Version `10.0.22631` / 23H2, 64-bit) |
| **Perangkat** | LENOVO `81WH` |
| **Prosesor (CPU)** | Intel(R) Celeron(R) N4020 CPU @ 1.10GHz |
| **RAM** | Total: **3,65 GB** \| Terpakai: **3,37 GB** \| Sisa: **0,28 GB** |
| **Virtual Memory (`pagefile.sys`)** | `C:\pagefile.sys` = **5.110,60 MB (~5,00 GB)** \| `C:\swapfile.sys` = **16,00 MB** |
| **Hibernation (`hiberfil.sys`)** | Tidak ditemukan / nonaktif |

### Catatan Akses Folder Terproteksi (Tidak Menggunakan Hak Admin)
Sesuai aturan audit (tidak menjalankan perintah Administrator tanpa izin), folder sistem terproteksi berikut tidak dapat dihitung ukurannya secara penuh:
- `C:\Windows\Prefetch` (Access Denied)
- `C:\Windows\ServiceProfiles\NetworkService\AppData\Local\Microsoft\Windows\DeliveryOptimization\Cache` (Access Denied)
- `C:\System Volume Information` & `D:\System Volume Information` (Access Denied — berisi System Restore / Volume Shadow Copies)
- `C:\Recovery` (Access Denied)
- `C:\Windows\SoftwareDistribution\Download\f068bc40e542939d10ec5414cc0391ba` dihitung hingga batas 30.000 file (`>= 3.795,37 MB` untuk seluruh `SoftwareDistribution`) agar tidak membebani CPU Celeron; ukuran aslinya kemungkinan lebih besar.

---

## 3. Tabel Audit per Kategori

### 3.1. File Temporary Sistem & User

| Lokasi | Ukuran | Jenis | Tingkat Risiko | Alasan |
|---|---:|---|---|---|
| `C:\Users\TC 4DM1N\AppData\Local\Temp` | 853,35 MB (14.336 file) | Temp User (termasuk `AntigravitySetup-...exe` 190,44 MB & 9 file `.tmp` duplikat 67,56 MB) | **AMAN** | File sementara aplikasi; file yang sedang dipakai akan otomatis dilewati saat pembersihan. |
| `C:\Windows\Temp` | 291,72 MB (23 file) | Temp Sistem Windows | **AMAN** | File sementara layanan sistem & installer; aman dibersihkan (file terkunci dilewati). |
| `C:\geokkpwebcache` | 16,67 MB (268 file) | Cache Web GeoKKP | **AMAN** | Cache web aplikasi GeoKKP; akan dibuat ulang otomatis saat digunakan. |
| `C:\Users\TC 4DM1N\.cache` | 14,19 MB (43 file) | Cache User CLI/Tools | **AMAN** | Cache aplikasi lintas platform, dibuat ulang otomatis bila diperlukan. |
| `C:\tmp` | 0,01 MB (15 file) | Temp Root | **AMAN** | Folder sementara kecil di root `C:\`. |

### 3.2. Cache Browser & Cache Aplikasi

| Lokasi | Ukuran | Jenis | Tingkat Risiko | Alasan |
|---|---:|---|---|---|
| `C:\Users\TC 4DM1N\AppData\Local\Google\Chrome\User Data` *(Cache + Code Cache + Service Worker + crx_cache + Crashpad di Default, Profile 1, 3, 4, 6)* | **~2.293,24 MB** (~2,24 GB) | Cache Browser Chrome *(bagian dari total User Data 4.042,43 MB)* | **AMAN** | Hanya folder cache (`Cache`, `Code Cache`, `Service Worker`, `component_crx_cache`, `extensions_crx_cache`, `Crashpad`). Tidak menyentuh bookmark, password, atau login. |
| `C:\Users\TC 4DM1N\AppData\Local\Google\Chrome\User Data` *(IndexedDB, Storage, Extensions, SODA/SODALanguagePacks 225,30 MB, optimization_guide)* | ~1.749,19 MB | Data Situs, Ekstensi & Model Suara Chrome | **HATI-HATI** | Menghapus `IndexedDB`/`Storage` dapat logout beberapa web app; `SODALanguagePacks` (193 MB) hanya untuk Live Caption. |
| `C:\Users\TC 4DM1N\AppData\Local\Mozilla\Firefox\Profiles` | 272,27 MB (5.959 file) | Cache Browser Firefox | **AMAN** | Folder `AppData\Local` Firefox berisi cache web (`cache2`), bukan profil utama/bookmark (yang berada di `AppData\Roaming` sebesar 78,38 MB). |
| `C:\Users\TC 4DM1N\AppData\Local\Microsoft\Edge\User Data\Default\Cache` & `Code Cache` | 5,77 MB | Cache Browser Edge *(total User Data 153,99 MB)* | **AMAN** | Cache standar browser Edge. |
| `C:\Users\TC 4DM1N\AppData\Local\Opera Software` & `AppData\Roaming\Opera Software` | 22,83 MB | Sisa Data & Cache Opera | **HATI-HATI** | Opera tidak muncul di daftar aplikasi terinstal, namun masih menyisakan folder profil & 4 scheduled tasks autoupdate. |
| `C:\Users\TC 4DM1N\AppData\Roaming\Code\CachedExtensionVSIXs` + `Cache` | **1.402,42 MB** (1,37 GB) | Cache Ekstensi & Cache VS Code *(VS Code sudah tidak terinstal)* | **AMAN** | File `.vsix` cache unduhan (termasuk `openai.chatgpt` 513 MB & file sementara `.e7836d8b...` 398,83 MB). VS Code juga terdeteksi sudah tidak terinstal di sistem. |
| `C:\Users\TC 4DM1N\AppData\Roaming\Code\User` & `WebStorage` | 714,39 MB | Sisa Pengaturan/Workspace VS Code | **PERLU KONFIRMASI** | VS Code tidak terinstal di ketiga lokasi standar, tetapi folder `User` mungkin masih menyimpan `settings.json`, snippet, atau riwayat workspace yang ingin dicadangkan. |
| `C:\Users\TC 4DM1N\AppData\Roaming\Antigravity IDE` (`Cache` 203,57 + `CachedData` 398,75) | 602,32 MB | Cache & CachedData Antigravity IDE | **AMAN** | Cache internal Electron/Chromium yang otomatis dibangun ulang (bersihkan saat IDE ditutup). |
| `C:\Users\TC 4DM1N\AppData\Roaming\Antigravity` (`Cache` 31,80 + `CachedData` 99,77) | 131,57 MB | Cache & CachedData Antigravity | **AMAN** | Cache internal aplikasi; tidak menyentuh folder `User` (195 MB). |
| `C:\Users\TC 4DM1N\AppData\Local\Microsoft\Windows\Explorer` | 70,08 MB (33 file) | Thumbnail Cache Windows | **AMAN** | Cache thumbnail (`thumbcache_*.db`), otomatis dibuat ulang oleh Explorer. |
| `C:\Users\TC 4DM1N\AppData\Local\Autodesk` & `AppData\Roaming\Autodesk` | 192,61 MB | Cache & Konfigurasi AutoCAD | **HATI-HATI** | Sebagian berisi konfigurasi/lisensi AutoCAD; jangan hapus seluruh folder tanpa seleksi. |
| `C:\Users\TC 4DM1N\AppData\Roaming\Adobe` | 100,46 MB | Cache & Preferensi Adobe | **HATI-HATI** | Preferensi/cache Photoshop CS6 & CCX. |
| `C:\Users\TC 4DM1N\AppData\Local\ConnectedDevicesPlatform\...\ActivitiesCache.db` | 177,09 MB | Database Activity History Windows | **HATI-HATI** | Database riwayat aktivitas Windows Timeline; sebaiknya dibersihkan lewat Settings > Privacy > Activity History jika diinginkan. |

### 3.3. Recycle Bin

| Lokasi | Ukuran | Jenis | Tingkat Risiko | Alasan |
|---|---:|---|---|---|
| Recycle Bin (`C:\$Recycle.Bin` & `D:\$RECYCLE.BIN`) | **0,02 MB** (3 item) | File terhapus sementara (`Aneka Tambang...csv` x2, folder `skills`) | **AMAN** | Sangat kecil (20 KB), namun tetap aman dikosongkan bila 3 item tersebut tidak dibutuhkan lagi. |

### 3.4. Log Lama, Crash Dump & Laporan Error

| Lokasi | Ukuran | Jenis | Tingkat Risiko | Alasan |
|---|---:|---|---|---|
| `C:\Users\TC 4DM1N\AppData\Roaming\Code\Crashpad` | **329,61 MB** (12 file) | Crash Dump VS Code | **AMAN** | File dump crash lama; VS Code sendiri sudah tidak terinstal. |
| `C:\Users\TC 4DM1N\AppData\Roaming\Antigravity IDE\Crashpad` | **101,82 MB** (5 file) | Crash Dump Antigravity IDE | **AMAN** | Laporan crash Electron/Chromium; tidak diperlukan agar aplikasi berjalan. |
| `C:\Users\TC 4DM1N\AppData\Roaming\Antigravity\Crashpad` | **97,97 MB** (5 file) | Crash Dump Antigravity | **AMAN** | Laporan crash lama; aman dibersihkan. |
| `C:\Users\TC 4DM1N\AppData\Local\CrashDumps` | **27,83 MB** (10 file) | User-Mode Crash Dumps Windows | **AMAN** | Dump crash aplikasi Windows; hanya berguna untuk debugging. |
| `C:\Users\TC 4DM1N\AppData\Local\Google\Chrome\User Data\Crashpad` | 23,07 MB (24 file) | Crash Dump Chrome | **AMAN** | Laporan crash Chrome *(sudah termasuk dalam subtotal Chrome aman di atas)*. |
| `C:\Windows\Logs` *(termasuk CBS 1,97 MB)* | 31,77 MB (247 file) | Log Sistem Windows | **HATI-HATI** | Relatif kecil; sebaiknya tidak dihapus manual kecuali melalui Disk Cleanup. |
| `C:\ProgramData\Microsoft\Windows\WER` & `C:\Windows\Panther` | 0,17 MB | Windows Error Reporting & Setup Log | **AMAN** | Ukuran sangat kecil. |
| `C:\Users\TC 4DM1N\.codex\sessions` | **1.230,28 MB** (29 file) | Log/Riwayat Sesi Codex (`.jsonl`) | **HATI-HATI** | Terdapat 1 file log sebesar **842,50 MB** (`2026-10-04`) dan 1 file **251,62 MB** (`2026-10-19`). Aman dihapus jika tidak butuh riwayat percakapan Codex lama. |

### 3.5. Sisa Update OS & Installer Lama

| Lokasi | Ukuran | Jenis | Tingkat Risiko | Alasan |
|---|---:|---|---|---|
| `C:\Windows\SoftwareDistribution\Download` | **>= 3.142,26 MB** *(total `SoftwareDistribution` >= 3.795,37 MB, 30.000+ file)* | Cache Unduhan Windows Update (termasuk folder `f068bc40...` tgl 1 Des 2026) | **AMAN** *(via Disk Cleanup / reset WU)* | Sisa paket unduhan Windows Update. Pembersihan harus melalui **Disk Cleanup (Clean up system files)** atau setelah menghentikan sementara service `wuauserv`. |
| `D:\$WINDOWS.~TMP` | **2.857,81 MB** (686 file) | Folder Sementara Upgrade Windows (berisi `.ESD` 777 MB & 558 MB tgl 1 Des 2026) | **AMAN** *(via Disk Cleanup / Storage Sense)* | Sisa file staging Windows Update/Upgrade yang tumpah ke Drive D:. Jika tidak sedang ada update tertunda (pending restart), aman dibersihkan via Disk Cleanup. |
| `C:\$WINDOWS.~BT` | **1.339,97 MB** (1.640 file) | Folder Sementara Upgrade Windows (tgl 1 Des 2026) | **AMAN** *(via Disk Cleanup)* | Sisa staging setup Windows; gunakan **Disk Cleanup > Temporary Windows installation files** agar bersih tuntas. |
| `D:\WUDownloadCache` | 4,79 MB (3 file) | Cache Unduhan Windows Update (Mei 2025) | **AMAN** | Sisa cache Windows Update lama di Drive D:. |
| `C:\Autodesk\AutoCAD_2021_English_Win_64bit_dlm` | **3.883,28 MB** (4.699 file) | Hasil Ekstrak Installer AutoCAD 2021 | **HATI-HATI** | Secara resmi menurut dokumentasi Autodesk, folder `C:\Autodesk` hanyalah folder ekstraksi sementara sebelum instalasi ke `C:\Program Files\Autodesk` (2,81 GB). Aman dihapus jika AutoCAD 2021 sudah berjalan normal. |
| `C:\ProgramData\WPS\Installers` | **357,50 MB** (1 file) | Sisa Installer WPS Office (Sep 2026) | **AMAN** | File installer sisa WPS; WPS sendiri tidak aktif digunakan (hanya folder kosong `WPS Cloud`). |
| `C:\Program Files (x86)\Google\GoogleUpdater` | 546,82 MB | Cache/Versi Updater Chrome | **HATI-HATI** | Dikelola otomatis oleh GoogleUpdater; jangan hapus manual sembarangan agar auto-update Chrome tidak rusak. |
| `C:\ProgramData\Package Cache` | 279,39 MB (74 file) | Cache Installer MSI/Visual C++/.NET | **JANGAN DISENTUH** | Dibutuhkan Windows untuk *repair*, *update*, dan *uninstall* aplikasi (Visual C++, .NET, Python). |
| `C:\Windows\Installer` | **3.995,64 MB** (1.396 file) | Database MSI/MSP Terinstal | **JANGAN DISENTUH** | **SANGAT PENTING:** Menghapus manual isi folder ini akan merusak proses *uninstall*, *repair*, dan *patching* Office 2010, AutoCAD, dll. |
| `D:\aplikasi\MASTER ACAD 2021` | **9.420,43 MB** (9,20 GB) | Master Installer AutoCAD Map 2021 (ZIP 3,17 GB + folder ekstraksi ~6,0 GB) | **HATI-HATI** | AutoCAD 2021 sudah terinstal. Minimal folder hasil ekstraksi (~6,0 GB) duplikat dengan ZIP-nya sendiri dan dengan `C:\Autodesk`. |
| `D:\ArcGis_installer` + `D:\aplikasi\Archgis` + `D:\aplikasi\ArcGIS_Desktop.zip` | **3.092,39 MB** (3,02 GB) | 3 Salinan Installer ArcGIS Desktop (ZIP + EXE + Hasil Ekstrak) | **HATI-HATI** | Tiga bentuk installer identik tersimpan bersamaan (1.070 MB + 1.012 MB + 1.009 MB). |
| `D:\aplikasi\stardew valley` | **1.424,42 MB** (1,39 GB) | Installer Stardew Valley GOG (`setup_...exe` 616 MB + isi ekstrak) | **PERLU KONFIRMASI** | Game sudah terinstal di `C:\GOG Games\Stardew Valley` (858 MB). |
| `D:\aplikasi\*.exe / *.msi` lainnya (`Herd` 470 MB, `lively` 208 MB, `mysql` 130 MB, `audiorelay` 68 MB, `Mendeley` 55 MB, `win-g2010` 20 MB, `DroidCam` 16 MB) | **~968 MB** | Kumpulan Installer Aplikasi Lama | **PERLU KONFIRMASI** | Sebagian besar aplikasi sudah terinstal (MySQL, Herd, AudioRelay, Mendeley, DroidCam). |

### 3.6. Folder Downloads (`C:\Users\TC 4DM1N\Downloads`)

Total folder Downloads: **800,76 MB** (459 file). Cutoff 6 bulan: **7 Juni 2026**.

| Sub-Kategori | Jumlah & Ukuran | Contoh Item Terbesar | Tingkat Risiko | Alasan |
|---|---:|---|---|---|
| **Installer** (`.exe`, `.msi`, `.iso`, dll.) | 0 file (**0,00 MB**) | *(Tidak ada — installer dipindahkan user ke `D:\aplikasi`)* | — | Bersih di folder Downloads. |
| **Arsip** (`.zip`, `.rar`) | 11 file (**197,48 MB**) | `render.zip` (38,30 MB), `lyric-ui-hop-final (2).zip` (34,13 MB), `Arsip\bandicam701por.rar` (32,08 MB, 2024), `Arsip\geokkpmap2021x64bit.zip` (30,10 MB — **duplikat** dengan `D:\aplikasi\MASTER ACAD 2021`), `Skripsi Adam.zip` (17,91 MB), `lyric-ui-hop-final (1).zip` (15,22 MB), `lyric-ui-hop-final.zip` (14,74 MB) | **PERLU KONFIRMASI** | `geokkpmap2021x64bit.zip` terkonfirmasi duplikat SHA256; arsip `lyric-ui-hop-final` ada 3 versi; `Skripsi Adam.zip` & `MH BANGUNAN.zip` adalah dokumen pribadi/kuliah. |
| **File Lama (>6 bulan)** | 217 file (**232,08 MB**) | `BERKAS ADAM\...\LEMBAR TUGAS Certified HRGA...pptx` (52,95 MB), `bandicam701por.rar` (32,08 MB), `Skripsi Adam.zip` (17,91 MB), `DAY 5 Leadership...pdf` (8,72 MB), `berkas kerja\SKCK_...pdf` (2,26 MB) | **PERLU KONFIRMASI** | Mayoritas berisi dokumen pribadi/berkas kerja/skripsi (`BERKAS ADAM`, `berkas kerja`). **JANGAN hapus otomatis** tanpa seleksi manual user. |

### 3.7. Folder Developer & Cache Package Manager

| Lokasi | Ukuran | Jenis | Tingkat Risiko | Alasan |
|---|---:|---|---|---|
| `D:\npm-cache` | **1.804,55 MB** (5.146 file) | Cache Paket NPM (Global) | **AMAN** | Cache unduhan paket NPM; bisa dibersihkan aman dengan `npm cache clean --force` atau dihapus langsung. |
| `C:\Users\TC 4DM1N\AppData\Local\Composer` | **126,12 MB** (711 file) | Cache Paket PHP Composer | **AMAN** | Cache arsip Composer; aman dibersihkan (`composer clear-cache`). |
| `C:\Users\TC 4DM1N\AppData\Local\pip\Cache` | **101,53 MB** (107 file) | Cache Paket Python pip | **AMAN** | Cache wheel & HTTP pip; aman dibersihkan (`pip cache purge`). |
| `C:\Users\TC 4DM1N\AppData\Roaming\npm\node_modules\.opencode-ai-KCU1uori` | **171,46 MB** (1 file) | Folder Temporary Sisa `npm install` Gagal | **AMAN** | Folder berawalan titik dengan suffix acak adalah sisa proses update/install npm yang terputus. |
| `C:\Users\TC 4DM1N\.codex\.tmp` & `cache` | **135,60 MB** | Temp & Cache Codex CLI | **AMAN** | File sementara & cache internal Codex. |
| `C:\Users\TC 4DM1N\AppData\Local\Docker` & `Roaming\Docker` | 14,85 MB | Sisa Data Docker Desktop | **HATI-HATI** | Docker CLI tidak ditemukan di PATH dan startup-nya nonaktif; kemungkinan sisa instalasi lama (tidak ada file `.vhdx` tersisa). |
| `D:\PROJI\New folder\Remotion\.git` | **1.410,22 MB** (2.318 file) | Repositori Git Sangat Besar | **HATI-HATI** | Terdapat **1 objek blob berukuran 1.353,90 MB** (`objects\7c\5e589a...`, tgl 11 Nov 2026) — kemungkinan file video/aset besar pernah masuk riwayat commit Git. |
| `node_modules` Proyek Lama/Non-Aktif *(12 folder di luar `Remotion` & `remotion hybrid`)* | **~1.406,00 MB** | Dependensi Node.js (proyek 2023 – pertengahan 2026) | **HATI-HATI** | Terbesar: `Portal game\arcadehub\node_modules` (475,59 MB, Mar 2026), `D:\calu\Desktop\react js\belajar\node_modules` (280,56 MB, Mei 2023), `admin-panel-builder` (160,42 MB), `kamera` (159,02 MB), `calu\...\galery\1` (114,82 MB). Selalu bisa dibuat ulang via `npm install`. |
| `D:\PROJI\New folder\Portal game\arcadehub\.next` | 116,05 MB | Build Cache Next.js (Mar 2026) | **AMAN** | Artefak build Next.js proyek lama; otomatis dibuat ulang saat `npm run dev/build`. |
| `D:\PROJI\PRO 5 (sampingan)\Adam\demo2\.venv` | 338,23 MB | Python Virtual Environment (Mar 2026) | **HATI-HATI** | Bisa dibuat ulang jika proyek memiliki `requirements.txt`. |
| `node_modules` Proyek Remotion Aktif (`Remotion` 1.049,31 MB + `remotion hybrid` 813,81 MB) | **1.863,12 MB** | Dependensi Proyek Aktif | **JANGAN DISENTUH** *(kecuali proyek tidak dipakai)* | Folder kerja Remotion yang sedang aktif digunakan saat ini. |
| `vendor` (PHP Composer, 12 folder) | 262,47 MB | Dependensi Laravel/PHP (`ebook-admin-dashboard`, `catatanKantah`, `si-kip`, `crud-laravel9`, dll.) | **HATI-HATI** | Sebagian berasal dari 2022–2025; pastikan `composer.json` ada sebelum membersihkan proyek lama. |
| `C:\Users\TC 4DM1N\AppData\Roaming\npm` (`opencode-ai` 516,71 MB, `@openai` 479,38 MB, `9router` 60,38 MB) | 1.056,47 MB *(di luar folder `.opencode-ai-...`)* | Paket Global NPM | **PERLU KONFIRMASI** | `opencode.exe` (172 MB) tersimpan **3 kali** di dalam paket `opencode-ai`, dan `codex.exe` (354,51 MB) juga ada salinannya di `.codex`. Uninstall via `npm uninstall -g` jika tidak dipakai. |
| `C:\Users\TC 4DM1N\.codex` (`packages` 479,37 MB + `.sandbox-bin` 365,39 MB + `plugins` 27,42 MB) | 872,18 MB | Binary & Paket Codex CLI | **PERLU KONFIRMASI** | Binary `codex.exe` (354,51 MB) terduplikasi antara `.sandbox-bin`, `packages`, dan `AppData\Roaming\npm`. |
| `C:\Users\TC 4DM1N\.config\herd` | 933,39 MB | Laravel Herd Binaries & Tools | **PERLU KONFIRMASI** | Berisi `herd-opencode.exe` duplikat (203,82 MB × 2), `herd-devtools-helper.exe` duplikat (118,07 MB × 2), dan `nvm\node.exe` (95,46 MB). |
| `C:\Users\TC 4DM1N\AppData\Roaming\Python` | 923,61 MB | User Site-Packages Python 3.8 (`cv2`, `llvmlite`, dll.) | **PERLU KONFIRMASI** | Paket Python global user; hapus hanya paket yang tidak lagi dibutuhkan proyek Python Anda. |
| `C:\Users\TC 4DM1N\.gemini\antigravity-backup` | 223,83 MB | Backup Lama Antigravity | **HATI-HATI** | Salinan backup lama di dalam `.gemini`. |

*(Catatan: Tidak ditemukan folder `.gradle`, `.m2`, `.nuget`, `.cargo`, `ms-playwright`, maupun image/volume Docker aktif.)*

### 3.8. Aplikasi Berukuran Besar atau Jarang Dipakai

| Aplikasi / Lokasi | Ukuran | Instalasi / Terakhir Diubah | Tingkat Risiko | Alasan / Catatan |
|---|---:|---|---|---|
| **Microsoft Edge + Copilot + EdgeWebView + EdgeCore** (`C:\Program Files (x86)\Microsoft`) | ~3,5 – 4,5 GB aktual *(terbaca 9,53 GB karena NTFS hardlinks antar komponen)* | 2026-12-07 | **JANGAN DISENTUH** | Komponen bawaan Windows 11. Terdapat 2 entri `RunOnce` (`--delete-old-versions`) yang otomatis akan membersihkan versi lama setelah restart/logon berikutnya. |
| **AutoCAD 2021 + AutoCAD Map 3D 2021 + Material Library + Desktop App** (`C:\Program Files\Autodesk`, `Program Files (x86)\Autodesk`, `ProgramData\Autodesk`) | **~3,76 GB** *(belum termasuk `C:\Autodesk` 3,79 GB)* | Sep 2026 | **PERLU KONFIRMASI** | Aplikasi kerja utama GIS/CAD (tampak digunakan untuk data BPN Kolaka). |
| **XAMPP** (`C:\xampp`) | **2.051,12 MB** (2,00 GB) | Sep 2023 (htdocs aktif s/d Okt 2026) | **PERLU KONFIRMASI** | Perhatikan bahwa di laptop ini juga terinstal **MySQL Server 8.4** (576 MB) dan **Laravel Herd** (933 MB) — ada 3 lingkungan server lokal sekaligus. |
| **Tracktion BioTek + Attracktive** (`C:\ProgramData\Tracktion` + `D:\aplikasi\Traction`) | **1.758,37 MB** (1,72 GB) | Apr 2026 | **PERLU KONFIRMASI** | Library audio/synth berukuran besar; uninstall via Settings jika sudah jarang dipakai. |
| **Adobe Photoshop CS6** (`C:\Program Files (x86)\Photoshop CS6`) | **1.329,88 MB** (1,30 GB) | — | **PERLU KONFIRMASI** | Aplikasi desain grafis; pertahankan jika masih digunakan. |
| **Microsoft Office Professional Plus 2010** (`C:\Program Files\Microsoft Office`) | **1.018,37 MB** (1,00 GB) | Mar 2023 | **JANGAN DISENTUH** | Aplikasi produktivitas utama (Word, Excel, PowerPoint). |
| **Antigravity IDE** (`AppData\Local\Programs\Antigravity IDE` + `.antigravity-ide` + `.antigravity`) | **~1,80 GB** | Des 2026 | **JANGAN DISENTUH** | IDE yang sedang aktif digunakan saat ini. *(Catatan: ada folder ekstensi duplikat `.40568c34-...` ~53+ MB di `.antigravity-ide\extensions`.)* |
| **GOG Games — Stardew Valley** (`C:\GOG Games`) | **858,08 MB** | Sep 2025 | **PERLU KONFIRMASI** | Game; bisa di-uninstall jika sudah tidak dimainkan (save data terpisah di `%APPDATA%\StardewValley`). |
| **Windows Subsystem for Linux (WSL)** (`C:\Program Files\WSL`) | **827,93 MB** | Agu 2026 | **PERLU KONFIRMASI** | Hasil `wsl -l -v` menunjukkan **0 distro Linux terinstal**. Jika tidak memakai WSL/Docker, bisa di-uninstall lewat Apps & Features. |
| **Microsoft OneDrive** (`C:\Program Files\Microsoft OneDrive`) | **624,84 MB** | — | **PERLU KONFIRMASI** | Folder `C:\Users\TC 4DM1N\OneDrive` berukuran **0,00 MB** (kosong), tetapi OneDrive tetap berjalan di startup. |
| **MySQL Server 8.4** (`C:\Program Files\MySQL`) | 576,02 MB | Okt 2026 | **PERLU KONFIRMASI** | Server database (cek apakah masih dipakai bersama XAMPP/Herd). |
| **Odoo 15.0 + PostgreSQL 12** (`C:\Program Files\Odoo 15.0.20231111`, `C:\Program Files\odoo\PostgreSQL`) | **~576+ MB** | Nov 2023 | **PERLU KONFIRMASI** | Instalasi lama (2023); uninstall jika proyek Odoo sudah selesai. |
| **Inkscape 1.4.2** (`C:\Program Files\Inkscape`) | 557,55 MB | — | **PERLU KONFIRMASI** | Editor vektor; pertahankan jika digunakan. |
| **Mozilla Firefox** (`C:\Program Files\Mozilla Firefox`) | 308,23 MB | — | **PERLU KONFIRMASI** | Browser sekunder (selain Chrome & Edge). |
| **Aplikasi lain berukuran lebih kecil / lama** | ~500 MB gabungan | 2023–2026 | **PERLU KONFIRMASI** | `AudioRelay` (110 MB, Feb 2025), `Mendeley Desktop`, `Embarcadero Dev-C++`, `DroidCam Client`, `Avast Update Helper`, `Anaconda3` (folder user kosong, entri registry sisa), `RPG Maker XP` & `Liftlands Demo` (Steam), `Office Tab Enterprise` (89 MB), `Powder` (startup). |

### 3.9. File Duplikat (Terverifikasi Nama + Ukuran + Hash SHA256, >= 2 MB)

Pemindaian pada `C:\Users\TC 4DM1N` dan `D:\` (di luar `node_modules`, `.git`, `.venv`, `$WINDOWS.~TMP`, `npm-cache`) menemukan **766 grup file duplikat** dengan total ruang terbuang sebesar **7.195,27 MB (~7,03 GB)**! *(Belum termasuk duplikat `codex.exe` & `opencode.exe` di dalam `node_modules`.)*

| No | Ruang Terbuang | Ukuran × Jumlah | SHA256 (12 char) | Lokasi Duplikat | Tingkat Risiko |
|---:|---:|---:|---|---|---|
| 1 | **1.514,68 MB** | 1.514,68 MB × 2 | `C5370943198A` | `D:\Foto Udara BPN Kolaka\Induha Mangolo.ecw` **==** `D:\DATA MAGANG\2026\peta foto mangolo, induha\D. MOSAIK ORTHO GABUNGAN\ECW\Kolaka (TM3).ecw` | **PERLU KONFIRMASI** *(file identik 100%, beda nama)* |
| 2 | **709,02 MB** *(354,51 × 2 ekstra)* | 354,51 MB × 3 | `9D563EE4E044` | `.codex\.sandbox-bin\codex.exe` **==** `.codex\packages\...\codex.exe` **==** `AppData\Roaming\npm\node_modules\@openai\codex\...\codex.exe` | **HATI-HATI** *(dikelola Codex/NPM)* |
| 3 | **203,82 MB** | 203,82 MB × 2 | `045C13859180` | `.config\herd\bin\tools\herd-opencode.exe` **==** `.config\herd\bin\tools\versions\herd-opencode\2.0.32\opencode.exe` | **HATI-HATI** *(dikelola Herd)* |
| 4 | **140,30 MB** | 35,07 MB × 5 | `BBC7DC1AE142` | `model.tflite` di 5 lokasi (`AppData\Roaming\Code`, `Antigravity IDE`, `Antigravity`, `Chrome`, `.gemini\antigravity-browser-profile`) | **AMAN** *(khusus salinan di `Code`)* |
| 5 | **118,07 MB** | 118,07 MB × 2 | `ADB8188F4C88` | `.config\herd\bin\tools\herd-devtools-helper.exe` **==** `...\versions\herd-devtools-helper\0.28.4\herd-devtools-helper.exe` | **HATI-HATI** *(dikelola Herd)* |
| 6 | **~400+ MB** | Berbagai file × 2–3 | `2B7EDE39B56A` dkk. | Puluhan file `.gsb`, `.dll`, `.exe` duplikat internal di dalam `D:\aplikasi\MASTER ACAD 2021\...\AutoCAD_Map_2021_English_Win_64bit_dlm\` (`x64\admin` vs `x64\acad`) | **HATI-HATI** *(bersih sekaligus jika folder ekstraksi dihapus)* |
| 7 | **67,56 MB** | 8,45 MB × 9 | `40FF74E736CB` | 9 file `.tmp` identik di `C:\Users\TC 4DM1N\AppData\Local\Temp` (tgl 6 Des 2026) | **AMAN** |
| 8 | **59,00 MB** | 59,00 MB × 2 | `42D832D6B7AD` | `D:\calu\Documents\kuliah\pemrograman web\MEMBUAT WEBSITE DENGAN CI DARI 0 SAMPAI ONLINE.pdf` **==** `...\MATERI\MEMBUAT WEBSITE DENGAN CI DARI 0 SAMPAI ONLINE.pdf` | **PERLU KONFIRMASI** |
| 9 | **52,86 MB** | 52,86 MB × 2 | `599922DC68DA` | `.antigravity-ide\extensions\redhat.java-1.58.0-win32-x64\...\modules` **==** `.antigravity-ide\extensions\.40568c34-1e8b-4885-a13d-423ddfb4cf06\...\modules` | **AMAN** *(hapus folder staging `.40568c34-...`)* |
| 10 | **41,19 MB + 38,90 MB** | × 2 | `38BD36B06D14`, `8CD873454066` | Salinan `.db` percakapan identik di `.gemini\antigravity\conversations` vs `.gemini\antigravity-ide\conversations` | **HATI-HATI** |
| 11 | **38,55 MB** | 38,55 MB × 2 | `153F62E626CF` | `D:\DATA MAGANG\Peta Besar Kolaka\Tangetada\tangetada20240518_144924.jpg` **==** `...\Kolaka 2024\Kec. Tangetada\Tangetada\tangetada20240518_144924.jpg` | **PERLU KONFIRMASI** |
| 12 | **30,10 MB** | 30,10 MB × 2 | `4A3F084D3EE3` | `C:\Users\TC 4DM1N\Downloads\Arsip\geokkpmap2021x64bit.zip` **==** `D:\aplikasi\MASTER ACAD 2021\MASTER ACAD 2021\geokkpmap2021x64bit.zip` | **HATI-HATI** |
| 13 | **25,69 MB** | 25,69 MB × 2 | `8DCA2D9B9A0F` | `D:\AI\Microstok\video\Short\result\remotion\broadcast\6 done\LowerThird-09-DualScannerCyberMatrix.mov` **==** `...\LowerThird-09-ScanlineFracture.mov` | **PERLU KONFIRMASI** |

### 3.10. Backup Lama, Snapshot & File >500 MB Tidak Diakses >6 Bulan

#### A. File >500 MB yang TIDAK Diakses >6 Bulan (Cutoff: 7 Juni 2026) — Total: **~20,13 GB (11 File)**

| Ukuran | Terakhir Diubah | Terakhir Diakses | Path Lengkap | Tingkat Risiko |
|---:|---|---|---|
| 3.406,18 MB | 2025-10-09 | 2025-10-09 | `D:\film\Anime\Boku no hero\Otakudesu.net_BnHA.S6_720p.rar` | **PERLU KONFIRMASI** |
| 2.733,51 MB | 2023-02-10 | 2025-05-22 | `D:\film\Anime\spy x family\Kusonime  Mata2 x Keluarga PT2 720pv2.rar` | **PERLU KONFIRMASI** |
| 1.708,81 MB | 2022-02-03 | 2023-05-09 | `D:\modder\[Kusonime] Pemutih BD 051-075 480P.rar` | **PERLU KONFIRMASI** |
| 1.676,87 MB | 2022-02-03 | 2023-05-09 | `D:\modder\[Kusonime] Pemutih BD 026-050 480P.rar` | **PERLU KONFIRMASI** |
| 1.655,29 MB | 2022-11-10 | 2025-09-22 | `D:\modder\[Kusonime] Pemutih BD 101-125 480P.rar` | **PERLU KONFIRMASI** |
| 1.624,27 MB | 2024-05-13 | 2024-06-10 | `D:\film\New folder (2)\Otakudesu.net_Knsb.Bknw_720p.rar` | **PERLU KONFIRMASI** |
| 1.563,86 MB | 2022-02-03 | 2025-06-20 | `D:\modder\[Kusonime] Pemutih BD 076-100 480P.rar` | **PERLU KONFIRMASI** |
| 1.548,40 MB | 2022-07-14 | 2025-05-22 | `D:\film\Anime\spy x family\Kusonime  Mata2 x Keluarga 720pv2.rar` | **PERLU KONFIRMASI** |
| 1.485,75 MB | 2022-02-02 | 2023-05-09 | `D:\modder\[Kusonime] Pemutih BD 001-025 480P.rar` | **PERLU KONFIRMASI** |
| 1.466,64 MB | 2021-03-26 | 2025-05-25 | `D:\film\Anime\Kuso  Gerbang Dimana Tentara Berjuang Didalamnya BeDeh 480P.rar` | **PERLU KONFIRMASI** |
| 1.152,63 MB | 2021-05-07 | 2023-05-09 | `D:\film\Anime\Batchkun  Tukang Ngayal BD (720p).rar` | **PERLU KONFIRMASI** |

#### B. Backup & Arsip Besar Lainnya (>500 MB, Akses <6 Bulan — Perlu Review)
- `C:\Users\TC 4DM1N\.gemini\antigravity-backup`: **223,83 MB** (backup lama Antigravity — **HATI-HATI**).
- `D:\DATA MAGANG\2026\peta foto mangolo, induha\*.zip` (`D. MOSAIK ORTHO GABUNGAN-...-001.zip` 1.373 MB, `-002.zip` 1.348 MB, `E. TILE PETA-...zip` 1.075 MB, `H. TILE DTM-...zip` 583 MB — total **~4,38 GB**): tampak merupakan arsip Google Drive yang isinya sudah diekstrak ke folder sebelahnya — **PERLU KONFIRMASI** (data magang penting!).
- `D:\film` sisanya (film `.mkv`/`.mp4` & anime `.rar`/`.zip` diakses Agu–Nov 2026): **~24,9 GB** — **PERLU KONFIRMASI** (bisa dipindahkan ke hardisk eksternal jika ingin melegakan Drive D:).

---

## 4. Daftar 20 Folder & 20 File Terbesar di Folder User (`C:\Users\TC 4DM1N`)

Total ukuran `C:\Users\TC 4DM1N`: **22,45 GB** (240.236 file).

### 4.1. 20 Folder Terbesar di Folder User (Kedalaman 1–3)

| No | Ukuran | Jumlah File | Path Lengkap | Keterangan |
|---:|---:|---:|---|---|
| 1 | 15.022,95 MB | 172.461 | `C:\Users\TC 4DM1N\AppData` | Induk semua data & cache aplikasi user |
| 2 | 8.230,19 MB | 110.765 | `C:\Users\TC 4DM1N\AppData\Local` | Cache lokal, Chrome, Temp, Programs |
| 3 | 6.745,41 MB | 61.107 | `C:\Users\TC 4DM1N\AppData\Roaming` | Sisa VS Code, NPM global, Antigravity, Python |
| 4 | 4.042,86 MB | 29.080 | `C:\Users\TC 4DM1N\AppData\Local\Google` | 5 profil Chrome + cache (~2,24 GB bisa dibersihkan) |
| 5 | 2.479,41 MB | 14.674 | `C:\Users\TC 4DM1N\AppData\Roaming\Code` | Sisa VS Code (aplikasi sudah tidak terinstal!) |
| 6 | 2.339,47 MB | 5.959 | `C:\Users\TC 4DM1N\.codex` | Log sesi 1,23 GB + binary `codex.exe` duplikat |
| 7 | 1.976,20 MB | 19.897 | `C:\Users\TC 4DM1N\.gemini` | Data Antigravity, browser profile, backup 224 MB |
| 8 | 1.368,65 MB | 46.101 | `C:\Users\TC 4DM1N\AppData\Local\Programs` | Antigravity IDE, Python, Autodesk Genuine Service |
| 9 | 1.273,64 MB | 4.027 | `C:\Users\TC 4DM1N\AppData\Roaming\npm` | Paket global NPM (`opencode-ai`, `@openai`, folder temp gagal) |
| 10 | 1.230,28 MB | 29 | `C:\Users\TC 4DM1N\.codex\sessions` | Log JSONL sesi Codex (1 file = 842,5 MB) |
| 11 | 1.121,41 MB | 4.738 | `C:\Users\TC 4DM1N\AppData\Roaming\Antigravity IDE` | Cache/CachedData (602 MB) + Crashpad (102 MB) + User |
| 12 | 985,91 MB | 5.858 | `C:\Users\TC 4DM1N\.config` | Mayoritas berisi `.config\herd` (933 MB) |
| 13 | 933,39 MB | 2.184 | `C:\Users\TC 4DM1N\.config\herd` | Binaries & tools Laravel Herd |
| 14 | 923,61 MB | 27.423 | `C:\Users\TC 4DM1N\AppData\Roaming\Python` | Library Python 3.8 (`cv2`, `llvmlite`, dll.) |
| 15 | 853,35 MB | 14.336 | `C:\Users\TC 4DM1N\AppData\Local\Temp` | File sementara user (**AMAN dihapus**) |
| 16 | 800,76 MB | 459 | `C:\Users\TC 4DM1N\Downloads` | Unduhan pribadi, arsip, & dokumen lama |
| 17 | 753,39 MB | 10.760 | `C:\Users\TC 4DM1N\AppData\Local\Microsoft` | Edge, Explorer thumbnail cache, dll. |
| 18 | 575,97 MB | 11.610 | `C:\Users\TC 4DM1N\.antigravity-ide` | Ekstensi Antigravity IDE |
| 19 | 341,71 MB | 4.492 | `C:\Users\TC 4DM1N\Documents` | Dokumen pribadi (**JANGAN DISENTUH**) |
| 20 | 338,04 MB | 10.911 | `C:\Users\TC 4DM1N\.antigravity` | Data & ekstensi Antigravity |

*(Sebagai pembanding, folder media standar user relatif kecil: `Music` 275,44 MB, `Videos` 99,97 MB, `Pictures` 31,77 MB, `Desktop` 0,01 MB.)*

### 4.2. 20 File Terbesar di Folder User (`C:\Users\TC 4DM1N`)

| No | Ukuran | Terakhir Diubah | Path Lengkap | Risiko |
|---:|---:|---|---|---|
| 1 | 842,50 MB | 2026-10-16 | `C:\Users\TC 4DM1N\.codex\sessions\2026\10\04\rollout-2026-10-04T11-27-00-01a104f3-5e7d-7a40-acf7-77067e318101.jsonl` | **HATI-HATI** |
| 2 | 513,12 MB | 2026-10-03 | `C:\Users\TC 4DM1N\AppData\Roaming\Code\CachedExtensionVSIXs\openai.chatgpt-26.930.31730-win32-x64` | **AMAN** |
| 3 | 398,83 MB | 2026-10-03 | `C:\Users\TC 4DM1N\AppData\Roaming\Code\CachedExtensionVSIXs\.e7836d8b-3a9c-4829-a942-19fb1bfaf05c` | **AMAN** |
| 4 | 354,51 MB | 2026-10-31 | `C:\Users\TC 4DM1N\.codex\.sandbox-bin\codex.exe` | **HATI-HATI** |
| 5 | 354,51 MB | 2026-10-31 | `C:\Users\TC 4DM1N\.codex\packages\app-server-daemon\releases\0.166.0-x86_64-pc-windows-msvc\bin\codex.exe` | **HATI-HATI** |
| 6 | 354,51 MB | 2026-10-31 | `C:\Users\TC 4DM1N\AppData\Roaming\npm\node_modules\@openai\codex\node_modules\@openai\codex-win32-x64\vendor\x86_64-pc-windows-msvc\bin\codex.exe` | **PERLU KONFIRMASI** |
| 7 | 268,13 MB | 2026-12-05 | `C:\Users\TC 4DM1N\.gemini\bin\agy.exe` | **JANGAN DISENTUH** |
| 8 | 251,62 MB | 2026-10-27 | `C:\Users\TC 4DM1N\.codex\sessions\2026\10\19\rollout-2026-10-19T10-12-31-01a151ee-8a7e-7331-a29e-db71a930d13f.jsonl` | **HATI-HATI** |
| 9 | 203,82 MB | 2026-10-30 | `C:\Users\TC 4DM1N\.config\herd\bin\tools\herd-opencode.exe` | **PERLU KONFIRMASI** |
| 10 | 203,82 MB | 2026-10-30 | `C:\Users\TC 4DM1N\.config\herd\bin\tools\versions\herd-opencode\2.0.32\opencode.exe` | **PERLU KONFIRMASI** |
| 11 | 201,08 MB | 2026-11-25 | `C:\Users\TC 4DM1N\AppData\Local\Programs\Antigravity IDE\_\Antigravity IDE.exe` | **JANGAN DISENTUH** |
| 12 | 190,44 MB | 2026-12-01 | `C:\Users\TC 4DM1N\AppData\Local\Temp\antigravity-stable-user-x64\AntigravitySetup-stable-021820754b38bd33967f549fa46e3962c493e320.exe` | **AMAN** |
| 13 | 177,09 MB | 2026-12-06 | `C:\Users\TC 4DM1N\AppData\Local\ConnectedDevicesPlatform\d16018e4efe3c5f5\ActivitiesCache.db` | **HATI-HATI** |
| 14 | 172,23 MB | 2026-10-01 | `C:\Users\TC 4DM1N\AppData\Roaming\npm\node_modules\opencode-ai\node_modules\opencode-windows-x64-baseline\bin\opencode.exe` | **PERLU KONFIRMASI** |
| 15 | 172,23 MB | 2026-10-01 | `C:\Users\TC 4DM1N\AppData\Roaming\npm\node_modules\opencode-ai\node_modules\opencode-windows-x64\bin\opencode.exe` | **PERLU KONFIRMASI** |
| 16 | 172,23 MB | 2026-10-01 | `C:\Users\TC 4DM1N\AppData\Roaming\npm\node_modules\opencode-ai\bin\opencode.exe` | **PERLU KONFIRMASI** |
| 17 | 171,46 MB | 2026-09-11 | `C:\Users\TC 4DM1N\AppData\Roaming\npm\node_modules\.opencode-ai-KCU1uori\node_modules\opencode-windows-x64-baseline\bin\opencode.exe` | **AMAN** |
| 18 | 130,58 MB | 2026-10-03 | `C:\Users\TC 4DM1N\AppData\Roaming\Code\CachedExtensionVSIXs\ms-dotnettools.csharp-2.160.4-win32-x64` | **AMAN** |
| 19 | 118,07 MB | 2026-10-30 | `C:\Users\TC 4DM1N\.config\herd\bin\tools\herd-devtools-helper.exe` | **PERLU KONFIRMASI** |
| 20 | 118,07 MB | 2026-10-30 | `C:\Users\TC 4DM1N\.config\herd\bin\tools\versions\herd-devtools-helper\0.28.4\herd-devtools-helper.exe` | **PERLU KONFIRMASI** |

### 4.3. Ringkasan Tambahan: Folder Terbesar di Drive D:\ (112,39 GB Terpakai)

| Folder | Ukuran | Jumlah File | Keterangan |
|---|---:|---:|---|
| `D:\film` | 37.335,88 MB (36,46 GB) | 20 | Film & arsip anime (`Anime` 21,4 GB, `New folder` 11,3 GB, `New folder (2)` 2,8 GB, `Nezha.mp4` 1,9 GB) |
| `D:\DATA MAGANG` | 21.970,71 MB (21,46 GB) | 2.900 | Data magang & peta (termasuk duplikat `.ecw` 1,48 GB & arsip `.zip` 4,38 GB) |
| `D:\aplikasi` | 13.915,08 MB (13,59 GB) | 25.706 | Master installer (`MASTER ACAD 2021` 9,20 GB, `stardew valley` 1,39 GB, `Archgis` 2,0 GB, dll.) |
| `D:\Foto Udara BPN Kolaka` | 9.485,91 MB (9,26 GB) | 3 | 3 file `.ecw` besar (6,43 GB + 1,48 GB [duplikat] + 1,35 GB) |
| `D:\PROJI` | 8.353,26 MB (8,16 GB) | 147.707 | Folder proyek koding (`node_modules` 2,8 GB, `.git` 1,5 GB, `.venv` 338 MB) |
| `D:\modder` | 8.090,57 MB (7,90 GB) | 5 | 5 file `.rar` anime lama dari 2022 (>6 bulan tidak diakses) |
| `D:\calu` | 5.925,95 MB (5,79 GB) | 77.355 | Arsip dokumen kuliah/lama + beberapa `node_modules` lama (~395 MB) |
| `D:\AI` | 3.077,47 MB (3,01 GB) | 3.490 | Aset Microstok & folder `game\steam` |
| `D:\$WINDOWS.~TMP` | 2.857,81 MB (2,79 GB) | 686 | Sisa staging Windows Update (**AMAN** dibersihkan via Disk Cleanup) |
| `D:\npm-cache` | 1.804,55 MB (1,76 GB) | 5.146 | Cache global NPM (**AMAN** dibersihkan) |
| `D:\ArcGis_installer` | 1.070,75 MB (1,05 GB) | 59 | Hasil ekstrak installer ArcGIS (**HATI-HATI** — duplikat dengan `D:\aplikasi`) |

---

## 5. Audit Program Startup & Proses Boros Resource (Daftar Saja)

### 5.1. Program Startup Aktif

| Nama | Sumber | Status | Perintah / Lokasi | Catatan Dampak (RAM 3,65 GB) |
|---|---|---|---|---|
| **Microsoft Edge AutoLaunch** | `HKCU\...\Run` | ENABLED | `msedge.exe --win-session-start` | **Sangat Boros** — memakan ~403 MB RAM di background padahal user memakai Chrome. |
| **Google Chrome AutoLaunch** | `StartupApproved` | ENABLED | Auto-launch Chrome saat login | Membebani boot awal pada CPU Celeron. |
| **Microsoft OneDrive** | `HKCU\...\Run` | ENABLED | `OneDrive.exe /background` | **Tidak Efisien** — folder OneDrive user kosong (0 MB), tetap jalan di background. |
| **Powder** | `HKCU\...\Run` | ENABLED | `PowderBootstrap.exe --first-install ...` | Launcher aplikasi pihak ketiga di startup; cek apakah masih dipakai. |
| **9router** | Startup Folder | ENABLED | `9router.vbs` | Script startup `9router` (terkait paket npm `9router` di `AppData\Roaming\npm`); **PERLU KONFIRMASI**. |
| **Adobe CCXProcess** | `HKLM\WOW6432\Run` | ENABLED | `Adobe Creative Cloud Experience\CCXProcess.exe` | Background service Adobe; memakan RAM saat tidak memakai Photoshop. |
| **Autodesk Desktop App** | `HKLM\WOW6432\Run` | ENABLED | `AutodeskDesktopApp.exe -tray` | Menjalankan `AcWebBrowser` di background; bisa dinonaktifkan dari startup tanpa mengganggu AutoCAD. |
| **Autodesk Genuine Service** | `HKLM\WOW6432\Run` | ENABLED | `GenuineService.exe` | Layanan pengecekan lisensi Autodesk. |
| **EPSON_UD_START** | `HKLM\WOW6432\Run` | ENABLED | `Epson USB Display V1.7\EMP_UD.exe -UDCONNECT` | Hanya dibutuhkan jika sedang menyambungkan proyektor Epson via USB. |
| **Microsoft Edge Update** | `HKCU\...\Run` | ENABLED | `MicrosoftEdgeUpdateCore.exe` | Updater Edge. |
| **SecurityHealth** & **RtkAudUService** | `HKLM\...\Run` | ENABLED | Windows Defender tray & Realtek Audio | **JANGAN DINONAKTIFKAN** (keamanan & driver audio). |
| **Steam** & **Docker Desktop** | `StartupApproved` | DISABLED | Sudah dinonaktifkan | Tidak jalan otomatis saat boot. |

**Scheduled Tasks Non-Microsoft yang Aktif (`Ready`):**
- **4 task Opera Autoupdate** (`Opera scheduled Autoupdate` & `assistant Autoupdate` — sisa instalasi Opera lama).
- **3 task Mozilla Firefox** (`Firefox Background Update` × 2, `Firefox Default Browser Agent`).
- **3 task OneDrive** (`Per-Machine Standalone Update`, `Reporting`, `Startup`).
- **2 task Google** (`RunPlatformExperienceHelper_Daily`, `Metrics`).
- **2 task Edge Update**.

### 5.2. Proses Paling Boros Resource (Saat Audit Berlangsung)

**Top 10 Aplikasi Berdasarkan Total Pemakaian RAM (Dikelompokkan per Nama Proses):**

| Peringkat | Aplikasi / Proses | Jumlah Proses | Total RAM | Akumulasi CPU | Catatan |
|---:|---|---:|---:|---:|---|
| 1 | `Antigravity IDE` (+ `agy` 183,7 MB) | 12 (+1) | **779,9 MB** (+183,7 MB) | 222,8s (+14,2s) | IDE yang sedang aktif digunakan saat audit. |
| 2 | `chrome` | 17 | **643,9 MB** | 176,5s | Browser aktif (banyak tab/profil). |
| 3 | `svchost` | 83 | **448,2 MB** | 7,0s | Layanan inti sistem Windows (**JANGAN dimatikan**). |
| 4 | `msedge` | 6 | **403,1 MB** | 4,5s | **Boros di background** — aktif karena `MicrosoftEdgeAutoLaunch` / Startup Boost! |
| 5 | `powershell` | 3 | 163,2 MB | 32,9s | Proses audit yang sedang berjalan saat snapshot diambil. |
| 6 | `MsMpEng` | 1 | **134,7 MB** | — | Windows Defender Antivirus (**JANGAN dimatikan**). |
| 7 | `Memory Compression` | 1 | 77,1 MB | — | Kompresi memori kernel Windows karena RAM 3,65 GB penuh. |
| 8 | `explorer` | 1 | 56,4 MB | 17,7s | Windows Explorer shell. |
| 9 | `TextInputHost` | 1 | 52,7 MB | 6,3s | Layanan input Windows. |
| 10 | `node` | 3 | 36,4 MB | 9,2s | Proses Node.js (terkait IDE/tool). |
| *(Lainnya)* | `AcWebBrowser` | 3 | 18,6 MB | 1,5s | Proses background Autodesk. |

---

## 6. Rekomendasi Pembersihan Berurutan (Paling Aman & Dampak Terbesar)

> **Catatan:** Daftar ini hanya rekomendasi. **Belum ada tindakan apa pun yang dijalankan.**

### Tahap 1 — Sangat Aman & Dampak Besar (~16,14 GB)
1. **Jalankan Disk Cleanup (Clean up system files) untuk Drive C: & D:** (~7,3 GB+)
   - Target: `C:\Windows\SoftwareDistribution\Download` (>= 3,14 GB), `C:\$WINDOWS.~BT` (1,31 GB), `D:\$WINDOWS.~TMP` (2,79 GB), `D:\WUDownloadCache` (5 MB), Thumbnail cache (70 MB), Recycle Bin.
2. **Bersihkan Cache Browser Chrome & Firefox** (~2,50 GB di Drive C:)
   - Khusus folder cache (`Cache`, `Code Cache`, `Service Worker`, `Crashpad`, `crx_cache`) pada 5 profil Chrome + `AppData\Local\Mozilla\Firefox\Profiles`.
3. **Hapus Cache NPM, pip & Composer** (~1,99 GB: 1,76 GB di D:, 0,23 GB di C:)
   - `D:\npm-cache` (1,76 GB), `AppData\Local\Composer` (126 MB), `AppData\Local\pip\Cache` (102 MB).
4. **Hapus Cache Ekstensi & Crash Dump VS Code + Antigravity + Windows** (~2,29 GB di Drive C:)
   - `AppData\Roaming\Code\CachedExtensionVSIXs` (1,32 GB) + `Crashpad` (330 MB) + `Cache` (47 MB).
   - `AppData\Roaming\Antigravity IDE` (`Cache` + `CachedData` + `Crashpad` = 704 MB) & `Antigravity` (230 MB) *(saat IDE ditutup)*.
   - `AppData\Local\CrashDumps` (28 MB).
5. **Bersihkan Temp User, Temp Windows, Sisa Installer WPS & Folder Temp NPM Gagal** (~1,79 GB di Drive C:)
   - `AppData\Local\Temp` (853 MB), `C:\Windows\Temp` (292 MB), `C:\ProgramData\WPS\Installers` (358 MB), `AppData\Roaming\npm\node_modules\.opencode-ai-KCU1uori` (171 MB), `.codex\.tmp` & `cache` (136 MB), `.antigravity-ide\extensions\.40568c34-...` (~53 MB).

### Tahap 2 — Hati-Hati & Dampak Sangat Besar (~19 – 25 GB)
6. **Hapus Hasil Ekstrak Installer yang Sudah Terpasang** (~11 – 14 GB)
   - `C:\Autodesk\AutoCAD_2021_English_Win_64bit_dlm` (**3,79 GB** di Drive C:) — setelah memastikan AutoCAD 2021 berjalan normal.
   - `D:\aplikasi\MASTER ACAD 2021\...\AutoCAD_Map_2021_English_Win_64bit_dlm` (**~6,0 GB** di Drive D:) — cukup simpan `.zip`-nya jika butuh master, atau hapus semua (9,20 GB) bila tidak butuh master offline.
   - `D:\ArcGis_installer` (1,05 GB) + salah satu dari `ArcGIS_Desktop.zip` / `Archgis` (1,0 GB) agar tidak menyimpan 3 salinan installer ArcGIS.
   - `D:\aplikasi\stardew valley` (1,39 GB) jika tidak butuh installer offline.
7. **Bersihkan Log Sesi Codex & Sisa VS Code** (~1,94 GB di Drive C:)
   - `C:\Users\TC 4DM1N\.codex\sessions` (1,20 GB) jika riwayat chat Codex lama tidak diperlukan.
   - `C:\Users\TC 4DM1N\AppData\Roaming\Code\User` (662 MB) & `WebStorage` (52 MB) setelah memastikan tidak ada konfigurasi/snippet lama yang ingin disimpan.
8. **Bersihkan `node_modules`, `.next`, `.venv` pada Proyek Lama (2023–Awal 2026)** (~1,86 GB di Drive D:)
   - Proyek non-aktif di `D:\PROJI` & `D:\calu` (`arcadehub` 591 MB, `demo2\.venv` 338 MB, `calu\belajar` 281 MB, `admin-panel-builder` 160 MB, `kamera` 159 MB, `calu\galery\1` 115 MB, dll.). **Jangan sentuh** proyek aktif `Remotion` & `remotion hybrid`.
9. **Investigasi Blob 1,32 GB di `D:\PROJI\New folder\Remotion\.git`** (~1,32 GB di Drive D:)
   - Cek terlebih dahulu isi objek git tersebut (dengan `git rev-list --objects --all`) sebelum melakukan rewrite/prune history agar tidak kehilangan aset proyek.

### Tahap 3 — Perlu Konfirmasi User (Data Pribadi, Media & Aplikasi Besar) (~30 – 45+ GB)
10. **Hapus Salah Satu Salinan Duplikat File Kerja (SHA256 100% Identik)** (~1,61 GB)
    - `D:\Foto Udara BPN Kolaka\Induha Mangolo.ecw` vs `D:\DATA MAGANG\2026\peta foto mangolo, induha\D. MOSAIK ORTHO GABUNGAN\ECW\Kolaka (TM3).ecw` (**1,48 GB**).
    - `D:\calu\Documents\kuliah\pemrograman web\MEMBUAT WEBSITE DENGAN CI DARI 0 SAMPAI ONLINE.pdf` (59 MB) & `tangetada20240518_144924.jpg` (38,5 MB) & `geokkpmap2021x64bit.zip` (30 MB).
11. **Review / Pindahkan ke Drive Eksternal: Arsip Anime & Film Lama (>6 Bulan)** (~20,13 GB di `D:\modder` & `D:\film`, total kedua folder **44,36 GB**).
12. **Review Aplikasi Besar/Jarang Dipakai & Startup** (~4 – 8 GB + hemat RAM 500+ MB)
    - Pertimbangkan uninstall via Windows Settings: `WSL` (828 MB, 0 distro), `Tracktion BioTek/Attracktive` (1,72 GB), `Odoo 15 + PostgreSQL 12` (576+ MB), `Stardew Valley` (858 MB), atau konsolidasi server lokal (`XAMPP` vs `MySQL 8.4` vs `Herd`).
    - Nonaktifkan startup di Task Manager untuk: `Microsoft Edge AutoLaunch` (+ matikan Edge Startup Boost), `OneDrive`, `Adobe CCXProcess`, `Autodesk Desktop App`, `EPSON_UD_START`, `Powder`, serta hapus 4 scheduled task sisa `Opera`.

---

## 7. Daftar Item yang TIDAK Boleh Dihapus

| Kategori | Lokasi / Contoh | Alasan |
|---|---|---|
| **File & Folder Inti Windows** | `C:\Windows\System32`, `C:\Windows\WinSxS`, `C:\Windows\Boot`, `C:\Program Files\Common Files`, `C:\Recovery`, `C:\System Volume Information` | Menghapus/mengubah folder ini akan merusak Windows dan menyebabkan gagal boot. |
| **Database Installer Sistem** | `C:\Windows\Installer` (3,90 GB), `C:\ProgramData\Package Cache` (279 MB) | Dibutuhkan Windows Installer untuk repair, patch keamanan, dan uninstall software secara bersih. |
| **Virtual Memory Aktif** | `C:\pagefile.sys` (5,00 GB), `C:\swapfile.sys` (16 MB) | Vital untuk laptop dengan RAM 3,65 GB; menonaktifkannya akan menyebabkan aplikasi crash (Out of Memory). |
| **Data & Aplikasi Aktif Penting** | `C:\Program Files\Autodesk`, `C:\Program Files\Microsoft Office`, `C:\Users\TC 4DM1N\AppData\Local\Programs\Antigravity IDE`, `C:\Users\TC 4DM1N\.gemini\antigravity`, `C:\Users\TC 4DM1N\.gemini\bin\agy.exe`, `D:\PROJI\New folder\Remotion` (termasuk `node_modules` & source code) | Aplikasi kerja utama dan workspace yang sedang aktif digunakan. |
| **Folder & Data Pribadi / Pekerjaan** | `C:\Users\TC 4DM1N\Documents`, `Pictures`, `Desktop`, `Music`, `Videos`, `Downloads\BERKAS ADAM`, `Downloads\berkas kerja`, `D:\DATA MAGANG`, `D:\Foto Udara BPN Kolaka`, `D:\calu\Documents`, `D:\AI\Microstok`, `C:\xampp\htdocs` | Data pribadi, dokumen magang/BPN, tugas kuliah, dan aset karya Anda. Hanya boleh disentuh/diseleksi langsung oleh Anda. |
| **Profil Login & Kredensial Browser** | `Chrome\User Data\*\Bookmarks`, `Login Data`, `Cookies`, `AppData\Roaming\Mozilla\Firefox\Profiles` | Menyimpan bookmark, sesi login, dan password tersimpan Anda. |
| **Layanan Keamanan & Driver** | `SecurityHealth`, `MsMpEng` (Windows Defender), `RtkAudUService` (Realtek Audio) | Menjaga keamanan sistem dan fungsi audio laptop. |
