# Transisi panel monitor dan buku metode

12 Desember 2026. Panel monitor serta buku memakai dialog native dengan urutan pembukaan dan penutupan yang dapat ditunggu pengendali ruang.

`createRoomObjects({projects,onClose,reducedMotion})` menyediakan `open(kind,trigger)` asinkron dan `close({immediate:false})` asinkron. Pembukaan menunggu panel 280 ms dan empat kartu dengan jeda 35 ms. Penutupan meredup 200 ms, menutup dialog, menunggu pemulihan kamera melalui `onClose`, kemudian memulihkan fokus pada benda pemicu. Escape, tombol kembali dan backdrop mengikuti urutan yang sama. Permintaan tutup berulang memakai promise yang sama. Pembukaan baru menunggu penutupan sebelumnya selesai.

Monitor memakai permukaan charcoal dengan teks krem dan aksen bronze. Buku metode memakai kartu kertas hangat dua kolom pada desktop dan satu kolom pada ponsel. Backdrop transparan mempertahankan pandangan ruang yang sudah didekati kamera. Seluruh empat tautan dashboard, target tab baru dan rel noopener dipertahankan. CSS menggunakan versi cache 11.

Pemeriksaan sintaks Node lulus. Pengujian Edge headless terisolasi membuktikan empat kartu metode, empat tautan monitor, URL BodyPerformance yang diberikan pemanggil, pemanggilan onClose sekali per tutup, fokus kembali, permintaan tutup ganda dan buka ulang selama penutupan. Tidak ada pageerror. Jalur reduced motion membuka serta menutup dalam sekitar 1,2 ms pada pengujian tersebut. Pengujian ini mencakup lifecycle modul. Integrator memeriksa kecocokan pembukaan panel setelah kamera mendekat di adegan sebenarnya.

Pembukaan menunggu stylesheet siap agar tampilan pertama memakai tema serta ukuran panel yang benar. Pemeriksaan cold-load setelah penyesuaian ini lulus dengan empat kartu dan latar monitor rgb(32,43,44).

QA integrasi menemukan efek penutupan WAAPI opacity 0 yang bertahan setelah animasi selesai. Efek kini selalu dibatalkan dalam finally sebelum dikeluarkan dari daftar animasi. Regresi tiga pembukaan berurutan monitor–metode–monitor memeriksa opacity setelah fase open ditambah 150 ms. Ketiganya opacity 1 dengan nol animasi tertinggal.
