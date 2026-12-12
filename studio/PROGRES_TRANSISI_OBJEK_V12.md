# Panel dari layar dan buku

12 Desember 2026. Integrator bersama tim kamera, panel dan QA mengerjakan penyambungan panel dengan permukaan objek kantor.

## Gerak

Monitor menyala selama kamera mendekat sekitar 850 ms. Kamera berhenti sejenak sebelum panel dashboard membesar dari empat sudut bidang layar selama 900 ms. Isi kartu muncul bertahap pada bagian akhir gerak. Saat ditutup, panel menyusut ke layar selama 750 ms, kemudian layar padam dan kamera kembali.

Untuk metode, kamera mendekati buku dan sampul linen terbuka melalui engsel kiri selama 650 ms. Halaman cream tampak di dalam buku. Empat sudut halaman menjadi awal perpindahan kartu metode ke ukuran baca. Saat ditutup, kartu masuk kembali ke halaman, sampul menutup, lalu kamera mundur. Gerak sampul dilakukan pada geometri 3D saat berjalan.

Mode gambar menggunakan empat sudut hotspot objek yang sudah ditransformasikan ke viewport. Reduced motion menampilkan posisi akhir dengan fokus yang sesuai.

## Integrasi dan pemeriksaan

Proyeksi panel memakai quadTransform dari document-flight.js. Koordinat layar diterjemahkan ke bidang lokal dialog sebelum animasi. Posisi penutupan dihitung ulang dari objek, termasuk jika jendela berubah ukuran. Animasi yang selesai melepaskan efeknya agar pembukaan berikutnya tetap terlihat.

Pengujian scene membuktikan sampul bergerak selama sekitar 650 ms setelah kamera dan jeda. Panel cocok dengan bidang sumber pada awal transisi. Pengujian terisolasi mencatat selisih sudut sekitar 0,11 piksel CSS. Dua belas siklus integrasi pada 3D desktop, poster desktop dan 3D ponsel emulasi membuktikan ukuran panel berubah selama perjalanan, sampul terbuka sebelum panel, dan keadaan kembali ke buku tertutup serta monitor padam. Escape saat panel membesar dan pembukaan berulang juga lulus tanpa efek animasi tertinggal.

Regresi suasana malam dan perjalanan BodyPerformance ke meja lalu kembali lulus. Ketiga studi lain dapat dibaca ketika BodyPerformance berada di meja. Selisih kotak slot asal tetap 0,0 piksel CSS. Bukti ada pada qa-room-origin-regression.json, qa-room-origin.json dan ROOM_ORIGIN_QA.md.

Peninjauan visual menyesuaikan jarak pendekatan monitor supaya bidang layar awal lebih kecil daripada panel baca. Dengan begitu perpindahan memperlihatkan panel membesar keluar dari kaca. Durasi pendekatan tetap 850 ms.

Preview tahap ini menggunakan http://127.0.0.1:8771/?v=12. Gerak sampul fisik memakai mode 3D. Mode poster memakai proyeksi gambar, dan pemeriksaan ponsel menggunakan emulasi.
