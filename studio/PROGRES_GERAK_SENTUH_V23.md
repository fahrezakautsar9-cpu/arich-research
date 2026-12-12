# Gerak sentuh lebih halus — v23

Kamera panorama serta kamera landscape sekarang memakai penyaringan gerak 24 ms. Saat jari dilepas, kecepatan terakhir meluruh secara eksponensial dengan konstanta 170 ms. Kecepatan dibatasi agar flick cepat tetap terkendali. Menyentuh ruang lagi menghentikan momentum. Gerak berhenti saat batas panorama tercapai, halaman disembunyikan, jendela kehilangan fokus, atau orientasi berubah. Tidak ada loop render tambahan saat ruang diam.

Laci kini memperlihatkan gerak keluar selama jari menarik bagian depannya. Perjalanan pratinjau dibatasi 72% agar perpindahan menuju tampilan kategori tetap terkendali. Tarikan yang cukup jauh dilanjutkan dengan pembukaan laci, sedangkan tarikan pendek atau pointer cancel mengembalikannya.

Gagang laci mengikuti sentuhan dengan penyaringan 24 ms. Kecepatan dorongan yang masih baru membantu menentukan niat menutup. Animasi penutupan dimulai dari posisi visual saat jari dilepas dan memakai perlambatan. Jika belum cukup jauh, laci kembali terbuka dengan ease-out 420 ms. Preferensi gerakan dikurangi menonaktifkan momentum kamera. UI dan jumlah kontrol tetap sama.

## Pemeriksaan

Simulasi touch pada 390 × 844 dan 820 × 1180 memeriksa empat map, kembali ke slot, dorong gagang untuk menutup, monitor, buku, telepon, serta tarik laci untuk membuka. Bukti ada di `qa-touch-v23.json`.

Pemeriksaan khusus `qa-touch-coast-v23.json` mengambil posisi panorama setiap 70 ms sesudah jari dilepas:

- HP: 679 → 669 → 662 → 658 → 656 → 655 piksel.
- Tablet: 689 → 670 → 659 → 652 → 649 → 647 piksel.

Jarak antarsampel mengecil saat kamera mengerem. Sentuhan berikutnya menghentikan gerak pada kedua ukuran. `qa-touch-edges-v23.json` juga mengonfirmasi kamera landscape bergerak dan tap singkat pada gagang tidak mengunci map.

Pemeriksaan memakai simulasi Chromium di Windows; Safari di iPad fisik perlu dicoba langsung.

Commit `718b41d` sudah dipush dan GitHub Pages berhasil dideploy melalui run `48996749236`. Pemeriksaan langsung versi publik pada ukuran tablet berhasil membuka laci lalu map BodyPerformance tanpa page error. Bukti ada di `qa-public-touch-v23.json`.

- [Website v23](https://fahrezakautsar9-cpu.github.io/arich-research/?v=23)
- [Localhost v23](http://127.0.0.1:8771/?v=23)
