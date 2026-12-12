# Rencana meja kerja dan cahaya kantor Arich

12 Desember 2026 · Usulan desain dan urutan implementasi untuk kantor versi 9.

## Pengalaman yang dituju

Pengunjung datang pukul 20.00. Dari jendela terlihat langit gelap. Cahaya lampu jatuh pada buku linen dan tepi meja. Ia membuka laci Manusia & organisasi, memilih BodyPerformance, dan membaca studi seperti biasa. Di pembaca ada tindakan **Taruh di meja**. Sampul plum menutup, tangan seolah membawa map melintasi ruang, lalu sudut terdekatnya menyentuh alas meja. Sesudah map diam, pengunjung dapat membukanya, membaca ringkasannya, atau mengambil Salifort sebagai map kedua. Saat selesai, ia bisa mengikuti berkas kembali ke tempat asal.

Di meja, dua lembar bisa menjawab satu pertanyaan lintas riset. Contohnya, *apa yang berubah setelah data disiapkan?* Pada Salifort, pengunjung melihat pengaruh penghapusan baris duplikat terhadap proporsi profil berlabel keluar. Pada BodyPerformance, ia melihat perubahan korelasi kanonik setelah pemusatan menurut gender. Kedua hasil memakai grafik, satuan dan batas interpretasinya sendiri.

## 1. Meja dan alur memilih berkas

- **Komposisi.** Meja Blender saat ini berukuran 1,45 × 0,76 m. Buku ada di kiri, lampu di belakang kiri, monitor serta keyboard di kanan. Ukur ruang bebas dari geometri, termasuk kaki lampu, sebelum menentukan dua posisi map. Coba satu alas tulis kulit matte warna zaitun gelap di depan sebagai bidang baca. Jika dua sampul terbuka saling menutupi, buka satu halaman ringkasan per map dan lipat sampul ke bawah. Bila masih sempit, geser keyboard ke belakang dan periksa ulang area klik objek terkait di kedua mode.
- **Jalan masuk.** Klik map di laci langsung membuka studi. Tindakan tambahan pada bar pembaca, termasuk pembaca BodyPerformance, adalah **Taruh di meja**. Dari tampilan meja, **Ambil map kedua** membawa pengunjung ke pilihan kategori. Pilihan map berikutnya dalam alur ini langsung menaruhnya di slot kosong. Kotak indeks kelak memakai tindakan yang sama. Interaksi utama cukup dengan klik, tap, atau Enter.
- **Dua tempat.** Map pertama menempati sisi kiri, map kedua sisi kanan. Tiap map punya tindakan **Baca studi** dan **Kembalikan ke laci**. Saat kedua tempat terisi, memilih map ketiga menampilkan nama dua map yang dapat dikembalikan atau pilihan batal. Kembalikan pilihan lama dahulu sebelum menempati slotnya. Memilih ulang map yang ada membawa fokus ke posisinya.
- **Membaca dan kembali.** Pembaca yang dibuka dari meja memiliki **Kembali ke meja**. Membaca dari laci memiliki **Kembali ke laci**. Berkas yang diparkir hanya terlihat sekali. Di laci, slot kosongnya memiliki penanda kecil “Di meja” yang dapat dipilih untuk menemukannya. Back browser mengembalikan tampilan asal. Simpan pasangan slug dan sisi meja dalam sesi tab setelah gerak selesai. Saat reload, cocokkan dengan katalog terbaru lalu bangun posisi akhir. Tautan studi langsung tetap menjadi pintu masuk mandiri.
- **Isi.** Satu map menampilkan pertanyaan, metode, satu temuan dan satu batas. Dua map mempunyai urutan informasi yang sama. Pada ponsel, dua tab berjudul riset memilih lembar aktif dan mempertahankan urutan bagian sehingga orang dapat membandingkan dengan sekali tap. Tombol baca membawa ke halaman studi lengkap.

## 2. Koreografi map yang terasa dipegang

Gunakan satu objek map dari awal sampai akhir. Simpan slug, laci asal, indeks slot, pose asal, tempat tujuan, dan asal pembaca. Ekspor dua titik meja serta titik lintasan bebas dari Blender bersama informasi kamera. Pergerakan dihitung dalam koordinat ruang sehingga lintasan berlaku untuk ketiga lemari dan untuk kamera ponsel. Durasi di bawah adalah titik awal uji visual.

