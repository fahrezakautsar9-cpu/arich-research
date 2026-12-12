# Meja redaksi Salifort

12 Desember 2026

Modul `editorial-desk.js` dan stylesheet pendamping menyediakan satu draf yang bisa diperiksa dan direvisi. Lembar draf cream berada di atas catatan pemeriksaan hijau lembut. Tombol pada sudut terlipat membuka catatan dan mengangkat kertas sejenak. Tinggi kantong bukti bertambah secara bertahap selama 650 ms bersama gerak lipatan sehingga pusat panel ikut menyesuaikan dengan halus. Catatan memuat 14.999 baris mentah, 11.991 baris unik dan 3.008 duplikat persis dari snapshot `evidence-aggregates.json` yang juga dipakai meja bukti.

Pengunjung dapat mempertahankan kata karyawan untuk membaca kebutuhan ID individu yang dapat diverifikasi, lalu merevisi kalimat. Saat revisi, pensil mengikuti posisi kata karyawan, mencoretnya sekali, dan menampilkan kalimat “3.008 baris duplikat persis dikeluarkan.” Kutipan awal dan penjelasan unit observasi tetap terlihat. Aktivasi berulang menghasilkan satu revisi. Tampilan dibersihkan saat membuka draf berikutnya.

Modul menerima empat sudut objek dari integrator melalui `getOriginQuad`. Pembukaan selama 850 ms dan penutupan 650 ms mengaitkan bidang draf ke objek tersebut. Lembar menggunakan HTML yang diproyeksikan dari bidang meja. Pensil dan lipatan dibuat sebagai elemen antarmuka yang mengikuti posisi kata pada kertas. Integrator memegang perpindahan kamera, lokasi pembaca dan fokus akhir. Callback penutupan selesai sebelum modul mengembalikan fokus ke pemicu.

## Pemeriksaan modul

`python studio/qa_editorial_desk.py` lulus pada desktop dengan gerak normal serta viewport ponsel 390 px dengan reduced motion. Pengujian mencakup memilih mempertahankan kata, membaca ketiga angka, menekan revisi tiga kali, Escape, fokus kembali, buka ulang dengan draf bersih dan membuka bukti melalui Enter. Kedua varian mencatat nol kesalahan halaman. Screenshot tersimpan pada `qa-editorial-desktop.png` dan `qa-editorial-mobile.png`. Bukti JSON pada `qa-editorial-desk.json`.

Pengujian ini memuat modul melalui halaman isolasi agar perilaku lembar dapat diperiksa sebelum integrasi. Pengujian kamera dan perjalanan dari map Salifort dikerjakan pada preview terintegrasi. Ponsel menggunakan emulasi.
