# Kantor riset setelah v12 · Rencana eksekusi Sol

12 Desember 2026 · Usulan untuk preview lokal

**Tujuan pertama:** pengunjung membuka satu laci, membaca tab map, mendorong gagang kembali, lalu melihat kantor diam selama apa pun ia berhenti. Setelah alur itu stabil, jadikan kantor tempat pengunjung bisa menandai bacaan dan membawa pulang satu temuan yang sumbernya jelas.

**Titik berangkat.** V12 sudah punya tiga lemari kategori, empat studi, meja BodyPerformance, siang–malam, monitor yang menyala dan buku metode berengsel. Baca [catatan v12](PROGRES_TRANSISI_OBJEK_V12.md) dan [rencana meja sebelumnya](RENCANA_MEJA_DAN_SUASANA.md). Kotak indeks, lembar sumber dan buku keputusan analisis sudah ada dalam rencana sebelumnya. Usulan baru di bawah melengkapi alur pengunjung setelah ia menemukan riset.

## 1. P0 · Temukan siapa yang membuka kembali laci

**Laporan pengunjung.** Setelah satu kali membuka dan menutup laci, gerakan berulang hingga tiga kali dan berakhir di laci terakhir, tanpa sentuhan berikutnya. Penyebab belum terkonfirmasi. Pada v12, tes gagang di `studio/qa_room_focus.py` langsung melanjutkan ke kategori berikutnya setelah memastikan laci tertutup. Tes itu memakai reduced motion. Ada celah pengamatan persis di waktu pengunjung berhenti.

- [ ] **Rekam kejadian di build v12.** Di jendela uji terpisah, buka kategori tengah, tutup melalui gagang sekali, biarkan kursor di tempat dan lepas mouse selama 15 detik. Ulang dari kategori kiri dan kanan, lalu setelah membaca studi dan kembali. Ambil rekaman dengan penanda input serta waktu. Coba juga sentuhan, Enter/Space dan Escape. Variasikan kategori terakhir yang pernah dibaca agar terlihat apakah tujuan pengulangan mengikuti studi terakhir atau posisi kursor.
- [ ] **Bedakan perintah, gerak kabinet dan gerak kamera.** Trace lokal sementara mencatat waktu, jenis input, target, ID operasi, kategori yang diminta, kategori terbuka, tujuan kamera, fokus dan `history.state`. Pasang di `openDrawer`, `closePicker`, `prepareDrawer`, `returnToRoom` serta awal/akhir gerak scene. Ukur progres tiap laci selama interval diam. `data-open-slug` baru terisi di atas progres 0,99 sehingga laci yang sempat bergerak setengah jalan bisa terlewat.
- [ ] **Selidiki jalur yang muncul di trace.** `studio/public/office-scene.js` menerima aktivasi lewat tombol DOM dan raycast saat `pointerup`. Cocokkan keduanya dengan klik SVG di `studio/public/studio.js`. Setelah penutupan, `closePicker` mengembalikan fokus ke gagang kategori dan fokus memicu efek hover. Periksa apakah perubahan target di bawah kursor memantulkan efek itu. Pada jalur kembali dari studi, periksa `activeProject`, pemulihan kategori dari riwayat, serta kelanjutan operasi lama sesudah `await`. Untuk kasus BodyPerformance di meja, cek juga penjadwalan ulang `popstate` selama transfer. Semua ini titik pemeriksaan, belum diagnosis.
- [ ] **Perbaiki jalur yang terbukti.** Satu aktivasi fisik memiliki satu pemilik. Setelah perintah tutup diterima, operasi lama kehilangan hak menggerakkan kamera, menampilkan map atau mengembalikan fokus. Tutup kedua ketika sedang menutup boleh bergabung dengan penutupan pertama. Pertahankan fungsi Back dari halaman studi yang memang mengembalikan map ke laci asal. Hindari menyamarkan pengulangan dengan jeda global yang ikut menahan klik sah berikutnya.
- [ ] **Bukti lulus.** Sepuluh siklus per kategori di desktop 3D dengan animasi normal. Dari posisi tertutup, satu klik buka dan satu klik tutup menghasilkan tepat satu pembukaan dan satu penutupan. Selama 15 detik sesudahnya, ketiga laci tetap di posisi tertutup, kamera diam, URL stabil, dan fokus bisa dilanjutkan dengan Tab. Ulangi jalur pendek dengan poster sentuh, reduced motion, Back/Forward, tab disembunyikan lalu dikembalikan, serta BodyPerformance terparkir. Jika belum tereproduksi, laporkan skenario yang diuji dan sertakan alat perekam lokal yang bisa dipakai saat gejala muncul. Status perbaikan menunggu bukti.

## 2. P1 · Kurangi tulisan, pertahankan petunjuk di tempat tangan bekerja