| Tahap | Gerakan dan alasan |
| --- | --- |
| Ambil, 0–220 ms | Tepi depan terangkat sedikit. Bagian belakang menyusul, sementara bayangan masih dekat dengan laci. Mulai dari pose saat diklik, termasuk efek hover. |
| Bebaskan map, 220–470 ms | Angkat melewati bibir laci lalu tarik ke lorong di depan kabinet. Mulai putaran setelah seluruh tebal map bebas. Map lain diam. |
| Bawa, 470–1.050 ms | Ikuti lintasan melengkung menuju meja. Kamera menyusul sesaat setelah map mulai bergerak. Arahkan perhatian pada tab warna yang terus terlihat. Jaga ukuran dunia map selama dibawa. |
| Letakkan, 1.050–1.320 ms | Turunkan sisi terdekat, rapatkan bayangan kontak, kemudian ratakan sisi satunya. Ujung kertas melentur sekali dan kembali diam. |
| Baca | Setelah kontak, pivot sampul pada punggung map dan perlihatkan lembar ringkasan. Cocokkan empat sudut kertas dengan lapisan HTML agar teks tetap tajam saat fokus mendekat. |

**Dari pembaca ke meja.** Karena map sudah terangkat saat studi dibuka, kontraksikan halaman ke empat sudut sampul yang sedang dibawa. Sambung dari pose itu ke fase bawa dan letakkan. **Dari laci ke meja** jalankan kelima tahap. Saat dikembalikan, tutup sampul, angkat dahulu dari meja, lintasi ruang, luruskan orientasi dengan slot asal, lalu masukkan berkas. Jeda pendek saat menyentuh alas memberi kesan berat. Uji tanpa audio dahulu.

Satu pengendali memegang kepemilikan objek selama gerak. Klik ganda hanya memulai satu transfer. Saat Back, resize, pergantian orientasi, tab tidur atau WebGL terputus, selesaikan atau batalkan ke satu posisi yang konsisten. Simpan keadaan akhir setelah penempatan berhasil. Pada mode gambar gunakan hotspot meja dan perpindahan sampul singkat antarposisi proyeksi. Untuk reduced motion, pindahkan fokus dan isi meja langsung dengan status singkat untuk pembaca layar.

## 3. Siang dan malam mengikuti jam

**Dasar waktu usulan adalah jam lokal perangkat pengunjung.** Seseorang di Jakarta melihat malam pada pukul 20.00 WIB, sedangkan pengunjung yang waktu lokalnya masih pagi melihat siang. Ini keputusan produk yang bisa diubah lewat satu konfigurasi jika kelak kantor ingin mengikuti WIB di seluruh dunia. Jadwal tetap ini tidak memerlukan lokasi atau layanan cuaca.

| Jam lokal | Tampilan |
| --- | --- |
| 06.00–17.29 | Cahaya siang dari jendela. Lampu meja padam. Kayu, kertas dan kode warna laci mengikuti tampilan yang sudah disetujui. |
| 17.30–17.59 | Senja. Bobot cahaya malam naik bertahap, lampu mulai menerangi permukaan meja. |
| 18.00–05.29 | Malam. Jendela biru kelabu gelap, dinding masih terbaca, lampu hangat memberi bayangan lokal pada map dan sisi buku. |
| 05.30–05.59 | Fajar. Cahaya dari jendela kembali perlahan dan lampu meredup sampai pukul 06.00. |

Hitung bobot siang/malam sebelum gambar pertama terlihat. Saat tab aktif, jadwalkan evaluasi pada batas waktu berikutnya atau tiap menit selama fajar/senja. Evaluasi ulang saat tab kembali aktif atau jam perangkat berubah. Jika waktu berubah saat map berada di udara, tahan pencahayaan sampai berkas mendarat, lalu sambungkan ke kondisi saat ini. Saat halaman studi terbuka, perbarui ruang saat kembali. Jangan mengambil fokus, menutup laci, atau memulai ulang kamera.

**Produksi visual.** Render dua poster 3840 × 2160 dengan kamera dan komposisi identik, serta turunan ringan untuk ponsel. Untuk WebGL, pakai satu geometri dan layout UV yang sama. Panggang dua set pencahayaan statis dengan UV final yang dikunci. Lampu hangat dan cahaya jendela juga perlu memengaruhi map serta laci dinamis supaya objek yang bergerak menyatu dengan latar. Di malam hari, jaga tinta, gagang, tab plum, dan isi bingkai tetap terbaca. Pertahankan warna kertas halaman studi.

