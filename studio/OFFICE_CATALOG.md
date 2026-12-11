# Katalog laci kantor

`content/office-drawers.json` mengelompokkan riset yang benar-benar tersedia ke tiga laci fisik. Kapasitas setiap laci adalah tiga berkas; kapasitas yang belum terpakai tidak menghasilkan kartu atau riset kosong.

| Laci fisik / slug utama | Kategori | Berkas saat ini |
| --- | --- | --- |
| `karhutla-pulse` | Lingkungan & bahasa | KarhutlaPulse |
| `salifort-motors` | Manusia & organisasi | Salifort Motors, BodyPerformance |
| `rupiah-index` | Ekonomi & pasar | Rupiah Index |

Setiap entri `drawers` memiliki `slug`, `title`, `capacity` (2 atau 3), dan daftar `projects`. Slug laci harus sama dengan anggota pertama dan menunjuk geometri fisik yang sudah tersedia. Setiap proyek wajib muncul tepat sekali, seluruh anggota harus merupakan proyek nyata, dan jumlah anggota tidak boleh melebihi kapasitas. `scripts/office_template.py::validate_drawer_catalog` memeriksa aturan ini sebelum HTML dihasilkan.

Data `projects-data` memuat tiga studi dari `content/studies.json`, disusul BodyPerformance. Setiap proyek membawa `drawerSlug` dan `drawerTitle`; anggota dalam satu kategori memakai `drawer`, `body`, `cabinetX`, dan `regions` milik slug utama. BodyPerformance memakai `DrawerSalifort` dan `CabinetSalifort`. Runtime dapat menampilkan dua berkas dalam laci tersebut tanpa menambahkan kabinet atau print fisik.

SVG kantor hanya mempunyai tiga anchor laci, tiga anchor print asli, serta monitor dan buku metode. Anchor laci memakai slug utama kategori. Menu riset tetap memuat keempat berkas dengan tautan halaman riset aslinya. BodyPerformance tidak menambah anchor print; wilayah Salifort pada data proyek menjadi asal animasi berkasnya.

BodyPerformance diterbitkan sebagai halaman lokal `studi/body-performance/`, dengan `embedded: true`, warna kertas/teks tersendiri, dan figur `charts_v2/c05_dumbbell_cv1.png` di dalam bundelnya. Pertanyaan katalog bersumber dari halaman riset BodyPerformance: “Apa yang berubah ketika setiap peubah dipusatkan menurut gender?” Analisis tersebut membandingkan hubungan karakteristik tubuh dan performa fisik menggunakan CCA sebelum dan sesudah pemusatan menurut gender.

`scripts/build.py` mempertahankan validasi tiga studi arsip dan tiga set mesh model asli. Setelah studi arsip ditulis, `publish_body_study` menyalin bundel BodyPerformance dari proyek sumber saudara `apg_project`, menggunakan jalur absolut berdasarkan lokasi skrip. Verifikasi staging mencakup seluruh manifest bundel dan `studio/body-office-bridge.js`. Untuk menambah riset nanti, sediakan konten dan asetnya terlebih dahulu, tambahkan data proyek yang dapat dirender, lalu daftarkan slug pada satu kategori dengan kapasitas tersisa.