| Saat | Yang dilihat pengunjung | Interaksi dan akses |
| --- | --- | --- |
| Pertama masuk | Satu petunjuk **Pilih laci** dekat gagang pertama yang terlihat. Hilang setelah laci pertama berhasil dibuka. | Hanya sekali per sesi. Pada ponsel, tap pertama langsung membuka. Saat ruang sedang dimuat atau gagal, sisakan pesan status yang relevan. |
| Menjelajahi lemari | Bingkai memuat nama kategori. Gagang mendapat sorotan lembut selama 120–180 ms saat diarahkan. | Nama tombol menyebut aksi dan kategori. Fokus keyboard mendapat garis yang jelas. Kembalinya fokus setelah menutup cukup mengubah garis fokus, tanpa menggeser laci. |
| Melihat isi | Judul riset tercetak pada tab map. Gagang punya petunjuk kecil **Tutup** saat ditunjuk atau difokuskan. | Pertahankan sasaran sentuh minimal 44 × 44 piksel CSS. Pada sentuh, tampilkan petunjuk Tutup selama laci terbuka. Poster menampilkan daftar map yang sudah ada. |
| Perlu bantuan | Menu kantor menyediakan **Cara menjelajah** berisi petunjuk buka, baca dan kembali. | Pertahankan pengumuman status untuk pembaca layar, termasuk kategori, jumlah map dan kesalahan. Saat menggeser panorama di ponsel, posisi petunjuk ikut gagang. |

- [ ] Satukan keputusan teks di `studio/office.html`, pembaruan `#status` di `studio/public/studio.js`, hint scene dan `studio/public/studio.css`. Periksa jalur masuk pertama, pemuatan 3D, pergantian poster, serta kembali dari studi agar kalimat panjang lama tidak muncul kembali.
- [ ] Ambil tiga tangkapan layar untuk tiap suasana di desktop dan lebar 390 px: ruang diam, satu gagang aktif, lalu satu laci terbuka. Saat diam sesudah kunjungan pertama, bingkai kategori dan punggung map menjadi hierarki utama. Coba alur lengkap dengan keyboard dan sentuhan.

**Preview pertama untuk pemilik:** P0 + P1 saja. Buka laci tengah, tutup, diam, lalu buka laci lain. Paket ini cukup kecil untuk menilai apakah rasa mengendalikan kantor sudah kembali.

## 3. Fitur berikutnya, menurut urutan manfaat

### A · Pembatas bacaan di dalam map

**Adegan.** Di sebuah bagian studi pengunjung memilih **Tandai bagian**. Ujung pita kain muncul di tepi kertas. Saat map dikembalikan, tab kecil terlihat pada map itu. Membuka map lagi menawarkan **Lanjut di bagian …**. Pengunjung tetap bisa mulai dari awal atau melepas pita. Ini memberi alasan untuk kembali ke kantor, bahkan saat baru satu studi yang ingin dibaca.

- [ ] Mulai dari Salifort, lalu pakai slug studi dan ID bagian yang stabil pada keempat studi. Simpan satu penanda per studi secara lokal setelah aksi eksplisit. Untuk BodyPerformance, kirim ID bagian melalui jembatan iframe yang sudah memeriksa asal dan pengirim. Jika ID berubah atau penyimpanan tidak tersedia, pembaca tetap terbuka di awal.
- [ ] Pita mengikuti map saat berada di laci, di meja, maupun di daftar poster. Gunakan satu material sederhana dengan warna pendamping kategori dan tab teks pada poster. Uji buka ulang, muat ulang, hapus, dua map di laci yang sama, perpindahan BodyPerformance ke meja, serta Back dari bagian bertanda.

### B · Cetak kartu temuan di meja bukti

**Adegan.** Pengunjung memilih periode atau kelompok pada grafik, lalu menekan **Cetak kartu**. Dari tepi alas meja meluncur selembar kartu kecil berisi satu hasil, periode, satuan dan sumber. Kartu bergeser sekitar 550 ms lalu berhenti di bawah lampu. Pembaca bisa membuka kembali grafiknya atau menyimpan gambar kartu. Ini fitur visual utama yang direkomendasikan setelah pembenahan laci.

- [ ] Pilot grafik Rupiah dengan periode tetap dan dua pilihan pembanding yang tersedia, 4 mata uang ASEAN atau 6 mata uang Asia. Di `studio/public/evidence-desk.js`, ambil snapshot pilihan grafik saat tombol ditekan. Pakai data terformat yang sama untuk nilai grafik, kartu terbaca dan gambar unduhan. Cantumkan definisi pembanding serta tautan sumber yang cocok dengan angka. Uji kedua kelompok pada periode yang sama.
- [ ] Gunakan sudut alas meja untuk asal lembar pada 3D dan proyeksi yang setara pada poster. Sediakan tombol biasa di tampilan sempit dan tampilan kartu langsung untuk reduced motion. Unduh setelah pengguna memilih **Simpan kartu**. Uji angka negatif, judul panjang, angka nol dan data kosong. Saat data kosong, jelaskan ketiadaan data tanpa mencetak angka nol. Kembali ke grafik mempertahankan pilihan sebelumnya.

