# Interaksi monitor, meja dan gagang laci

12 Desember 2026. Integrator bekerja bersama agen kamera, agen panel dan agen QA.

## Perilaku

Monitor mendapat permukaan layar aktif dengan perubahan cahaya singkat. Klik monitor membawa kamera mendekat selama sekitar 650 ms. Setelah kamera tiba, empat pilihan dashboard muncul dengan transisi panel 280 ms dan kemunculan kartu bertahap. Daftar memakai warna charcoal, teks cream dan aksen bronze.

Klik buku di meja membawa kamera ke sudut pandang mendekati atas meja. Empat catatan metode tampil sebagai kartu kertas, dua kolom pada desktop dan satu kolom pada ponsel. Saat ditutup, panel meredup dahulu lalu kamera dan posisi panorama kembali ke keadaan sebelum objek dipilih. Fokus keyboard kembali ke objek asal. Escape dan klik latar memakai jalur penutupan yang sama.

Mode poster mendekatkan gambar ke objek yang dipilih sebelum panel muncul. Sudut pandang atas meja berasal dari kamera 3D. Reduced motion memindahkan posisi dan menampilkan isi secara langsung.

Kontrol Tutup laci menggunakan area sentuh minimal 44 piksel pada posisi gagang. Label kecil berada di bawahnya dan mengikuti proyeksi handle ketiga laci. Posisi diperbarui selama laci terbuka dan menyesuaikan geser panorama serta resize. Pada poster, posisi berasal dari bidang muka laci.

## Integrasi

office-scene.js menyediakan focusRoomObject, restoreRoomObject, setMonitorPower dan getCloseDrawerAnchor. studio.js memegang urutan kamera dan dialog, penundaan interaksi selama gerak, posisi kontrol gagang serta pemulihan panorama. room-objects.js mengatur masuk/keluar panel, fokus dan pemuatan stylesheet pertama. Semua sumber memakai versi cache 11 untuk preview.

## Pengujian

Pengujian terisolasi panel membuktikan empat kartu tiap jenis, tautan dashboard, klik tutup berulang, penutupan lewat Escape, pembukaan selama penutupan, reduced motion dan pemulihan fokus. Pengujian terisolasi scene membuktikan monitor aktif/padam dan koordinat gagang yang valid.

Delapan skenario integrasi lulus. Monitor dan metode diuji pada poster serta WebGL desktop dengan gerak normal dan ponsel emulasi 390 × 844 dengan reduced motion. Kamera bergerak sebelum panel monitor muncul, layar menyala lalu padam, dan pose kamera serta fokus kembali ke objek asal. Selisih proyeksi sesudah pemulihan di bawah 2 piksel CSS. Petunjuk ketiga gagang dapat diklik pada keempat kombinasi mode dan ukuran layar. Bukti ada di qa-room-focus.json dan ROOM_FOCUS_QA.md.

Pemeriksaan visual menemukan sisa animasi penutupan beropacity 0 masih menempel setelah panel dibuka kembali. Efek animasi sekarang dilepas saat selesai. Pemeriksaan tambahan menunggu panel selesai masuk, kemudian memastikan opacity kembali 1. Screenshot akhir metode menampilkan kartu di atas meja yang terlihat, dan screenshot gagang ponsel menunjukkan petunjuk tepat di bawah handle.

Regresi BodyPerformance ke meja, membaca tiga studi lain ketika Body diparkir, serta kembali ke slot asal lulus dengan selisih slot 0,0 piksel CSS. Bukti ada di qa-room-desk-regression.json. Monitor dan metode juga diuji dengan atlas malam yang sudah diterapkan, tanpa pageerror atau error shader, tercatat pada qa-room-focus-night.json.

Preview lokal tersedia di http://127.0.0.1:8771/?v=11. Pemeriksaan ponsel memakai emulasi. Pada mode poster, pendekatan objek menggunakan zoom gambar. Sudut kamera meja dari atas tersedia pada mode 3D.
