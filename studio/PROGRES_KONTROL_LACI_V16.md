# Pegang dan dorong laci

Preview lokal [versi 16](http://127.0.0.1:8771/?v=16).

Pengunjung kini bisa memegang gagang dengan dua klik atau dua tap, lalu mendorong laci mengikuti seretan kursor. Perubahan ini mengikuti temuan bahwa menekan area laci tanpa petunjuk Tutup sebelumnya memberi hasil berbeda.

## Cara mencoba

1. Buka kategori melalui gagang atau bingkainya seperti biasa.
2. Klik atau tap gagang dua kali. Gagang mendapat penanda pegangan dan panah arah masuk sesuai sudut kamera.
3. Tahan dan seret mengikuti panah. Seretan juga dapat dimulai pada tekanan kedua.
4. Ketika laci sudah masuk setidaknya 80%, lepas untuk menyelesaikan penutupan dan mengembalikan kamera.
5. Bila dilepas lebih awal, laci kembali terbuka dengan halus. Escape saat sedang memegang membatalkan pegangan. Escape saat laci terbuka menutupnya.

Satu klik pada kontrol gagang menampilkan petunjuk **Klik 2× untuk pegang**. Keyboard tetap dapat menutup langsung melalui Enter pada gagang. Sasaran gagang berukuran 64 × 44 piksel CSS. Sentuhan menggunakan pointer capture agar seretan tetap terhubung meskipun jari keluar dari sasaran awal.

## Penanganan jalur yang sebelumnya mengulang

Pada kode sebelumnya, klik pada area laci kategori yang sudah terbuka masuk kembali ke fungsi pembukaan. Fungsi itu menutup kategori aktif lebih dahulu, lalu membuka kategori tersebut lagi. Jalur ini menghasilkan perbedaan nyata antara menekan kontrol Tutup dengan menekan badan laci.

Aktivasi kategori yang sama sekarang mengarahkan perhatian dan fokus ke kontrol gagang. Pengujian memanggil area laci yang sudah terbuka, memeriksa kategori tetap terbuka, serta memastikan pembaca studi tetap tersembunyi.

Gejala layar kosong yang dilaporkan belum berhasil direproduksi sebagai kesalahan halaman pada pengujian ini. Pengujian memastikan satu klik gagang, pegangan, penutupan serta kembali dari keempat studi selesai dengan ruang tetap tersedia.

## Batas visual dan keputusan

Ambang penyelesaian 80% dan jendela dua tap 420 ms merupakan keputusan implementasi untuk preview. Pointer harus bergerak lebih dari 7 piksel sebelum dianggap menyeret. Panah muncul selama pegangan aktif untuk membantu membaca arah kedalaman dari kamera miring.

Mode 3D menggerakkan geometri laci mengikuti pointer. Mode poster menyediakan gestur yang sama dengan penyelesaian keadaan, menggunakan arah ke atas. Gambar poster tetap berupa render statis. Pengujian ponsel memakai emulasi dan input sentuh browser.

## Pemeriksaan

- Build dan empat pengujian katalog lulus.
- Pemeriksaan sintaks modul pegangan, integrator dan scene lulus.
- `qa-drawer-grab-v16.json` mencakup tiga kategori pada desktop 3D normal serta poster dan 3D ponsel reduced motion. Masing-masing melewati klik kategori yang sama, satu klik gagang, dua klik untuk pegang, pembatalan Escape, seretan pendek yang kembali terbuka, seretan penuh yang menutup, serta Enter untuk menutup.
- Input sentuh browser menguji dua tap lalu seret pada ketiga kategori poster dan 3D ponsel. Hasilnya menutup dengan benar dan tanpa kesalahan halaman.
- `qa-v16-file-roundtrips.json` memeriksa empat perjalanan studi melalui klik map, kembali ke kategori dan penutupan keyboard, dengan jam browser nyata.
- Regresi meja redaksi dan proyektor melalui `qa-editorial-integration.json` serta `qa-projector-integration.json` lulus, termasuk pemulihan posisi baca, URL dan Back browser.

Berkas utama adalah `studio/public/drawer-grab.js`, integrasi dalam `studio/public/studio.js`, dan API progres laci dalam `studio/public/office-scene.js`.
