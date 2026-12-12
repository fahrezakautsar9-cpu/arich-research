# Perbaikan gerak laci v15

12 Desember 2026

Preview lokal tersedia di [localhost v15](http://127.0.0.1:8771/?v=15). Perubahan tahap ini berfokus pada interaksi laci dan map.

## Perubahan

Gerak fisik hover sekarang dipicu oleh perubahan koordinat pointer. Event masuk, keluar atau fokus yang bisa timbul akibat perubahan tata letak tidak lagi memulai animasi fisik. Peristiwa pointermove dengan koordinat yang sama juga diabaikan. Saat interaksi dinonaktifkan, pointer dan pilihan hover dibersihkan. Fokus keyboard tetap memiliki penanda visual.

Area klik stabil dari v14 tetap dipakai. Benda mengikuti gerak buka, tutup dan kamera. Pembatalan operasi lama sebelum membuka laci tetap diperiksa.

URL modul dan template memakai versi 15. Elemen kantor memuat penanda data-build bernilai 15 agar paket yang diuji bisa dibedakan. Modul JavaScript yang sudah dimuat pada tab lama dapat tetap berada di memori sampai navigasi berikutnya. Cache sebagai penyebab gejala pengguna belum terkonfirmasi.

## Bukti pemeriksaan

- Probe awal v14 memakai jam nyata, masuk pertama dengan 3D otomatis, serta viewport 1280 × 720. Pada ketiga kategori, tercatat tepat satu perintah buka dan satu perintah tutup. Sampel lima detik sesudah pembukaan dan lima detik sesudah penutupan tidak mereproduksi pembukaan penuh berulang. Berkas qa-recurrence-probe.json merekam pose, hover, kamera dan perintah.
- Probe source v15 dengan skenario yang sama mencatat satu keadaan tetap pada interval diam, baik saat laci terbuka maupun tertutup, di ketiga kategori. Tidak ada kesalahan halaman. Bukti qa-recurrence-fixed.json.
- Uji terisolasi mengirim rangkaian event masuk/keluar tanpa perpindahan pointer. Pada sumber lama, ketiga kategori memberi respons gerak fisik. Pada sumber baru, rangkaian tersebut tidak memulai gerak, sementara perpindahan pointer nyata tetap mencapai respons hover penuh. Bukti qa-hover-event-storm.json. Uji ini memeriksa jalur pemicu event secara sintetis.
- Pengujian paket localhost v15 dilakukan dalam browser terpisah, memakai jam nyata, 3D otomatis, tanpa penggantian respons jaringan dan tanpa perpindahan mode. Penanda build 15 diperiksa sebelum pengujian. Enam belas posisi tepi pada keempat map tetap stabil selama interval diam satu detik. Escape menutup setiap kategori, diikuti pengamatan diam 1,5 detik. Seluruh 19 pemeriksaan lulus tanpa kesalahan halaman. Bukti qa-drawer-packaged-v15.json.
- Regresi empat perjalanan baca dan kembali melalui paket localhost tercatat pada qa-v15-file-roundtrips.json. Pemeriksaan monitor, buku dan gagang pada delapan kelompok varian selesai melalui qa_room_focus.py.

Akses ke tab in-app browser pengguna melalui Computer Use tidak tersedia pada sesi pemeriksaan ini. Pengujian memakai browser lokal terpisah. Gerakan membuka penuh secara otomatis yang dilaporkan pengguna belum berhasil direproduksi pada probe awal. Perubahan v15 menutup jalur pemicu gerak dari event tata letak dan menyertakan versi paket yang dapat diperiksa.

## Cara mencoba

Buka URL versi 15, pilih satu laci dan biarkan kursor diam di tepi map. Kemudian pindahkan kursor keluar masuk sekali dan biarkan lagi. Tutup menggunakan gagang atau Escape. Ulangi pada ketiga kategori, termasuk kedua map di Manusia & organisasi. Gerak hover selesai sesudah pointer berhenti, dan penutupan mengembalikan kantor ke keadaan diam.
