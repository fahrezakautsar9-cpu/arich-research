# Telepon riset dengan dua belas pertanyaan

Preview lokal [versi 19](http://127.0.0.1:8771/?v=19).

Telepon sekarang menyediakan pilihan pertanyaan untuk KarhutlaPulse, Salifort Motors, Rupiah Index dan BodyPerformance. Pengunjung memilih riset, lalu satu dari tiga pertanyaan. Jawaban menyertakan sumber, batas interpretasi dan tindakan untuk membuka studi atau perhitungan terkait.

## Cara mencoba

Klik telepon di kanan monitor, atau pilih **Telepon riset** dari menu kantor. Dari bacaan keempat studi, tombol **Tanya lewat telepon** langsung memilih riset yang sedang dibaca.

Pada desktop, pilihan pertanyaan berada di kiri dan jawaban di kanan. Pada ponsel, keduanya disusun vertikal. Peralihan jawaban menggunakan gerak kecil selama 200 ms. Satu pertanyaan Rupiah tetap menyediakan pilihan empat dan enam mata uang, dengan tombol menuju perhitungan pada kelompok yang sama.

| Riset | Pertanyaan yang tersedia |
| --- | --- |
| KarhutlaPulse | Distribusi label pada arsip, penanda sarkasme, perubahan label awal ke akhir |
| Salifort Motors | Dampak deduplikasi pada proporsi keluar, pemilihan ambang 0,28, pembacaan skor risiko dan intervensi |
| Rupiah Index | Perbedaan median pembanding, arti kenaikan USD/IDR, penggunaan tanggal observasi yang sama |
| BodyPerformance | Cara CCA membentuk variat, pemusatan menurut gender, stabilitas hasil dan validasi |

Angka agregat Karhutla, deduplikasi Salifort dan kurs Rupiah mengambil snapshot yang juga digunakan meja bukti. Proporsi Salifort dihitung dari pembilang dan penyebut snapshot. Ringkasan model Salifort serta hasil BodyPerformance diperiksa terhadap naskah studi yang tersedia di proyek.

## Bentuk dan material

Telepon memiliki badan miring dengan sudut membulat, kaki karet, panel tombol yang masuk ke badan, angka pada tombol ivory, trim logam tipis, serta dudukan gagang. Kabel spiral mengikuti perpindahan gagang. Bayangan kontak membantu menempatkan badan pada meja.

Gagang terangkat sekitar 145 mm dan bergeser ke depan sekitar 45 mm melalui lintasan melengkung. Gerak mengangkat berlangsung 760 ms, sedangkan meletakkan 920 ms. Keduanya memakai percepatan dan perlambatan halus dengan kecepatan nol di pose akhir. Penutupan transkrip diselesaikan sebelum gagang diletakkan dan kamera kembali.

## Navigasi

Menutup telepon dari bacaan mengembalikan URL, posisi gulir dan fokus. Memilih **Buka studi** pada riset lain mengembalikan berkas sebelumnya ke kategori, lalu membuka berkas riset yang dipilih. Tombol Back browser ketika telepon terbuka tetap mengembalikan berkas melalui alur kantor.

Geometri telepon ditampilkan pada mode 3D. Mode poster menyediakan akses menu dan bacaan. Jawaban masih menggunakan transkrip karena rekaman narator belum tersedia. Ponsel diuji melalui emulasi.

## Verifikasi

- Build, pemeriksaan sintaks JavaScript dan empat pengujian katalog lulus.
- `qa-phone-motion-v19.json` mencatat 48 sampel pengangkatan dan 57 sampel peletakan. Progres monoton, posisi akhir tepat, dan pembatalan operasi menyelesaikan pose tanpa kesalahan.
- `qa-phone-questions-v19.json` memeriksa dua belas jawaban, sumber, batas pembacaan, dua belas pilihan pertanyaan pada desktop dan ponsel, empat callback studi, pilihan studi awal dan kelompok pembanding.
- `qa-phone-questions-integration-v19.json` memeriksa pembukaan empat studi dari telepon, konteks tombol telepon pada setiap bacaan, serta perpindahan dari bacaan Rupiah ke studi Salifort.
- `qa-phone-integration-v18.json` diperbarui melalui pengujian v19 untuk pemeriksaan kedua kelompok pembanding, pemulihan gulir 200 piksel dan Back browser pada 3D desktop normal serta poster ponsel reduced motion.
- Pemeriksaan posisi istirahat dan terangkat memastikan telepon berada di meja serta terpisah dari keyboard. Gambar acuan tersimpan pada `qa-phone-physical-resting.png` dan `qa-phone-physical-lifted.png`.

Catatan tim tersedia pada [bentuk dan gerak telepon](PROGRES_BENTUK_TELEPON_V19.md) dan [pertanyaan lintas riset](PROGRES_PERTANYAAN_TELEPON_V19.md).
