# Laci dengan peredaman dan telepon Rupiah

Preview lokal [versi 18](http://127.0.0.1:8771/?v=18).

## Gerak laci

Pegang gagang dengan dua klik atau dua tap, lalu seret seperti pada versi 17. Posisi fisik sekarang mendekati tujuan pointer melalui peredaman eksponensial dengan konstanta waktu 42 ms. Render hanya berjalan selama posisi masih berubah. Pembaruan pointer yang jarang tetap menghasilkan gerak bertahap.

Saat masih dipegang, laci menyisakan 3,5% jarak rel sebelum mentok, sekitar 12 mm pada rel 340 mm. Jika dorongan melewati ambang penutupan lalu dilepas, sisa gerak memakai kurva perlambatan selama 520 ms. Progres selama penutupan dibatasi agar selalu bergerak ke dalam. Kamera kembali sesudah laci selesai.

Ambang menutup tetap 80%. Seretan pendek yang dilepas kembali terbuka. Pembatalan, kehilangan pointer, Escape dan jendela yang kehilangan fokus menghentikan animasi mengikuti pointer. Reduced motion memperbarui posisi seret langsung.

## Telepon meja Rupiah

Klik telepon hijau arang di sebelah kanan monitor, pilih **Telepon meja · Rupiah** dari menu, atau **Tanya lewat telepon** dari bacaan Rupiah. Kamera mendekat, gagang terangkat dan transkrip keluar dari bidang telepon. Menutup mengembalikan gagang dan kamera.

Pilot memuat satu pertanyaan tentang selisih kurs yang berubah saat kelompok pembanding diganti. Pilihan empat dan enam mata uang memakai snapshot yang sama dengan meja bukti. Tombol **Lihat perhitungannya** membuka kelompok yang sesuai. Akses dari bacaan mempertahankan URL, posisi gulir dan fokus ketika kembali.

Pilihan fitur berikut ini mengikuti bagian Telepon meja pada rencana v13. Implementasi memakai transkrip karena rekaman narator belum tersedia. Benda fisik tersedia pada mode 3D. Poster menyediakan akses melalui menu dan bacaan. Ponsel diperiksa melalui emulasi.

## Verifikasi

- Build, pemeriksaan sintaks JavaScript dan empat pengujian katalog lulus.
- `qa-drawer-soft-close-v18.json` mengukur pose fisik ketiga laci. Tiap seretan mendekati sisa jarak 3,5% secara bertahap, penutupan berakhir tepat pada nol, dan gerak 100 ms terakhir lebih kecil daripada 100 ms pertama.
- `qa-phone-module.json` memeriksa hitungan kedua kelompok, periode, Escape, fokus, reset dan penyerahan pilihan ke callback bukti pada desktop serta ponsel.
- `qa-phone-integration-v18.json` memeriksa akses menu dan benda fisik, kelompok pembanding yang cocok pada meja bukti, pemulihan bacaan 200 piksel dan Back browser pada 3D desktop normal serta poster ponsel reduced motion.
- Regresi kontrol gagang mencakup ketiga kategori pada desktop 3D serta poster dan 3D ponsel emulasi. Dua klik/tap, seretan pendek, dorongan penuh, pembatalan dan keyboard lulus tanpa kesalahan halaman.
- Regresi malam memeriksa proyektor dan BodyPerformance di meja. Ketiga studi lain tetap terbuka saat BodyPerformance terparkir dan map kembali ke slot dengan selisih posisi 0,0 piksel CSS. Bukti ada pada `qa-v14-regression.json` dari pengujian build terbaru.

Rincian telepon tersedia pada [catatan implementasi telepon](PROGRES_TELEPON_RUPIAH_V18.md). Geometri badan telepon, gagang dan tombol berjalan di scene 3D, sedangkan transkrip memakai HTML yang diproyeksikan dari bidang benda.
