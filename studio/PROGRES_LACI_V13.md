# Perbaikan gerak laci v13

12 Desember 2026. Tim menelusuri laporan laci bergerak kembali setelah ditutup. Pengujian awal menggunakan gerakan normal pada desktop 3D dan jendela uji terpisah.

## Dua kondisi yang terbukti

Pada v12, menutup laci mengembalikan fokus ke tombol kategori. Event fokus memanggil efek hover fisik sehingga laci bergeser 4 mm selama sekitar 180 ms sesudah kantor kembali berstatus siap. Jejak input menunjukkan fokus programatis pada 5.381 ms, diikuti pembaruan posisi hingga 5.570 ms tanpa klik berikutnya. Pemeriksaan posisi target sebelum dan sesudah interval diam gagal.

Ada kondisi kedua pada pembatalan pendekatan kamera. Klik kategori Salifort, tunggu 100 ms, lalu tekan Escape. Setelah 1.800 ms, atribut scene menunjukkan Salifort terbuka sementara tombol Tutup tersembunyi dan kantor berstatus siap. Penyebabnya adalah operasi lama melanjutkan `scene.open()` setelah kamera selesai dipercepat oleh pembatalan. Pemeriksaan ID operasi sebelumnya baru dilakukan sesudah seluruh `prepareDrawer()` selesai.

## Perubahan

`studio/public/office-scene.js` memisahkan fokus keyboard dari efek hover fisik. Fokus mendapat garis melalui CSS. Pointer yang meninggalkan gagang mengakhiri hover walaupun gagang masih menjadi elemen fokus. Hint kategori memuat nama kategori. Scene juga menyediakan `getEditorialQuad()` untuk bidang kertas di meja.

Integrator memperbaiki `prepareDrawer()` di `studio/public/studio.js` dengan pemeriksaan ID operasi setelah pendekatan kamera, sebelum membuka laci. Penutupan yang sudah berjalan dibagikan lewat promise yang sama agar aktivasi ganda tidak menjalankan dua rangkaian pemulihan kamera dan fokus.

## Bukti pemeriksaan

- Tiga kategori desktop 3D dengan gerakan normal masing-masing dibuka dan ditutup sekali, lalu dibiarkan 15 detik. URL, status tertutup dan posisi target tetap stabil.
- Tiga kategori poster dengan emulasi sentuh masing-masing melewati siklus yang sama dan interval diam 15 detik.
- Escape pada 100 ms pertama pendekatan kamera lulus pada ketiga kategori. Laci tetap tertutup dan tombol Tutup tersembunyi. Bukti `qa-drawer-cancelled.json`.
- Harness `qa_drawer_idle.py` mencatat input asli, perubahan kategori terbuka, URL dan posisi target. Versi terakhir juga mendeteksi perubahan posisi sesaat selama interval diam melalui MutationObserver.
- Uji 30 siklus desktop 3D dengan gerakan normal lulus. Masing-masing kategori melewati sepuluh siklus buka–tutup, disusul interval diam 15 detik per siklus. Observer memeriksa perubahan posisi sesaat selama diam, dan hasil akhir memeriksa posisi target, URL serta kategori terbuka. Seluruhnya stabil dan tidak ada page error. Bukti `qa-drawer-live-endurance.json`.
- Pengulangan cepat sepuluh siklus per kategori pada desktop 3D serta poster sentuh lulus dengan interval diam 1,5 detik. Termasuk tiga pembatalan awal, hasilnya 63 pemeriksaan lulus. Bukti `qa-drawer-repeat.json`.
- Observasi gagal sebelum perubahan dirangkum pada `qa-drawer-before.json` berdasarkan jejak pengujian awal.

Gejala persis tiga kali pembukaan penuh tanpa sentuhan belum terlihat pada percobaan awal. Dua kondisi di atas dapat diulang sebelum perubahan dan dipakai sebagai dasar koreksi. Pemeriksaan ponsel menggunakan emulasi browser.
