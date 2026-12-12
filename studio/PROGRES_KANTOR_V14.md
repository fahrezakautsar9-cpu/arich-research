# Proyektor KarhutlaPulse dan perbaikan kategori

12 Desember 2026

Preview tersedia di [localhost v14](http://127.0.0.1:8771/?v=14). Tim membagi pekerjaan antara lembar transparansi, buku fisik beserta area klik, dan QA kategori. Integrator menangani akses dari buku dan bacaan, pemulihan kamera, riwayat browser serta build.

## Cara mencoba

1. Klik buku metode di meja. Di bagian KarhutlaPulse pilih **Buka proyektor transparansi**. Panel metode masuk kembali ke halaman buku. Sampul tetap terbuka selama lembar transparansi keluar dari halaman yang sama.
2. Pilih label awal **Negatif**. Ada 11.566 entri, dengan tujuan 1.299 netral, 10.185 negatif dan 82 positif.
3. Seret lembar langsung, gunakan slider, atau tekan **Sejajarkan lembar**. Tanda registrasi bertemu secara bertahap. Jumlah entri tetap selama gerak. Coba juga label Netral dan Positif.
4. Tekan **Tutup** atau Escape. Lembar menyusut kembali ke buku, asetat masuk bersama halaman, sampul menutup dan kamera kembali.
5. Alternatif akses tersedia melalui **Pilihan studio → Proyektor · KarhutlaPulse** atau **Buka proyektor** di bar bacaan KarhutlaPulse. Setelah ditutup dari bacaan, URL dan posisi gulir kembali. Back browser mengembalikan map ke kategorinya.

## Buku dan diagram

Dua bidang asetat transparan diletakkan tepat di atas halaman buku 3D. Lembar atas bergeser hingga 35 mm menurut posisi kontrol. Opasitas mengikuti sudut pembukaan sampul sehingga lembar mengikuti buku saat membuka dan menutup. Tekstur nama label diperbarui hanya ketika label berubah.

Gerak panel memakai empat sudut halaman buku sebagai asal dan tujuan. Pembukaan berlangsung 900 ms setelah kamera mendekat dan sampul terbuka. Penutupan berlangsung 750 ms sebelum sampul menutup. Penyelarasan otomatis memakai gerak 1.050 ms. Pengunjung bisa mengatur posisi sendiri melalui drag atau keyboard.

Diagram mengambil matriks yang sama dengan meja bukti. Ketebalan tiap cabang proporsional terhadap total label awal. Tiap tujuan memiliki angka dan baris tabel tersendiri agar cabang kecil seperti 82 entri tetap terbaca. Tabel menjadi tampilan utama pada poster dan reduced motion.

Bidang baca memakai HTML dan diagram SVG yang diproyeksikan dari halaman buku. Asetat pada buku memakai geometri 3D. Preview ini menempatkan pengalaman pada buku dan bidang baca, dengan pengujian ponsel melalui emulasi.

## Pemicu gerak berulang di dua kategori

Pengujian kali ini memeriksa tepi area klik ketika kursor berhenti di sana. Pada Salifort dan Rupiah, gerak hover memindahkan area klik yang memicunya. Kursor yang tetap diam kemudian dianggap masuk dan keluar area itu berulang kali. Pada satu kasus Rupiah, muncul sampai 27 event masuk–keluar selama 650 ms. Pada map Rupiah yang terbuka, gejala serupa menghasilkan 7–35 event selama 650 ms. Escape menutup isi laci sehingga gerak map ikut berhenti.

Area klik kini diproyeksikan dari posisi dasar benda. Mesh tetap memberi respons gerak lembut, sementara area klik mengikuti gerak utama kamera dan pembukaan laci. Perhitungan posisi berkas untuk transisi membaca tetap memakai posisi fisik berkas.

Pemeriksaan v13 sebelumnya berpusat pada keadaan tertutup setelah satu klik di tengah target. Pemeriksaan tepi kali ini memperluas cakupan ke keadaan hover dan isi laci terbuka. Jejak menunjukkan kategori tetap sama ketika efek hover berulang. Temuan ini menjelaskan gerak bolak-balik tanpa sentuhan yang berhasil direproduksi.

## Bukti verifikasi

- Build dan pemeriksaan sintaks modul utama lulus.
- `qa-transparency-projector.json` mencakup tiga varian desktop/ponsel, ketiga baris matriks, jumlah cabang, batas diagram, drag, keyboard, angka tetap selama gerak, Escape dan buka ulang.
- `qa-projector-book-scene.json` memeriksa sudut halaman, keselarasan asetat, judul buku dan pemulihan sampul pada desktop normal serta ponsel reduced motion.
- `qa-projector-integration.json` memeriksa akses dari menu, perpindahan dari panel buku, ketiga pilihan label, posisi baca 180 piksel, URL dan Back browser pada desktop 3D normal serta poster ponsel reduced motion.
- `qa-room-focus.json` memeriksa transisi monitor/buku dan gagang pada desktop/ponsel serta 3D/poster.
- `qa-v14-regression.json` memeriksa proyektor pada pencahayaan malam yang sudah diterapkan, penyelarasan asetat fisik, penutupan buku dan pembersihan keadaan. BodyPerformance juga melewati perjalanan meja, pembacaan ketiga studi lain dan kembali ke slot asal dengan selisih 0,0 piksel CSS. Kedua pemeriksaan mencatat nol kesalahan halaman.
- Pengujian tepi membandingkan sumber sebelum dan sesudah perbaikan melalui route browser lokal. Setelah perbaikan, 56 sampel tepi gagang dan 56 sampel tepi map mencatat nol pengulangan. Perjalanan baca Salifort, BodyPerformance dan Rupiah juga lulus. Rincian nama berkas JSON tersedia pada laporan QA kategori.

Gerakan bolak-balik hover berhasil direproduksi sebelum perbaikan. Pembukaan penuh kategori baru tanpa aktivasi pengguna belum tereproduksi pada pengujian ini.

Rincian tim ada pada [modul transparansi](PROGRES_PROYEKTOR_KARHUTLA_V14.md), [buku 3D](PROGRES_BUKU_PROYEKTOR_V14.md) dan [QA kategori](PROGRES_KATEGORI_V14.md).
