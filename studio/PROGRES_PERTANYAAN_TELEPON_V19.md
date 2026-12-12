# Dua belas pertanyaan melalui telepon

12 Desember 2026

Telepon menyediakan pilihan keempat riset, kemudian tiga pertanyaan untuk setiap riset. Tampilan desktop menempatkan daftar pertanyaan di sisi kiri dan satu jawaban di kanan. Pada ponsel, daftar serta jawaban tersusun vertikal. Setiap jawaban memuat batas pembacaan dan keterangan sumber. Peralihan jawaban memudar sambil bergeser empat piksel selama 200 ms.

## Isi

| Riset | Pertanyaan |
| --- | --- |
| KarhutlaPulse | Komposisi label akhir dalam arsip, penanda sarkasme terpisah, perubahan setelah aturan konteks |
| Salifort Motors | Deduplikasi dan proporsi profil keluar, pemilihan ambang 0,28, kebutuhan bukti untuk mengevaluasi intervensi |
| Rupiah Index | Perubahan kelompok pembanding, pembacaan kenaikan USD/IDR, penggunaan tanggal pengamatan bersama |
| BodyPerformance | Definisi CCA, perubahan korelasi setelah pemusatan menurut gender, validasi internal dan bootstrap |

Hitungan Karhutla, deduplikasi Salifort dan pembanding Rupiah dibaca dari snapshot yang sama dengan meja bukti. Persentase Salifort dihitung dari pembilang serta penyebut snapshot. Jumlah label yang berubah dihitung dari sel matriks di luar diagonal.

Catatan metode Salifort mengikuti metadata studi terverifikasi. Catatan BodyPerformance mengikuti halaman metode, tabel validasi dan berkas analisis yang sudah disertakan dalam situs. Ringkasan 0,8961 menjadi 0,7599 berlaku untuk pasangan kanonik pertama. Jawaban validasi menyebut interval 0,7524–0,7675 dan rata-rata validasi silang 0,7590, dengan batas generalisasi pada kohort independen.

## Hubungan ke bukti

Pertanyaan pertama Rupiah mempertahankan kontrol empat dan enam mata uang serta tombol **Lihat perhitungannya**. Pilihan diteruskan sesudah telepon ditutup. Pertanyaan lain menyediakan **Buka studi**, yang meneruskan slug studi dan ID bagian ke integrator. Integrator menangani pemulihan kamera, riwayat dan pembacaan bagian yang dipilih.

Kontrak modul adalah `createOfficePhone({onClose,onEvidence,onStudy,reducedMotion,getOriginQuad})`. Pemanggilan `open(trigger,{slug})` memilih riset awal. Slug awal bawaan tetap Rupiah untuk kompatibilitas. `onStudy(slug,anchor)` dipanggil setelah penutupan dan `onEvidence(group,'rupiah-index','grafik')` mempertahankan kelompok yang dipilih.

## Pemeriksaan

`qa_phone_questions_v19.py` memuat modul sumber melalui route lokal. Desktop dengan gerak normal dan ponsel emulasi 390 piksel memeriksa 12 jawaban, sumber dan batasnya, empat callback studi, pilihan pembanding enam, pilihan studi awal BodyPerformance, Escape dan fokus kembali. Kedua varian selesai tanpa kesalahan halaman. Bukti ada pada `qa-phone-questions-v19.json` serta gambar `qa-phone-questions-v19-desktop.png` dan `qa-phone-questions-v19-mobile.png`.

Fitur memakai transkrip. Rekaman suara belum ditambahkan. Pengujian ini mengisolasi perilaku antarmuka pertanyaan. Geometri telepon dan perjalanan melalui kantor diperiksa oleh integrator.
