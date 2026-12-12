# Bentuk dan gerak telepon v19

Telepon meja mendapat badan miring dengan sudut membulat, lapisan bawah karet, sambungan logam kusam dan alas bayangan kontak. Tombol cream berada dalam panel yang mengikuti kemiringan badan. Angka tombol dan pelat nama tetap terbaca pada kamera dekat.

Gagang memakai pegangan melengkung dengan dua bagian telinga dan bantalan bawah. Dudukan memiliki penyangga serta kait. Kabel spiral memakai satu geometri yang berubah bentuk selama gagang terangkat sehingga sambungannya mengikuti gerak gagang. Kabel kembali melengkung dekat permukaan meja saat telepon diletakkan.

Gagang naik 145 mm dengan pergeseran ke depan 45 mm, sedikit lengkung lateral dan rotasi tangan. Pengangkatan memakai 760 ms dan peletakan memakai 920 ms. Kurva quintic membuat kecepatan serta percepatan mendekati nol pada kedua ujung. Panggilan finish menyelesaikan operasi ke tujuan dan menyelesaikan promise yang menunggu. Reduced motion langsung memakai pose akhir.

## Bukti

- `qa_phone_physical_scene.py` memuat scene sumber melalui route lokal dan memeriksa posisi telepon, pose gagang serta bidang klik. Screenshot `qa-phone-physical-resting.png` dan `qa-phone-physical-lifted.png` sudah ditinjau. Telepon berada dalam tepi meja dan terpisah dari keyboard serta alas monitor. Panel tombol yang sempat memotong badan diperbaiki sebelum screenshot final.
- `qa-phone-motion-v19.json` mencatat 48 sampel angkat sekitar 766 ms dan 57 sampel turun sekitar 917 ms. Nilai gerak monoton dan berakhir tepat pada pose 1 serta 0. Pembatalan saat pengangkatan menyelesaikan pose tujuan dan pemulihan menurunkan gagang kembali. Tanpa kesalahan halaman.
- Pemeriksaan sintaks JavaScript lulus. Integrator menjalankan build dan perjalanan telepon melalui antarmuka pertanyaan.

Bentuk telepon dibuat langsung pada scene 3D dengan material runtime. Pemeriksaan ini memakai browser desktop lokal terpisah. Paket gambar poster masih memakai render kantor yang sudah ada.
