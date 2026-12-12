# Suasana kantor otomatis

12 Desember 2026. Pengerjaan lokal untuk preview BodyPerformance dan meja.

## Implementasi

Builder menerima `--ambience day` dan `--ambience night`. Mode malam memadamkan matahari, menggelapkan bahan jendela, menurunkan HDRI dan menambahkan cahaya lampu meja hangat serta pantulan ruangan. Kamera, geometri dan proyeksi area klik memakai susunan yang sama. Metadata siang dipertahankan. Setiap atlas malam dipanggang ulang dengan UV dari origin final.

`office-clock.js` menghitung bobot malam dari jam lokal perangkat. Siang penuh dimulai pukul 06.00 dan senja dimulai 17.30. Malam penuh mulai 18.00 dan fajar mulai 05.30. Bobot saat fajar dan senja linear. Pengendali memperbarui saat tab aktif tiap menit, saat visibility berubah dan saat jendela mendapat fokus. Integrator menahan pembaruan selama transfer map.

`office-lighting.js` mempertahankan geometri kantor dan memasangkan material baked siang dengan atlas dari GLB malam. Hanya tekstur malam yang dipertahankan setelah model pendamping dimuat. Geometri model malam dibuang tanpa ditambahkan ke scene. Shader mencampurkan tekstur dalam ruang warna linear. Lampu hangat dinamis memberi cahaya pada laci dan map bermaterial PBR. Cahaya dasar menyesuaikan bobot malam.

## Produksi

Render dan bake malam dimulai dengan dua proses Blender 4.3 tersembunyi, masing-masing empat thread. Output menggunakan nama terpisah `office-corner-night-4k.png` dan `office-corner-night.glb`. Log lokal berada di `render-night.log` dan `bake-night.log`. `publish_corner.py` menghasilkan turunan preview/display WebP malam dan mengemas ulang embedded PNG GLB menjadi JPEG kualitas 98 seperti model siang.

## Pemeriksaan awal

Python compile builder, baker dan publisher lulus. JavaScript syntax untuk dua modul baru lulus. Sembilan batas clock yang meliputi 05.29, 05.30, 05.45, 06.00, 17.29, 17.30, 17.45, 18.00 dan 00.00 cocok dengan bobot yang ditentukan.

Review render, kesamaan UV, shader WebGL dan status produksi akhir ditambahkan setelah proses Blender selesai.

## Render selesai

Render malam Cycles 32 sampel selesai dalam 12 menit 42,16 detik. PNG sumber berukuran tepat 3840 × 2160, 9.978.807 byte. SHA-256 `34a5fa328574e0e6dbb207f79bcfc78023ea27e030ac329f077bc89f56e08e17`. Preview WebP 1920 × 1080 berukuran 142.268 byte dan WebP display 4K 660.774 byte. Preview final sudah diperiksa. Seluruh judul kategori, tulisan dinding, posisi furnitur serta pool cahaya meja terlihat utuh.
