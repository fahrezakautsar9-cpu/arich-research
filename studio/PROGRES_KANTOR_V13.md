# Preview kantor v13

12 Desember 2026

Preview lokal tersedia di [localhost versi 13](http://127.0.0.1:8771/?v=13). Tim mengerjakan interaksi laci, petunjuk ruang, dan meja redaksi Salifort secara paralel. Integrator menangani navigasi dari pembaca ke meja dan penggabungan hasil.

## Cara mencoba

1. Buka satu kategori, lalu tutup melalui gagangnya. Biarkan kursor di tempat selama 15 detik. Coba kategori lain dan pembatalan dengan Escape saat kamera mendekat.
2. Buka Salifort lalu pilih **Ke meja redaksi** di bar pembaca. Kamera mendekati meja dan draf membesar dari bidang kertas di meja.
3. Pilih **Lihat bukti** pada sudut kertas. Periksa 14.999 baris mentah, 11.991 baris unik dan 3.008 baris duplikat persis.
4. **Pertahankan “karyawan”** menjelaskan pengenal individu yang dibutuhkan untuk mendukung klaim tersebut. **Revisi kalimat** mencoret kata dengan pensil dan menampilkan kalimat yang didukung hitungan.
5. Tutup draf untuk kembali ke posisi baca sebelumnya. Tombol Back browser juga mengembalikan map ke kategorinya. Meja redaksi bisa dibuka langsung dari **Pilihan studio**.

## Perbaikan laci

Pengujian menemukan operasi pembukaan yang masih melanjutkan pekerjaan sesudah dibatalkan. Pemicu yang bisa diulang adalah klik laci, tunggu 100 ms, lalu tekan Escape ketika kamera mendekat. Pada v12, kamera lama selesai dan memanggil pembukaan laci sesudah kantor sudah kembali ke keadaan diam. Pemeriksaan ID operasi sekarang dilakukan sesudah kamera selesai dan sebelum perintah buka.

Pemulihan fokus ke gagang juga memicu gerakan hover fisik sepanjang sekitar 180 ms. Fokus keyboard sekarang memakai penanda visual. Hover fisik dibersihkan saat penutupan. Permintaan tutup yang datang bersamaan bergabung dalam operasi penutupan yang sama.

Gejala persis tiga pembukaan penuh berturut-turut yang dilaporkan pemilik belum terulang pada pengujian otomatis. Dua jalur cacat di atas berhasil direproduksi dan diperbaiki. Bukti pengujian diam dan pembatalan tercatat pada laporan QA laci.

## Petunjuk lebih ringkas

**Pilih laci** muncul dekat gagang pertama yang terlihat, lalu hilang setelah satu laci berhasil dibuka. Penanda berlaku untuk satu sesi tab. **Tutup** tampil dekat gagang ketika diarahkan atau difokuskan pada desktop dan selama laci terbuka pada perangkat sentuh. Sasaran kontrol berukuran 64 × 44 piksel CSS.

Instruksi rutin tersedia melalui status pembaca layar. Bantuan **Cara menjelajah** tersedia di menu kantor. Pesan pemuatan dan kesalahan masih terlihat saat relevan.

## Meja redaksi

Draf memakai snapshot hitungan yang sama dengan meja bukti Salifort. Revisi menghasilkan satu coretan meski tombol ditekan berulang. Pensil mengikuti posisi kata pada lembar. Membuka draf lagi memulai pemeriksaan baru.

Dialog mengikuti proyeksi empat sudut bidang meja saat membuka dan menutup. Kamera mendekat terlebih dahulu. Setelah ditutup dari bacaan Salifort, posisi gulir, URL dan fokus kembali ke pembaca. Saat dibuka dari menu kantor, kamera kembali ke ruang. Perubahan riwayat selama draf terbuka diselesaikan setelah draf dikembalikan.

Lembar dan pensil memakai elemen HTML yang diproyeksikan ke bidang meja, dengan kontrol sentuh dan keyboard. Ponsel diuji melalui emulasi. Bentuk kertas lentur dalam geometri 3D dan pengujian pada ponsel fisik belum menjadi bagian preview ini.

## Bukti verifikasi

- Build lokal dan empat pengujian katalog lulus.
- Pemeriksaan sintaks JavaScript untuk integrator, petunjuk dan modul redaksi lulus.
- `qa-editorial-desk.json` memeriksa bukti, revisi tunggal, reset, keyboard, Escape dan fokus modul.
- `qa-editorial-integration.json` memeriksa masuk dari menu serta bacaan, pemulihan gulir 250 piksel, URL, Escape dan Back browser pada desktop 3D normal dan poster ponsel reduced motion. Simulasi kegagalan pemuatan data lalu mencoba ulang juga lulus.
- `qa-room-focus.json` memeriksa monitor, buku dan kontrol gagang pada empat kombinasi desktop/ponsel serta 3D/poster.
- `qa-v13-desk-regression.json` memeriksa BodyPerformance di meja, ketiga studi lain, serta pengembalian slot pada suasana malam. Selisih posisi slot 0,0 piksel CSS pada 3D.
- `qa-drawer-repeat.json` mencatat 60 siklus buka–tutup dengan jeda diam 1,5 detik pada desktop 3D dan poster sentuh, serta tiga pembatalan pendekatan.
- `qa-drawer-live-endurance.json` mencatat 30 siklus desktop 3D dengan animasi normal, sepuluh untuk setiap kategori. Setiap penutupan diikuti 15 detik tanpa input. Seluruh siklus stabil tanpa kesalahan halaman. Pengamat posisi juga memeriksa gerakan sesaat selama interval diam.

Catatan tim tersedia dalam [perbaikan laci](PROGRES_LACI_V13.md), [petunjuk minimalis](PROGRES_PETUNJUK_MINIMAL_V13.md) dan [meja redaksi Salifort](PROGRES_MEJA_REDAKSI_SALIFORT.md).
