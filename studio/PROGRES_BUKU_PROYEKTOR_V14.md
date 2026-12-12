# Buku fisik untuk proyektor KarhutlaPulse

12 Desember 2026

Scene menyediakan jalur `focusRoomObject('projector')` yang mendekati buku yang sudah ada, menunggu sejenak dan membuka sampul linen melalui engselnya. Empat sudut awal panel memakai halaman buku yang sama dengan jalur metode. Posisi sumber dapat diminta melalui `getRoomObjectQuad('projector')`.

Dua bidang asetat transparan ditempatkan di atas halaman. Batas tipis dan dua tanda silang menunjukkan pergeseran lembar atas. Judul halaman berubah menjadi KarhutlaPulse selama proyektor aktif. Bidang fisik ini terlihat saat sampul membuka, sebelum panel baca menutupi buku, dan saat panel kembali ke buku. Bayangan, meja dan buku tetap memakai scene siang–malam yang sudah ada.

`setTransparencyProjection({labelIndex,alignment})` menerima indeks label 0–2 dan keselarasan 0–1. Lembar atas bergeser sepanjang 35 mm dari posisi belum sejajar ke posisi sejajar. Label awal tercetak pada asetat bawah. Memanggil metode dengan `null` menyembunyikan asetat dan mengembalikan judul Catatan metode. Pembaruan keselarasan mengubah posisi geometri. Tekstur judul dan label diperbarui ketika isinya berubah.

## Pemeriksaan

`python studio/qa_projector_book_scene.py` memuat sumber scene melalui route browser agar dapat diuji sebelum build integrasi. Uji desktop dengan gerak normal dan ponsel emulasi reduced motion lulus. Sudut proyektor sama persis dengan sudut halaman metode, keselarasan 0, 0,5 dan 1 diterapkan, serta sampul kembali tertutup setelah keluar. Kedua varian mencatat nol kesalahan halaman.

Bukti ada pada `qa-projector-book-scene.json`, `qa-projector-book-desktop.png` dan `qa-projector-book-mobile.png`. Screenshot desktop ditinjau untuk memastikan asetat berada di atas halaman dan judul serta penanda terbaca. Pengujian ini mencakup sumber scene. Integrator memeriksa perjalanan lengkap dari bacaan KarhutlaPulse dan kembali, termasuk urutan panel serta pemulihan fokus.

## Regresi preview final

`python studio/qa_v14_regression.py` menguji build v14 pada jam perangkat simulasi 20.00 WIB dengan animasi normal. Suasana malam dipastikan melalui bobot malam yang sudah diterapkan pada scene. Proyektor membuka buku, menyelaraskan lembar hingga posisi fisik 1, kemudian menutup panel dan sampul. Asetat dibersihkan serta monitor tetap padam. Tidak ada kesalahan halaman. Screenshot `qa-v14-projector-night.png` ditinjau untuk keterbacaan jalur, jumlah kecil 82 entri, dan label di luar pita.

Pengujian berikutnya membawa BodyPerformance ke meja, membaca map fisiknya, kembali melalui Escape dari iframe, membaca ketiga studi lain selama map berada di meja, lalu mengembalikannya ke slot asal. Selisih kotak target slot 0,0 piksel CSS. Semua perjalanan berlangsung pada 3D malam dengan gerakan normal tanpa lembar transisi tertinggal atau kesalahan halaman.

Bukti gabungan tersimpan pada `qa-v14-regression.json`. Pemeriksaan ini melengkapi pengujian area klik yang mencatat dan mengoreksi pengulangan hover di tepi kategori Manusia & organisasi serta Ekonomi & pasar.
