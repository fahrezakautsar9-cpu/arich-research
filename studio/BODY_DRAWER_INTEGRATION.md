# BodyPerformance dalam kantor riset

12 Desember 2026. Konsep yang dipilih menjadikan laci sebagai kategori dan riset sebagai map. Tiga kategori melayani empat riset, dengan kapasitas katalog sampai tiga map per laci. BodyPerformance berbagi Manusia & Organisasi dengan Salifort.

## Implementasi

Laci kategori memakai aubergine dengan pelat champagne. Dua map memiliki geometri terpisah di dalam tray, dengan warna serta muka berkas masing-masing. Kamera mendekati isi laci untuk pemilihan map. Pemilihan juga tersedia melalui daftar berkas yang dapat digunakan pada ponsel dan mode gambar.

Map terpilih membesar saat diangkat dan menjadi halaman studi. BodyPerformance memakai halaman premium dalam frame satu origin, dengan tombol kembali milik kantor. Navigasi bagian pada halaman frame memakai replaceState agar tombol kembali kantor tetap satu langkah. Escape dan batas fokus dikirim melalui bridge dengan pemeriksaan origin serta sumber frame.

Berkas Body dibundel ke localhost kantor sehingga preview berjalan melalui port 8771. Manifest menyalin dokumen dan CSV yang benar-benar diperlukan.

## Pemeriksaan akhir

Render 3840 x 2160 dan GLB kategori aubergine sudah dipublikasikan. Kedua map ditinjau visual di dalam tray. Kamera menyesuaikan jarak pada ponsel agar kedua map tampak bersama.

Harness studio/qa_office.py mencatat empat perjalanan riset dan tiga grafik pada masing-masing mode poster serta WebGL, tanpa pageerror. Salifort dan Body diuji terpisah melalui laci bersama. Ponsel emulasi 390 x 844 lulus pemilihan kedua map, pembatalan laci dan alur kembali, pada poster dan 3D.

Body di dalam kantor lulus interaksi pasangan kanonik, navigasi Temuan, Metode dan Berkas, diikuti satu klik kembali. Escape pada halaman Body kembali ke kantor. Tautan PDF membuka tab tersendiri. Fokus keyboard dan URL mengikuti status pembaca.

Halaman Body mandiri yang dibundel memiliki tautan Ruang kantor yang berfungsi tanpa JavaScript. Dalam frame, tombol kembali tersedia pada bilah kantor. Pengujian sumber, bridge dan ukuran 320 px tercatat dalam BODY_BUNDLE.md.

Pengujian menggunakan Edge headless serta viewport ponsel emulasi. Perangkat ponsel fisik menunggu verifikasi langsung.



## Lokasi dan cara mencoba

[Preview kantor](http://127.0.0.1:8771/?v=8). Pilih laci Manusia & Organisasi, lalu map BodyPerformance atau Salifort Motors. Tombol Tutup laci serta Escape menutup pilihan. Menu Pilihan studio menyediakan tautan langsung ke keempat riset.

- [Laci bersama desktop](qa-shared-drawer.png)
- [Laci bersama ponsel](qa-shared-mobile.png)
- [Pembaca Body di kantor](qa-body-office.png)
- [Hasil pengujian empat riset](qa-results.json)
- [Katalog kategori dan kapasitas](../content/office-drawers.json)
- [Bundel dan bridge](BODY_BUNDLE.md)


Klik langsung pada map Body 3D juga berhasil, diikuti navigasi tiga bagian halaman dan satu kali kembali. Keadaan akhir memiliki satu canvas, laci tertutup dan nol lembar transisi tersisa. Preview browser bawaan dibuka pada laci bersama dengan kedua pilihan map terlihat.
