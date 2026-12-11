# Referensi produksi studio Arich

11 Desember 2026. Investigasi baca-saja; tidak mengubah kode, rencana utama, atau jumlah tiga lemari. Konteks: `../THE_ARICH_RESEARCH_PLAN.md` §14–17 (relatif terhadap akar situs: rencana berada satu tingkat di atas akar situs). Referensi web diperiksa melalui halaman resmi, dokumentasi dan indeks publik; ini bukan pengujian langsung seluruh interaksinya.

## Empat pembanding dan keputusan yang bisa dipakai

| Referensi | Bukti dan pelajaran | Penerapan terukur untuk Arich |
|---|---|---|
| [Bruno Simon](https://www.bruno-simon.com/) | Situs resminya menjelaskan eksplorasi dunia 3D dengan kendaraan dan proyek yang ditemukan di dalamnya. Satu metafora spasial menyatukan pengalaman. | Pertahankan metafora kantor: laci = baca, cetakan = periksa bukti, monitor = dashboard. Satu klik harus mencapai tujuan; jelajah bebas hanya pilihan tambahan. Ukur apakah pengunjung menemukan Salifort tanpa belajar kontrol gerak. |
| [Henry Heffernan](https://henryheffernan.com/) | [Rekaman galeri](https://www.landing.love/sites/henryheffernan/) dan [deskripsi interaksi](https://w3cay.com/en/site/henry-heffernan) mendokumentasikan pembuka boot dan ruang meja yang dapat dijelajahi. Pemisahan ruang fisik dan konten layar memberi alasan untuk mendekati monitor. | Saat monitor dipilih, arahkan kamera singkat lalu tampilkan tautan dashboard yang jelas. Kembali memulihkan pose kantor. Opening harus bisa dilewati oleh klik pertama, sesuai §14, agar riset tetap cepat dicapai. |
| [かまぼこのへや / bokoko33](https://room.bokoko33.me/) | [Portofolio pembuat](https://bokoko33.me/) mengidentifikasi ruang ini sebagai situs perkenalan dengan pemodelan 3D buatannya sendiri. [Repo rekreasi Andrew Woan](https://github.com/andrewwoan/abigail-bloom-portolio-bokoko33) secara eksplisit meminta ide persisnya tidak dipakai ulang. | Ambil pelajaran konsistensi satu ruang dan karya khusus pemilik. Furnitur arsip menerus, map bertab dan bukti penelitian Arich menjadi identitasnya. Model dan tata ruang referensi tidak perlu disalin. |
| [Erfan's room](https://rfannn.github.io/portfolio/) | [README pembuat](https://github.com/Rfannn/portfolio) mendokumentasikan mouse/touch, objek klik, popup HTML dan ekspor Blender GLB. | Gunakan objek 3D sebagai pintu menuju bacaan HTML responsif. Efek laci dan fokus pelat cukup memberi umpan balik; setiap objek aktif harus mempunyai fungsi yang dapat disebutkan. Uji kembali ke benda asal melalui Escape dan Back. |

## Tiga perbaikan dengan cakupan kecil

1. **Perjelas dua jenis tindakan.** Pelat laci memakai nama studi + “Baca”; cetakan memakai satu pertanyaan + “Periksa”. Saat fokus keyboard, tandai bidang fisik yang sama dengan hover. Tab kain mengikuti map sampai menjadi tab halaman. Kriteria: pada portrait 390 px, ketiga judul dan kedua jenis tindakan terbaca tanpa tooltip; klik celah tidak membuka studi.
2. **Buat meja sebagai tempat membaca bukti.** Cetakan dinding cukup berisi pertanyaan dan bentuk ringkas. Setelah klik, HTML/SVG menampilkan sumbu, unit, penyebut, pilihan eksperimen, sumber dan tabel. Gunakan satu snapshot yang sama dengan cetakan dan map. Kriteria: tugas Salifort, matriks Karhutla, dan perbandingan Rupiah di §14 dapat dijawab di ponsel, mode gambar dan reduced motion.
3. **Lengkapi fungsi monitor setelah alur utama stabil.** Tampilkan tiga dashboard asli dari `content/studies.json` sebagai pilihan berlabel; jangan memuat tiga iframe sekaligus. Kamera desk dan tombol kembali memakai pemilik navigasi yang sama. Kriteria: dashboard dapat dibuka tanpa memutus halaman studi atau menghilangkan asal fokus. Buku metode boleh memakai ringkasan metode tiga riset saat ini; Body tetap kandidat tahap berikutnya.

## Website dan aset lokal yang ditemukan

Semua jalur di bagian ini relatif terhadap `C:/Users/fahreza kautsar/Documents/antigravity/`.

| Lokasi | Konteks yang terverifikasi |
|---|---|
| `mysterious-borg/index.html` + `workspace-data.js` | Katalog pribadi “Fahreza / Workspace”; entri `apg_project` berkategori Riset, bernama Analisis kanonik, menjelaskan Body Performance Kelompok 7. Ini bukti terkuat konteks riset Body yang dimaksud. |
| `mysterious-borg/karhutla_sentiment/index.html`, `static/index.html` | Sumber dashboard Karhutla. URL yang tercatat di katalog studi: [KarhutlaPulse](https://fahrezakautsar9-cpu.github.io/KarhutlaPulse/). |
| `Data Science/README.md` | Menautkan [dashboard Salifort](https://salifort-motors-dkak5uimnpyetbzcd4er7n.streamlit.app/). |
| `rupiah-under-pressure/index.html`, `public/data/analysis.json` | Website dan analisis Rupiah. URL katalog: [Rupiah Index](https://fahrezakautsar9-cpu.github.io/rupiah-index/?tab=overview&period=3m). |
| `mysterious-borg/the_arich_studio_concept/index.html` | Konsep terdahulu “The Arich Studio — Editorial Worldbuilding Atelier”; sumber identitas lokal yang bisa ditinjau sebelum menambah gaya baru. |
| `mysterious-borg/linkedin/pds_solar_observatory/project_code/index.html` | Website observatorium riset lain yang sudah lokal; tidak termasuk tiga studi root saat ini. |
| `zealous-babbage/index.html`, `style.css`, `app.js` | Website berbeda: “Fahreza Cutting Analytics — Body Recomposition Dashboard”. Jangan disamakan dengan riset CCA BodyPerformance. |

URL dashboard di atas dibaca dari sumber lokal, bukan diklaim sudah diuji ketersediaannya pada audit ini.

## Audit Body untuk tahap berikutnya

**Riset CCA:** `mysterious-borg/apg_project/final_deliverables/` mempunyai artikel PDF/DOCX, slide PPTX, CSV mentah/bersih, `analisis_kanonik_bodyperformance.R` dan `output_r/`. Skrip membandingkan CCA gabungan, within-gender centered, dan stratifikasi; X berisi enam ukuran usia/antropometri/tekanan darah, Y empat tes performa. `output_r/validasi_cv_bootstrap.csv` mencatat rho pertama 0,896140 gabungan dan 0,759879 adjusted. Ini korelasi kanonik, bukan persentase performa atau efek kausal.

Dua PNG benar-benar ditinjau visual:

- `charts_v2/c05_dumbbell_cv1.png`: panah dan label langsung membuat perubahan loading mudah dilihat. Namun legenda adjusted memakai titik gelap sementara titik aktual biru/oranye mengikuti kelompok variabel. Untuk bacaan mandiri tambahkan judul, arti dua warna, dan definisi “loading”; tulis gabungan/adjusted langsung di kedua ujung atau gunakan bentuk titik konsisten. Hindari menaruh seluruh sepuluh baris sebagai cetakan kecil di dinding.
- `final_deliverables/output_r/fig2_perbandingan_rho_r.png`: sumbu nol dan angka di atas batang sudah jelas, tetapi empat seri × empat pasangan terlalu padat untuk bingkai kantor/ponsel. Untuk cerita ringkas tampilkan pasangan pertama sebagai dua nilai gabungan/adjusted; sediakan empat spesifikasi dalam tabel/panel lanjutan. Label “CV 1” perlu diperjelas menjadi “Pasangan 1”, karena berkas juga memakai CV untuk cross-validation.

**Website Body Recomposition:** audit source menemukan Chart.js, kartu Weight Tracker/Fat vs Muscle, carousel ponsel, dan pembaruan Google Sheets tiap lima menit. Sumber juga menjelaskan parser khusus karena nilai desimal kolom D/F dapat ditafsirkan Sheets sebagai tanggal. Rekomendasi tahap berikutnya: (a) tampilkan waktu pembaruan dan status data terakhir secara konsisten dengan KPI/grafik, (b) sediakan tabel angka dengan unit dan periode di samping canvas, (c) uji parser terhadap nilai desimal/format tanggal sebelum membuat cuplikan portofolio. Audit visual browser **belum dilakukan**: browser menolak protokol `file://`; tidak dicoba jalur pengganti untuk melewati penolakan tersebut. Tidak ada data kesehatan pribadi disalin ke dokumen ini.

## Sumber aset dan lisensi

Gunakan yang sudah lokal terlebih dahulu. `studio/source-assets/` berisi Oak Veneer 01, Wood Floor, Painted Plaster Wall, HDRI Poly Haven Studio, serta Desk Lamp Arm 01. Sumber resmi: [oak](https://polyhaven.com/a/oak_veneer_01), [lantai](https://polyhaven.com/a/wood_floor), [plester](https://polyhaven.com/a/painted_plaster_wall), [HDRI](https://polyhaven.com/a/poly_haven_studio), [lampu](https://polyhaven.com/a/desk_lamp_arm_01). [Lisensi Poly Haven](https://polyhaven.com/license) adalah CC0; aset boleh dimodifikasi dan dipakai komersial tanpa atribusi wajib. `CREDITS.md` lokal sudah mencatat asal dan modifikasinya.

Untuk kebutuhan material tambahan yang terukur, [ambientCG](https://ambientcg.com/) menyediakan material/model dengan [CC0 1.0](https://docs.ambientcg.com/license/). Pilih hanya setelah crop menunjukkan kekurangan spesifik, misalnya kain tab atau logam gagang; catat ID aset, ukuran, lisensi dan modifikasi. Tidak ada aset diunduh dalam investigasi ini. Geometri kabinet, label, map, grafik dan komposisi orisinal yang sudah ada tetap menjadi dasar produksi Arich.
