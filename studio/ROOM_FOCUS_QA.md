# Pemeriksaan fokus monitor, meja dan gagang laci

12 Desember 2026. Preview localhost versi 11 diuji menggunakan Edge headless dan Playwright. Pengujian memakai jam lokal Jakarta pukul 12.00, viewport desktop 1440 × 900 serta ponsel emulasi 390 × 844.

## Hasil akhir

- Monitor dan buku metode lulus pembukaan serta penutupan pada WebGL desktop dengan animasi normal, poster desktop dengan animasi normal, WebGL ponsel reduced motion, dan poster ponsel reduced motion.
- Sampel RAF membuktikan lebar proyeksi monitor berubah sebelum dialog muncul. Setelah kamera selesai, status daya monitor mencapai 1. Saat ditutup, status kembali 0, fokus keyboard kembali ke objek pemicu, dan titik poligon lokal kembali ke pose asal dengan toleransi 2 piksel CSS.
- Panel monitor memuat empat tautan dashboard. Panel metode memuat empat kartu riset. Penutupan melalui Escape dan tombol Kembali ke kantor lulus. Setelah fase pembukaan selesai dan tambahan waktu 90 ms, opacity panel mencapai 1.
- Ketiga panduan tutup laci dapat diklik pada poster dan WebGL, di desktop dan ponsel emulasi. Posisi panduan berada dekat gagang/laci yang sedang terbuka serta muat di dalam lebar layar. Setelah ditutup, kontrol tersembunyi dan status laci WebGL kosong.
- Seluruh delapan variasi akhir tersebut selesai tanpa pageerror atau error shader Three.js.

Data hasil ada di [qa-room-focus.json](qa-room-focus.json). Harness tersedia pada [qa_room_focus.py](qa_room_focus.py).

## Cacat yang ditemukan saat pemeriksaan

Pembukaan kedua sempat menyisakan panel transparan. Animasi penutupan memakai fill forwards dan opacity 0, lalu referensinya dihapus dari daftar animasi sebelum efeknya dibatalkan. Tim panel memperbaiki cleanup animasi yang sudah selesai. Pengujian akhir memeriksa opacity setelah fase open dan membuktikan metode dapat dibaca sesudah monitor ditutup.

Pengukuran kotak SVG dapat berubah akibat fokus dan pengguliran panorama. Pemeriksaan kamera menggunakan koordinat lokal poligon. Integrator juga menyimpan posisi gulir panorama sebelum mendekati objek dan memulihkannya setelah kamera kembali.

## Peninjauan visual

[Panel metode akhir](qa-room-live-desktop-normal-methods.png) memperlihatkan kartu kertas hangat di atas sudut pandang meja, dengan buku dan keyboard masih terlihat. [Panduan gagang](qa-handle-live-desktop-karhutla-pulse.png) memperlihatkan label kecil Tutup laci tepat pada area gagang. [Pendekatan monitor](qa-room-approach-monitor.png) merekam layar menyala saat kamera mendekat; versi terisolasi agen animasi memeriksa perbaikan posisi bidang layar terhadap batang monitor.

Ponsel fisik belum diuji. Pemeriksaan ini mengukur interaksi serta pose kamera dan meninjau tangkapan layar. Penilaian gerak secara langsung di localhost tetap dapat digunakan untuk menyetel durasi sesuai preferensi pengguna.

## Menjalankan ulang

Jalankan `python studio/qa_room_focus.py` setelah build diperbarui. Variabel `OFFICE_QA_URL` dapat menunjuk root preview yang lain.