**Biaya pemuatan.** Saat siang atau malam penuh, hanya ambil paket suasana yang dibutuhkan. Saat transisi, siapkan paket kedua setelah ruang dasar siap. Uji pencampuran atlas dalam ruang warna linear pada GPU sasaran. Jika dua set atlas melebihi anggaran, gunakan poster peralihan singkat di atas pergantian set tekstur, lalu lepaskan set lama. Jika pemuatan gagal, pertahankan keadaan utuh terakhir dan coba lagi saat tab aktif. Percobaan lampu dimulai dari crop meja serta bingkai sebelum render final.

## 4. Tiga fitur yang ikut direncanakan

| Fitur | Penggunaan | Bahan dan syarat selesai |
| --- | --- | --- |
| **Kotak kartu indeks** | Kotak kecil di ujung kabinet membuka katalog. Cari judul, topik, metode atau dataset. Hasil memuat kategori dan tindakan **Tunjukkan map**. Kamera mendekati laci dan memberi fokus pada tab yang tepat. Jika map berada di meja, arahkan ke meja. | Bangun indeks dari metadata studi, tambahkan istilah seperti “CCA”, “korelasi kanonik”, “retensi” dan “kurs”. Urutan hasil mendahulukan kecocokan judul. Uji pencarian kosong, nihil hasil, ejaan dengan kapital berbeda, riset kelima, keyboard, dan poster ponsel. |
| **Balik lembar bukti** | Pada grafik, **Lihat sumber & pengolahan** membalik satu lembar. Bagian belakang menjelaskan asal angka, periode, unit, langkah perhitungan dan keterbatasan. **Kembali ke grafik** mengembalikan pilihan grafik sebelumnya. | Hubungkan ke angka dan sumber grafik yang sama. Untuk BodyPerformance, sisi belakang harus mengikuti pasangan kanonik yang dipilih. Untuk Rupiah, pertahankan periode dan kelompok pembanding. Di ponsel atau reduced motion, ganti sisi dengan tombol berlabel dan posisi baca yang stabil. |
| **Buku catatan peneliti** | Buku linen yang sudah ada mendapat pembatas per studi. Halaman metode yang ada menjadi halaman pembuka. Pembatas berikutnya membuka alasan keputusan analisis dan dampaknya pada kesimpulan. Tautan pada margin menuju bukti atau studi terkait. | Mulai dengan satu keputusan terdokumentasi per studi. Contoh untuk Salifort adalah deduplikasi sebelum pembagian data. Sebut pengalaman pribadi, percobaan gagal atau motivasi hanya setelah mendapat catatan asli dari peneliti. Tiap entri memuat sumber atau atribusi dan tanggal jika diketahui. |

## 5. Urutan pengerjaan dan bukti sebelum rilis

| Tahap | Hasil yang bisa dicoba | Gerbang kualitas |
| --- | --- | --- |
| 1. Tata meja | Tampilan dari kursi dan akses dari lemari. Pakai dua map fisik ukuran sebenarnya, buku dan lampu yang ada. | Review close-up siang di desktop dan 390 px. Slot A/B muat dan tidak menabrak keyboard. Ukur waktu frame dan transfer aset versi 9 sebagai pembanding. |
| 2. Satu berkas | BodyPerformance keluar dari laci, berpindah dari pembaca ke meja, lalu kembali. | Rekam samping dan dari kamera pengunjung. Tidak ada potongan melalui kabinet, perubahan ukuran tiba-tiba, sampul ganda, atau bayangan tertinggal. Periksa empat sudut saat sambungan 3D–HTML dengan sasaran selisih paling besar 2 piksel CSS pada pose diam. |
| 3. Dua berkas dan empat studi | Isi, ganti dan kosongkan dua slot lewat laci serta pembaca. Jalur poster dan keyboard lengkap. | Coba keenam pasangan riset, dua map dari laci yang sama, klik ganda, reload, Back/Forward, Escape dan gagal memuat studi. Setelah selesai, jumlah serta urutan berkas sama dengan katalog. |
| 4. Cahaya otomatis | Review satu render malam, lalu pasang set final serta clock. Pakai jam simulasi pada harness QA. | Ambil tangkapan layar 05.29, 05.45, 06.00, 17.29, 17.45, 18.00 dan 00.00. Uji dua zona waktu, tab tidur, pergantian saat transfer, reduced motion dan kegagalan paket malam. Periksa Network saat siang penuh. Bandingkan waktu frame malam dengan siang pada perangkat yang sama. |
| 5. Indeks, bukti, buku | Luncurkan secara bertahap dalam urutan itu dengan konten keempat riset. | Setiap hasil indeks membawa ke benda yang benar. Setiap angka dapat dilacak ke sumber yang sesuai. Teks tetap terbaca di poster ponsel dan WebGL. |
| 6. Integrasi | Preview lokal dari build bersih di prefix GitHub Pages, lalu paket rilis untuk dipublikasikan. | Ulangi empat perjalanan studi dan grafik lama pada kedua suasana. Periksa mode poster, WebGL, kontras teks, alur keyboard, penggunaan memori setelah pindah suasana berulang, dan tampilan ponsel fisik jika tersedia. Simpan MD dan bukti visual setelah tiap peningkatan. |

