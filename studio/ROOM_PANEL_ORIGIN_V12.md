# Panel dari bidang monitor dan buku

12 Desember 2026. Modul panel menerima `getOriginQuad(kind)` yang mengembalikan empat sudut objek pada koordinat viewport, berurutan kiri atas, kanan atas, kanan bawah dan kiri bawah. Integrator memasok sudut layar monitor yang menyala atau bidang halaman buku yang terbuka setelah kamera mendekat.

Pembukaan menggunakan proyeksi empat sudut melalui `quadTransform` dari document-flight.js. Sudut viewport dikurangi offset layout dialog sehingga matriks bekerja pada bidang lokal dialog dengan transform-origin 0 0. Delapan keyframe mempertahankan lintasan bidang dari posisi objek menuju ukuran panel baca. Durasi pembukaan 900 ms. Opacity naik dari 0,3 sampai 1 pada seperlima awal lintasan. Kartu muncul setelah 500 ms, berjeda 55 ms, dengan durasi 240 ms per kartu.

Penutupan memakai lintasan terbalik 750 ms menuju sudut objek yang dihitung kembali. Jika penutupan terjadi ketika panel masih membesar, matriks tampilan saat itu dibaca terlebih dahulu. Homogeneous DOMMatrix memulihkan empat sudut tampilan terkini sebagai titik awal gerak kembali. Pemulihan kamera dan penutupan buku tetap dijalankan melalui onClose sesudah dialog selesai menyusut. Fokus tombol kembali diberikan setelah pembukaan selesai. Reduced motion memindahkan keadaan langsung.

Efek WAAPI selalu dibatalkan setelah selesai atau disela. Pengujian browser memeriksa panel tetap opacity 1 sesudah pembukaan ulang. Pada trapezoid uji, empat sudut awal cocok dengan sumber pada galat maksimal 0,11 piksel CSS, termasuk pembulatan offsetWidth dan offsetTop ke integer. Penutupan pada 300 ms pembukaan dan pembukaan ulang juga lulus. dataset originQuad dan phase tersedia untuk QA integrasi pada adegan aktual. CSS dan impor modul memakai versi cache 12.
