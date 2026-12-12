# Gerak panel dari monitor dan buku

12 Desember 2026. Pembaruan adegan untuk panel yang berkembang dari benda asalnya.

## Titik awal panel

`getRoomObjectQuad(kind)` mengembalikan empat sudut layar dalam urutan kiri atas, kanan atas, kanan bawah dan kiri bawah. Monitor menggunakan bidang kaca aktif 0,528 × 0,312 m. Metode menggunakan bidang halaman notebook 0,238 × 0,304 m. Koordinat viewport dihitung dari kamera aktif sesudah matriks dunia diperbarui.

## Buku fisik

Halaman kertas terletak di atas buku baked yang sudah ada. Sampul linen hijau memiliki tebal 5 mm dan berputar pada sisi kiri sampai 150 derajat. Sampul dan kertas memakai material fisik yang menerima pencahayaan ruang. Kertas menerima bayangan sampul. Judul metode dan garis catatan digambar pada tekstur kertas.

Kamera mendekat selama 850 ms. Setelah jeda 120 ms, sampul membuka selama 650 ms. Panel metode dapat dimulai dari halaman sesudah `focusRoomObject('methods')` selesai. Saat panel selesai menyusut ke halaman, `restoreRoomObject()` menutup sampul selama 650 ms sebelum mengembalikan kamera selama 850 ms.

Monitor memakai pendekatan kamera 850 ms disertai daya layar 220 ms. Jeda sesudah kamera memberi waktu melihat layar sebelum panel berkembang. Integrator menutup panel terlebih dahulu sebelum memanggil pemadaman layar dan gerak kamera kembali.

`finish()` menyelesaikan gerak sampul, waktu jeda, daya layar dan kamera. Reduced motion, tab tersembunyi dan adegan yang tidak terlihat memakai pose akhir langsung. Animasi map BodyPerformance serta titik gagang laci memakai fungsi yang sudah ada.

## Bukti adegan

Pemeriksaan sintaks Node lulus. Pemeriksaan Edge headless terisolasi mengukur 1.645 ms untuk pendekatan dan pembukaan notebook. `bookOpen` mencapai satu dan kembali nol sesudah penutupan. Keempat sudut halaman dan monitor berada dalam viewport pada uji desktop. Tidak ada pageerror. Data berada di `qa-room-origin-scene-v12.json` dan screenshot pembukaan buku di `qa-book-opening-v12.png`.

Pemeriksaan ini menggunakan API adegan langsung. Harness integrasi memeriksa perpindahan bentuk panel HTML dari sudut yang disediakan adegan.
