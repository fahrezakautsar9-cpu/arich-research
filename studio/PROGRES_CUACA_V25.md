# Suasana kantor dan cuaca — v25

## Implementasi tim

- `weather_visual_v25`: shader cahaya mendung, warna taman, blue hour dan hujan pada kaca.
- `weather_control_v25`: pengendali suasana, transisi dan kontrol menu.
- `weather_qa_v25`: skenario pengujian jadwal, visual dan gestur tablet.
- Integrator: penyatuan atlas siang/malam, lampu, pengambilan video dan publikasi.

## Cara mencoba

Buka Pilihan studio → Suasana. Pilih Cerah, Mendung, Hujan tipis atau Blue hour. Tombol Putar suasana menjalankan urutan lengkap lalu berhenti pada blue hour. Ikuti waktu mengembalikan kantor ke siklus siang/malam perangkat. Ini suasana pilihan, tanpa akses lokasi atau klaim mengikuti cuaca aktual.

Transisi manual berlangsung 8 detik dengan quintic easing. Demo bergerak pelan: cerah dengan jeda 5 detik, perubahan mendung 8 detik dan jeda 7 detik, hujan 10 detik dan jeda 10 detik, blue hour 12 detik. Peralihan dapat disela dengan pilihan lain dari posisi warna yang sedang tampil. Demo tidak diputar otomatis saat membuka situs.

Bayangan dedaunan melemah bersama berkurangnya sinar langsung. Warna ruang dan taman berubah bertahap, intensitas cahaya dinamis menyesuaikan, dan lampu meja tetap hangat. Hujan berupa tetes serta jalur tipis pada bidang jendela 3D, mengikuti kamera dan bingkai jendela. Tidak ada overlay hujan yang menutupi laci atau halaman studi.

Efek visual diperbarui maksimal 30 fps. Suasana statis tidak menjalankan loop tambahan. Tab tersembunyi serta interaksi yang sibuk menjeda timeline agar tidak melompat saat kembali. Reduced motion memakai keadaan statis dan menonaktifkan pemutaran demo serta gerak hujan. Pengaturan berada di menu studio dengan ukuran kontrol minimal 44 piksel.

## Verifikasi

`qa-weather-v25.json` mengonfirmasi:

- Nilai cuaca berada di antara keadaan awal dan akhir saat transisi berjalan.
- Demo melewati cerah → mendung → hujan → blue hour dan berhenti di blue hour.
- Loop berhenti pada keadaan statis, reduced motion dan dispose.
- Hujan bergerak dan dapat dijeda selama interaksi.
- Empat keadaan visual serta kembali ke malam otomatis tanpa page error, shader error atau request gagal.
- Pada simulasi tablet 820 × 1180, pinch zoom, map BodyPerformance, kembali dan penutupan laci tetap berfungsi saat hujan.

Pengujian menggunakan Chromium dengan touch input di Windows. Safari iPad fisik perlu dicoba langsung.

Implementasi dipush melalui commit `6df30fe`. Deployment GitHub Pages run `49000337806` selesai dengan status success. Pemeriksaan langsung versi publik pada simulasi tablet berhasil menampilkan keempat suasana, termasuk atlas malam pada blue hour, tanpa page error. Bukti ada pada `qa-public-weather-v25.json`.

## Video LinkedIn

Video baru merekam fitur website ini pada ukuran native 3840 × 2160, 30 fps. Cuaca ditampilkan sebagai suasana pilihan, dengan perubahan 8 detik per tahap pada bagian akhir. Master video berada di folder media lokal `antigravity/review-video-linkedin-v25`, terpisah dari repository situs. Hasil ekspor dicatat setelah master selesai.

- [Preview lokal](http://127.0.0.1:8771/?v=25)
- [Website publik](https://fahrezakautsar9-cpu.github.io/arich-research/?v=25)

Master video LinkedIn v25 sudah selesai: 60 detik, native 4K 30 fps, sekitar 98 MB. Seluruh frame lolos dekode. Rincian dan lokasi media dicatat di `PROGRES_VIDEO_LINKEDIN_V25.md`.