## Titik integrasi untuk implementasi

**Pelaksanaan dilakukan oleh tim agen.** Saat eksekusi dimulai, integrator membentuk tiga jalur kerja dengan keluaran yang bisa diperiksa sendiri. Integrator memegang navigasi pembaca, riwayat browser, penggabungan perubahan, build lokal dan keputusan kesiapan rilis.

| Penanggung jawab | Putaran meja dan suasana | Putaran fitur lain |
| --- | --- | --- |
| Agen ruang dan pencahayaan | Ukur dua slot meja, ekspor titik pose, buat komposisi dan atlas siang/malam dari UV final. Serahkan gambar acuan dan manifest aset. | Tempatkan kotak indeks dan periksa area klik buku serta kotak pada kedua suasana. |
| Agen interaksi | Buat lintasan laci–meja dan meja–laci, penempatan dua map, proyeksi sampul dan pemulihan pose. Serahkan rekaman gerak dari kedua arah. | Hubungkan hasil kartu indeks ke lokasi berkas yang sedang aktif. |
| Agen konten dan pengujian | Siapkan ringkasan keempat riset, lembar perbandingan serta skenario uji independen untuk waktu, keyboard, poster dan ponsel. | Buat lembar balik bukti dan buku catatan dengan sumber yang dapat ditelusuri. Jalankan regresi lintas fitur bersama integrator. |

Sebelum kerja paralel, sepakati nama slot meja, sistem koordinat, kepemilikan map saat bergerak, dan format profil cahaya. Satu agen memegang satu berkas sumber dalam tiap putaran. Integrasi pertama memakai satu map BodyPerformance dan satu lampu pada meja final. Bandingkan rekamannya dengan target pada tahap 2 sebelum menerapkan gerak yang sama ke empat riset. Tiap putaran ditutup dengan preview localhost, catatan MD, dan daftar temuan yang masih perlu diperbaiki.

- `studio/build_corner.py` dan `studio/bake_corner.py` mengatur pencahayaan, UV, geometri dan ekspor titik meja. Tambahkan manifest suasana dan ukuran aset yang dapat diverifikasi saat build.
- `studio/public/office-scene.js` mengelola pose map, proyeksi dan kamera. Perluas sumber pose agar map dapat dimiliki laci atau meja, dan pastikan animasi hover laci hanya memengaruhi map yang masih berada di laci.
- `studio/public/studio.js` mengatur sumber navigasi, pembaca dan tindakan meja. Manfaatkan proyeksi `document-flight.js` untuk menyambung halaman dengan pose map yang benar. Pertahankan bridge BodyPerformance agar Escape, fokus dan Back mengikuti asal pembaca.
- `content/office-drawers.json` tetap menjadi sumber kategori dan urutan laci. Metadata pencarian, catatan dan sumber grafik memakai slug studi yang sama. Penyuntingan kategori tidak boleh mengharuskan penulisan ulang lintasan animasi.
- `studio/public/evidence-desk.js` dan `room-objects.js` menyediakan titik masuk untuk lembar bukti, indeks, dan buku. Validasi build harus memeriksa tujuan slug, aset suasana dan tautan tiap sumber.
