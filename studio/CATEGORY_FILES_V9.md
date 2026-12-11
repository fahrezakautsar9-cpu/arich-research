# Kantor dengan tiga kategori

12 Desember 2026. Ketiga laci menggunakan alur kategori yang sama. Membuka laci atau bingkai menampilkan isi kategori. Setiap penelitian adalah map fisik yang dapat diklik pada permukaannya. Mode gambar menyediakan daftar map yang dapat dipilih.

## Keputusan interaksi

Setelah dibaca, map kembali ke slot asal dan laci tetap terbuka untuk memilih map berikutnya. Tombol Tutup laci dan Escape mengembalikan pandangan ke ruang kantor.

Pengangkatan map dimulai dengan perpindahan vertikal. Putaran, pembesaran dan gerak ke arah pembaca dimulai setelah map melewati bibir laci. Gerak kembali menggunakan lintasan yang sama secara terbalik.

Tata letak cover HTML memakai bidang 1024 x 720, koordinat teks, ukuran huruf serta ukuran gambar yang sama dengan tekstur map 3D. Ini menyelaraskan perpindahan antara objek dan halaman. Hover dan fokus memberi gerak ringan pada map.

## Kategori dan penambahan riset

Katalog mengatur keanggotaan tiap kategori sampai tiga map. Riset dapat dipindah kategori sambil mempertahankan tiga slot geometri. Penambahan entri penelitian memakai metadata, aset figur dan sumber nyata, lalu keanggotaannya dicatat pada office-drawers.json. Build memvalidasi isi dan kapasitasnya. Perubahan daftar map menggunakan geometri yang tersedia. Perubahan tulisan kategori pada aset fisik diproduksi melalui builder Blender.

Bingkai menjadi penanda kategori. Eksperimen data tiga riset terdahulu tersedia pada menu Meja bukti.

## Pemeriksaan awal

Keempat map telah diuji melalui klik 3D, perjalanan studi dan kembali. Proyeksi kotak map sebelum serta sesudah perjalanan berbeda di bawah 0,8 piksel setelah efek hover selesai. Laci tetap terbuka, tanpa panel pilihan tambahan pada mode 3D. Fixture katalog lulus untuk riset kelima dan pemindahan Salifort ke kategori Ekonomi sambil BodyPerformance berada di kategori Manusia.

## Pemeriksaan akhir

Render kategori berukuran 3840 x 2160 dan GLB telah dipublikasikan ke build lokal versi 9. Semua nama kategori terlihat pada kabinet dan tiga bingkai. Keempat riset lulus perjalanan pergi dan kembali pada poster serta WebGL dengan animasi normal. Tiga eksperimen data tetap dapat dibuka melalui menu Meja bukti, tanpa pageerror. Hasil ada di [qa-results.json](qa-results.json).

Review visual menemukan atlas bingkai tidak cocok dengan UV setelah perubahan origin. Gejalanya teks berbayang ganda dan motif map menghitam pada WebGL; sumber render 4K tetap bersih. Atlas Prints dipanggang ulang dengan origin final lalu diekspor dan dipublikasikan. Gambar [qa-category-prints-repair.png](qa-category-prints-repair.png) mengonfirmasi judul, inset dan tulisan dinding kembali bersih. Rincian produksi ada di [CATEGORY_FRAMES.md](CATEGORY_FRAMES.md).

Pengujian tambahan pada viewport 390 x 844 dengan sentuhan dan reduced motion mencakup keempat map pada poster serta WebGL. Semua area pemilihan muat dalam lebar layar, pembaca terbuka pada riset yang dipilih, map muncul kembali dan Escape menutup laci. Ini emulasi Edge, belum pengujian pada perangkat ponsel fisik.

Uji raycast menonaktifkan permukaan klik HTML sementara dalam halaman pengujian. Klik kanvas tepat di map BodyPerformance tetap membuka riset yang benar dan kembali ke laci. Hasil tersimpan pada [qa-category-files.json](qa-category-files.json), dengan harness [qa_category_files.py](qa_category_files.py).

Empat fixture katalog lulus, termasuk penambahan riset kelima, perubahan keanggotaan kategori dan penolakan katalog yang tidak valid. Alur penambahan riset tersedia di [CATEGORY_CATALOG_WORKFLOW.md](CATEGORY_CATALOG_WORKFLOW.md). Resolusi render asli tidak menjamin ketajaman setara pada semua GPU dan ukuran layar. Pengujian sesi panjang versi sebelumnya tidak mencakup revisi ini.
