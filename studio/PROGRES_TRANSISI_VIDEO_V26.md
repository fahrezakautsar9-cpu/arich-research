# Revisi transisi video — v26

Pengguna menemukan perpindahan monitor, buku dan telepon terasa melompat. Durasi video kini fleksibel agar gerakan dapat selesai sebelum berpindah fitur.

## Perubahan visual

Bagian tiga objek meja diganti dengan satu rekaman kontinu sepanjang 24 detik. Tidak ada pemotongan di dalam rangkaian monitor → buku → telepon. Dashboard terlebih dahulu kembali ke layar monitor. Kamera tetap dekat meja, lalu berpindah ke buku. Panel metode kembali ke halaman buku dan bukunya ditutup sebelum kamera bergerak menuju telepon. Sesudah telepon dikembalikan, kamera baru kembali ke komposisi lebar untuk menyambung adegan cuaca.

Pengaturan kamera khusus pipeline review menahan posisi saat monitor atau buku ditutup. Geometri, animasi panel, buku, gagang telepon dan konten memakai sumber aplikasi yang sama. Rute kamera tersebut disiapkan pada salinan sumber adegan selama pengambilan gambar untuk video.

Rangkaian penuh berdurasi 72 detik: fitur pembuka 24 detik, objek meja 24 detik, suasana cuaca 24 detik. Cuaca tetap bergerak delapan detik per tahap. Framing dan area klik dipertahankan selama pengambilan. Model kamera tidak direset di antara tiga objek meja.

## Pemeriksaan

Preflight memeriksa panel monitor terbuka, panel metode terbuka penuh, telepon terbuka, seluruh panel kembali tertutup dan viewport tidak bergeser saat aktivasi keyboard. Pemeriksaan ini selesai tanpa kegagalan. Rekaman akhir serta master diperiksa setelah ekspor.

## Status suara

Rekaman pilihan pengguna ditemukan di Downloads dengan durasi 8,930958 detik, mono PCM 24 kHz. Salinan kerja disimpan di folder media lokal. Pilihan penggunaan rekaman pendek masih menunggu jawaban pengguna: rekaman asli untuk opening atau acuan untuk membuat ucapan baru. Membuat ucapan baru dari sampel akan tetap menghasilkan suara sintetis.

Preview revisi visual diekspor tanpa narasi sebelumnya agar pengguna dapat menilai transisi. Penggantian narasi lengkap belum dinyatakan selesai.

## Berkas

- `antigravity/review-video-linkedin-v26/The-Arich-LinkedIn-Transisi-72s-4K.mp4`
- Pipeline `capture_continuous_v26.py`, `edit_continuous_v26.py`, `verify_continuous_v26.py` pada `studio/video_review_4k/`.

## Hasil preview

Preview selesai pada 3840 × 2160, 30 fps, durasi 72 detik, ukuran 111.512.298 byte. Seluruh 2.160 frame berhasil didekode, tanpa segmen hitam. Track audio sengaja belum disertakan karena pilihan penggunaan rekaman pendek masih terbuka. Bukti ada di `studio/video_review_4k/master-continuous-v26-verification.json`.

Rekaman meja terdiri dari 720 frame berurutan tanpa error halaman. Kontak frame pada rentang monitor–buku–telepon dicek ulang untuk memastikan kamera tetap di meja dan baru kembali ke tampilan lebar sesudah telepon dikembalikan.
