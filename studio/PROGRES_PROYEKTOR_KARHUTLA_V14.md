# Proyektor transparansi KarhutlaPulse

12 Desember 2026

Modul baru menyediakan dua lembar asetat dan satu diagram perjalanan label yang memakai matriks KarhutlaPulse dari snapshot meja bukti. Pengunjung memilih label awal Netral, Negatif atau Positif. Tiga cabang menampilkan jumlah entri yang berakhir pada masing-masing label akhir. Pada pilihan Negatif, 11.566 entri terurai menjadi 1.299 Netral, 10.185 Negatif dan 82 Positif.

Lembar dapat digeser langsung secara horizontal. Kontrol rentang menerima keyboard dan tombol **Sejajarkan lembar** menyelesaikan perpindahan selama 1.050 ms dengan percepatan dan perlambatan bertahap. Tanda silang pada kedua lembar bertemu saat sejajar. Warna dan ketebalan cabang mengikuti tujuan serta jumlah entri. Memindahkan lembar mengubah posisi dan keterlihatan proyeksi. Angka hitung tetap.

Pembukaan modul mengikuti empat sudut halaman buku yang diberikan integrator selama 900 ms. Penutupan kembali ke halaman selama 750 ms. Scene menerima pembaruan label dan persentase pergeseran melalui callback sehingga lembar 3D bisa bergerak bersama kontrol. Penutupan menghentikan pergeseran dan melepaskan animasi. Pembukaan berikutnya kembali ke label awal Negatif.

Tabel tiga baris menyertai diagram. Cabang 82 Positif mempunyai label dan baris tersendiri. Pada poster dan reduced motion, tabel menjadi tampilan utama. Kontrol sentuh memiliki tinggi sedikitnya 44 piksel CSS. Diagram desktop memakai pita SVG dengan ketebalan proporsional, dan pada ponsel tersedia area diagram yang dapat digeser horizontal serta tabel yang tetap muat pada layar.

## Integrasi

`studio/public/transparency-projector.js` mengekspor `createTransparencyProjector({onClose, onChange, reducedMotion, getOriginQuad, tableOnly})`. Hasilnya menyediakan `open(trigger)`, `close()` dan getter `isOpen`. Callback perubahan memberi `labelIndex` 0–2 dan `alignment` 0–100. Integrator menghubungkan callback ke scene serta menangani kamera, buku, pembaca, riwayat dan pemulihan fokus.

Stylesheet `studio/public/transparency-projector.css` dimuat ketika modul pertama dibuka. Kegagalan data maupun stylesheet dapat dicoba ulang pada pembukaan berikutnya. Data harus memiliki tiga baris matriks dengan angka valid dan total tiap baris yang cocok dengan label awal. Jika pemeriksaan gagal, modul menghentikan pembukaan sebelum menampilkan hasil.

## Pemeriksaan modul

`python studio/qa_transparency_projector.py` lulus pada desktop normal, ponsel emulasi 390 piksel dengan gerak normal, serta poster ponsel dengan reduced motion. Ketiga varian mencatat nol kesalahan halaman. Kasusnya mencakup ketiga baris matriks dan jumlah kontrol, tebal pita di dalam bidang SVG, angka yang tetap selama pergeseran, drag langsung, tombol Home/End pada rentang, penyelarasan bertahap, label 82 Positif, buka ulang, Escape, pemulihan fokus dan penghentian animasi. Bukti tersimpan pada `qa-transparency-projector.json`. Label memakai warna tinta yang lebih gelap agar terbaca di lembar cream.

Angka dan diagram berasal dari snapshot yang sama dengan meja bukti. Asal data dan status pelabelan otomatis dicantumkan pada lembar. Snapshot tersebut mendeskripsikan arsip terpilih. Penanda kemungkinan sarkasme tetap tercatat terpisah.

Lembar antarmuka memakai bidang HTML yang diproyeksikan dari buku. Gerak lembar fisik di scene dan perjalanan lengkap dari bacaan diperiksa melalui pengujian integrator. Pemeriksaan ponsel menggunakan emulasi.
