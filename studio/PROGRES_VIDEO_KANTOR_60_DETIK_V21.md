# Video kantor 60 detik dan visual situs v21

Tanggal: 12 Desember 2026, Asia/Jakarta.

## Arah akhir

Video mengikuti pengalaman menjelajahi kantor. Narasi membahas objek dan cara memakainya. Pembahasan temuan KarhutlaPulse, Salifort, Rupiah Index dan BodyPerformance disiapkan sebagai materi terpisah.

Pembuka memakai kalimat “Portofolio yang bisa kamu masuki.” di atas ruang kantor sebenarnya. Cahaya hangat, bayangan dedaunan dan pemandangan pepohonan juga tersedia pada website. Poster siang dan malam diperbarui melalui tangkapan scene pada ukuran native 3840 × 2160.

## Susunan 60 detik

| Waktu | Pengalaman |
|---|---|
| 00–05 | Pembuka ruang kantor |
| 05–12 | Buka kategori, ambil map, masuk dan kembali dari studi |
| 12–21 | Pegang gagang, dorong laci dan perlambatan saat menutup |
| 21–29 | Berkas BodyPerformance ke meja lalu kembali |
| 29–35 | Monitor menyala dan dashboard muncul dari layar |
| 35–42 | Buku metode dan lembar transparansi |
| 42–45 | Meja redaksi |
| 45–53 | Telepon, pilihan riset dan pergantian jawaban |
| 53–60 | Suasana malam dan alamat website |

## Gambar dan suara

Rekaman menggunakan viewport CSS 1920 × 1080 dengan device scale factor 2. Frame diambil pada ukuran 3840 × 2160 dan disusun pada 30 fps. Master menggunakan H.264 High, CRF 14, yuv420p dan faststart. Subtitle Bahasa Indonesia menyatu dengan gambar agar tetap terbaca saat pemutar video dimatikan suaranya.

Narasi menggunakan suara sintetis Indonesia `id-ID-ArdiNeural` melalui edge-tts 7.4.2, dengan rate −8% dan pitch −1 Hz. Proses ini berhasil tanpa pembayaran API tambahan. Rekaman utama dipotong pada batas kata dan ditempatkan sesuai fitur, dengan jeda antarkalimat. Kredit “Narasi sintetis” muncul pada penutup.

Referensi suara: [dukungan bahasa Microsoft](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support) dan [edge-tts](https://github.com/rany2/edge-tts).

## Berkas kerja

Output media berada di folder `antigravity/review-video-4k/`. Pipeline berada di `studio/video_review_4k/`:

- `capture_native_4k.py`: mengambil sembilan adegan dari localhost.
- `align_voice.py`: menyelaraskan narasi dan subtitle dengan timeline.
- `edit_native_4k.py`: menyusun master 60 detik.

Pengambilan adegan telepon memakai aktivasi keyboard pada tombol telepon sebenarnya, lalu menjalankan animasi kamera dan gagang yang tersedia di website. Posisi tengah target telepon berada di luar bingkai awal pengambilan gambar; aktivasi keyboard menghindari klik yang jatuh di luar viewport.

## Hasil dan pemeriksaan

Master akhir: `review-video-4k/The-Arich-Office-60s-4K.mp4`, ukuran 89.778.131 byte, durasi tepat 60 detik. Decoder memeriksa seluruh 1.800 frame pada 3840 × 2160, 30 fps. Audio AAC stereo 48 kHz, puncak terukur −4,9 dB. Tidak ditemukan segmen hitam pada pemeriksaan blackdetect. Bukti teknis ada di `studio/video_review_4k/master-verification.json`.

Cover native 4K diambil dari frame pembuka master: `review-video-4k/The-Arich-Office-Cover-4K.png`. Cover memperlihatkan website dengan cahaya dan pepohonan yang sama seperti rekamannya.

Build situs berhasil. Empat pemeriksaan katalog lulus. Keempat studi serta 12 pertanyaan telepon diuji dalam mode poster dan 3D, tanpa kesalahan halaman atau respons aplikasi gagal. Pemandangan taman dimuat dan dua puluh putaran siang–malam–siang selesai dengan jumlah program shader tetap stabil.

Visual situs v21 dipush melalui commit `e971bfb`. [Deployment GitHub Pages](https://github.com/fahrezakautsar9-cpu/arich-research/actions/runs/48930230688) selesai dengan status success.

Pemeriksaan langsung website publik juga lulus untuk mode poster dan 3D. Keempat studi, 12 jawaban telepon per mode, modul cahaya, aset taman dan kedua poster berhasil dimuat. Tidak ada page error maupun respons aplikasi gagal. Bukti ada pada `studio/qa-public-v21.json`.

- [Website publik](https://fahrezakautsar9-cpu.github.io/arich-research/?v=21)
- [Preview localhost](http://127.0.0.1:8771/?v=21)

Video dan cover berada di folder media lokal agar repository situs tidak memuat master video berukuran besar.
