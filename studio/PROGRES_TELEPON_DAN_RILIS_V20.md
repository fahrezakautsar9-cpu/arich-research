# Telepon lebih tenang dan publikasi kantor

Preview lokal [versi 20](http://127.0.0.1:8771/?v=20).

Panel telepon memakai ukuran responsif yang stabil. Header, pilihan riset dan posisi awal jawaban tetap di tempat saat berganti pertanyaan. Jawaban panjang dapat digulir pada bidang bacanya sendiri.

Teks lama memudar selama 150 ms sebelum isi diganti. Jawaban berikutnya muncul selama 240 ms. Permintaan terakhir memiliki kendali saat beberapa pertanyaan dipilih cepat. Menutup telepon membatalkan perpindahan yang belum selesai. Reduced motion memperbarui jawaban langsung.

UI diringkas dengan warna hijau arang, garis pemisah tipis, penanda pilihan yang kecil dan tindakan utama yang lebih ringan. Dua belas pertanyaan, sumber, batas interpretasi dan tautan studi tetap tersedia. Tautan metode dan batasan dari telepon juga sekarang mencocokkan ID bagian pada bacaan.

## Pemeriksaan dan publikasi

Build serta empat pengujian katalog lulus. Pengujian integrasi memeriksa dua belas pertanyaan, pembukaan empat studi, pilihan riset mengikuti bacaan, dan perpindahan lintas studi. Pemeriksaan animasi dan prefix publik dicatat pada laporan QA masing-masing.

Rilis aplikasi `221af49f600cc613523a358e4bb5de17af9e5aac` sudah aktif di [kantor publik](https://fahrezakautsar9-cpu.github.io/arich-research/). [Workflow publikasi](https://github.com/fahrezakautsar9-cpu/arich-research/actions/runs/48919713916) selesai dengan status success.

Pemeriksaan langsung pada situs publik memverifikasi penanda build 20, empat studi dan dua belas jawaban telepon pada poster serta WebGL. Kedua mode mencatat nol kesalahan halaman dan nol respons aplikasi gagal. Dua belas URL langsung, termasuk modul telepon, paket malam, proyektor dan meja redaksi mengembalikan HTTP 200. Bukti ada pada `qa-public-v20.json`.

Video walkthrough untuk LinkedIn disiapkan terpisah menggunakan rekaman situs, narasi sintetis berbahasa Indonesia dan subtitle. Video mencakup kantor, empat studi, laci, meja, monitor, buku, proyektor, meja redaksi, telepon, sumber data, siang–malam dan tampilan ponsel.

Ponsel diuji melalui emulasi. Telepon pada situs masih memakai transkrip. Narasi pada video adalah jalur suara khusus video.

## Video dan thumbnail selesai

Video final berdurasi 8 menit 1 detik dalam format MP4 H.264 1920 × 1080, dengan audio AAC stereo 48 kHz. Ada narasi sintetis berbahasa Indonesia, subtitle tertanam, SRT terpisah dan 16 penanda bab.

Opening sekitar 18 detik memadukan sampul, gerak mendekat serta cuplikan nyata laci, buku dan telepon. Thumbnail memakai hook **PORTOFOLIO INI BISA DIMASUKI**, dibuat dengan imagegen bawaan berdasarkan screenshot kantor. Ilustrasi thumbnail berukuran 1672 × 941 piksel.

Berkas final berada pada folder workspace lokal `review-video` dengan nama `The-Arich-Research-LinkedIn-Review.mp4` dan `Thumbnail-The-Arich-Research.png`. Folder tersebut juga memuat MD video, prompt thumbnail, daftar bab dan hasil verifikasi media.

Seluruh video dan audio berhasil didekode sampai akhir tanpa kesalahan. Frame dari setiap bab serta beberapa titik opening ditinjau. Adegan malam menggunakan simulasi waktu dan ponsel menggunakan emulasi, dengan keterangan pada rekaman.
