# Laci saat kantor baru dimuat · versi 30

14 Desember 2026.

## Gejala dan reproduksi

Pengguna melihat panel teks kategori, sementara laci pada gambar kantor tidak bergerak. Reproduksi dilakukan dengan menahan permintaan model GLB, mengklik laci Ekonomi & pasar, lalu melepaskan unduhan model.

Pada versi 29, `openDrawer` berjalan saat `sceneVisible` masih false, sehingga langsung membuka pilihan teks. Sesudah model siap, `activate3D` menemukan `pickingSlug` sudah terisi dan membatalkan aktivasi 3D. Kantor menetap dalam mode gambar. Tes sebelumnya menunggu scene siap sehingga tidak mencakup urutan ini.

Reproduksi gagal sebelum perbaikan: `sceneHidden=true`, `pickerHidden=false`, `drawer=""`. Ini cocok dengan gejala screenshot. Penyebab pada browser pengguna belum diperiksa langsung; pengujian membuktikan jalur yang menghasilkan gejala sama.

## Perubahan

- Klik laci selama pemuatan otomatis menunggu aktivasi 3D yang sedang berjalan, lalu membuka kategori yang dipilih secara fisik.
- Aktivasi 3D memakai satu promise bersama agar klik tidak menjalankan beberapa aktivasi sekaligus.
- Indikator kecil muncul hanya selama menunggu laci.
- Escape membatalkan permintaan buka laci yang tertunda. Pilihan eksplisit Gambar 4K membatalkannya juga.
- Mode gambar tetap tersedia bila memang dipilih atau pemuatan 3D gagal.

## Verifikasi

Tes reproduksi tunggal berubah menjadi lulus: `sceneHidden=false`, `pickerHidden=true`, `drawer="rupiah-index"`.

`qa_drawer_startup_v30.py` menguji pemuatan lambat pada ketiga kategori, perjalanan baca–kembali–tutup, emulasi tablet, pembatalan Escape dan pilihan mode gambar. Enam skenario lulus tanpa pageerror; hasil lengkap tersimpan di `qa-startup-drawer-v30.json`.

Empat fixture katalog lulus; build mandiri berhasil. Pengujian menggunakan Edge dengan model 3D asli, bukan tiruan animasi. Penundaan hanya diterapkan pada respons jaringan model.

Regresi kelima riset juga lulus: KarhutlaPulse, Malam Gerah, Salifort Motors, BodyPerformance dan Rupiah Index dapat dibaca, kembali ke kategori asal dan ditutup. Bukti: `qa-files-v30.json`.

## Publikasi

Commit `872a42b` terbit melalui [workflow 49314545698](https://github.com/fahrezakautsar9-cpu/arich-research/actions/runs/49314545698), status success. Skenario klik sebelum unduhan GLB selesai diuji ulang langsung pada [kantor versi 30](https://fahrezakautsar9-cpu.github.io/arich-research/?v=30): laci fisik terbuka, berkas dapat dibaca dan dikembalikan, laci menutup tanpa berulang, tanpa pageerror. Bukti: `qa-public-startup-v30.json`.
