# Pemeriksaan kesiapan rilis kantor

12 Desember 2026

Workflow Pages berjalan pada push ke main, memakai Python 3.13, membangun situs dari sumber checkout, memvalidasi katalog, kemudian mengunggah folder dist. Sumber BodyPerformance beserta enam belas berkas pendukung sudah tercatat dalam Git.

## Paket

Pemeriksaan awal terhadap 302 kandidat berkas Git menemukan ukuran terbesar 15.251.736 byte pada model siang dan 14.953.788 byte pada model malam. Tidak ada kandidat di atas 100 MiB. Pemindaian pola kredensial pada berkas teks tidak menemukan pola token GitHub, kunci AWS, private key atau kunci API umum. Tidak ditemukan kandidat berkas dotenv.

Pola abaikan Git meliputi tangkapan QA PNG/WebM di folder studio dan cache bake. Render siang/malam 4K yang dipakai situs mendapat pengecualian eksplisit agar ikut dirilis. Berkas video ekspor perlu berada di luar checkout atau diberi pola abaikan khusus sebelum pemilihan berkas commit.

Build lokal menyalin seluruh folder studio/public, termasuk tangkapan QA lokal yang diabaikan Git. Checkout bersih pada CI hanya memuat berkas yang telah dicatat Git. Untuk rilis ini, sumber runtime dan aset malam perlu dicatat secara eksplisit bersama perubahan sumber.

## Jalur GitHub Pages

Harness qa_release_prefix_v20.py menyajikan hasil build di bawah prefix /arich-research/. Pemeriksaan menjalankan empat perjalanan studi dari kantor sampai kembali, membuka telepon, memeriksa jumlah pilihan riset, dan mencatat kegagalan respons aplikasi.

Pemeriksaan final pada build 20 lulus pada poster dan WebGL. Penanda build 20 diperiksa sebelum perjalanan dimulai. Keempat studi, BodyPerformance embedded, tombol kembali dan telepon berfungsi. Dua belas jawaban telepon diperiksa pada setiap mode setelah fase pergantian jawaban selesai. Kedua mode mencatat nol kesalahan halaman serta nol respons aset aplikasi berstatus 400 ke atas. Hasil final tersimpan dalam qa-release-prefix-v20.json.

## Berkas yang perlu tercatat

Sumber baru mencakup office-clock.js, office-lighting.js, drawer-grab.js, room-guides.js, editorial-desk.js/css, transparency-projector.js/css dan office-phone.js/css. Aset malam mencakup GLB, render PNG 4K, dua WebP dan manifest atlas. Perubahan template, scene, integrator, build serta pendukung ekspor ikut diperlukan.

Folder dist sudah memiliki berkas terpantau dari rilis terdahulu. Selaraskan hasil build terbaru dengan sumber sebelum commit. CI membangun ulang dist dari sumber sehingga perubahan sumber dan aset runtime menjadi acuan publikasi.

Pemeriksaan ini mencakup kesiapan sumber dan preview lokal. Status deploy publik dicatat integrator setelah workflow selesai.