### C · Lampu baca yang membantu melihat bukti

**Adegan.** Saat melihat map atau kartu di meja pada malam hari, pengunjung menekan sakelar lampu. Cahaya hangat naik selama kira-kira 350 ms pada bidang kerja. Kayu di pinggir meja dan kantor di belakang tetap mengikuti cahaya jam setempat. Tekan lagi untuk kembali ke pencahayaan semula.

- [ ] Manfaatkan lampu dan pengaturan malam di `studio/public/office-lighting.js`. Buat sakelar berstatus di dekat lampu dan kontrol setara di menu. Catat preferensi untuk sesi ini, terpisah dari bobot siang–malam. Untuk poster, uji lapisan cahaya lokal yang mengikuti koordinat meja. Periksa label kartu di siang dan malam, perpindahan waktu ketika lampu menyala, serta pemulihan saat WebGL gagal.
- [ ] Jadwalkan render hanya selama intensitas berubah. Ketika kantor diam, jumlah gambar yang dirender kembali ke pola v12. Bandingkan biaya frame pada perangkat dan ukuran viewport yang sama sebelum memperluas sorot lampu.

## 4. Pembagian kerja dan serah terima

| Putaran | Integrator Sol | Agen interaksi dan scene | Agen visual dan konten | Agen QA independen |
| --- | --- | --- | --- | --- |
| Stabilkan laci | Pegang navigasi, riwayat, pemulihan fokus dan integrasi di `studio.js`. | Telusuri progres kabinet, kamera, raycast dan target DOM. | Prototype teks dan panduan gagang pada template/CSS. | Rekam baseline v12 dan ulangi skenario diam dengan input nyata. |
| Pembatas dan kartu | Pegang kontrak ID bagian, snapshot grafik dan alur kembali. | Pasang pita serta titik asal kartu setelah desain meja disetujui lewat preview. | Tata kartu dan cek angka, sumber, aksesibilitas serta unduhan. | Uji empat studi, dua kelompok pembanding pilot, reload, poster dan iframe. |
| Lampu baca | Satukan status lampu dan preferensi sesi. | Kalibrasi cahaya dan ukur render saat diam. | Cek keterbacaan kartu dan komposisi malam pada poster. | Uji jam transisi, kontrol keyboard dan kegagalan WebGL. |

Untuk setiap potongan yang bisa dicoba, build dengan `python scripts/build.py`, buka preview di port 8771, lalu simpan MD progres berisi perubahan, langkah mencoba, hasil regresi, tautan bukti dan batas pengujian. Pertahankan pengujian katalog, perjalanan map kembali ke slot, dan transisi monitor/buku v12. Pada P0 lampirkan jejak sebelum/sesudah dengan urutan input yang sama. Pengguna mendapat preview lokal per putaran dan menentukan kapan siap diterbitkan.

## 5. Tiga eksperimen baru untuk Sol

Ketiganya dapat diprototipe sendiri-sendiri. Setelah perbaikan laci dan petunjuk minimalis, pilih **Meja redaksi** untuk preview berikutnya. Satu naskah, satu pensil dan satu keputusan cukup untuk menguji apakah pengunjung merasa ikut bekerja di kantor. Dua ide lainnya menjawab kebutuhan berbeda saat orang ingin menjelajah data atau mendengarkan penjelasan.

### Meja redaksi · Pengunjung menyunting satu kalimat riset

Di dalam map Salifort, selembar draf bertuliskan **“3.008 karyawan terhitung dua kali.”** Kata *karyawan* ditandai tipis dengan pensil. Pengunjung mengangkat sudut draf untuk mengintip bukti di bawahnya. Dataset berisi 14.999 baris mentah dan 11.991 baris unik setelah deduplikasi seluruh kolom. Dataset tersebut tidak memuat ID karyawan. Pengunjung lalu memilih satuan yang didukung bukti. Ujung pensil mencoret frasa lama sekali dan menuliskan **“3.008 baris duplikat persis dikeluarkan.”** Jejak suntingan tetap terlihat sampai map ditutup.

