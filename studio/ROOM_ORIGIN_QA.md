# Pemeriksaan transisi dari layar dan halaman buku

12 Desember 2026. Preview localhost versi 12 diuji menggunakan Edge headless dan Playwright pada desktop 1440 × 900 serta ponsel emulasi 390 × 844. Jam pengujian pukul 12.00 Asia/Jakarta.

## Hasil akhir

Dua belas perjalanan pembukaan dan penutupan lulus. Monitor dan buku masing-masing dibuka dua kali pada WebGL desktop dengan animasi normal, poster desktop dengan animasi normal, dan WebGL ponsel dengan reduced motion. Panel dapat dibuka ulang dengan opacity 1 setelah transisi selesai. Penutupan menggunakan Escape serta tombol kembali.

Pembukaan normal memiliki keyframe transform matrix3d dari empat sudut objek. Durasi animasi transform mencapai paling sedikit 800 ms dan sampel RAF memperlihatkan paling sedikit tiga ukuran antara selama pembukaan. Koordinat empat sudut dialog pada keyframe pertama diperiksa memakai DOMMatrix, ukuran layout dialog, dan pembagian koordinat homogen. Selisih maksimum terhadap quad asal adalah 0,111 piksel CSS pada monitor 3D dan 0,108 piksel CSS pada halaman buku 3D. Pemeriksaan poster mempunyai selisih maksimum 0,133 piksel CSS. Toleransi pengujian 2 piksel CSS. Setelah jarak kamera monitor diperbesar untuk memberi ruang pembesaran panel, uji desktop normal dan ponsel reduced motion diulang dan lulus. Lebar quad layar asal juga diperiksa lebih kecil daripada lebar panel akhir pada desktop.

Pada buku 3D, sampel memperlihatkan nilai bukaan antara 0 dan 1 saat panel belum ditampilkan. Setelah panel terbuka, bukaan buku mencapai 1. Sesudah perjalanan kembali selesai, bukaan buku dan daya monitor mencapai 0. Pengembalian fokus ke objek pemicu juga lulus.

Escape saat panel masih membesar lulus untuk monitor dan buku. Efek WAAPI yang tertinggal berjumlah nol setelah penutupan. BodyPerformance yang diparkir di meja tetap memiliki satu target fisik setelah kedua jenis objek dibuka dan ditutup. Berkas tersebut berhasil kembali ke slot laci asal.

Seluruh pemeriksaan berakhir tanpa pageerror atau error shader Three.js. Data hasil ada di [qa-room-origin.json](qa-room-origin.json). Harness dapat dijalankan dengan `python studio/qa_room_origin.py`.

## Bukti visual

- [Monitor selama pembesaran](qa-origin-live-desktop-normal-monitor-0-flight.png) memperlihatkan panel yang masih mengikuti bidang layar.
- [Halaman buku selama pembesaran](qa-origin-live-desktop-normal-methods-1-flight.png) memperlihatkan kartu tumbuh dari halaman pada sudut pandang meja.
- [Buku pada perjalanan kembali](qa-origin-live-desktop-normal-methods-1-return.png) memperlihatkan panel yang sedang kembali menuju halaman.
- [Panel buku setelah terbuka](qa-origin-live-desktop-normal-methods-1-open.png) memperlihatkan empat kartu dalam keadaan akhir yang terbaca.

Pengukuran ini membuktikan sambungan geometris pada awal panel dan perubahan ukuran di antaranya. Ponsel fisik serta pengukuran performa GPU jangka panjang belum diuji. Poster memakai quad dari proyeksi gambar. Nilai kesesuaian gerak dan rasa berat dapat ditinjau langsung melalui preview localhost.
