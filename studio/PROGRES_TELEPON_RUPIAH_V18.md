# Telepon meja Rupiah

12 Desember 2026

Pilot telepon membuka satu pertanyaan, **Kenapa selisihnya berubah padahal kursnya sama?** Pengunjung membaca transkrip penjelasan dan dapat memilih pembanding empat mata uang ASEAN atau enam mata uang Asia. Transkrip memakai data snapshot yang sama dengan meja bukti.

Pada periode 10 September–9 Desember 2026, perubahan USD/IDR 4,56%. Median empat pembanding 2,30% menghasilkan jarak 2,26 poin persentase. Median enam pembanding 1,87% menghasilkan jarak 2,69 poin persentase. Perubahan pilihan memutakhirkan median dan hasil pengurangan. Tombol **Lihat perhitungannya** mengembalikan gagang terlebih dahulu, lalu membuka meja bukti pada kelompok yang dipilih.

Telepon memakai badan berwarna hijau arang dengan geometri bersudut membulat, tombol cream dan gagang fisik di sisi kanan monitor. Titik letak 2,46 m pada arah mendatar masih berada di dalam tepi meja. Pendekatan kamera berlangsung 850 ms, kemudian gagang terangkat 13 cm selama 450 ms. Bidang transkrip muncul dari bidang telepon selama 700 ms. Saat ditutup, transkrip kembali selama 600 ms, gagang turun dan kamera kembali melalui integrator.

Fitur ini memakai transkrip. Rekaman suara belum tersedia. Kontrol pilihan, fokus keyboard, Escape dan pemulihan fokus tersedia. Pada poster, integrator menyediakan akses dari menu. Posisi benda fisik tersedia pada mode 3D.

## Pemeriksaan modul

`qa_office_phone_module.py` memuat sumber modul melalui route lokal untuk memeriksa kedua kelompok, hitungan 2,26 dan 2,69 poin persentase, periode, pembukaan ulang dengan pilihan awal empat, Escape, pemulihan fokus dan penyerahan kelompok enam ke callback bukti. Desktop dan ponsel emulasi lulus tanpa kesalahan halaman. Bukti ada di `qa-phone-module.json`, dengan gambar `qa-phone-module-desktop.png` dan `qa-phone-module-mobile.png`.

Pemeriksaan sintaks JavaScript modul dan scene lulus. Pengujian gabungan kamera, tombol telepon fisik, perpindahan dari bacaan, serta pembukaan meja bukti dilakukan integrator.

`qa_phone_physical_scene.py` memeriksa perjalanan gagang pada scene yang difokuskan sebelum panel baca muncul. Gagang mencapai posisi terangkat dan kembali dengan benar. Keempat sudut sumber berada dalam viewport. Tangkapan layar `qa-phone-physical-lifted.png` dan `qa-phone-physical-resting.png` ditinjau untuk memastikan telepon berada di dalam tepi meja, terpisah dari keyboard dan alas monitor. Dial mendapat angka konvensional pada tombol. Bukti koordinat ada pada `qa-phone-physical-scene.json`.