- **Mengapa dimulai di sini.** Ada keputusan editorial sungguhan yang bisa dibuat pengunjung dalam kurang dari satu menit. Data, batas interpretasi dan angka kontrol sudah tersedia pada bagian Salifort di `studio/public/evidence-aggregates.json` dan `content/studies.json`. Pengunjung dapat membuka tabel rekonsiliasi yang sudah ada jika ingin memeriksa hitungannya.
- **Batas pilot.** Satu draf berlabel *Draf untuk diperiksa*, satu bukti, satu revisi. Gunakan kertas dan meja yang ada. Tampilkan revisi berdampingan dengan kutipan awal dan satu alasan tentang unit observasi. Jika pengunjung memilih mempertahankan kata *karyawan*, arahkan ke daftar kolom yang dibutuhkan untuk membuktikan klaim itu. Beri kesempatan merevisi atau keluar tanpa skor.
- **Bukti lulus.** Angka berasal dari snapshot yang sama dengan meja bukti. Ketukan cepat menghasilkan satu coretan. Di keyboard tersedia tombol **Lihat bukti** dan **Revisi kalimat**. Reduced motion menampilkan kedua versi seketika. Menutup draf mengembalikan fokus ke pemicunya. Dalam uji coba, tanyakan satu hal sesudahnya: “Apa yang sebenarnya dihitung dua kali?”

### Proyektor transparansi · Telusuri perjalanan satu label

Di buku KarhutlaPulse ada dua lembar asetat yang dijepit di satu sudut. Lembar pertama menampilkan label awal, lembar kedua label akhir. Pengunjung memilih **Negatif**, lalu menggeser lembar atas sampai dua tanda silang kecil bertemu. Di bidang proyeksi, satu pita terurai menjadi tiga tujuan. Dari 11.566 entri yang awalnya negatif, 1.299 berakhir netral, 10.185 tetap negatif dan 82 berakhir positif. Pengunjung bisa berhenti di tengah gerak untuk mengikuti satu cabang dengan mata.

- **Bahan dan tampilan.** Baca satu baris dari matriks Karhutla yang sudah dipakai meja bukti. Tebal cabang mengikuti jumlah entri, nama tujuan dan angka tercetak di ujungnya. Pertahankan warna label dari awal hingga akhir. Letakkan asal proyeksi pada halaman buku. Uji bidang dinding kosong pada komposisi siang dan malam sebelum membuat model proyektor fisik.
- **Batas pilot.** Tiga pilihan label awal. Geser dengan mouse, tap **Sejajarkan lembar**, atau gunakan tombol panah pada kontrol. Tampilkan hasil yang sama sebagai tabel di poster dan dengan reduced motion. Tandai asal datanya sebagai pelabelan otomatis.
- **Bukti lulus.** Jumlah tiga cabang sama dengan total awal untuk setiap pilihan. Pergeseran hanya mengatur posisi lembar dan pengungkapan jalur. Nilai hitung tetap selama lembar bergerak. Pada lebar 390 piksel, label “82 positif” punya ruang tersendiri meski pitanya sangat tipis.

### Telepon meja · Ajukan satu pertanyaan kepada arsip

Gagang telepon terletak di sisi monitor. Saat diangkat, muncul tiga pertanyaan singkat yang biasanya muncul setelah membaca studi. Contoh untuk Rupiah: **“Kenapa selisihnya berubah padahal kursnya sama?”** Setelah dipilih, terdengar catatan editorial singkat tentang perbedaan median empat dan enam mata uang. Di akhir jawaban tersedia **Lihat perhitungannya** untuk membuka meja bukti pada kelompok yang disebut. Ini menjadi cara menjelajah kantor bagi pengunjung yang lebih suka mendengar daripada membaca panel.

- **Batas pilot.** Buat satu pertanyaan Rupiah terlebih dahulu. Teks bersumber dari `rupiah()` di `studio/public/evidence-desk.js`. Validasi naskah dengan dua pilihan kelompok. Gunakan rekaman narator yang disetujui untuk publikasi. Selama rekaman belum ada, prototipe memakai transkrip. Bunyi dimulai setelah pengunjung memilih **Dengarkan**. Telepon tetap diam sewaktu kantor dibuka.
- **Gerak dan akses.** Angkat gagang satu kali, kamera tetap di tempat. Tampilkan transkrip, kontrol jeda dan **Letakkan gagang**. Mengembalikan gagang atau meninggalkan ruang menghentikan audio. Pada ponsel, jawaban dan tautan bukti bisa dijangkau dengan satu tangan.
- **Bukti lulus.** Putar, jeda, kembali, dan buka studi lain tanpa suara bertumpuk. Tautan jawaban membuka kelompok yang dijanjikan dan menampilkan periode snapshot yang benar.

**Pembagian pilot pertama.** Agen konten memeriksa kalimat Salifort beserta hitungannya, agen interaksi menangani lembar dan pensil, agen QA memeriksa sentuh, keyboard dan kembalinya fokus. Sol menyatukan satu alur dari map Salifort sampai kembali ke slot asal dan menulis MD dengan rekaman satu perjalanan utuh. Setelah dicoba di localhost, nilai apakah gerak pensil membantu pengunjung memahami revisi dan apakah meja tetap enak dipandang dari pintu masuk.
