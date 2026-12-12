# Pinch zoom HP dan iPad — v24

## Perilaku

Renggangkan dua jari untuk memperbesar detail kantor, rapatkan untuk kembali. Batas kamera 1×–2,6×. Zoom memakai peredaman 38 ms dan menjaga titik di antara kedua jari pada bidang kedalaman kamera. Area klik dihitung ulang dari kamera yang sama. Tidak ada tombol atau panel baru.

Pinch tersedia pada ruang 3D dan saat melihat map dalam laci. Menu studio, halaman studi dan dialog objek tidak mengambil gestur zoom kantor. Saat pindah ke objek atau laci, framing kembali ke 1× secara bertahap bersama perpindahan kamera.

## Pemisahan gestur

- Satu jari: geser ruang atau tarik laci seperti versi sebelumnya.
- Dua jari: batalkan gerakan ruang/pratinjau laci yang belum dikunci, lalu kendalikan zoom.
- Jika gagang sudah dipegang, kontrol laci mempertahankan kepemilikan gestur. Jari kedua tidak mengganti pointer gagang atau memulai pinch.
- Sesudah satu jari dari pinch dilepas, sisa jari tidak menjadi geseran laci. Tunggu seluruh jari terangkat sebelum gestur berikutnya.
- Klik sintetis sesudah pinch ditekan agar tidak membuka map. Sentuhan baru menghentikan sisa animasi zoom.

## Perbaikan pendamping

Review agen `pinch_review_v24` menemukan potensi lompatan kamera landscape setelah zoom, konflik sisa animasi zoom dengan pan baru, dan menu yang dapat memulai zoom. Ketiganya ditangani. Pan setelah zoom mempertahankan orientasi kamera serta memakai posisi awal gestur sebagai acuan. Orientasi ulang, blur dan tab tersembunyi membersihkan state pinch.

## Pemeriksaan

`qa-pinch-v24.json` memeriksa touch input pada 390 × 844, 820 × 1180 dan 844 × 390. Zoom mencapai 2,6× lalu kembali 1×, pinch tidak membuka laci atau studi tanpa sengaja, zoom juga bekerja saat laci terbuka, dan map BodyPerformance dapat dibuka sesudah gestur. Ketiga skenario selesai tanpa page error.

Pemeriksaan memakai Chromium dengan simulasi sentuh di Windows. Safari pada iPhone/iPad fisik perlu dicoba langsung.

Pemeriksaan regresi mode poster dan live lulus untuk keempat studi serta 12 jawaban telepon per mode, tanpa page error atau respons aplikasi gagal. Bukti: `qa-release-prefix-v24.json`.

Commit `697d09c` berhasil dipush dan deployment GitHub Actions run `48998926312` selesai dengan status success. Pemeriksaan langsung versi publik pada simulasi tablet mencapai zoom 2,6×, bisa memperkecil kembali dan tidak membuka laci tanpa sengaja. Tidak ditemukan page error. Bukti: `qa-public-pinch-v24.json`.

## Plan video

`PLAN_REVIEW_VIDEO_CUACA_V24.md` ditulis sebelum publikasi. Plan mencakup master 55–60 detik 4K, demo sentuh, transisi cuaca yang menyatu dengan pencahayaan, kriteria suara natural dan pemeriksaan ekspor. Implementasi cuaca serta produksi ulang video merupakan tahap berikutnya.

- [Website v24](https://fahrezakautsar9-cpu.github.io/arich-research/?v=24)
- [Localhost v24](http://127.0.0.1:8771/?v=24)
