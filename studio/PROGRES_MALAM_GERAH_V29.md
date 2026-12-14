# Malam Gerah masuk kantor riset · versi 29

14 Desember 2026.

## Integrasi

- Map Malam Gerah berada di slot kedua kategori Lingkungan & bahasa, bersama KarhutlaPulse. Tetap tiga lemari, sekarang lima riset.
- Map memakai kertas biru malam, tinta gading dan aksen tembaga. Animasi ambil dan kembali memakai jalur map yang sudah ada.
- Halaman ringkasan lokal memuat pertanyaan, cakupan, grafik, metode, keterbatasan dan sumber. Tombol Jelajahi Malam Gerah membuka https://malam-gerah.vercel.app/ di tab baru.
- Monitor menyediakan akses langsung; buku metode dan telepon memuat Malam Gerah dengan tiga pertanyaan.
- Aset grafik SVG lokal tetap tajam pada layar beresolusi tinggi; kantor tidak bergantung pada pemuatan dashboard eksternal.

## Verifikasi isi

Situs dan kedua endpoint data publik diakses langsung pada tanggal ini. Data `data/strict.json` memuat 60 malam terverifikasi dan satu awal episode. `data/sensitivity.json` memuat 180 malam dan 40 awal episode; pada jatah 10%, V1 B dan V2 masing-masing menemukan 12 kejadian melalui 18 pilihan. Rentang evaluasi 1 Januari–30 November 2026.

Kedua populasi beririsan dan tidak dijumlahkan. Ringkasan mempertahankan status bukti terbatas dan sifat penelitian historis satu stasiun. Metode diperiksa terhadap `malam-gerah/v2/RESULTS.md` dan kontrak data V2. Tidak mengubah website maupun hasil penelitian Malam Gerah.

## Bug yang ditemukan saat integrasi

Proyeksi area klik bingkai masih mengasumsikan satu riset non-embedded sama dengan satu bingkai fisik. Penambahan riset kelima menghasilkan elemen bingkai null dan menghentikan pemuatan 3D. Sekarang area klik dihitung dari tiga kabinet dan `drawerSlug`, sehingga beberapa riset dapat berbagi kategori.

Warna aksen terang map juga dipisahkan dari aksen halaman ringkasan yang berlatar terang. Pemilihan cadangan telepon memakai slug Rupiah, bukan indeks array yang berubah saat katalog bertambah.

## Validasi

- Empat fixture katalog lulus, termasuk penambahan proyek, perubahan keanggotaan dan penolakan kategori tidak valid.
- Build mandiri berhasil: empat halaman arsip dan bundle BodyPerformance.
- Pengujian browser lulus: 12 perjalanan map, monitor, buku metode dan 12 jawaban telepon pada desktop, poster, emulasi HP serta tablet. Tidak ada pageerror. Bukti: `qa-malam-gerah-v29.json`.
- Localhost: http://127.0.0.1:8771/?v=29.

Pengujian mobile/tablet memakai emulasi Edge, bukan perangkat fisik pengguna.

## Publikasi

Commit aplikasi `4dad24a` sudah terbit melalui [workflow 49223915942](https://github.com/fahrezakautsar9-cpu/arich-research/actions/runs/49223915942). Seluruh langkah deploy berhasil.

[Kantor publik versi 29](https://fahrezakautsar9-cpu.github.io/arich-research/?v=29) diperiksa kembali dengan emulasi tablet: mode 3D aktif, tap laci dan map Malam Gerah, halaman studi terbuka, tautan dashboard benar, lalu map kembali ke laci. Tidak ada pageerror. Bukti: `qa-public-malam-v29.json`.
