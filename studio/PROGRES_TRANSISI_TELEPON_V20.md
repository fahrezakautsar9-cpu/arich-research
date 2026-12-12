# Perpindahan pertanyaan yang lebih tenang

Telepon memakai satu bingkai baca yang stabil. Header, pilihan riset dan awal bidang jawaban mempertahankan posisinya ketika pertanyaan berubah. Jawaban panjang dapat digulir di dalam bidang baca, sehingga panjang teks tidak menggeser seluruh dialog.

Perpindahan pertanyaan memudarkan jawaban sebelumnya selama 150 ms. Isi diganti setelah memudar, lalu jawaban berikutnya muncul selama 240 ms. Selama perpindahan, tindakan pada bidang jawaban menunggu sampai isi baru siap. Penanda pilihan pertanyaan tetap merespons langsung. Reduced motion menampilkan isi baru seketika.

Klik cepat memakai pilihan terakhir. Menutup telepon membatalkan perpindahan yang masih berjalan. Saat dibuka kembali, opacity, fokus dan kontrol jawabannya kembali siap.

## UI

Pilihan riset memakai garis bawah tipis. Pertanyaan aktif mendapat satu garis di margin. Tindakan membuka studi memakai teks dan garis bawah, sementara informasi batas pembacaan serta sumber tetap tersedia. Desktop menyusun daftar pertanyaan dan jawaban berdampingan. Ponsel memakai dua bidang vertikal dengan posisi awal jawaban yang tetap.

## Pemeriksaan

`qa_phone_transitions_v20.py` memuat sumber modul melalui route browser lokal. Ketiga varian lulus, yaitu desktop normal, ponsel normal dan ponsel reduced motion. Masing-masing memeriksa dua belas pertanyaan, posisi header serta awal jawaban dengan toleransi 0,1 piksel, opacity akhir, kesiapan kontrol, pilihan cepat terakhir, penutupan saat memudar dan pembukaan ulang. Seluruh varian mencatat nol kesalahan halaman.

Bukti tersimpan pada `qa-phone-transitions-v20.json`. Gambar `qa-phone-v20-desktop-normal.png` dan `qa-phone-v20-mobile-normal.png` sudah ditinjau pada keadaan akhir. Pemeriksaan ponsel menggunakan emulasi.

Sumber perubahan ada pada `studio/public/office-phone.js` dan `studio/public/office-phone.css`. Dataset `data-answer-phase` bernilai `changing` selama pergantian dan `ready` saat jawaban baru selesai ditampilkan.
