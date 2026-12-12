# Progres meja BodyPerformance dan waktu kantor

12 Desember 2026. Pelaksanaan oleh integrator bersama agen animasi, agen pencahayaan dan agen QA.

## Hasil integrasi awal

Pembaca BodyPerformance memiliki tombol Taruh di meja. Halaman menyusut kembali ke bidang kertas, map dibawa menuju meja dengan kamera mengikuti, dan kontrol Baca studi serta Kembalikan ke laci tersedia sesudah map mendarat. Membaca dari meja memberi tombol Kembali ke meja. Saat dikembalikan, map memakai laci serta urutan slot katalog yang sama.

Posisi prototipe satu map menggunakan ruang antara buku linen dan keyboard. Skala map di meja 0,72 dari pose berkas yang diangkat, agar sesuai ruang bebas yang diukur pada furnitur saat ini. Ukuran ini disiapkan ketika sampul fisik masih tersembunyi di balik pembaca. Selama lintasan udara pergi dan kembali ukurannya konstan, terbukti pada 134 sampel frame. Ini keputusan penyesuaian untuk prototipe. Kamera mendekat dari sisi yang membuat judul terbaca tegak. Jumlah slot meja pada tahap ini satu, sesuai cakupan uji BodyPerformance.

Pemilik map dicatat terpisah dari pose laci. Membuka studi lain tidak mengembalikan Body ke laci secara otomatis. Sesi tab menyimpan berkas yang sudah selesai ditempatkan. Tombol Escape selama transfer menyelesaikan gerak sebelum posisi logis diperbarui. Back dari iframe dibantu bridge same-origin yang sudah ada.

## Pencahayaan

Jam lokal perangkat menentukan bobot malam. Fajar 05.30–06.00, siang 06.00–17.30, senja 17.30–18.00 dan malam 18.00–05.30. Render malam 4K dan seluruh tujuh atlas malam telah selesai dan terpasang pada build lokal. Draft memperlihatkan jendela biru gelap, lampu hangat dan label kategori yang terbaca. Pembaruan cahaya ditahan selama operasi pembaca dan transfer berkas.

## Pemeriksaan

Fixture katalog empat kasus dan pemeriksaan sintaks integrator lulus. Uji visual agen animasi membuktikan posisi map di meja, klik map, tetap terparkir saat laci lain dibuka, serta kembali ke kategori asal tanpa pageerror. QA poster, 3D dan emulasi ponsel lulus. Pemeriksaan akhir malam juga selesai.

## Hasil pengujian siang

Poster desktop, WebGL desktop reduced motion, poster ponsel emulasi, WebGL ponsel emulasi dan WebGL desktop animasi normal lulus perjalanan parkir–baca–kembali. Ketiga studi lain lulus saat BodyPerformance diparkir. Selisih kotak klik slot asal 0,0 piksel CSS pada pengujian WebGL terintegrasi. Escape pada kedua arah, reload, perpindahan poster/3D dan pengembalian melalui poster juga lulus tanpa pageerror. Bukti ada di qa-desk-night.json dan qa-desk-constant-scale.json.

## Hasil akhir malam dan preview

Preview tersedia di http://127.0.0.1:8771/?v=10. Buka kategori Manusia & organisasi, pilih BodyPerformance, lalu Taruh di meja. Klik map fisik atau Baca studi untuk membacanya lagi. Kembali ke meja mengembalikan fokus pada map yang diparkir. Kembalikan ke laci memasukkannya ke slot semula.

Render asli malam berukuran 3840 × 2160, 9.978.807 byte. Model malam setelah pengemasan berukuran 14.953.788 byte. Model siang dan malam cocok pada seluruh 14 node, transform, geometri, indeks serta UV. Bukti ada di qa-night-uv.json. Satu geometri dipakai saat berjalan; geometri model malam yang dimuat untuk mendapatkan tekstur dilepas setelah teksturnya diambil. Pada kunjungan malam model dasar siang dan paket tekstur malam tetap perlu dimuat.

Uji browser nyata melalui Edge headless membuktikan paket model malam ditunda saat siang. Pergantian jam menjadi malam selama map dibawa ditahan sampai mendarat. Pencahayaan malam dan poster malam berhasil diterapkan, lalu kembali ke siang pada kedua mode tanpa pageerror atau error shader. Lihat qa-night-final.json. Perjalanan map kembali ke slot dan ketiga studi lain lulus pada WebGL malam, dengan selisih kotak slot 0,0 piksel CSS. Poster ponsel malam serta campuran senja 0,5 pada poster dan 3D juga lulus, tercatat di qa-night-roundtrips.json.

Escape pada halaman yang sedang menyusut dan klik ganda pada tindakan parkir serta pengembalian lulus. Pemeriksaan ini terdapat di qa-desk-early-transfer.json. Screenshot akhir tersedia pada qa-night-body-desk-final.png, qa-night-live-final.png dan qa-night-poster-final.png.

Pengujian ponsel menggunakan emulasi 390 × 844. Perangkat ponsel fisik dan sesi panjang lintas malam belum diperiksa. Cahaya dinamis dan atlas browser masih dapat berbeda sedikit dari render Cycles. Tahap ini menyediakan satu map di meja. Posisi sela buku dan keyboard dipilih untuk menyesuaikan furnitur yang tersedia.
