# Pemeriksaan Manusia & organisasi dan Ekonomi & pasar

12 Desember 2026

## Bug yang berhasil diulang

Area klik gagang mengikuti gerakan hover laci sejauh 4 mm. Saat kursor diam sangat dekat tepi area itu, gerakan laci membuat area klik bergeser melewati kursor. Browser mengirim pointerleave, laci kembali, lalu area klik berada di bawah kursor lagi dan browser mengirim pointerenter. Siklus berlanjut selama kursor tetap pada batas tersebut.

Pengujian pada v13 menemukan enam posisi pemicu pada kategori Manusia & organisasi dan Ekonomi & pasar. Pada tepi kanan Manusia & organisasi, kursor 0,25 piksel CSS di dalam poligon menghasilkan 22 event masuk/keluar dalam 650 ms. Ekonomi & pasar pada posisi setara menghasilkan 22 event. Di tepi bawah, jumlah event masing-masing 10 dan 27.

Gerakan hover map juga menggeser area kliknya sejauh 6 mm. Setelah laci Ekonomi & pasar terbuka dan fokus berpindah lewat Tab, tujuh posisi di dekat tepi bawah map Rupiah menghasilkan 7–35 event masuk/keluar dalam 650 ms tanpa gerakan kursor tambahan. Escape menutup pemilihan map sehingga rangkaian hover berakhir.

Pada pengujian ini, kategori terbuka tetap sama. Gerakan hover berulang dapat diamati sebagai cacat visual. Pengujian belum mereproduksi rangkaian pembukaan penuh baru tanpa aktivasi pengguna.

## Perubahan scene

Agen scene menstabilkan bidang klik gagang terhadap gerakan hover fisik. Bidang tetap mengikuti pembukaan laci dan kamera. Bidang klik map mengabaikan offset hover map dan laci, sementara proyeksi publik untuk perjalanan berkas tetap mengikuti geometri fisik.

Dengan pemisahan koordinat tersebut, gerakan kecil tetap terlihat ketika kursor memasuki objek dan sasaran klik tetap berada pada posisi yang konsisten selama hover.

## Bukti

- `qa-category-v14.json` mencatat perjalanan Salifort, BodyPerformance dan Rupiah melalui klik map 3D, baca, kembali ke laci, lalu tutup. Ketiga perjalanan serta keadaan setelah penutupan lulus tanpa kesalahan halaman.
- `qa-category-edge-v14.json` mencatat enam posisi gagang yang memicu pengulangan sebelum perbaikan.
- `qa-category-file-edge-v14.json` mencatat tujuh posisi dekat tepi map Rupiah yang memicu pengulangan sebelum perbaikan.
- `qa-category-edge-fixed-v14.json` mencatat nol posisi gagang yang mengulang pada 56 sampel setelah perubahan. Pemeriksaan memuat scene dari source baru melalui route lokal browser, dengan bagian situs lainnya dari build localhost.
- `qa-category-file-edge-fixed-v14.json` mencatat nol posisi dekat tepi map yang mengulang pada 56 sampel setelah perubahan. Kedua pemeriksaan perbaikan mencatat nol kesalahan halaman.

Harness ada di `qa_category_bugs_v14.py`. Sampel mencakup empat tepi poligon dengan tujuh jarak subpiksel dari tepi untuk masing-masing kategori. Browser desktop memakai animasi normal pada WebGL, kursor asli Playwright, dan jendela 1440 × 900.
